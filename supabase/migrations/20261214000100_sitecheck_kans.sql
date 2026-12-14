-- Sitecheck per lead met een eigen website (Iemke 14 dec).
-- Een goede site met alleen een contactformulier vervangen eigenaren zelden: zwakke lead.
-- Kans hoger als er iets ontbreekt: geen direct boeken, geen gekoppelde agenda terwijl ze op
-- Booking/Airbnb/Expedia staan, of een verouderde site. Goede, al direct boekbare site met agenda: overslaan.
--
-- sitecheck = {
--   boeken:    'direct' (beschikbaarheid + boeken/betalen online) | 'aanvraag' (kalender of prijzen, boeken via aanvraag)
--              | 'formulier' (alleen contactformulier/mail) | 'geen',
--   agenda:    true als hun agenda al gekoppeld is met de platforms (channel manager/iCal),
--   platforms: true als ze (ook) op Booking/Airbnb/Expedia staan,
--   mobiel:    eigen Lighthouse-score mobiel (0-100), vindbaar: eigen Lighthouse SEO (0-100),
--   verouderd: true als de site zichtbaar oud is (niet mobiel, oud ontwerp, kapotte delen),
--   notitie, door, datum
-- }
alter table public.owners add column if not exists sitecheck jsonb;

create or replace function public.lead_kans(s jsonb) returns text
language sql immutable as $$
  select case
    when s is null or s->>'boeken' is null then null
    when s->>'boeken' = 'direct' and coalesce((s->>'agenda')::boolean, false) then 'overslaan'
    when s->>'boeken' = 'direct' then case when coalesce((s->>'platforms')::boolean, false) then 'midden' else 'laag' end
    when coalesce((s->>'verouderd')::boolean, false)
      or coalesce((s->>'mobiel')::numeric, 100) < 55
      or coalesce((s->>'vindbaar')::numeric, 100) < 70 then 'hoog'
    when coalesce((s->>'platforms')::boolean, false) then 'midden'
    else 'laag'
  end
$$;

alter table public.owners add column if not exists kans text generated always as (public.lead_kans(sitecheck)) stored;
comment on column public.owners.sitecheck is 'Check van de eigen website van de lead: boeken, agenda, platforms, mobiel, vindbaar, verouderd';
comment on column public.owners.kans is 'Afgeleid uit sitecheck: hoog, midden, laag of overslaan (leeg = geen eigen site of nog niet gecheckt)';

-- Eerste vulling uit de vergelijker van leads met een eigen site en een voorbeeldsite.
-- Boeken-score eigen site: 80+ = direct, 40-79 = aanvraag, lager = formulier.
-- Groep B in de misloop betekent: nog niet op Booking/Airbnb/Expedia.
with v as (
  select distinct on (h.owner_id) h.owner_id, h.content->'vergelijker' vg
  from public.houses h
  where h.existing_site_url is not null and h.content->'vergelijker'->'rows' is not null
  order by h.owner_id, h.created_at
), r as (
  select v.owner_id, v.vg,
    max(case when row->>0 = 'Boeken' then (row->>2)::numeric end) boeken,
    max(case when row->>0 = 'Mobiel' then (row->>2)::numeric end) mobiel,
    max(case when row->>0 = 'Vindbaarheid' then (row->>2)::numeric end) vindbaar
  from v, jsonb_array_elements(v.vg->'rows') row
  group by v.owner_id, v.vg
)
update public.owners o set sitecheck = jsonb_strip_nulls(jsonb_build_object(
    'boeken', case when r.boeken >= 80 then 'direct' when r.boeken >= 40 then 'aanvraag' else 'formulier' end,
    'agenda', false,
    'platforms', case when r.vg->'misloop'->>'groep' = 'B' then false when r.vg->'misloop'->>'groep' = 'A' then true end,
    'mobiel', r.mobiel,
    'vindbaar', r.vindbaar,
    'door', 'sales-agent (uit vergelijker)',
    'datum', coalesce(r.vg->>'gemeten', to_char(now(), 'YYYY-MM-DD'))
  ))
from r
where o.id = r.owner_id and o.sitecheck is null and r.boeken is not null;
