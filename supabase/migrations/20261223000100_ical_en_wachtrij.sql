-- Agenda koppelen (Iemke 23 dec):
-- 1. iCal (Basis-pakket): per eenheid een exportlink voor Airbnb, Booking.com en Vrbo/Expedia, en
--    importlinks van die platforms. Geïmporteerde blokken staan als source 'ical' in bookings, zodat
--    de agenda, de eigen site en Channex er vanzelf rekening mee houden.
-- 2. Channex (Plus): wijzigingen in prijzen, eenheden en boekingen zet een trigger in een wachtrij;
--    pg_net roept direct de channex-functie aan, die alleen de gewijzigde dagen verstuurt.
--    pg_cron vangt gemiste aanroepen op en haalt iCal-agenda's elk kwartier op.
-- Het gedeelde geheim staat in Vault als 'huusta_intern' (zet scripts/supabase-deploy.sh).

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- ---------------------------------------------------------------------------
-- iCal
-- ---------------------------------------------------------------------------
alter table bookings drop constraint if exists bookings_source_check;
alter table bookings add constraint bookings_source_check
  check (source in ('channex', 'site', 'handmatig', 'blokkade', 'ical'));

create table if not exists ical_feeds (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  unit_id uuid references house_units (id) on delete cascade,  -- leeg = hele huis
  platform text not null default 'Airbnb',                     -- Airbnb, Booking.com, Vrbo, Overig
  url text not null check (url ~* '^https://'),
  actief boolean not null default true,
  opgehaald_at timestamptz,
  fout text,
  aantal int,
  created_at timestamptz not null default now()
);
create index if not exists ical_feeds_huis on ical_feeds (house_id);

alter table bookings add column if not exists ical_feed_id uuid references ical_feeds (id) on delete cascade;
alter table bookings add column if not exists ical_uid text;
create unique index if not exists bookings_ical_uniq on bookings (ical_feed_id, ical_uid);

-- Herstel: upsert op (channex_booking_id, room_idx) werkt niet met een gedeeltelijke index
-- ("no unique or exclusion constraint matching the ON CONFLICT specification"). Lege waarden
-- tellen in een unieke index als verschillend, dus de voorwaarde is niet nodig.
drop index if exists bookings_channex_uniq;
create unique index if not exists bookings_channex_uniq on bookings (channex_booking_id, room_idx);

-- Geheime exportsleutel per eenheid (in de link die de eigenaar bij Airbnb/Booking plakt).
alter table house_units add column if not exists ical_token text unique default replace(gen_random_uuid()::text, '-', '');
update house_units set ical_token = replace(gen_random_uuid()::text, '-', '') where ical_token is null;

alter table ical_feeds enable row level security;
drop policy if exists ical_feeds_staff on ical_feeds;
create policy ical_feeds_staff on ical_feeds for all using (is_staff()) with check (is_staff());
drop policy if exists ical_feeds_eigenaar on ical_feeds;
create policy ical_feeds_eigenaar on ical_feeds for all using (is_eigen_huis(house_id)) with check (is_eigen_huis(house_id));

-- ---------------------------------------------------------------------------
-- Channex: laatst verstuurde waarden (voor alleen-wijzigingen) en de wachtrij
-- ---------------------------------------------------------------------------
create table if not exists channex_ari (
  house_id uuid not null references houses (id) on delete cascade,
  soort text not null check (soort in ('beschikbaarheid', 'tarief')),
  sleutel text not null,               -- room_type_id of rate_plan_id
  waarden jsonb not null default '{}', -- { "2027-03-01": ... }
  updated_at timestamptz not null default now(),
  primary key (house_id, soort, sleutel)
);
alter table channex_ari enable row level security;
drop policy if exists channex_ari_staff on channex_ari;
create policy channex_ari_staff on channex_ari for select using (is_staff());

create table if not exists channex_wachtrij (
  id bigint generated always as identity primary key,
  house_id uuid not null references houses (id) on delete cascade,
  reden text not null,
  created_at timestamptz not null default now(),
  verwerkt_at timestamptz,
  pogingen int not null default 0,
  fout text
);
create index if not exists channex_wachtrij_open on channex_wachtrij (house_id) where verwerkt_at is null;
alter table channex_wachtrij enable row level security;
drop policy if exists channex_wachtrij_staff on channex_wachtrij;
create policy channex_wachtrij_staff on channex_wachtrij for select using (is_staff());

-- Interne aanroep van een edge function (zonder te wachten op het antwoord).
create or replace function huusta_roep(p_functie text, p_body jsonb) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare geheim text;
begin
  select decrypted_secret into geheim from vault.decrypted_secrets where name = 'huusta_intern';
  if geheim is null then return; end if;  -- nog niet ingesteld: pg_cron pakt het later op
  perform net.http_post(
    url := 'https://vnkqiorzrawvhysrbkmj.supabase.co/functions/v1/' || p_functie,
    body := p_body,
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-huusta-secret', geheim),
    timeout_milliseconds := 60000);
exception when others then
  raise warning 'huusta_roep %: %', p_functie, sqlerrm;  -- een mislukte aanroep mag het opslaan nooit tegenhouden
end;
$$;
revoke execute on function huusta_roep(text, jsonb) from public, anon, authenticated;

create or replace function channex_inplannen(p_house_id uuid, p_reden text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_house_id is null then return; end if;
  if not exists (select 1 from houses where id = p_house_id and channex_property_id is not null) then return; end if;
  -- Al een open taak voor dit huis van de laatste minuut: die neemt deze wijziging mee.
  if exists (select 1 from channex_wachtrij where house_id = p_house_id and verwerkt_at is null
             and created_at > now() - interval '1 minute') then return; end if;
  insert into channex_wachtrij (house_id, reden) values (p_house_id, p_reden);
  perform huusta_roep('channex', jsonb_build_object('actie', 'wachtrij'));
end;
$$;
revoke execute on function channex_inplannen(uuid, text) from public, anon, authenticated;

create or replace function channex_trigger_huis() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.content->'pricing' is distinct from old.content->'pricing' then
    perform channex_inplannen(new.id, 'prijzen gewijzigd');
  end if;
  return new;
end;
$$;
drop trigger if exists channex_huis on houses;
create trigger channex_huis after update of content on houses for each row execute function channex_trigger_huis();

create or replace function channex_trigger_rij() returns trigger
language plpgsql security definer set search_path = public as $$
declare h uuid := coalesce(new.house_id, old.house_id);
begin
  perform channex_inplannen(h, tg_table_name || ' ' || lower(tg_op));
  return coalesce(new, old);
end;
$$;
drop trigger if exists channex_boeking on bookings;
create trigger channex_boeking after insert or update or delete on bookings for each row execute function channex_trigger_rij();
drop trigger if exists channex_eenheid on house_units;
create trigger channex_eenheid after insert or update of price_pct, min_nights, active, parts or delete on house_units
  for each row execute function channex_trigger_rij();

-- ---------------------------------------------------------------------------
-- Vaste taken
-- ---------------------------------------------------------------------------
select cron.schedule('channex-wachtrij', '*/5 * * * *', $$
  select huusta_roep('channex', '{"actie":"wachtrij"}'::jsonb)
   where exists (select 1 from channex_wachtrij where verwerkt_at is null and pogingen < 10)
$$);
select cron.schedule('ical-ophalen', '*/15 * * * *', $$
  select huusta_roep('ical', '{"actie":"ophalen"}'::jsonb)
   where exists (select 1 from ical_feeds where actief)
$$);
