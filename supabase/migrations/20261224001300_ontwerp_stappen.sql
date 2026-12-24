-- Trechter "Maak hem van jou" volgen (Iemke, 24 dec 2026): per stap zien hoe ver een eigenaar komt en of er iets gewijzigd wordt.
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
    if stap is null or stap not in ('start', 'sfeer', 'zie_kleur', 'kleur', 'zie_foto', 'foto', 'zie_vragen', 'kanaal', 'accounts', 'url',
      'inrichten', 'wensen', 'advies', 'pakket') then return false; end if;
    perform pg_advisory_xact_lock(hashtext('ontwerp' || v.owner_id));
    select e.id into ev from events e where e.owner_id = v.owner_id and e.kind = 'ontwerp_gestart' and e.created_at > now() - interval '1 day'
      order by e.id desc limit 1;
    if ev is null then
      insert into events (owner_id, kind, data) values (v.owner_id, 'ontwerp_gestart', '{"stappen":{}}') returning id into ev;
    end if;
    update events set data = coalesce(data, '{}') || jsonb_build_object('laatst', now(), 'stappen', coalesce(data->'stappen', '{}')
      || jsonb_build_object(stap, least(coalesce((data->'stappen'->>stap)::int, 0) + 1, 99))) where id = ev;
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

-- Bezoek via de link met "Maak hem van jou" (?maak) herkenbaar in de tijdlijn; telt verder gewoon als 'nieuw'.
create or replace function public.preview_get(p_token text, p_version text default 'nieuw')
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v record;
  maak boolean := p_version = 'maak';
begin
  select p.id as preview_id, p.expires_at, p.ontwerp, h.id as house_id, h.owner_id, h.name, h.template,
         h.languages, h.content, h.photos, h.existing_site_url, h.region, h.country, h.sleeps
    into v
    from previews p join houses h on h.id = p.house_id
   where p.token = p_token;
  if not found or v.expires_at < now() then
    return null;
  end if;

  -- Eigen controle (agents, Iemke): niet loggen
  if p_version is distinct from 'intern' then
    if p_version not in ('oud', 'nieuw', 'aanbod', 'vergelijk') then p_version := 'nieuw'; end if;
    insert into preview_views (preview_id, version) values (v.preview_id, p_version);
    insert into events (owner_id, kind, data)
      values (v.owner_id, 'preview_bekeken', jsonb_build_object('versie', p_version) || case when maak then '{"maak":true}'::jsonb else '{}' end);
  end if;

  return jsonb_build_object(
    'id', v.house_id, 'name', v.name, 'template', v.template, 'languages', v.languages,
    'content', v.content, 'photos', v.photos, 'existing_site_url', v.existing_site_url,
    'region', v.region, 'country', v.country, 'sleeps', v.sleeps, 'expires_at', v.expires_at, 'ontwerp', v.ontwerp
  );
end;
$function$;
