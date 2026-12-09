#!/usr/bin/env bash
# Meld URL's van huusta.com aan bij IndexNow (Bing, Yandex e.a.). Gebruik: scripts/indexnow.sh https://huusta.com/ https://huusta.com/blog/x/
set -euo pipefail
KEY=$(basename "$(ls apps/site/*.txt | grep -E '/[0-9a-f]{32}\.txt$' | head -1)" .txt)
URLS=$(printf '"%s",' "$@"); URLS="[${URLS%,}]"
curl -s -o /dev/null -w '%{http_code}\n' -X POST https://api.indexnow.org/indexnow -H 'Content-Type: application/json; charset=utf-8' \
  -d "{\"host\":\"huusta.com\",\"key\":\"$KEY\",\"keyLocation\":\"https://huusta.com/$KEY.txt\",\"urlList\":$URLS}"
