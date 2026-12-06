-- Channex-koppeling (channel manager): Airbnb, Booking.com en de eigen site in één kalender.
-- Huusta heeft één Channex-account. Elk huis wordt daar een "property"; elke verhuurbare eenheid
-- (appartement, combinatie of het hele huis) een room type met één rate plan.
-- Prijzen en beschikbaarheid gaan van Huusta naar Channex (edge function channex);
-- boekingen komen via een webhook van Channex terug in de tabel bookings.

-- 1. Koppeling per huis
alter table houses
  add column if not exists channex_property_id text,
  add column if not exists channex_synced_at timestamptz,
  add column if not exists channex_error text;
create unique index if not exists houses_channex_property_uniq on houses (channex_property_id) where channex_property_id is not null;

-- 2. Verhuurbare eenheden. parts = de fysieke delen die de eenheid gebruikt; twee eenheden die
--    een deel delen kunnen niet tegelijk verhuurd worden (bijv. "boven klein" en "boven samen").
--    Zonder eenheden maakt de koppeling er één aan: het hele huis.
create table if not exists house_units (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  title text not null,
  max_guests int not null default 2 check (max_guests between 1 and 50),
  parts text[] not null default '{huis}',
  price_pct numeric(6, 2) not null default 100 check (price_pct > 0),  -- % van de huisprijs uit content.pricing
  min_nights int check (min_nights is null or min_nights >= 1),        -- leeg = volgens de prijsregels
  sort int not null default 0,
  active boolean not null default true,
  channex_room_type_id text,
  channex_rate_plan_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists house_units_house_idx on house_units (house_id, sort);

-- 3. Boekingen en blokkades. Eén rij per geboekte eenheid; een Channex-boeking met twee kamers
--    wordt twee rijen (room_idx 0 en 1).
create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  unit_id uuid references house_units (id) on delete set null,          -- leeg = hele huis
  source text not null default 'channex' check (source in ('channex', 'site', 'handmatig', 'blokkade')),
  status text not null default 'nieuw' check (status in ('nieuw', 'gewijzigd', 'geannuleerd')),
  arrival date not null,
  departure date not null check (departure > arrival),
  adults int, children int, infants int,
  amount numeric(10, 2),
  currency text,
  ota_name text,
  ota_code text,
  guest_name text,
  guest_email text,
  guest_phone text,
  guest_country text,
  notes text,
  channex_booking_id text,
  channex_revision_id text,
  room_idx int not null default 0,
  raw jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create unique index if not exists bookings_channex_uniq on bookings (channex_booking_id, room_idx) where channex_booking_id is not null;
create index if not exists bookings_house_idx on bookings (house_id, arrival);

-- 4. Logboek van de synchronisatie (voor support en het scherm Kanalen).
create table if not exists channex_log (
  id bigint generated always as identity primary key,
  house_id uuid references houses (id) on delete cascade,
  kind text not null,          -- koppel, sync, boeking, webhook, fout
  ok boolean not null default true,
  message text,
  data jsonb,
  created_at timestamptz not null default now()
);
create index if not exists channex_log_house_idx on channex_log (house_id, created_at desc);

-- 5. Rechten
alter table house_units enable row level security;
alter table bookings enable row level security;
alter table channex_log enable row level security;

create or replace function is_eigen_huis(p_house_id uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from houses h join owners o on o.id = h.owner_id
                  where h.id = p_house_id and o.customer_user_id = auth.uid())
$$;
revoke execute on function is_eigen_huis(uuid) from public, anon;
grant execute on function is_eigen_huis(uuid) to authenticated;

drop policy if exists house_units_staff on house_units;
create policy house_units_staff on house_units for all using (is_staff());
drop policy if exists house_units_customer on house_units;
create policy house_units_customer on house_units for all using (is_eigen_huis(house_id)) with check (is_eigen_huis(house_id));

drop policy if exists bookings_staff on bookings;
create policy bookings_staff on bookings for all using (is_staff());
drop policy if exists bookings_customer_read on bookings;
create policy bookings_customer_read on bookings for select using (is_eigen_huis(house_id));
-- Eigenaar zet zelf blokkades (eigen gebruik, onderhoud); echte boekingen komen van Channex of de site.
drop policy if exists bookings_customer_block on bookings;
create policy bookings_customer_block on bookings for insert with check (is_eigen_huis(house_id) and source = 'blokkade');
drop policy if exists bookings_customer_block_del on bookings;
create policy bookings_customer_block_del on bookings for delete using (is_eigen_huis(house_id) and source = 'blokkade');

drop policy if exists channex_log_staff on channex_log;
create policy channex_log_staff on channex_log for select using (is_staff());
drop policy if exists channex_log_customer on channex_log;
create policy channex_log_customer on channex_log for select using (is_eigen_huis(house_id));

-- Een eigenaar mag de Channex-koppeling van een eenheid niet zelf wijzigen.
create or replace function house_units_bewaking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not is_staff() then
    if tg_op = 'INSERT' then
      new.channex_room_type_id := null; new.channex_rate_plan_id := null;
    else
      new.channex_room_type_id := old.channex_room_type_id; new.channex_rate_plan_id := old.channex_rate_plan_id;
    end if;
  end if;
  new.updated_at := now();
  return new;
end;
$$;
drop trigger if exists house_units_bewaking on house_units;
create trigger house_units_bewaking before insert or update on house_units for each row execute function house_units_bewaking();

-- Nieuwe boeking zichtbaar in de tijdlijn van het CRM.
create or replace function bookings_tijdlijn() returns trigger
language plpgsql security definer set search_path = public as $$
declare o uuid;
begin
  if new.source = 'blokkade' then return new; end if;
  if tg_op = 'UPDATE' and new.status is not distinct from old.status then return new; end if;
  select owner_id into o from houses where id = new.house_id;
  insert into events (owner_id, kind, data) values (o, 'boeking', jsonb_build_object(
    'status', new.status, 'via', coalesce(new.ota_name, new.source), 'aankomst', new.arrival, 'vertrek', new.departure,
    'bedrag', new.amount));
  return new;
end;
$$;
drop trigger if exists bookings_tijdlijn on bookings;
create trigger bookings_tijdlijn after insert or update on bookings for each row execute function bookings_tijdlijn();
