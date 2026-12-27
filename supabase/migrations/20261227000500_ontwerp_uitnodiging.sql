-- Pop-up "Maak hem van jou" (E17, Iemke 27 dec 2026): hoe vaak getoond (popup), weggeklikt (popup_weg) en gebruikt (popup_open),
-- en hoe vaak het paneel openging via de balk bovenin (balk) of de knop die blijft staan (knop). Eén rij per eigenaar per dag.
create table if not exists public.ontwerp_uitnodiging (
  owner_id uuid not null references owners (id) on delete cascade,
  dag date not null,
  tel jsonb not null default '{}',
  laatst timestamptz not null default now(),
  primary key (owner_id, dag)
);
alter table public.ontwerp_uitnodiging enable row level security;
drop policy if exists ontwerp_uitnodiging_staff on public.ontwerp_uitnodiging;
create policy ontwerp_uitnodiging_staff on public.ontwerp_uitnodiging for select using (is_staff());

create or replace function public.preview_ontwerp(p_token text, p_keuze jsonb)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v record;
  stap text;
  ev bigint;
  k jsonb;
  titel text;
  ja boolean := coalesce(p_keuze->>'akkoord', '') = 'true';
  pk packages;
  mail text := left(btrim(coalesce(p_keuze->>'email', '')), 200);
  a jsonb := '{}';
  tekst text := left(btrim(coalesce(p_keuze->>'reactie', '')), 2000);
begin
  select p.id, p.expires_at, h.owner_id, h.name into v
    from previews p join houses h on h.id = p.house_id where p.token = p_token;
  if not found or v.expires_at < now() then return false; end if;

  -- Stap in het paneel: één regel per eigenaar per dag, met per stap hoe vaak. Zo zien we waar mensen afhaken en of ze iets
  -- wijzigen. Wat ze kiezen of antwoorden komt pas binnen als ze het zelf versturen.
  if p_keuze ? 'stap' then
    stap := p_keuze->>'stap';
    -- De uitnodiging en waarmee het paneel openging: een eigen telling, want zien is nog niet beginnen.
    if stap in ('popup', 'popup_weg', 'popup_open', 'balk', 'knop') then
      insert into ontwerp_uitnodiging as u (owner_id, dag, tel) values (v.owner_id, (now() at time zone 'Europe/Amsterdam')::date, jsonb_build_object(stap, 1))
        on conflict (owner_id, dag) do update set laatst = now(), tel = u.tel || jsonb_build_object(stap, least(coalesce((u.tel->>stap)::int, 0) + 1, 99));
      return true;
    end if;
    if stap is null or stap not in ('start', 'sfeer', 'zie_kleur', 'kleur', 'zie_foto', 'foto', 'zie_vragen', 'kanaal', 'accounts', 'url',
      'inrichten', 'wensen', 'advies', 'pakket') then return false; end if;
    perform pg_advisory_xact_lock(hashtext('ontwerp' || v.owner_id));
    select e.id into ev from events e where e.owner_id = v.owner_id and e.kind = 'ontwerp_gestart' and e.created_at > now() - interval '1 day'
      order by e.id desc limit 1;
    if ev is null then
      insert into events (owner_id, kind) values (v.owner_id, 'ontwerp_gestart') returning id into ev;
    end if;
    insert into ontwerp_trechter as t (event_id, owner_id, stappen) values (ev, v.owner_id, jsonb_build_object(stap, 1))
      on conflict (event_id) do update set laatst = now(),
        stappen = t.stappen || jsonb_build_object(stap, least(coalesce((t.stappen->>stap)::int, 0) + 1, 99));
    return true;
  end if;

  -- Alleen bekende waarden bewaren; het hele bericht komt van een openbare pagina.
  if coalesce(p_keuze->>'sfeer', '') !~ '^[a-z]{1,20}$' or coalesce(p_keuze->>'kleur', '') !~ '^[a-z]{1,20}$'
     or coalesce(p_keuze->>'foto', '') !~ '^[a-z0-9_-]{1,40}$' then return false; end if;
  -- Rem: hoogstens 10 inzendingen per eigenaar per dag.
  if (select count(*) from events where owner_id = v.owner_id and kind = 'ontwerp_gekozen' and created_at > now() - interval '1 day') >= 10 then
    return false;
  end if;

  if mail <> '' and mail !~* '^[^[:space:]@<>]+@[^[:space:]@<>]+\.[a-z]{2,}$' then return false; end if;
  select * into pk from packages where code = p_keuze->>'pakket' and active;
  -- Antwoorden: alleen de bekende vragen, met een korte code als antwoord.
  select coalesce(jsonb_object_agg(e.key, e.value), '{}') into a
    from jsonb_each(case when jsonb_typeof(p_keuze->'antwoorden') = 'object' then p_keuze->'antwoorden' else '{}'::jsonb end) e
   where (e.key in ('kanaal', 'accounts', 'url', 'inrichten') and e.value #>> '{}' ~ '^[a-z]{1,12}$')
      or (e.key = 'wensen' and e.value::text ~ '^\[("[a-z]{1,12}"(, )?){0,10}\]$');

  k := jsonb_build_object('sfeer', p_keuze->>'sfeer', 'kleur', p_keuze->>'kleur', 'foto', p_keuze->>'foto');
  update previews set ontwerp = k where id = v.id;
  insert into events (owner_id, kind, data) values (v.owner_id, 'ontwerp_gekozen', k || jsonb_build_object('akkoord', ja, 'reactie', tekst, 'pakket', pk.name, 'email', nullif(mail, ''), 'antwoorden', a))
    returning id into ev;
  if ja then
    update owners set interest = 'heet' where id = v.owner_id and interest is distinct from 'heet';
  else
    update owners set interest = 'warm' where id = v.owner_id and (interest is null or interest in ('geen', 'lauw'));
  end if;
  -- Eén open taak per lead; een nieuwe inzending werkt de titel bij.
  titel := 'Ontwerpkeuze opvolgen: ' || coalesce(v.name, 'huis') || case when ja then ' (vraagt offerte' || coalesce(' ' || pk.name, '') || ')' else ' (heeft een vraag)' end;
  update tasks set title = titel where owner_id = v.owner_id and done_at is null and title like 'Ontwerpkeuze opvolgen%';
  if not found then
    insert into tasks (owner_id, title, due_at) values (v.owner_id, titel, now() + interval '1 day');
  end if;
  -- Iemke krijgt meteen een mail (edge function lead-melding).
  perform huusta_roep('lead-melding', jsonb_build_object('event', ev));
  return true;
end;
$function$;
