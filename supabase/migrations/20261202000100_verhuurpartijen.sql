-- Verhuurpartijen: bemiddelaars en kleine verhuursites die in de zoekresultaten opduiken.
-- Geen lead, maar wel interessant om woningen van klanten bij aan te melden.
-- Een domein hier wordt in de leadgenerator niet meer als lead getoond.

create table if not exists rental_agencies (
  id uuid primary key default gen_random_uuid(),
  domain text not null unique,          -- bijv. alpenchalets.at (zonder www)
  name text,
  url text,
  country text,
  region text,
  notes text,
  added_by uuid references profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table rental_agencies enable row level security;
create policy rental_agencies_staff on rental_agencies for all using (is_staff()) with check (is_staff());
