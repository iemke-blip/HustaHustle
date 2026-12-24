-- "Maak hem van jou" (Iemke, 24 dec 2026): de eigenaar kiest op de voorbeeldsite zelf sfeer, kleur en hoofdfoto en geeft
-- een reactie. De keuze staat bij de preview; elke inzending komt in de tijdlijn van de lead, met een taak om op te volgen.
alter table public.previews add column if not exists ontwerp jsonb;

create or replace function public.preview_get(p_token text, p_version text default 'nieuw')
 returns jsonb
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v record;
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
      values (v.owner_id, 'preview_bekeken', jsonb_build_object('versie', p_version));
  end if;

  return jsonb_build_object(
    'id', v.house_id, 'name', v.name, 'template', v.template, 'languages', v.languages,
    'content', v.content, 'photos', v.photos, 'existing_site_url', v.existing_site_url,
    'region', v.region, 'country', v.country, 'sleeps', v.sleeps, 'expires_at', v.expires_at, 'ontwerp', v.ontwerp
  );
end;
$function$;

create or replace function public.preview_ontwerp(p_token text, p_keuze jsonb)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v record;
  k jsonb;
  ja boolean := coalesce(p_keuze->>'akkoord', '') = 'true';
  tekst text := left(btrim(coalesce(p_keuze->>'reactie', '')), 2000);
begin
  select p.id, p.expires_at, h.owner_id, h.name into v
    from previews p join houses h on h.id = p.house_id where p.token = p_token;
  if not found or v.expires_at < now() then return false; end if;

  -- Alleen bekende waarden bewaren; het hele bericht komt van een openbare pagina.
  if coalesce(p_keuze->>'sfeer', '') !~ '^[a-z]{1,20}$' or coalesce(p_keuze->>'kleur', '') !~ '^[a-z]{1,20}$'
     or coalesce(p_keuze->>'foto', '') !~ '^[a-z0-9_-]{1,40}$' then return false; end if;
  -- Rem: hoogstens 10 inzendingen per eigenaar per dag.
  if (select count(*) from events where owner_id = v.owner_id and kind = 'ontwerp_gekozen' and created_at > now() - interval '1 day') >= 10 then
    return false;
  end if;

  k := jsonb_build_object('sfeer', p_keuze->>'sfeer', 'kleur', p_keuze->>'kleur', 'foto', p_keuze->>'foto');
  update previews set ontwerp = k where id = v.id;
  insert into events (owner_id, kind, data) values (v.owner_id, 'ontwerp_gekozen', k || jsonb_build_object('akkoord', ja, 'reactie', tekst));
  if ja then
    update owners set interest = 'heet' where id = v.owner_id and interest is distinct from 'heet';
  else
    update owners set interest = 'warm' where id = v.owner_id and (interest is null or interest in ('geen', 'lauw'));
  end if;
  if not exists (select 1 from tasks where owner_id = v.owner_id and done_at is null and title like 'Ontwerpkeuze opvolgen%') then
    insert into tasks (owner_id, title, due_at) values (v.owner_id,
      'Ontwerpkeuze opvolgen: ' || coalesce(v.name, 'huis') || case when ja then ' (wil hem zo hebben)' else ' (heeft een opmerking)' end, now() + interval '1 day');
  end if;
  return true;
end;
$function$;

revoke all on function public.preview_ontwerp(text, jsonb) from public;
grant execute on function public.preview_ontwerp(text, jsonb) to anon, authenticated, service_role;
