#!/usr/bin/env bash
# Haalt de publieke site (LP en voorbeeldhuizen) uit de projectmap naar apps/site/.
# /p/ (previewlinks) komt uit apps/voorbeeld en wordt hier overgeslagen.
set -euo pipefail
cd "$(dirname "$0")/.."
SRC="${1:-/mnt/project-files/hustahustle-site}"
rm -rf apps/site && mkdir -p apps/site
cp -a "$SRC"/. apps/site/
rm -rf apps/site/p apps/site/.netlify
echo "apps/site bijgewerkt: $(find apps/site -type f | wc -l) bestanden"
