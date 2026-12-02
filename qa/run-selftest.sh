#!/usr/bin/env bash
# UniPass refactoring regression self-test çalıştırıcısı.
# Gereksinim: bash + python + Chrome (veya CHROME değişkeni).
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
OUT="$ROOT/.selftest.html"

python - "$ROOT" "$OUT" <<'PY'
import sys, os
root, out = sys.argv[1], sys.argv[2]
html = open(os.path.join(root, 'index.html'), encoding='utf-8').read()
js = open(os.path.join(root, 'qa', 'selftest.js'), encoding='utf-8').read()
html = html.replace('</body>', '<script>' + js + '</script></body>')
open(out, 'w', encoding='utf-8').write(html)
PY

WIN_OUT="$(cd "$(dirname "$OUT")" && pwd -W)/$(basename "$OUT")"
"$CHROME" --headless=new --disable-gpu --no-sandbox \
  --allow-file-access-from-files --virtual-time-budget=4000 \
  --dump-dom "file:///$WIN_OUT" 2>/dev/null \
  | sed -n '/BEGIN_SELFTEST/,/END_SELFTEST/p'

rm -f "$OUT"
