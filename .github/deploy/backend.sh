#!/usr/bin/env bash
set -euo pipefail
[[ ${SSH_ORIGINAL_COMMAND:-} == publish ]]

app=/opt/indexpage
service=indexpage-backend.service
staging=$(mktemp -d "$app/.deploy.XXXXXXXX")
trap 'rm -rf -- "$staging"' EXIT

exec 9>"$app/.deploy.lock"
flock 9
tar --no-same-owner --no-same-permissions -xzf - -C "$staging"
test -s "$staging/backend.jar"
if [[ ! -x "$app/runtime/bin/java" ]]; then
  test ! -e "$app/runtime"
  test -x "$staging/runtime/bin/java"
  mv -T "$staging/runtime" "$app/runtime"
fi

if [[ -f "$app/backend.jar" ]]; then
  cp -p "$app/backend.jar" "$staging/previous.jar"
fi
chmod 0644 "$staging/backend.jar"
mv -fT "$staging/backend.jar" "$app/backend.jar"

if systemctl restart "$service"; then
  for _ in {1..30}; do
    if curl -fsS --max-time 5 http://127.0.0.1:18092/api/v1/home 2>/dev/null \
      | grep -E '"code"[[:space:]]*:[[:space:]]*200' >/dev/null; then
      systemctl enable "$service"
      exit 0
    fi
    sleep 2
  done
fi

echo "indexPage backend health check failed" >&2
systemctl show "$service" -p ActiveState -p SubState -p Result -p ExecMainStatus >&2
if [[ -f "$staging/previous.jar" ]]; then
  mv -fT "$staging/previous.jar" "$app/backend.jar"
  systemctl restart "$service"
else
  systemctl stop "$service"
  mv -fT "$app/backend.jar" "$app/backend.jar.failed"
fi
exit 1
