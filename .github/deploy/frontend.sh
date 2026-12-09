#!/usr/bin/env bash
set -euo pipefail

app=/opt/indexpage-frontend
webroot=/opt/1panel/www/sites/xiranyacn/index/IndexPage
config=/opt/1panel/www/conf.d/xiranyacn.conf
openresty=1Panel-openresty-QxkS
staging=$(mktemp -d "$app/.deploy.XXXXXXXX")
trap 'rm -rf -- "$staging"' EXIT
exec 9>"$app/.deploy.lock"
flock 9

run_openresty() {
  local pid
  pid=$(docker inspect --format '{{.State.Pid}}' "$openresty")
  [[ "$pid" =~ ^[0-9]+$ && "$pid" -gt 1 ]] || return 1
  nsenter --target "$pid" --mount --pid --root -- /usr/local/openresty/bin/openresty "$@"
}

if [[ ${SSH_ORIGINAL_COMMAND:-} == prepare ]]; then
  curl -fsS --max-time 10 http://127.0.0.1:18092/api/v1/home >/dev/null
  if ! grep -Fq 'location ^~ /api/v1/ {' "$config"; then
    awk '
      /^[[:space:]]*location \/api\/[[:space:]]*\{/ {
        count++
        print "    location ^~ /api/v1/ {"
        print "        proxy_pass http://127.0.0.1:18092;"
        print "        proxy_set_header Host $host;"
        print "        proxy_set_header X-Forwarded-Host $host;"
        print "        proxy_set_header X-Forwarded-Proto $scheme;"
        print "        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;"
        print "    }"
      }
      { print }
      END { if (count != 1) exit 1 }
    ' "$config" > "$staging/updated.conf"
    cp -p "$config" "$staging/original.conf"
    cp -p "$config" "$staging/site.conf"
    cat "$staging/updated.conf" > "$staging/site.conf"
    mv -fT "$staging/site.conf" "$config"
    if ! run_openresty -t || ! run_openresty -s reload; then
      mv -fT "$staging/original.conf" "$config"
      exit 1
    fi
  fi
  exit 0
fi

if [[ ${SSH_ORIGINAL_COMMAND:-} =~ ^rollback[[:space:]](/assets/index-[A-Za-z0-9_-]+\.js)$ ]]; then
  grep -F "${BASH_REMATCH[1]}" "$webroot/index.html" >/dev/null
  install -m 0644 "$app/previous.html" "$webroot/.indexpage-next.html"
  mv -fT "$webroot/.indexpage-next.html" "$webroot/index.html"
  exit 0
fi

[[ ${SSH_ORIGINAL_COMMAND:-} == publish ]]
test -d "$webroot/assets"
tar --no-same-owner --no-same-permissions -xzf - -C "$staging"
test -s "$staging/index.html"
asset=$(grep -oE '/assets/index-[A-Za-z0-9_-]+\.js' "$staging/index.html")
test -s "$staging$asset"
rsync -r --delay-updates --exclude=/index.html "$staging/" "$webroot/"
cp -p "$webroot/index.html" "$staging/previous.html"
mv -fT "$staging/previous.html" "$app/previous.html"
install -m 0644 "$staging/index.html" "$webroot/.indexpage-next.html"
mv -fT "$webroot/.indexpage-next.html" "$webroot/index.html"
