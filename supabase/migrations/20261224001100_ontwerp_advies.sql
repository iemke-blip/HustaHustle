-- "Maak hem van jou", vervolg (Iemke, 24 dec 2026): na het ontwerp vijf vragen over verhuren en een advies met pakket en prijs.
-- De antwoorden, het gekozen pakket en een eventueel e-mailadres komen bij de lead in de tijdlijn. De offerte zelf maakt en
-- verstuurt Huusta in het CRM.
create or replace function public.preview_ontwerp(p_token text, p_keuze jsonb)
 returns boolean
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  v record;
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

  -- Paneel geopend: één keer per dag in de tijdlijn, zodat we zien waar mensen afhaken.
  if p_keuze->>'stap' = 'start' then
    if not exists (select 1 from events where owner_id = v.owner_id and kind = 'ontwerp_gestart' and created_at > now() - interval '1 day') then
      insert into events (owner_id, kind) values (v.owner_id, 'ontwerp_gestart');
    end if;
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
  insert into events (owner_id, kind, data) values (v.owner_id, 'ontwerp_gekozen', k || jsonb_build_object('akkoord', ja, 'reactie', tekst, 'pakket', pk.name, 'email', nullif(mail, ''), 'antwoorden', a));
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
  return true;
end;
$function$;

revoke all on function public.preview_ontwerp(text, jsonb) from public;
grant execute on function public.preview_ontwerp(text, jsonb) to anon, authenticated, service_role;

-- Eerste jaar Basis is € 699 (besluit Iemke, 15 dec; staat zo op huusta.com). In de database stond nog 745.
update packages set first_year = 699 where code = 'basis';
