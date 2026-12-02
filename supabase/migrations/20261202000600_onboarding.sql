-- Onboarding: van "ja" tot een live site op <naam>.huusta.com.
-- Per klant een vaste stappenlijst (onboarding_steps), per huis een subdomein (houses.slug)
-- en een sitestatus. De openbare site haalt zijn inhoud op via site_get(slug).

alter table houses
  add column if not exists slug text,
  add column if not exists site_status text not null default 'concept'
    check (site_status in ('concept', 'live', 'gepauzeerd', 'offline')),
  add column if not exists live_at timestamptz,
  add column if not exists custom_domain text;

create unique index if not exists houses_slug_uniq on houses (slug) where slug is not null;
create unique index if not exists houses_custom_domain_uniq on houses (lower(custom_domain)) where custom_domain is not null;

-- Subdomeinen die we zelf gebruiken of willen houden.
create or replace function slug_gereserveerd(p_slug text) returns boolean
language sql immutable set search_path = public as $$
  select p_slug = any (array['www', 'crm', 'mail', 'api', 'app', 'admin', 'beheer', 'eigenaar', 'p', 'voorbeeld',
    'live', 'mijn', 'demo', 'test', 'staging', 'hallo', 'iemke', 'info', 'help', 'support', 'status', 'blog', 'huusta',
    'boeken', 'booking', 'betalen', 'login', 'account', 'static', 'assets', 'cdn', 'email', 'smtp', 'ftp']);
$$;

alter table houses drop constraint if exists houses_slug_format;
alter table houses add constraint houses_slug_format check (
  slug is null or (slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' and slug !~ '--' and not slug_gereserveerd(slug))
);

-- Stappenlijst per klant. wie = wie de stap moet doen; verplicht = nodig voordat de site live mag.
create table if not exists onboarding_steps (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  step text not null,
  sort int not null,
  title text not null,
  wie text not null check (wie in ('huusta', 'eigenaar', 'iemke')),
  verplicht boolean not null default true,
  status text not null default 'open' check (status in ('open', 'bezig', 'wacht_op_klant', 'klaar', 'overgeslagen')),
  notes text,
  due_at timestamptz,
  done_at timestamptz,
  updated_at timestamptz not null default now(),
  unique (owner_id, step)
);
create index if not exists onboarding_steps_owner_idx on onboarding_steps (owner_id, sort);

alter table onboarding_steps enable row level security;
drop policy if exists onboarding_staff on onboarding_steps;
create policy onboarding_staff on onboarding_steps for all using (is_staff());
drop policy if exists onboarding_customer on onboarding_steps;
create policy onboarding_customer on onboarding_steps for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);

-- Statuswijziging van een stap: datum bijhouden en in de tijdlijn zetten.
create or replace function onboarding_steps_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  new.updated_at := now();
  if new.status is distinct from old.status then
    new.done_at := case when new.status in ('klaar', 'overgeslagen') then coalesce(new.done_at, now()) else null end;
    insert into events (owner_id, actor, kind, data)
      values (new.owner_id, auth.uid(), 'onboarding_stap', jsonb_build_object('stap', new.step, 'titel', new.title, 'van', old.status, 'naar', new.status));
  end if;
  return new;
end;
$$;
drop trigger if exists onboarding_steps_log on onboarding_steps;
create trigger onboarding_steps_log before update on onboarding_steps
for each row execute function onboarding_steps_log();
revoke execute on function onboarding_steps_log() from public, anon, authenticated;

-- Start de onboarding voor een klant die "ja" heeft gezegd. Idempotent: bestaande stappen blijven staan.
create or replace function onboarding_start(p_owner uuid, p_package text default null)
returns setof onboarding_steps
language plpgsql security invoker set search_path = public as $$
begin
  -- Ingelogde gebruikers moeten medewerker zijn; de agent werkt via de database-rol zonder login.
  if auth.uid() is not null and not is_staff() then raise exception 'Alleen voor medewerkers'; end if;
  insert into onboarding_steps (owner_id, step, sort, title, wie, verplicht)
  select p_owner, s.step, s.sort, s.title, s.wie, s.verplicht
    from (values
      ('akkoord',        10, 'Ja ontvangen en pakket gekozen',                        'huusta',   true),
      ('overeenkomst',   20, 'Overeenkomst digitaal getekend',                        'eigenaar', true),
      ('opzetbetaling',  30, 'Opzetbedrag (of jaarbedrag) betaald',                   'eigenaar', true),
      ('intake_gepland', 40, 'Intakegesprek gepland (video of telefoon)',             'huusta',   true),
      ('intake',         50, 'Intake gehouden: plan, wensen en upsell besproken',     'huusta',   true),
      ('huisnaam',       60, 'Huisnaam en subdomein vastgelegd',                      'huusta',   true),
      ('inhoud',         70, 'Teksten (NL, EN, DE) en foto''s per ruimte compleet',   'huusta',   true),
      ('prijzen',        80, 'Prijzen, eindschoonmaak en toeristenbelasting',         'huusta',   true),
      ('juridisch',      90, 'Registratienummer, huisregels, voorwaarden en privacy', 'eigenaar', true),
      ('betalingen',    100, 'Mollie Connect op naam van de eigenaar gekoppeld',      'eigenaar', true),
      ('kanalen',       110, 'Kalender en kanalen gekoppeld (Channex of iCal)',       'huusta',   true),
      ('eigenaar_login',120, 'Eigenaar heeft een login voor het beheer',              'huusta',   false),
      ('controle',      130, 'Eindcontrole en akkoord van Iemke',                     'iemke',    true),
      ('live',          140, 'Live op naam.huusta.com en eigenaar ingelicht',         'huusta',   true),
      ('eigen_domein',  150, 'Eigen domein gekoppeld (optioneel)',                    'huusta',   false),
      ('nazorg',        160, 'Na een week: check-in en eerste maandrapport gepland',  'huusta',   false)
    ) as s(step, sort, title, wie, verplicht)
  on conflict (owner_id, step) do nothing;

  update owners set status = 'gekocht'
   where id = p_owner and status in ('gevonden', 'benaderd', 'preview_bekeken', 'gesprek', 'aanbod', 'geen_reactie');
  insert into events (owner_id, actor, kind, data)
    values (p_owner, auth.uid(), 'onboarding_gestart', jsonb_build_object('pakket', p_package));

  return query select * from onboarding_steps where owner_id = p_owner order by sort;
end;
$$;
revoke execute on function onboarding_start(uuid, text) from public, anon;
grant execute on function onboarding_start(uuid, text) to authenticated;

-- Is een subdomein nog vrij? (voor de naamgenerator en de agent)
create or replace function slug_vrij(p_slug text, p_house uuid default null) returns boolean
language sql stable security definer set search_path = public as $$
  select p_slug ~ '^[a-z0-9][a-z0-9-]{1,38}[a-z0-9]$' and p_slug !~ '--' and not slug_gereserveerd(p_slug)
     and not exists (select 1 from houses where slug = p_slug and (p_house is null or id <> p_house));
$$;
revoke execute on function slug_vrij(text, uuid) from public, anon;
grant execute on function slug_vrij(text, uuid) to authenticated;

-- Site live zetten: alleen als alle verplichte stappen (behalve 'live') klaar of overgeslagen zijn.
create or replace function site_live_zetten(p_house uuid) returns jsonb
language plpgsql security invoker set search_path = public as $$
declare
  h record;
  open_steps text[];
begin
  -- Ingelogde gebruikers moeten medewerker zijn; de agent werkt via de database-rol zonder login.
  if auth.uid() is not null and not is_staff() then raise exception 'Alleen voor medewerkers'; end if;
  select * into h from houses where id = p_house;
  if not found then raise exception 'Huis niet gevonden'; end if;
  if h.slug is null then raise exception 'Kies eerst een subdomein (huisnaam)'; end if;
  select array_agg(title order by sort) into open_steps
    from onboarding_steps
   where owner_id = h.owner_id and verplicht and step <> 'live' and status not in ('klaar', 'overgeslagen');
  if not exists (select 1 from onboarding_steps where owner_id = h.owner_id) then
    raise exception 'Start eerst de onboarding';
  end if;
  if open_steps is not null then
    raise exception 'Nog niet klaar: %', array_to_string(open_steps, ', ');
  end if;

  update houses set site_status = 'live', live_at = coalesce(live_at, now()) where id = p_house;
  update owners set status = 'live' where id = h.owner_id;
  update onboarding_steps set status = 'klaar' where owner_id = h.owner_id and step = 'live';
  insert into events (owner_id, actor, kind, data)
    values (h.owner_id, auth.uid(), 'site_live', jsonb_build_object('url', 'https://' || h.slug || '.huusta.com'));
  return jsonb_build_object('url', 'https://' || h.slug || '.huusta.com');
end;
$$;
revoke execute on function site_live_zetten(uuid) from public, anon;
grant execute on function site_live_zetten(uuid) to authenticated;

-- Openbare site: inhoud van een huis op subdomein, alleen als de site live of gepauzeerd is.
-- Gepauzeerd (bijv. betalingsachterstand) = site blijft zichtbaar, boeken staat uit.
create or replace function site_get(p_slug text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', h.id, 'name', h.name, 'slug', h.slug, 'template', h.template, 'languages', h.languages,
    'content', h.content, 'photos', h.photos, 'region', h.region, 'country', h.country, 'sleeps', h.sleeps,
    'site_status', h.site_status, 'booking_open', h.site_status = 'live')
    from houses h
   where h.slug = lower(p_slug) and h.site_status in ('live', 'gepauzeerd');
$$;
revoke execute on function site_get(text) from public;
grant execute on function site_get(text) to anon, authenticated;
