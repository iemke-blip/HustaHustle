-- Testdata en marketing-agent (4 dec 2026, keuzes Iemke)
-- 1. owners.is_test: testleads/-klanten tellen nergens mee en zijn met één knop op te ruimen.
-- 2. preview_views.intern: eigen kliks (agents, Iemke) tellen niet als "bekeken".
--    preview_get met p_version 'intern' logt niets.
-- 3. testdata_opruimen(): alleen beheerder, wist testeigenaren en interne kliks.
-- 4. Agent 'marketing' (Marketing Manager) in het dashboard.
-- Idempotent.

alter table owners add column if not exists is_test boolean not null default false;
alter table preview_views add column if not exists intern boolean not null default false;

-- Bekende testrecords markeren
update owners set is_test = true
 where not is_test and id in (
   '102245d1-10fc-482d-a6e4-794af4009d78',  -- Familie Test
   '05660971-329d-491f-8a36-44157e1468b8',  -- Testhuis Nieuw
   '1c5be1d5-3245-4ccf-a370-558029df0077',  -- Test Formulier
   '19dc38b5-37b6-4d71-a53b-a44ece0f51e5',  -- TEST huusta.com formulier
   '66b316bd-6204-44b5-9923-5cf1549e6b60',  -- Testklant Betaling
   '499eaa16-4bc6-4d6a-b403-068261d2bc7d'   -- Testeigenaar Beheer
 );
-- Eigen controles op Haus am Wald (3 en 4 dec) waren intern
update preview_views set intern = true where id in (14, 15, 16) and not intern;

create or replace function preview_get(p_token text, p_version text default 'nieuw')
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  v record;
begin
  select p.id as preview_id, p.expires_at, h.id as house_id, h.owner_id, h.name, h.template,
         h.languages, h.content, h.photos, h.existing_site_url, h.region, h.country, h.sleeps
    into v
    from previews p join houses h on h.id = p.house_id
   where p.token = p_token;
  if not found or v.expires_at < now() then
    return null;
  end if;

  -- Eigen controle (agents, Iemke): niet loggen
  if p_version is distinct from 'intern' then
    if p_version not in ('oud', 'nieuw', 'aanbod') then p_version := 'nieuw'; end if;
    insert into preview_views (preview_id, version) values (v.preview_id, p_version);
    insert into events (owner_id, kind, data)
      values (v.owner_id, 'preview_bekeken', jsonb_build_object('versie', p_version));
  end if;

  return jsonb_build_object(
    'id', v.house_id, 'name', v.name, 'template', v.template, 'languages', v.languages,
    'content', v.content, 'photos', v.photos, 'existing_site_url', v.existing_site_url,
    'region', v.region, 'country', v.country, 'sleeps', v.sleeps, 'expires_at', v.expires_at
  );
end;
$$;
revoke all on function preview_get(text, text) from public;
grant execute on function preview_get(text, text) to anon, authenticated;

-- Testdata opruimen (alleen beheerder). p_ids leeg = alle testeigenaren.
create or replace function testdata_opruimen(p_ids uuid[] default null)
returns jsonb
language plpgsql security definer set search_path = public as $$
declare v_owners int; v_views int;
begin
  if coalesce(current_role_name()::text, '') <> 'beheerder'
     and current_user not in ('postgres', 'service_role', 'supabase_admin') then
    raise exception 'Alleen een beheerder kan testdata opruimen';
  end if;
  delete from preview_views where intern;
  get diagnostics v_views = row_count;
  delete from owners where is_test and (p_ids is null or id = any (p_ids));
  get diagnostics v_owners = row_count;
  return jsonb_build_object('eigenaren', v_owners, 'interne_kliks', v_views);
end $$;
revoke execute on function testdata_opruimen(uuid[]) from public, anon;
grant execute on function testdata_opruimen(uuid[]) to authenticated;

-- Signalen: testeigenaren niet meetellen
create or replace function agent_signalen()
returns table (soort text, agent_id text, owner_id uuid, titel text, sinds timestamptz)
language sql stable security invoker set search_path = public as $$
  select 'ja_zonder_offerte', 'sales-manager', e.owner_id,
         coalesce(o.name, 'Lead') || ' zei ja: offerte maken', max(e.created_at)
    from events e join owners o on o.id = e.owner_id
   where e.kind = 'ja_ontvangen' and not o.is_test
     and not exists (select 1 from agreements a where a.owner_id = e.owner_id and a.status <> 'ingetrokken')
   group by e.owner_id, o.name
  union all
  select 'offerte_onbetaald', 'sales-manager', a.owner_id,
         coalesce(o.name, 'Klant') || ': offerte nog niet betaald', a.created_at
    from agreements a join owners o on o.id = a.owner_id
   where a.status in ('verstuurd', 'geaccepteerd') and a.created_at < now() - interval '3 days' and not o.is_test
  union all
  select 'geen_onboarding', 'onboarding', o.id,
         coalesce(o.name, 'Klant') || ': gekocht, maar geen onboardingstappen', o.updated_at
    from owners o
   where o.status in ('gekocht', 'intake') and not o.is_test
     and not exists (select 1 from onboarding_steps s where s.owner_id = o.id)
  union all
  select 'loopt_vast', 'onboarding', s.owner_id,
         coalesce(o.name, 'Klant') || ': ' || s.title || ' wacht al lang op de klant', s.updated_at
    from onboarding_steps s join owners o on o.id = s.owner_id
   where s.status = 'wacht_op_klant' and s.updated_at < now() - interval '14 days' and not o.is_test
  union all
  select 'reeks_loopt_door', 'sales-manager', se.owner_id,
         coalesce(o.name, 'Klant') || ': salesreeks loopt nog terwijl onboarding gestart is', coalesce(se.next_send_at, now())
    from sequence_enrollments se join owners o on o.id = se.owner_id
   where se.stopped_at is null and not o.is_test
     and exists (select 1 from onboarding_steps s where s.owner_id = se.owner_id)
  union all
  select 'wacht_lang', t.agent_id, t.owner_id, t.title, t.created_at
    from tasks t left join owners o on o.id = t.owner_id
   where t.agent_id is not null and t.done_at is null and t.created_at < now() - interval '2 days'
     and not coalesce(o.is_test, false)
$$;
revoke execute on function agent_signalen() from public, anon;
grant execute on function agent_signalen() to authenticated;

-- Openstaande agenttaken van testeigenaren sluiten
update tasks t set done_at = now()
  from owners o where o.id = t.owner_id and o.is_test and t.done_at is null and t.agent_id is not null;

-- Keuzes Iemke 4 dec: Marktplaats-scan dagelijks 11:00; Marketing Manager erbij
update agents set ritme = 'Dagelijks 11:00 (Mac moet aan staan)', run_tijd = '11:00', status = 'actief', updated_at = now()
 where id = 'marktplaats-scan' and run_tijd is null;
insert into agents (id, naam, rol, ritme, run_tijd, status, thread_naam, playbook, rapport_map, sort) values
  ('marketing', 'Marketing Manager',
   'Volgt leads per bron en campagne, plant social posts (concept), stelt meer of minder advertentiebudget voor en maakt het maandrapport.',
   'Wekelijks (voorstel: maandag 09:00)', null, 'in_aanbouw', 'Werk de marketing voor Huusta uit',
   '/mnt/project-files/marketing-agent/playbook.md', '/mnt/project-files/marketing-agent/rapporten/', 25)
on conflict (id) do nothing;
