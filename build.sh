#!/usr/bin/env bash
# Builds the static site into dist/ (Cloudflare Pages: build command "bash build.sh", output directory "dist").
#   site/            -> copied as-is (landing page at /)
#   sims/<name>/<name>.html (page fragment) -> wrapped into dist/<name>/index.html (served at /<name>/)
set -euo pipefail
cd "$(dirname "$0")"
rm -rf dist
mkdir -p dist
cp -R site/. dist/

# The results-code block must be identical in every sim and in site/codes.js (so any checker reads any sim's codes).
for src in sims/*/*.html; do
  if ! diff -q <(sed -n '/<results-code>/,/<\/results-code>/p' "$src") site/codes.js >/dev/null; then
    echo "ERROR: the results-code block in $src differs from site/codes.js. Copy site/codes.js into it." >&2
    exit 1
  fi
done

for src in sims/*/*.html; do
  name="$(basename "$(dirname "$src")")"
  mkdir -p "dist/$name"
  {
    printf '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    printf '<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n'
    printf '<style>:root{color-scheme:light;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%%}[hidden]{display:none!important}</style>\n'
    printf '</head>\n<body>\n'
    cat "$src"
    printf '\n</body>\n</html>\n'
  } > "dist/$name/index.html"
  echo "Built dist/$name/index.html"
done
echo "Built dist/index.html (landing page)"
