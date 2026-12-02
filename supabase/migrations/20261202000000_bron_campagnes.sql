-- Bron per lead uitbreiden: social-campagnes en de quiz-landingspagina,
-- plus campagnegegevens (UTM) zodat per campagne en advertentie te zien is wat werkt.

alter type lead_source add value if not exists 'social';
alter type lead_source add value if not exists 'quiz';
alter type lead_source add value if not exists 'doorverwijzing';

alter table owners
  add column if not exists utm_source text,     -- bijv. facebook, instagram, google
  add column if not exists utm_medium text,     -- bijv. paid_social, cpc, email
  add column if not exists utm_campaign text,   -- bijv. quiz-oostenrijk-dec26
  add column if not exists utm_content text,    -- welke advertentie of variant
  add column if not exists quiz_answers jsonb;  -- antwoorden uit de quiz

create index if not exists owners_campaign_idx on owners (utm_campaign);
