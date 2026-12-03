-- Beheeromgeving: inhoud van een huis in één keer op de server samenvoegen.
-- Voorheen las de browser de inhoud, voegde de wijziging toe en schreef alles terug. Bewaarde de eigenaar
-- snel na elkaar op twee schermen, dan kon de tweede opslag de eerste overschrijven. Deze functie voegt
-- alleen de gewijzigde onderdelen samen (content || wijziging), in één update.
-- security invoker: de gewone regels (RLS en de trigger houses_klant_bewaking) blijven gelden.
create or replace function huis_bijwerken(p_house_id uuid, p_content jsonb default '{}', p_velden jsonb default '{}')
returns houses
language plpgsql security invoker set search_path = public as $$
declare r houses;
begin
  p_content := coalesce(p_content, '{}'); p_velden := coalesce(p_velden, '{}');
  update houses h set
    content = coalesce(h.content, '{}'::jsonb) || p_content,
    name = case when p_velden ? 'name' then p_velden ->> 'name' else h.name end,
    template = case when p_velden ? 'template' then p_velden ->> 'template' else h.template end,
    sleeps = case when p_velden ? 'sleeps' then (p_velden ->> 'sleeps')::int else h.sleeps end,
    languages = case when p_velden ? 'languages'
      then array(select jsonb_array_elements_text(p_velden -> 'languages')) else h.languages end,
    updated_at = now()
  where h.id = p_house_id
  returning h.* into r;
  if r.id is null then raise exception 'Huis niet gevonden of geen toegang'; end if;
  return r;
end;
$$;
revoke execute on function huis_bijwerken(uuid, jsonb, jsonb) from public, anon;
grant execute on function huis_bijwerken(uuid, jsonb, jsonb) to authenticated;
