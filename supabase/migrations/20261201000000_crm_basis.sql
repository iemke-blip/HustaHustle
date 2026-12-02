-- CRM-basis voor hustahustle
-- Ontwerp: https://claude.ai/artifact/JxNA5CC7vBF9J39kYVQexM
-- Elke eigenaar (lead of klant) heeft een tijdlijn in `events`. Die tabel is
-- alleen aan te vullen, niet te wijzigen of te wissen (append-only log).

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Keuzelijsten
-- ---------------------------------------------------------------------------

create type app_role as enum ('beheerder', 'verkoper', 'support', 'klant');

create type owner_status as enum (
  'gevonden', 'benaderd', 'preview_bekeken', 'gesprek', 'aanbod',
  'gekocht', 'intake', 'live', 'achterstand', 'offline', 'opgezegd',
  'afgemeld', 'geen_reactie'
);

create type interest_level as enum ('geen', 'lauw', 'warm', 'heet');

create type lead_source as enum (
  'google', 'marktplaats', 'verhuursite', 'facebook', 'partner', 'aanvraagpagina', 'anders'
);

create type contact_channel as enum ('brief', 'contactformulier', 'mail', 'telefoon', 'videogesprek');

create type appointment_kind as enum ('kennismaking', 'intake', 'upsell', 'support');

-- ---------------------------------------------------------------------------
-- Gebruikers en rollen
-- ---------------------------------------------------------------------------

create table profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  role app_role not null default 'verkoper',
  created_at timestamptz not null default now()
);

create or replace function current_role_name() returns app_role
language sql stable security definer set search_path = public as $$
  select role from profiles where id = auth.uid()
$$;

create or replace function is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select coalesce(current_role_name() in ('beheerder', 'verkoper', 'support'), false)
$$;

-- ---------------------------------------------------------------------------
-- Eigenaren (leads en klanten) en huizen
-- ---------------------------------------------------------------------------

create table owners (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text,
  phone text,
  phone_is_business boolean not null default false,   -- besluit 4B: alleen bellen met zakelijk nummer
  status owner_status not null default 'gevonden',
  interest interest_level not null default 'geen',
  source lead_source not null,
  source_url text,                                     -- waar contactgegevens gevonden zijn
  country text,
  region text,
  assigned_to uuid references profiles (id),           -- besluit 6: later freelance verkopers
  consent_at timestamptz,                              -- toestemming voor mail, indien gegeven
  customer_user_id uuid references auth.users (id),    -- klantaccount na aankoop
  delete_after date,                                   -- besluit 12A: 60 dagen zonder reactie
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index owners_status_idx on owners (status);
create index owners_assigned_idx on owners (assigned_to);
create index owners_region_idx on owners (country, region);

create table houses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  name text,
  country text,
  region text,
  address text,
  existing_site_url text,
  listing_urls text[] not null default '{}',           -- bijv. Marktplaats, verhuursites
  sleeps int,
  created_at timestamptz not null default now()
);

-- Dubbele leads herkennen: zelfde site of zelfde e-mail
create unique index houses_existing_site_uniq on houses (lower(existing_site_url)) where existing_site_url is not null;
create unique index owners_email_uniq on owners (lower(email)) where email is not null;

-- Prijsreferentie: 3 tot 5 vergelijkbare huizen in de buurt
create table price_references (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  name text not null,
  booking_url text not null,
  sleeps int,
  price_high_season numeric(10, 2),
  price_low_season numeric(10, 2),
  checked_on date not null default current_date
);

-- Blokkadelijst: wie afmeldt of nee zegt, wordt nooit meer benaderd.
-- Bewust zonder koppeling aan owners, zodat het blijft staan als de lead gewist is.
create table suppression_list (
  id uuid primary key default gen_random_uuid(),
  email text,
  phone text,
  site_url text,
  reason text not null,
  created_at timestamptz not null default now(),
  check (email is not null or phone is not null or site_url is not null)
);

-- ---------------------------------------------------------------------------
-- Previews (oud/nieuw) en bezoeken
-- ---------------------------------------------------------------------------

create table previews (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  token text not null unique default encode(gen_random_bytes(12), 'hex'),
  expires_at timestamptz not null default now() + interval '30 days',
  created_at timestamptz not null default now()
);

create table preview_views (
  id bigint generated always as identity primary key,
  preview_id uuid not null references previews (id) on delete cascade,
  version text not null check (version in ('oud', 'nieuw', 'aanbod')),
  seconds int,
  viewed_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Contact: mailreeks, brieven, telefoon, afspraken
-- ---------------------------------------------------------------------------

create table sequence_enrollments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  current_step char(1) not null default 'A' check (current_step in ('A', 'B', 'C', 'D')),
  next_send_at timestamptz,
  stopped_at timestamptz,
  stop_reason text
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  channel contact_channel not null,
  sequence_step char(1) check (sequence_step in ('A', 'B', 'C', 'D')),
  subject text,
  body text,
  sent_by uuid references profiles (id),
  sent_at timestamptz not null default now(),
  delivered_at timestamptz,
  replied_at timestamptz
);

create table appointments (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  kind appointment_kind not null,
  starts_at timestamptz not null,
  with_user uuid references profiles (id),
  outcome text check (outcome in ('gepland', 'verzet', 'gehouden', 'gemist')) default 'gepland'
);

-- ---------------------------------------------------------------------------
-- Aanbod, overeenkomst, orders, facturen
-- ---------------------------------------------------------------------------

create table agreements (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  package text not null,
  setup_price numeric(10, 2) not null,
  monthly_price numeric(10, 2) not null,
  terms_version text not null,
  sent_at timestamptz,
  accepted_at timestamptz,
  accepted_ip inet
);

create table invoices (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  number text unique,
  amount numeric(10, 2) not null,
  mollie_payment_id text,
  moneybird_id text,
  status text not null check (status in ('open', 'betaald', 'mislukt', 'storno')) default 'open',
  pdf_path text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Taken en notities
-- ---------------------------------------------------------------------------

create table tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references owners (id) on delete cascade,
  title text not null,
  due_at timestamptz,
  assigned_to uuid references profiles (id),
  done_at timestamptz,
  created_at timestamptz not null default now()
);

create table notes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  body text not null,
  author uuid references profiles (id),
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Tijdlijn / auditlog (append-only)
-- ---------------------------------------------------------------------------

create table events (
  id bigint generated always as identity primary key,
  owner_id uuid references owners (id) on delete set null,
  actor uuid references auth.users (id),
  kind text not null,              -- bijv. 'status', 'mail_verstuurd', 'preview_bekeken', 'factuur_betaald'
  data jsonb not null default '{}',
  created_at timestamptz not null default now()
);

create index events_owner_idx on events (owner_id, created_at desc);

create or replace function events_block_changes() returns trigger
language plpgsql as $$
begin
  raise exception 'events is append-only';
end $$;

create trigger events_no_update before update or delete on events
for each row execute function events_block_changes();

-- Statuswijziging automatisch in de tijdlijn
create or replace function owners_log_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status then
    insert into events (owner_id, actor, kind, data)
    values (new.id, auth.uid(), 'status', jsonb_build_object('van', old.status, 'naar', new.status));
  end if;
  new.updated_at := now();
  return new;
end $$;

create trigger owners_status_log before update on owners
for each row execute function owners_log_status();

-- ---------------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------------

alter table profiles enable row level security;
alter table owners enable row level security;
alter table houses enable row level security;
alter table price_references enable row level security;
alter table suppression_list enable row level security;
alter table previews enable row level security;
alter table preview_views enable row level security;
alter table sequence_enrollments enable row level security;
alter table contacts enable row level security;
alter table appointments enable row level security;
alter table agreements enable row level security;
alter table invoices enable row level security;
alter table tasks enable row level security;
alter table notes enable row level security;
alter table events enable row level security;

-- Eigen profiel lezen; beheerder beheert alle profielen
create policy profiles_self on profiles for select using (id = auth.uid() or current_role_name() = 'beheerder');
create policy profiles_admin on profiles for all using (current_role_name() = 'beheerder');

-- Medewerkers werken met eigenaren; een verkoper ziet alleen eigen of niet-toegewezen leads
create policy owners_staff on owners for all using (
  current_role_name() in ('beheerder', 'support')
  or (current_role_name() = 'verkoper' and (assigned_to is null or assigned_to = auth.uid()))
);
-- Klant ziet alleen het eigen record
create policy owners_customer on owners for select using (customer_user_id = auth.uid());

-- Onderliggende tabellen: medewerkers alles; klant leest wat bij het eigen record hoort
create policy houses_staff on houses for all using (is_staff());
create policy houses_customer on houses for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);
create policy price_references_staff on price_references for all using (is_staff());
create policy suppression_staff on suppression_list for all using (is_staff());
create policy previews_staff on previews for all using (is_staff());
create policy preview_views_staff on preview_views for select using (is_staff());
create policy sequence_staff on sequence_enrollments for all using (is_staff());
create policy contacts_staff on contacts for all using (is_staff());
create policy appointments_staff on appointments for all using (is_staff());
create policy agreements_staff on agreements for all using (is_staff());
create policy agreements_customer on agreements for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);
create policy invoices_staff on invoices for all using (is_staff());
create policy invoices_customer on invoices for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);
create policy tasks_staff on tasks for all using (is_staff());
create policy notes_staff on notes for all using (is_staff());
create policy events_staff_read on events for select using (is_staff());
create policy events_staff_insert on events for insert with check (is_staff());

-- Previewbezoeken worden geregistreerd door een server-functie met de service-sleutel,
-- niet door anonieme bezoekers rechtstreeks.
