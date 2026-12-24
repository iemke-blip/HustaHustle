-- Leads automatisch wissen, zoals huusta.com/privacy belooft (Iemke, 24 dec 2026):
--   * na een afmelding of een nee: de voorbeeldsite gaat direct dicht, de gegevens zijn binnen een dag weg;
--   * na 12 maanden zonder enige reactie van de eigenaar.
-- Klanten (account, geaccepteerde offerte, factuur, abonnement of een klantstatus) en testleads worden nooit gewist.
-- De edge function lead-wissen draait elke nacht: eerst de foto's uit de opslag, dan lead_wis().

-- Wat nog buiten het CRM ligt (mailbox, projectbestanden): de sales-agent ruimt het op en verwijdert daarna de regel.
create table if not exists wis_opruimen (
  id uuid primary key default gen_random_uuid(),
  naam text,
  email text,
  site_url text,
  gewist_at timestamptz not null default now()
);
alter table wis_opruimen enable row level security;
drop policy if exists wis_opruimen_staff on wis_opruimen;
create policy wis_opruimen_staff on wis_opruimen for all using (is_staff()) with check (is_staff());

-- Afgemeld: wisdatum zetten en voorbeeldsites sluiten. Wordt de status dezelfde dag teruggezet, dan vervalt de wisdatum.
create or replace function owners_afgemeld_wissen() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'afgemeld' and old.status is distinct from new.status then
    new.delete_after := current_date;
    update previews p set expires_at = now()
      from houses h where h.id = p.house_id and h.owner_id = new.id and p.expires_at > now();
  elsif old.status = 'afgemeld' and new.status is distinct from old.status then
    new.delete_after := null;
  end if;
  return new;
end $$;
drop trigger if exists owners_afgemeld_wissen on owners;
create trigger owners_afgemeld_wissen before update of status on owners
  for each row execute function owners_afgemeld_wissen();

create or replace function lead_is_klant(p_owner uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from owners o where o.id = p_owner
      and (o.customer_user_id is not null or o.status in ('gekocht', 'intake', 'live', 'achterstand', 'offline', 'opgezegd')))
    or exists (select 1 from agreements where owner_id = p_owner and (accepted_at is not null or paid_at is not null))
    or exists (select 1 from invoices where owner_id = p_owner)
    or exists (select 1 from subscriptions where owner_id = p_owner);
$$;

-- Laatste keer dat we iets van de eigenaar hoorden (onze eigen mails en een bezoek aan de voorbeeldsite tellen niet).
create or replace function lead_laatste_reactie(p_owner uuid) returns timestamptz
language sql stable security definer set search_path = public as $$
  select greatest(o.created_at, o.consent_at,
    (select max(e.created_at) from events e where e.owner_id = o.id and e.kind in ('antwoord_ontvangen', 'reactie_ontvangen',
      'aanvraag_website', 'opbrengst_rapport', 'quiz_lead', 'proefsite_gemaakt', 'ontwerp_gekozen', 'ja_voorbeeld')),
    (select max(c.replied_at) from contacts c where c.owner_id = o.id),
    (select max(a.starts_at) from appointments a where a.owner_id = o.id))
  from owners o where o.id = p_owner;
$$;

create or replace function leads_te_wissen() returns table (owner_id uuid, reden text)
language sql stable security definer set search_path = public as $$
  select o.id, case when o.status = 'afgemeld' then 'afgemeld' else '12 maanden stil' end
    from owners o
   where not o.is_test and not lead_is_klant(o.id)
     and ((o.status = 'afgemeld' and o.delete_after <= current_date)
       or lead_laatste_reactie(o.id) < now() - interval '12 months')
   order by o.created_at limit 50;
$$;

-- Alle foto's van de huizen van een eigenaar in de opslag.
create or replace function lead_bestanden(p_owner uuid) returns setof text
language sql stable security definer set search_path = public, storage as $$
  select f.name from storage.objects f join houses h on split_part(f.name, '/', 1) = h.id::text
   where f.bucket_id = 'huisfotos' and h.owner_id = p_owner;
$$;

create or replace function lead_wis(p_owner uuid) returns boolean
language plpgsql security definer set search_path = public as $$
declare o owners; site text; reden text;
begin
  select t.reden into reden from leads_te_wissen() t where t.owner_id = p_owner;
  if not found then return false; end if;  -- nooit iets anders wissen dan wat nu aan de beurt is
  select * into o from owners where id = p_owner for update;
  select lower(h.existing_site_url) into site from houses h where h.owner_id = p_owner and h.existing_site_url is not null limit 1;
  site := coalesce(site, lower(o.listing_url));

  -- Afgemeld: alleen adres, telefoon en site blijven staan, zodat niemand deze eigenaar opnieuw benadert.
  if reden = 'afgemeld' and coalesce(o.email, o.phone, site) is not null then
    update suppression_list s set email = coalesce(s.email, lower(o.email)), phone = coalesce(s.phone, o.phone), site_url = coalesce(s.site_url, site),
           reason = case when s.reason ilike 'mail gebounced%' then s.reason else 'afgemeld' end
     where s.id = (select id from suppression_list where lower(email) = lower(o.email) or phone = o.phone or lower(site_url) = site limit 1);
    if not found then
      insert into suppression_list (email, phone, site_url, reason) values (lower(o.email), o.phone, site, 'afgemeld');
    end if;
  end if;

  insert into wis_opruimen (naam, email, site_url) values (o.name, lower(o.email), site);
  delete from mail_concepten where owner_id = p_owner or lower(aan) = lower(o.email);
  if length(o.name) > 5 then
    update agent_runs set samenvatting = replace(samenvatting, o.name, '(gewist)'), rapport = replace(rapport, o.name, '(gewist)')
     where position(o.name in samenvatting) > 0 or position(o.name in rapport) > 0;
  end if;
  delete from owners where id = p_owner;  -- huizen, previews, contacten, notities en taken gaan mee; events worden leeggemaakt
  return true;
end $$;

revoke execute on function lead_is_klant(uuid), lead_laatste_reactie(uuid), leads_te_wissen(), lead_bestanden(uuid), lead_wis(uuid)
  from public, anon, authenticated;
grant execute on function leads_te_wissen(), lead_bestanden(uuid), lead_wis(uuid) to service_role;

-- 01:40 UTC, elke nacht.
do $$ begin
  if exists (select 1 from pg_extension where extname = 'pg_cron') then
    perform cron.schedule('leads-wissen', '40 1 * * *', $c$select public.huusta_roep('lead-wissen', '{}'::jsonb)$c$);
  end if;
end $$;
