-- Gasteninbox (Iemke 15 dec): berichten en reviews van Airbnb, Booking.com en Expedia via Channex
-- ("Messaging & Reviews"-app, $0,50 per eenheid per maand). De edge function channex schrijft deze
-- tabellen (webhook + verversen); eigenaren lezen alleen hun eigen huis, versturen gaat via de functie.

create table if not exists gast_gesprekken (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  channex_thread_id text not null unique,
  channex_booking_id text,              -- leeg bij een Airbnb-vraag zonder boeking
  provider text,                        -- Airbnb, BookingCom, Expedia
  titel text,                           -- meestal de naam van de gast
  laatste_bericht text,
  laatste_afzender text,
  laatste_at timestamptz,
  ongelezen int not null default 0,
  gesloten boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists gast_gesprekken_huis on gast_gesprekken (house_id, laatste_at desc);

create table if not exists gast_berichten (
  id uuid primary key default gen_random_uuid(),
  gesprek_id uuid not null references gast_gesprekken (id) on delete cascade,
  channex_message_id text unique,
  afzender text not null check (afzender in ('gast', 'eigenaar', 'systeem')),
  tekst text,
  bijlagen jsonb not null default '[]',
  status text not null default 'ok' check (status in ('ok', 'mislukt')),
  verstuurd_door uuid references auth.users (id),
  verzonden_at timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists gast_berichten_gesprek on gast_berichten (gesprek_id, verzonden_at);

-- Reviews van de platforms (los van gastenreviews: die staan op de eigen site).
create table if not exists platform_reviews (
  id uuid primary key default gen_random_uuid(),
  house_id uuid not null references houses (id) on delete cascade,
  channex_review_id text not null unique,
  channex_booking_id text,
  ota text,
  gast_naam text,
  score numeric,                        -- 0 tot 10
  inhoud text,
  antwoord text,
  beantwoord boolean not null default false,
  antwoord_fout text,
  verborgen boolean not null default false,  -- Airbnb: pas zichtbaar als de eigenaar de gast ook beoordeelt
  verloopt_at timestamptz,
  ontvangen_at timestamptz,
  raw jsonb,
  updated_at timestamptz not null default now()
);
create index if not exists platform_reviews_huis on platform_reviews (house_id, ontvangen_at desc);

alter table gast_gesprekken enable row level security;
alter table gast_berichten enable row level security;
alter table platform_reviews enable row level security;

drop policy if exists gast_gesprekken_staff on gast_gesprekken;
create policy gast_gesprekken_staff on gast_gesprekken for all using (is_staff()) with check (is_staff());
drop policy if exists gast_gesprekken_eigenaar on gast_gesprekken;
create policy gast_gesprekken_eigenaar on gast_gesprekken for select using (is_eigen_huis(house_id));

drop policy if exists gast_berichten_staff on gast_berichten;
create policy gast_berichten_staff on gast_berichten for all using (is_staff()) with check (is_staff());
drop policy if exists gast_berichten_eigenaar on gast_berichten;
create policy gast_berichten_eigenaar on gast_berichten for select
  using (exists (select 1 from gast_gesprekken g where g.id = gesprek_id and is_eigen_huis(g.house_id)));

drop policy if exists platform_reviews_staff on platform_reviews;
create policy platform_reviews_staff on platform_reviews for all using (is_staff()) with check (is_staff());
drop policy if exists platform_reviews_eigenaar on platform_reviews;
create policy platform_reviews_eigenaar on platform_reviews for select using (is_eigen_huis(house_id));
