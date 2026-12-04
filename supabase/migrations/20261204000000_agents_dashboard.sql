-- Agents-dashboard (4 dec 2026)
-- Elke agent schrijft na iedere run een regel in agent_runs. Wat op Iemke wacht is een
-- open taak met agent_id (soort goedkeuren/versturen/beslissen/...). agent_signalen()
-- toont overdrachten tussen workflows die blijven hangen.
-- Idempotent: veilig om opnieuw te draaien.

create table if not exists agents (
  id text primary key,
  naam text not null,
  rol text not null default '',
  ritme text not null default '',          -- leesbaar, bijv. 'Dagelijks 07:39'
  run_tijd time,                           -- Europe/Amsterdam; null = op aanvraag
  status text not null default 'actief'
    check (status in ('actief', 'op_aanvraag', 'in_aanbouw', 'gepauzeerd')),
  thread_naam text,
  playbook text,
  rapport_map text,
  sort int not null default 0,
  updated_at timestamptz not null default now()
);

create table if not exists agent_runs (
  id bigint generated always as identity primary key,
  agent_id text not null references agents (id) on update cascade,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'ok' check (status in ('bezig', 'ok', 'waarschuwing', 'fout')),
  samenvatting text not null default '',
  cijfers jsonb not null default '{}',     -- bijv. {"nieuwe_leads":2,"concepten":0}
  voor_iemke int not null default 0,       -- aantal punten dat op Iemke wacht
  rapport text,                            -- pad of link naar het volledige rapport
  created_at timestamptz not null default now()
);
create index if not exists agent_runs_agent_idx on agent_runs (agent_id, started_at desc);

alter table tasks
  add column if not exists agent_id text references agents (id) on update cascade,
  add column if not exists soort text,
  add column if not exists link text,
  add column if not exists toelichting text;
alter table tasks drop constraint if exists tasks_soort_check;
alter table tasks add constraint tasks_soort_check
  check (soort is null or soort in ('goedkeuren', 'versturen', 'beslissen', 'bellen', 'doen'));
create index if not exists tasks_agent_open_idx on tasks (agent_id) where done_at is null;

alter table agents enable row level security;
alter table agent_runs enable row level security;
drop policy if exists agents_staff on agents;
create policy agents_staff on agents for select using (is_staff());
drop policy if exists agents_admin on agents;
create policy agents_admin on agents for all using (current_role_name() = 'beheerder');
drop policy if exists agent_runs_staff on agent_runs;
create policy agent_runs_staff on agent_runs for select using (is_staff());
drop policy if exists agent_runs_staff_insert on agent_runs;
create policy agent_runs_staff_insert on agent_runs for insert with check (is_staff());

-- Eén regel per run. Agents roepen dit aan het eind van hun run aan.
create or replace function agent_log(
  p_agent text, p_status text, p_samenvatting text,
  p_cijfers jsonb default '{}', p_voor_iemke int default 0,
  p_rapport text default null, p_started_at timestamptz default null
) returns bigint
language plpgsql security invoker set search_path = public as $$
declare v_id bigint;
begin
  insert into agent_runs (agent_id, started_at, finished_at, status, samenvatting, cijfers, voor_iemke, rapport)
  values (p_agent, coalesce(p_started_at, now()), now(), p_status, coalesce(p_samenvatting, ''),
          coalesce(p_cijfers, '{}'), coalesce(p_voor_iemke, 0), p_rapport)
  returning id into v_id;
  return v_id;
end $$;

-- Taak voor Iemke zonder dubbelingen: bestaat er al een open taak van deze agent met
-- dezelfde titel (en lead), dan wordt die bijgewerkt in plaats van opnieuw aangemaakt.
create or replace function agent_taak(
  p_agent text, p_soort text, p_titel text,
  p_owner uuid default null, p_link text default null,
  p_toelichting text default null, p_due timestamptz default null
) returns uuid
language plpgsql security invoker set search_path = public as $$
declare v_id uuid;
begin
  select id into v_id from tasks
   where agent_id = p_agent and done_at is null and title = p_titel
     and owner_id is not distinct from p_owner
   limit 1;
  if v_id is null then
    insert into tasks (owner_id, title, due_at, agent_id, soort, link, toelichting)
    values (p_owner, p_titel, p_due, p_agent, p_soort, p_link, p_toelichting)
    returning id into v_id;
  else
    update tasks set soort = coalesce(p_soort, soort), link = coalesce(p_link, link),
           toelichting = coalesce(p_toelichting, toelichting), due_at = coalesce(p_due, due_at)
     where id = v_id;
  end if;
  return v_id;
end $$;

-- Overdrachten en gaten tussen de workflows (alleen lezen, RLS van de onderliggende tabellen).
create or replace function agent_signalen()
returns table (soort text, agent_id text, owner_id uuid, titel text, sinds timestamptz)
language sql stable security invoker set search_path = public as $$
  -- 1. Lead zei ja, maar er is nog geen offerte
  select 'ja_zonder_offerte', 'sales-manager', e.owner_id,
         coalesce(o.name, 'Lead') || ' zei ja: offerte maken', max(e.created_at)
    from events e join owners o on o.id = e.owner_id
   where e.kind = 'ja_ontvangen'
     and not exists (select 1 from agreements a where a.owner_id = e.owner_id and a.status <> 'ingetrokken')
   group by e.owner_id, o.name
  union all
  -- 2. Offerte verstuurd of geaccepteerd, na 3 dagen nog niet betaald
  select 'offerte_onbetaald', 'onboarding', a.owner_id,
         coalesce(o.name, 'Klant') || ': offerte nog niet betaald', a.created_at
    from agreements a join owners o on o.id = a.owner_id
   where a.status in ('verstuurd', 'geaccepteerd') and a.created_at < now() - interval '3 days'
  union all
  -- 3. Gekocht of intake, maar onboarding is niet gestart
  select 'geen_onboarding', 'onboarding', o.id,
         coalesce(o.name, 'Klant') || ': gekocht, maar geen onboardingstappen', o.updated_at
    from owners o
   where o.status in ('gekocht', 'intake')
     and not exists (select 1 from onboarding_steps s where s.owner_id = o.id)
  union all
  -- 4. Onboardingstap wacht al 14 dagen op de klant
  select 'loopt_vast', 'onboarding', s.owner_id,
         coalesce(o.name, 'Klant') || ': ' || s.title || ' wacht al lang op de klant', s.updated_at
    from onboarding_steps s join owners o on o.id = s.owner_id
   where s.status = 'wacht_op_klant' and s.updated_at < now() - interval '14 days'
  union all
  -- 5. Klant in onboarding met nog een lopende salesreeks
  select 'reeks_loopt_door', 'sales-manager', se.owner_id,
         coalesce(o.name, 'Klant') || ': salesreeks loopt nog terwijl onboarding gestart is', coalesce(se.next_send_at, now())
    from sequence_enrollments se join owners o on o.id = se.owner_id
   where se.stopped_at is null
     and exists (select 1 from onboarding_steps s where s.owner_id = se.owner_id)
  union all
  -- 6. Agenttaak voor Iemke staat langer dan 2 dagen open
  select 'wacht_lang', t.agent_id, t.owner_id, t.title, t.created_at
    from tasks t
   where t.agent_id is not null and t.done_at is null and t.created_at < now() - interval '2 days'
$$;

revoke execute on function agent_log(text, text, text, jsonb, int, text, timestamptz) from public, anon;
revoke execute on function agent_taak(text, text, text, uuid, text, text, timestamptz) from public, anon;
revoke execute on function agent_signalen() from public, anon;
grant execute on function agent_log(text, text, text, jsonb, int, text, timestamptz) to authenticated;
grant execute on function agent_taak(text, text, text, uuid, text, text, timestamptz) to authenticated;
grant execute on function agent_signalen() to authenticated;

-- Vaste lijst agents (bijwerken bij nieuwe agents)
insert into agents (id, naam, rol, ritme, run_tijd, status, thread_naam, playbook, rapport_map, sort) values
  ('sales-manager', 'Sales Manager',
   'Zoekt leads, maakt voorbeeldsites, zet mails klaar als Gmail-concept en volgt reacties op.',
   'Dagelijks 07:39', '07:39', 'actief', 'Zet een Sales Manager-agent op voor leads',
   '/mnt/project-files/sales-agent/playbook.md', '/mnt/project-files/sales-agent/rapporten/', 10),
  ('marktplaats-scan', 'Marktplaats-scan',
   'Leest nieuwe Marktplaats-advertenties uit de wachtrij in jouw eigen Chrome en zet particulieren als lead in het CRM.',
   'Op aanvraag (Mac moet aan staan)', null, 'op_aanvraag', 'Zet een Sales Manager-agent op voor leads',
   '/mnt/project-files/sales-agent/playbook.md', '/mnt/project-files/sales-agent/marktplaats-wachtrij.md', 20),
  ('onboarding', 'Onboarding',
   'Neemt klanten over na betaling en begeleidt ze tot een live site op naam.huusta.com.',
   'Dagelijks 08:13', '08:13', 'actief', 'Zet een Onboarding-agent op tot livegang',
   '/mnt/project-files/onboarding-agent/playbook.md', '/mnt/project-files/onboarding-agent/rapporten/', 30),
  ('channex', 'Channex-koppeling',
   'Synchroniseert agenda en prijzen met Airbnb en Booking via Channex.',
   'Nog niet actief', null, 'in_aanbouw', 'Bouw en test de Channex-koppeling', null, null, 40)
on conflict (id) do nothing;

-- Eerdere runs uit de rapporten (zodat het dashboard niet leeg begint)
insert into agent_runs (agent_id, started_at, finished_at, status, samenvatting, cijfers, voor_iemke, rapport)
select * from (values
  ('sales-manager', timestamptz '2026-12-03 06:39:46+00', timestamptz '2026-12-03 06:45:43+00', 'ok',
   '3 nieuwe leads (Haus am Wald, Le Moulin de Lande, Casa Pigna), 1 voorbeeldsite. Geen reacties.',
   '{"nieuwe_leads":3,"voorbeeldsites":1,"concepten":0}'::jsonb, 1, '/mnt/project-files/sales-agent/rapporten/2026-12-03.md'),
  ('onboarding', timestamptz '2026-12-03 07:13:00+00', timestamptz '2026-12-03 07:16:00+00', 'ok',
   'Geen echte klanten in onboarding.', '{"klanten":0}'::jsonb, 0, '/mnt/project-files/onboarding-agent/rapporten/2026-12-03.md'),
  ('sales-manager', timestamptz '2026-12-04 06:39:50+00', timestamptz '2026-12-04 06:44:21+00', 'waarschuwing',
   '2 nieuwe leads (Casa-Marche, Le Veau Vert), voorbeeldsite Casa Torre. Marktplaats kon niet vanuit de cloud.',
   '{"nieuwe_leads":2,"voorbeeldsites":1,"concepten":0}'::jsonb, 2, '/mnt/project-files/sales-agent/rapporten/2026-12-04.md'),
  ('onboarding', timestamptz '2026-12-04 07:13:37+00', timestamptz '2026-12-04 07:16:00+00', 'ok',
   'Geen echte klanten in onboarding.', '{"klanten":0}'::jsonb, 0, '/mnt/project-files/onboarding-agent/rapporten/2026-12-04.md'),
  ('marktplaats-scan', timestamptz '2026-12-04 19:55:00+00', timestamptz '2026-12-04 20:11:00+00', 'ok',
   '6 meldingen gescand: 8 particuliere advertenties als lead (FR 3, ES 4, AT 1).',
   '{"gelezen":3,"nieuwe_leads":8}'::jsonb, 0, '/mnt/project-files/sales-agent/marktplaats-wachtrij.md')
) as v(agent_id, started_at, finished_at, status, samenvatting, cijfers, voor_iemke, rapport)
where not exists (select 1 from agent_runs);

-- Bestaande agenttaken koppelen
update tasks set agent_id = 'sales-manager', soort = 'goedkeuren'
 where agent_id is null and done_at is null and title like 'Voorbeeldsite checken:%';
update tasks set agent_id = 'onboarding', soort = 'doen'
 where agent_id is null and done_at is null and title = 'Nieuwe klant: intake plannen';
