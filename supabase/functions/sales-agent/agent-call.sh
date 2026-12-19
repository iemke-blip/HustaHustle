#!/usr/bin/env bash
# Roept de edge function sales-agent aan. Gebruik:
#   AGENT_TOKEN=<sleutel uit vault.decrypted_secrets, naam sales_agent_token> \
#   bash agent-call.sh '{"action":"zoek","query":"vakantiehuis andalusie te huur eigenaar"}'
# Acties: zoek {query,page} | kaart {query,page} (Google Maps-plaatsen via Serper) | pagina {url} | foto {house_id,key,url,caption} | reviews {house_id,url?,reviews?,scores?}
set -euo pipefail
: "${AGENT_TOKEN:?AGENT_TOKEN ontbreekt}"
curl -sS --max-time 150 -X POST "https://vnkqiorzrawvhysrbkmj.supabase.co/functions/v1/sales-agent" \
  -H "Content-Type: application/json" -H "x-agent-token: ${AGENT_TOKEN}" --data "$1"
