"""Apply shared icon/SEO metadata to the three independently deployed public tools.

Run on the existing web server after publishing IndexPage. Assets and application
scripts are preserved. Original HTML is backed up before each actual change.
"""
import argparse
from datetime import datetime, timezone
from html import escape
import json
import os
from pathlib import Path
import re
import shutil
import tempfile

SITES = [
    ('cliya', '/csandbox/', 'C-Sandbox 在线 C 语言编译 | 希燃呀',
     '轻量级 C 语言在线编译环境，在浏览器中编写代码、运行程序并查看输出。'),
    ('IndexPage/promptup', '/promptup/', '提示词精修 | 希燃呀',
     '把想法写成好提示词，整理任务目标、背景信息与输出要求。'),
    ('IndexPage/contenthub', '/contenthub/', '一键分发 · 多平台视频发布入口 | 希燃呀',
     '勾选 B站、抖音、小红书、YouTube 等平台，一次在浏览器里打开所有视频发布页。'),
]


def render(html, route, title, description):
    canonical = 'https://xiranya.cn' + route
    html = re.sub(r'<html\b[^>]*>', '<html lang="zh-CN">', html, count=1, flags=re.I)
    html = re.sub(r'<title>.*?</title>', '<title>' + escape(title) + '</title>', html,
                  count=1, flags=re.I | re.S)
    # Replaced declarations are limited to metadata owned by this script.
    names = ['description', 'robots', 'theme-color', 'twitter:card', 'twitter:title',
             'twitter:description', 'twitter:image']
    properties = ['og:type', 'og:locale', 'og:site_name', 'og:title', 'og:description',
                  'og:url', 'og:image', 'og:image:width', 'og:image:height', 'og:image:alt']
    for attr, values in [('name', names), ('property', properties)]:
        for value in values:
            html = re.sub(r'<meta\b(?=[^>]*\b' + attr + r'=[\"\x27]' + re.escape(value)
                          + r'[\"\x27])[^>]*>', '', html, flags=re.I)
    html = re.sub(r'<link\b(?=[^>]*\brel=[\"\x27](?:icon|shortcut icon|apple-touch-icon|canonical|manifest)[\"\x27])[^>]*>', '', html, flags=re.I)
    html = re.sub(r'<script\b[^>]*id="subsite-jsonld"[^>]*>.*?</script>', '', html,
                  flags=re.S | re.I)
    meta = {'description': description, 'robots': 'index,follow', 'theme-color': '#f5f8fc',
            'twitter:card': 'summary_large_image', 'twitter:title': title,
            'twitter:description': description, 'twitter:image': 'https://xiranya.cn/social-card.png'}
    og = {'og:type': 'website', 'og:locale': 'zh_CN', 'og:site_name': '希燃呀',
          'og:title': title, 'og:description': description, 'og:url': canonical,
          'og:image': 'https://xiranya.cn/social-card.png', 'og:image:width': '1200',
          'og:image:height': '630', 'og:image:alt': '希燃呀 · 工具、项目与日常'}
    tags = [f'<meta {attr}="{key}" content="{escape(value, quote=True)}" />'
            for attr, values in [('name', meta), ('property', og)]
            for key, value in values.items()]
    tags += [f'<link rel="canonical" href="{canonical}" />',
             '<link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48 64x64 128x128 256x256" />',
             '<link rel="icon" href="/favicon.svg" type="image/svg+xml" sizes="any" />',
             '<link rel="apple-touch-icon" href="/apple-touch-icon.png" sizes="180x180" />',
             '<link rel="manifest" href="/site.webmanifest" />']
    data = {'@context': 'https://schema.org', '@type': 'WebApplication', 'name': title.split('|')[0].strip(),
            'description': description, 'url': canonical, 'inLanguage': 'zh-CN',
            'operatingSystem': 'Web', 'applicationCategory': 'UtilitiesApplication',
            'author': {'@type': 'Person', 'name': '希燃呀', 'url': 'https://xiranya.cn/'}}
    tags.append('<script id="subsite-jsonld" type="application/ld+json">' +
                json.dumps(data, ensure_ascii=False).replace('<', '\\u003c') + '</script>')
    html = html.replace('</head>', '\n'.join(tags) + '\n</head>')
    if route == '/csandbox/':
        fallback = f'<main><h1>{escape(title.split("|")[0].strip())}</h1><p>{escape(description)}</p><p>启用 JavaScript 以使用代码编辑器与运行功能。</p><a href="/tools/">更多在线工具</a></main>'
        html = html.replace('<div id="app"></div>', '<div id="app">' + fallback + '</div>')
    return html


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--root', required=True)
    parser.add_argument('--backup', required=True)
    parser.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    root = Path(args.root).resolve()
    backup = Path(args.backup) / datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%S%fZ')
    for directory, route, title, description in SITES:
        target = (root / directory / 'index.html').resolve()
        if not target.is_relative_to(root) or not target.is_file():
            raise SystemExit(f'Invalid site entry: {directory}')
        original = target.read_text(encoding='utf-8')
        assert '</head>' in original and '<title>' in original, directory
        updated = render(original, route, title, description)
        if args.apply and updated != original:
            saved = backup / directory / 'index.html'
            saved.parent.mkdir(parents=True, exist_ok=True)
            shutil.copy2(target, saved)
            with tempfile.NamedTemporaryFile(mode='w', encoding='utf-8', dir=target.parent,
                                             delete=False) as handle:
                handle.write(updated)
                temporary = Path(handle.name)
            shutil.copystat(target, temporary)
            os.replace(temporary, target)
        print(('Applied' if args.apply else 'Checked') + ': ' + route)
    if args.apply:
        shutil.copy2(root / 'IndexPage/favicon.ico', root / 'cliya/favicon.ico')
        print('Backups: ' + str(backup))
