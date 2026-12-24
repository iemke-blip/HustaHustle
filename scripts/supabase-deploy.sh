#!/usr/bin/env bash
# Zet databasewijzigingen (supabase/migrations) en edge functions automatisch door naar Supabase.
# Draait in GitHub Actions na elke push naar main. Nodig: secret SUPABASE_ACCESS_TOKEN.
# Een migratie geldt als toegepast als haar naam (bestandsnaam zonder tijdstempel) al in
# supabase_migrations.schema_migrations staat; zo tellen ook wijzigingen mee die eerder
# met de hand of via Claude zijn toegepast.
set -euo pipefail
cd "$(dirname "$0")/.."
REF="${SUPABASE_PROJECT_REF:-vnkqiorzrawvhysrbkmj}"
API="https://api.supabase.com/v1/projects/$REF"
: "${SUPABASE_ACCESS_TOKEN:?SUPABASE_ACCESS_TOKEN ontbreekt}"

sql() { # $1 = SQL; geeft JSON terug
  jq -n --arg q "$1" '{query: $q}' | curl -sS --fail-with-body -X POST "$API/database/query" \
    -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" -H "Content-Type: application/json" --data-binary @-
}

applied=$(sql "select coalesce(json_agg(name), '[]') as n from supabase_migrations.schema_migrations" | jq -r '.[0].n[]')
# Twee migraties met hetzelfde nummer: de tweede wordt nooit genoteerd en draait dan bij elke uitrol opnieuw.
dubbel=$(ls supabase/migrations | cut -d_ -f1 | sort | uniq -d)
if [ -n "$dubbel" ]; then echo "Dubbel versienummer in supabase/migrations: $dubbel"; exit 1; fi
for f in supabase/migrations/*.sql; do
  base=$(basename "$f" .sql); version=${base%%_*}; name=${base#*_}
  if grep -qx "$name" <<<"$applied"; then continue; fi
  echo "Migratie toepassen: $base"
  sql "$(cat "$f")" >/dev/null
  sql "insert into supabase_migrations.schema_migrations (version, name, statements) values ('$version', '$name', array[]::text[]) on conflict (version) do nothing" >/dev/null
done

# Secrets voor edge functions uit GitHub (alleen als ze gezet zijn)
if [ -n "${MOLLIE_API_KEY:-}" ]; then
  supabase secrets set --project-ref "$REF" MOLLIE_API_KEY="$MOLLIE_API_KEY" >/dev/null && echo "Secret MOLLIE_API_KEY bijgewerkt"
fi
for naam in CHANNEX_API_KEY CHANNEX_BASE_URL RESEND_API_KEY RESEND_WEBHOOK_SECRET \
  STRIPE_SECRET_KEY STRIPE_PUBLISHABLE_KEY STRIPE_TEST_SECRET_KEY STRIPE_TEST_PUBLISHABLE_KEY; do
  if [ -n "${!naam:-}" ]; then
    supabase secrets set --project-ref "$REF" "$naam=${!naam}" >/dev/null && echo "Secret $naam bijgewerkt"
  fi
done

# Intern geheim voor aanroepen vanuit de database (pg_net/pg_cron) naar edge functions: staat in
# Vault (naam huusta_intern) en als Supabase-secret HUUSTA_INTERN_SECRET. Eén keer aangemaakt, daarna hergebruikt.
intern=$(sql "select decrypted_secret as s from vault.decrypted_secrets where name = 'huusta_intern'" | jq -r '.[0].s // empty')
if [ -z "$intern" ]; then
  intern=$(openssl rand -hex 32)
  sql "select vault.create_secret('$intern', 'huusta_intern', 'Huusta: database naar edge functions')" >/dev/null && echo "Intern geheim aangemaakt"
fi
echo "::add-mask::$intern"
supabase secrets set --project-ref "$REF" "HUUSTA_INTERN_SECRET=$intern" >/dev/null && echo "Secret HUUSTA_INTERN_SECRET bijgewerkt"

# Edge functions: "naam [vlag]". Openbare functies (klanten, Mollie) met --no-verify-jwt.
# Een functie waarvan de map (nog) niet in main staat wordt overgeslagen.
while read -r fn flag; do
  [ -z "$fn" ] && continue
  if [ ! -d "supabase/functions/$fn" ]; then echo "Overslaan: $fn (map ontbreekt)"; continue; fi
  supabase functions deploy "$fn" --project-ref "$REF" $flag
done <<'LIJST'
betaling --no-verify-jwt
eigenaar-account --no-verify-jwt
eigenaar-ai
channex --no-verify-jwt
ical --no-verify-jwt
sales-agent --no-verify-jwt
mail-verzenden
resend-webhook --no-verify-jwt
opbrengst-rapport --no-verify-jwt
proefsite --no-verify-jwt
lead-melding --no-verify-jwt
lead-wissen --no-verify-jwt
boeken --no-verify-jwt
LIJST

# Stripe: webhook voor de accounts van eigenaren (betaald, verlopen, terugbetaald, account goedgekeurd).
# Geen ondertekengeheim nodig: de functie boeken haalt de stand altijd zelf op bij Stripe.
for sleutel in "${STRIPE_TEST_SECRET_KEY:-}" "${STRIPE_SECRET_KEY:-}"; do
  [ -z "$sleutel" ] && continue
  ST="https://api.stripe.com/v1/webhook_endpoints"; HOOK="https://$REF.supabase.co/functions/v1/boeken"
  if curl -sS "$ST?limit=100" -u "$sleutel:" | jq -e --arg u "$HOOK" '.data[]? | select(.url==$u)' >/dev/null; then
    echo "Stripe-webhook bestaat al (${sleutel:3:4})"
  else
    curl -sS -o /dev/null -w "Stripe-webhook aanmaken (${sleutel:3:4}): %{http_code}\n" "$ST" -u "$sleutel:" \
      -d "url=$HOOK" -d connect=true -d "description=Huusta gastbetalingen" \
      -d "enabled_events[]=checkout.session.completed" -d "enabled_events[]=checkout.session.async_payment_succeeded" \
      -d "enabled_events[]=checkout.session.async_payment_failed" -d "enabled_events[]=checkout.session.expired" \
      -d "enabled_events[]=charge.refunded" -d "enabled_events[]=account.updated" || true
  fi
done

# Resend: openen en klikken niet meten (privacytekst, Iemke 24 dec) en webhook naar resend-webhook.
# Het ondertekengeheim gaat direct van Resend naar de Supabase-secrets en komt nergens in beeld.
# Hiervoor is een Resend-sleutel met volledige toegang nodig (GitHub-secret RESEND_ADMIN_KEY); de
# verzendsleutel RESEND_API_KEY mag alleen versturen en blijft de enige sleutel in de edge functions.
RESEND_SETUP_KEY="${RESEND_ADMIN_KEY:-${RESEND_API_KEY:-}}"
if [ -n "$RESEND_SETUP_KEY" ]; then
  RS="https://api.resend.com"; AUTH="Authorization: Bearer $RESEND_SETUP_KEY"
  HOOK="https://$REF.supabase.co/functions/v1/resend-webhook"
  dom=$(curl -sS "$RS/domains" -H "$AUTH" | jq -r '.data[]? | select(.name=="huusta.com") | .id' | head -1 || true)
  if [ -n "$dom" ]; then
    curl -sS -o /dev/null -w "Resend open-tracking: %{http_code}\n" -X PATCH "$RS/domains/$dom" -H "$AUTH" \
      -H "Content-Type: application/json" -d '{"open_tracking":false,"click_tracking":false}' || true
  else
    echo "Resend: domein huusta.com niet gevonden (of sleutel mag alleen verzenden)"
  fi
  hook=$(curl -sS "$RS/webhooks" -H "$AUTH" | jq -r --arg u "$HOOK" '.data[]? | select(.endpoint==$u) | .id' | head -1 || true)
  EVENTS='["email.delivered","email.bounced","email.complained"]'
  if [ -z "$hook" ]; then
    geheim=$(jq -n --arg u "$HOOK" --argjson e "$EVENTS" '{endpoint:$u, events:$e}' | curl -sS -X POST "$RS/webhooks" \
      -H "$AUTH" -H "Content-Type: application/json" --data-binary @- | jq -r '.signing_secret // empty' || true)
    [ -n "$geheim" ] && echo "Resend-webhook aangemaakt" || echo "Resend-webhook aanmaken mislukt (sleutel mag alleen verzenden?)"
  else
    geheim=$(curl -sS "$RS/webhooks/$hook" -H "$AUTH" | jq -r '.signing_secret // empty' || true)
  fi
  if [ -n "${geheim:-}" ]; then
    supabase secrets set --project-ref "$REF" "RESEND_WEBHOOK_SECRET=$geheim" >/dev/null && echo "Secret RESEND_WEBHOOK_SECRET bijgewerkt"
  fi
fi
