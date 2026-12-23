-- Gasten boeken en betalen op de eigen site van de eigenaar (edge function `boeken`).
-- Een siteboeking is een gewone rij in bookings (source 'site'), zodat de agenda, Channex en iCal
-- hem vanzelf meenemen. Tijdens het betalen staat er een hold (hold_until); verloopt die, dan wordt
-- de rij 'geannuleerd' en gaan de data weer open.
-- Betalen kan op twee manieren, per huis te kiezen:
--   online        op het betaalaccount van de eigenaar zelf (nu Stripe Connect; geen commissie voor Huusta).
--                 De dienst staat in betaal_koppelingen.dienst, zodat er later een tweede naast kan.
--   overboeking   naar de bankrekening van de eigenaar

-- 1. Boekingen: wat een siteboeking extra nodig heeft
alter table bookings
  add column if not exists nummer text,                   -- boekingsnummer voor de gast
  add column if not exists token text,                    -- geheime link naar 'mijn boeking'
  add column if not exists hold_until timestamptz,        -- leeg = definitief
  add column if not exists lang text,
  add column if not exists regels jsonb,                  -- prijsopbouw zoals de gast hem zag
  add column if not exists aanbetaling numeric(10, 2),
  add column if not exists rest_voor date,                -- uiterste datum restbetaling
  add column if not exists betaalwijze text check (betaalwijze in ('online', 'overboeking')),
  add column if not exists betaalstatus text check (betaalstatus in ('open', 'aanbetaald', 'betaald', 'terugbetaald')),
  add column if not exists aankomsttijd text,
  add column if not exists voorwaarden jsonb,             -- annuleringsregel en tijden op het moment van boeken
  add column if not exists conflict boolean not null default false,  -- betaald, maar de data waren intussen bezet
  add column if not exists is_test boolean not null default false;
create unique index if not exists bookings_nummer_uniq on bookings (nummer) where nummer is not null;
create unique index if not exists bookings_token_uniq on bookings (token) where token is not null;
create index if not exists bookings_hold_idx on bookings (hold_until) where hold_until is not null;

-- 2. Betalingen van gasten (één rij per poging; bedragen incl. alles)
create table if not exists gast_betalingen (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings (id) on delete cascade,
  house_id uuid not null references houses (id) on delete cascade,
  soort text not null check (soort in ('aanbetaling', 'rest', 'volledig')),
  bedrag numeric(10, 2) not null check (bedrag > 0),
  betaalwijze text not null check (betaalwijze in ('online', 'overboeking')),
  status text not null default 'open' check (status in ('open', 'betaald', 'mislukt')),
  dienst text,                                            -- stripe; leeg bij overboeking
  sessie_id text unique,                                  -- betaalsessie bij de dienst
  betaling_id text,                                       -- betaling bij de dienst (voor terugbetalen)
  terugbetaald numeric(10, 2) not null default 0,
  betaald_at timestamptz,
  created_at timestamptz not null default now()
);
create index if not exists gast_betalingen_booking_idx on gast_betalingen (booking_id);
alter table gast_betalingen enable row level security;
drop policy if exists gast_betalingen_staff on gast_betalingen;
create policy gast_betalingen_staff on gast_betalingen for select using (is_staff());
drop policy if exists gast_betalingen_klant on gast_betalingen;
create policy gast_betalingen_klant on gast_betalingen for select using (is_eigen_huis(house_id));

-- 3. Instellingen per huis. Niet in houses.content: dat is openbaar, en hier staan rekeningnummer en sleutelcode in.
create table if not exists boek_instellingen (
  house_id uuid primary key references houses (id) on delete cascade,
  online_aan boolean not null default false,
  betaalwijze text not null default 'overboeking' check (betaalwijze in ('online', 'overboeking')),
  aanbetaling_pct int not null default 30 check (aanbetaling_pct between 10 and 100),
  rest_dagen int not null default 42 check (rest_dagen between 1 and 180),       -- rest betaald, dagen vóór aankomst
  annuleren_dagen int check (annuleren_dagen between 0 and 365),                  -- leeg = geen gratis annulering
  inchecken text not null default '16:00',
  uitchecken text not null default '10:00',
  borg numeric(10, 2) check (borg >= 0),
  iban text,
  iban_naam text,
  contact_email text,
  contact_telefoon text,
  adres text,
  aankomst jsonb not null default '{}',                                           -- {nl, en, de}: route, sleutel, wifi
  aankomst_dagen int not null default 7 check (aankomst_dagen between 1 and 30),  -- aankomstmail, dagen vóór aankomst
  updated_at timestamptz not null default now()
);
alter table boek_instellingen enable row level security;
drop policy if exists boek_instellingen_staff on boek_instellingen;
create policy boek_instellingen_staff on boek_instellingen for all using (is_staff());
drop policy if exists boek_instellingen_klant on boek_instellingen;
create policy boek_instellingen_klant on boek_instellingen for all using (is_eigen_huis(house_id)) with check (is_eigen_huis(house_id));

-- 4. Betaalaccount per eigenaar. Geen sleutels: alleen het accountnummer bij de dienst en de laatst bekende stand.
-- Alleen de edge function (service role) komt hierbij.
create table if not exists betaal_koppelingen (
  owner_id uuid primary key references owners (id) on delete cascade,
  dienst text not null default 'stripe' check (dienst in ('stripe')),
  account_id text not null unique,
  is_test boolean not null default false,
  kan_ontvangen boolean not null default false,
  methoden text[] not null default '{}',                  -- wat gasten kunnen gebruiken: card, ideal, bancontact
  te_doen int not null default 0,                         -- aantal gegevens dat de dienst nog wil hebben
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table betaal_koppelingen enable row level security;

-- 5. Verstuurde gastmails: elke soort hooguit één keer per boeking.
create table if not exists gast_mails (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references bookings (id) on delete cascade,
  soort text not null,
  aan text not null,
  provider_id text,
  created_at timestamptz not null default now(),
  unique (booking_id, soort)
);
alter table gast_mails enable row level security;
drop policy if exists gast_mails_staff on gast_mails;
create policy gast_mails_staff on gast_mails for select using (is_staff());
drop policy if exists gast_mails_klant on gast_mails;
create policy gast_mails_klant on gast_mails for select using (
  exists (select 1 from bookings b where b.id = booking_id and is_eigen_huis(b.house_id)));

-- 6. Is een periode bezet? Eenheden die een fysiek deel delen sluiten elkaar uit; zonder eenheid = hele huis.
create or replace function periode_bezet(p_house uuid, p_unit uuid, p_van date, p_tot date, p_behalve uuid default null)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from bookings b left join house_units bu on bu.id = b.unit_id
     where b.house_id = p_house and b.status <> 'geannuleerd' and b.id is distinct from p_behalve
       and (b.hold_until is null or b.hold_until > now())
       and b.arrival < p_tot and b.departure > p_van
       and coalesce(p_unit is null or bu.id is null or bu.parts && (select parts from house_units where id = p_unit), true));
$$;
revoke execute on function periode_bezet(uuid, uuid, date, date, uuid) from public, anon, authenticated;

-- Boeking plaatsen: één tegelijk per huis (advisory lock), zodat twee gasten nooit dezelfde week krijgen.
create or replace function siteboeking_plaatsen(p jsonb) returns bookings
language plpgsql security definer set search_path = public as $$
declare
  r bookings;
  h uuid := (p ->> 'house_id')::uuid;
begin
  perform pg_advisory_xact_lock(hashtextextended('boeking:' || h::text, 0));
  if periode_bezet(h, (p ->> 'unit_id')::uuid, (p ->> 'arrival')::date, (p ->> 'departure')::date) then
    raise exception 'BEZET';
  end if;
  insert into bookings (house_id, unit_id, source, status, arrival, departure, adults, children, amount, currency,
      guest_name, guest_email, guest_phone, guest_country, notes, nummer, token, hold_until, lang, regels,
      aanbetaling, rest_voor, betaalwijze, betaalstatus, aankomsttijd, voorwaarden, is_test)
  select x.house_id, x.unit_id, 'site', 'nieuw', x.arrival, x.departure, x.adults, x.children, x.amount, 'EUR',
      x.guest_name, x.guest_email, x.guest_phone, x.guest_country, x.notes, x.nummer, x.token, x.hold_until, x.lang, x.regels,
      x.aanbetaling, x.rest_voor, x.betaalwijze, 'open', x.aankomsttijd, x.voorwaarden, coalesce(x.is_test, false)
    from jsonb_populate_record(null::bookings, p) x
  returning * into r;
  return r;
end;
$$;
revoke execute on function siteboeking_plaatsen(jsonb) from public, anon, authenticated;

-- Hold definitief maken na betaling. Was de hold al verlopen, dan alleen als de periode nog vrij is;
-- anders conflict = true (gast heeft betaald, eigenaar moet contact opnemen).
create or replace function siteboeking_bevestigen(p_id uuid) returns bookings
language plpgsql security definer set search_path = public as $$
declare r bookings;
begin
  select * into r from bookings where id = p_id;
  if not found then raise exception 'Boeking niet gevonden'; end if;
  perform pg_advisory_xact_lock(hashtextextended('boeking:' || r.house_id::text, 0));
  select * into r from bookings where id = p_id for update;
  if r.hold_until is null then return r; end if;
  if periode_bezet(r.house_id, r.unit_id, r.arrival, r.departure, r.id) then
    update bookings set conflict = true, status = 'geannuleerd', updated_at = now() where id = p_id returning * into r;
  else
    update bookings set hold_until = null, status = 'nieuw', updated_at = now() where id = p_id returning * into r;
  end if;
  return r;
end;
$$;
revoke execute on function siteboeking_bevestigen(uuid) from public, anon, authenticated;

-- Hold verlengen voor een nieuwe betaalpoging; geeft false als de periode niet meer vrij is.
create or replace function siteboeking_verlengen(p_id uuid, p_tot timestamptz) returns boolean
language plpgsql security definer set search_path = public as $$
declare r bookings;
begin
  select * into r from bookings where id = p_id;
  if not found then return false; end if;
  perform pg_advisory_xact_lock(hashtextextended('boeking:' || r.house_id::text, 0));
  select * into r from bookings where id = p_id for update;
  if r.hold_until is null or r.conflict then return false; end if;
  if periode_bezet(r.house_id, r.unit_id, r.arrival, r.departure, r.id) then return false; end if;
  update bookings set hold_until = p_tot, status = 'nieuw', updated_at = now() where id = p_id;
  return true;
end;
$$;
revoke execute on function siteboeking_verlengen(uuid, timestamptz) from public, anon, authenticated;

-- Verlopen holds loslaten (elke 5 minuten via pg_cron, en dagelijks door de edge function).
create or replace function siteboekingen_opruimen() returns int
language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update bookings set status = 'geannuleerd', updated_at = now()
   where source = 'site' and status <> 'geannuleerd' and hold_until < now();
  get diagnostics n = row_count;
  return n;
end;
$$;
revoke execute on function siteboekingen_opruimen() from public, anon, authenticated;
do $$
begin
  create extension if not exists pg_cron;
  perform cron.schedule('siteboekingen-opruimen', '*/5 * * * *', 'select public.siteboekingen_opruimen()');
exception when others then
  raise notice 'pg_cron niet beschikbaar: % (de dagelijkse run ruimt dan op)', sqlerrm;
end $$;

-- 7. Kan een gast nu online boeken bij dit huis?
create or replace function online_boeken_open(p_house uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from houses h join owners o on o.id = h.owner_id join boek_instellingen i on i.house_id = h.id
     left join betaal_koppelingen k on k.owner_id = h.owner_id and k.is_test = o.is_test
     where h.id = p_house and h.site_status = 'live' and i.online_aan
       and case i.betaalwijze when 'overboeking' then coalesce(i.iban, '') <> '' and coalesce(i.iban_naam, '') <> ''
                              else coalesce(k.kan_ontvangen, false) end);
$$;
revoke execute on function online_boeken_open(uuid) from public, anon;
grant execute on function online_boeken_open(uuid) to authenticated;

-- 8. Openbaar, voor de klantsite: regels en bezette periodes, zonder gastgegevens.
create or replace function boek_info(p_slug text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'open', online_boeken_open(h.id),
    'test', o.is_test,
    'betaalwijze', i.betaalwijze,
    'methoden', (select k.methoden from betaal_koppelingen k where k.owner_id = h.owner_id), 'aanbetaling_pct', i.aanbetaling_pct, 'rest_dagen', i.rest_dagen,
    'annuleren_dagen', i.annuleren_dagen, 'inchecken', i.inchecken, 'uitchecken', i.uitchecken, 'borg', i.borg,
    'units', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'title', u.title, 'parts', u.parts, 'max', u.max_guests,
                'pct', u.price_pct, 'min', u.min_nights) order by u.sort) from house_units u where u.house_id = h.id and u.active), '[]'),
    'bezet', coalesce((select jsonb_agg(jsonb_build_object('unit_id', q.unit_id, 'van', lower(r), 'tot', upper(r)) order by lower(r))
                from (select b.unit_id, range_agg(daterange(b.arrival, b.departure)) rs from bookings b
                       where b.house_id = h.id and b.status <> 'geannuleerd' and b.departure > current_date
                         and (b.hold_until is null or b.hold_until > now()) group by b.unit_id) q, unnest(q.rs) r), '[]'))
    from houses h join owners o on o.id = h.owner_id left join boek_instellingen i on i.house_id = h.id
   where h.slug = lower(p_slug) and h.site_status in ('live', 'gepauzeerd');
$$;
revoke execute on function boek_info(text) from public;
grant execute on function boek_info(text) to anon, authenticated;

-- 9. CRM-tijdlijn: een hold is nog geen boeking; pas melden als hij definitief is.
create or replace function bookings_tijdlijn() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if new.source = 'blokkade' or new.hold_until is not null then return new; end if;
  if tg_op = 'UPDATE' and new.status is not distinct from old.status and old.hold_until is null then return new; end if;
  select owner_id into o from houses where id = new.house_id;
  insert into events (owner_id, kind, data) values (o, 'boeking', jsonb_build_object(
    'status', new.status, 'via', coalesce(new.ota_name, new.source), 'aankomst', new.arrival, 'vertrek', new.departure,
    'bedrag', new.amount));
  return new;
end;
$$;

-- 10. Rekeningnummer controleren (mod 97), zodat een tikfout nooit bij gasten terechtkomt.
create or replace function iban_geldig(p text) returns boolean
language plpgsql immutable set search_path = public as $$
declare s text := upper(regexp_replace(coalesce(p, ''), '\s', '', 'g')); n text := ''; c text;
begin
  if s = '' then return true; end if;
  if s !~ '^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$' then return false; end if;
  foreach c in array string_to_array(substr(s, 5) || substr(s, 1, 4), null) loop
    n := n || case when c ~ '[A-Z]' then (ascii(c) - 55)::text else c end;
  end loop;
  return n::numeric % 97 = 1;
end;
$$;
alter table boek_instellingen drop constraint if exists boek_instellingen_iban;
alter table boek_instellingen add constraint boek_instellingen_iban check (iban_geldig(iban));

-- 11. Onboardingstap 'betalingen' vanzelf afvinken als de eigenaar online boeken compleet aanzet.
create or replace function boek_instellingen_stap() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  new.updated_at := now();
  if new.online_aan then
    select owner_id into o from houses where id = new.house_id;
    if (new.betaalwijze = 'overboeking' and coalesce(new.iban, '') <> '' and coalesce(new.iban_naam, '') <> '')
       or (new.betaalwijze = 'online' and exists (select 1 from betaal_koppelingen where owner_id = o and kan_ontvangen)) then
      update onboarding_steps set status = 'klaar' where owner_id = o and step = 'betalingen' and status not in ('klaar', 'overgeslagen');
    end if;
  end if;
  return new;
end;
$$;
revoke execute on function boek_instellingen_stap() from public, anon, authenticated;
drop trigger if exists boek_instellingen_stap on boek_instellingen;
create trigger boek_instellingen_stap before insert or update on boek_instellingen for each row execute function boek_instellingen_stap();
update onboarding_steps set title = 'Betalen door gasten geregeld (online of per overboeking)' where step = 'betalingen' and status = 'open';
