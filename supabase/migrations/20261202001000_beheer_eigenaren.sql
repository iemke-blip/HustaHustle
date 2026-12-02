-- Beheeromgeving voor eigenaren (mijn.huusta.com).
-- Eigenaar logt in met een eigen account (rol 'klant', owners.customer_user_id) en beheert
-- de inhoud van het eigen huis: teksten, foto's, faciliteiten, omgeving, prijzen en promotie.
-- Alles komt in houses.content/photos, waar ook de (voorbeeld- en live)site uit leest.

-- 1. Uitnodigingen: eenmalige link (7 dagen) waarmee de eigenaar zelf een wachtwoord kiest.
--    Alleen de edge function eigenaar-account (service role) leest en schrijft deze tabel.
create table if not exists owner_invites (
  token text primary key default encode(gen_random_bytes(18), 'hex'),
  owner_id uuid not null references owners (id) on delete cascade,
  email text not null,
  created_by uuid references profiles (id),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  used_at timestamptz
);
create index if not exists owner_invites_owner_idx on owner_invites (owner_id);
alter table owner_invites enable row level security;
drop policy if exists owner_invites_staff_read on owner_invites;
create policy owner_invites_staff_read on owner_invites for select using (is_staff());

-- 2. Eigenaar mag het eigen huis bijwerken, maar alleen de inhoudsvelden.
drop policy if exists houses_customer_update on houses;
create policy houses_customer_update on houses for update
  using (exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid()))
  with check (exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid()));

create or replace function houses_klant_bewaking() returns trigger
language plpgsql security definer set search_path = public as $$
declare
  toegestaan constant text[] := array['name', 'template', 'languages', 'content', 'photos', 'sleeps', 'updated_at'];
  nieuw jsonb := '{}';
  k text;
begin
  -- Medewerkers en de service role (edge functions) mogen alles.
  if auth.uid() is null or is_staff() then return new; end if;
  foreach k in array toegestaan loop
    nieuw := nieuw || jsonb_build_object(k, to_jsonb(new) -> k);
  end loop;
  new := jsonb_populate_record(old, nieuw);   -- alle andere kolommen blijven zoals ze waren
  new.updated_at := now();
  -- Wijziging zichtbaar in de tijdlijn van het CRM (hooguit één regel per uur).
  if not exists (select 1 from events e where e.owner_id = new.owner_id and e.kind = 'eigenaar_bewerkt'
                   and e.created_at > now() - interval '1 hour') then
    insert into events (owner_id, kind, data) values (new.owner_id, 'eigenaar_bewerkt', jsonb_build_object('huis', new.name));
  end if;
  return new;
end;
$$;
drop trigger if exists houses_klant_bewaking on houses;
create trigger houses_klant_bewaking before update on houses for each row execute function houses_klant_bewaking();

-- 3. Referentiehuizen (Booking-links) voor de prijzen: eigenaar beheert die van het eigen huis.
drop policy if exists price_references_customer on price_references;
create policy price_references_customer on price_references for all
  using (exists (select 1 from houses h join owners o on o.id = h.owner_id where h.id = house_id and o.customer_user_id = auth.uid()))
  with check (exists (select 1 from houses h join owners o on o.id = h.owner_id where h.id = house_id and o.customer_user_id = auth.uid()));
alter table price_references add column if not exists note text;

-- 4. Foto's: eigenaar uploadt in de eigen map <house_id>/ van de bucket huisfotos.
create or replace function is_eigen_huismap(p_name text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from houses h join owners o on o.id = h.owner_id
                  where h.id::text = split_part(p_name, '/', 1) and o.customer_user_id = auth.uid())
$$;
revoke execute on function is_eigen_huismap(text) from public, anon;
grant execute on function is_eigen_huismap(text) to authenticated;

drop policy if exists huisfotos_klant_insert on storage.objects;
create policy huisfotos_klant_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'huisfotos' and is_eigen_huismap(name));
drop policy if exists huisfotos_klant_select on storage.objects;
create policy huisfotos_klant_select on storage.objects for select to authenticated
  using (bucket_id = 'huisfotos' and is_eigen_huismap(name));
drop policy if exists huisfotos_klant_update on storage.objects;
create policy huisfotos_klant_update on storage.objects for update to authenticated
  using (bucket_id = 'huisfotos' and is_eigen_huismap(name));
drop policy if exists huisfotos_klant_delete on storage.objects;
create policy huisfotos_klant_delete on storage.objects for delete to authenticated
  using (bucket_id = 'huisfotos' and is_eigen_huismap(name));

-- 5. Gebruik van de AI-hulp (limiet per dag, en inzicht in kosten).
create table if not exists ai_usage (
  id bigint generated always as identity primary key,
  owner_id uuid not null references owners (id) on delete cascade,
  tool text not null,
  input_tokens int,
  output_tokens int,
  created_at timestamptz not null default now()
);
create index if not exists ai_usage_owner_idx on ai_usage (owner_id, created_at);
alter table ai_usage enable row level security;
drop policy if exists ai_usage_staff on ai_usage;
create policy ai_usage_staff on ai_usage for select using (is_staff());
drop policy if exists ai_usage_customer on ai_usage;
create policy ai_usage_customer on ai_usage for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);

-- 6. Eigenaar bekijkt de eigen site als voorbeeld (zolang hij nog niet live is): geldige previewlink
--    van het eigen huis, of een nieuwe. Bezoeken via deze link tellen als 'preview_bekeken' in de tijdlijn.
create or replace function eigenaar_voorbeeldlink(p_house_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare t text;
begin
  if not exists (select 1 from houses h join owners o on o.id = h.owner_id
                  where h.id = p_house_id and (o.customer_user_id = auth.uid() or is_staff())) then
    raise exception 'Geen toegang tot dit huis';
  end if;
  select token into t from previews where house_id = p_house_id and expires_at > now() + interval '1 day'
   order by expires_at desc limit 1;
  if t is null then
    insert into previews (house_id) values (p_house_id) returning token into t;
  end if;
  return t;
end;
$$;
revoke execute on function eigenaar_voorbeeldlink(uuid) from public, anon;
grant execute on function eigenaar_voorbeeldlink(uuid) to authenticated;
