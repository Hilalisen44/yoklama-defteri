#!/usr/bin/env bash
# Tek komutla her şeyi kontrol eder: derler, sözdizimine bakar, çeviriyi ve özellikleri test eder.
# Kullanım: bash kaynak/araclar/kontrol.sh
# İlk sefer için: pip install playwright && python3 -m playwright install chromium
set -euo pipefail
KOK="$(cd "$(dirname "$0")/../.." && pwd)"; cd "$KOK"
python3 kaynak/araclar/derle.py
python3 - <<'PY'
import re
s=open('derleme/uygulama.html',encoding='utf-8').read()
open('derleme/ana.js','w',encoding='utf-8').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])
PY
node --check derleme/ana.js && echo "Sözdizimi tamam"
node kaynak/araclar/ceviri_kontrol.js
for t in kaynak/testler/test_*.py; do echo "== $t"; python3 "$t" | grep -vE "^OK " ; done
echo "Bütün kontroller geçti"
