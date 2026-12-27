-- Surf is klaar (ja Iemke, 27 dec 2026): ook huizen in die stijl hebben standaard het paneel "Maak hem van jou".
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
         h.languages, h.content, h.photos, h.existing_site_url, h.region, h.country, h.sleeps, h.opzet_nieuw
    into v
    from previews p join houses h on h.id = p.house_id
   where p.token = p_token;
  if not found or v.expires_at < now() then
    return null;
  end if;

  -- Huizen met de nieuwe opzet standaard hebben het paneel "Maak hem van jou" altijd, ook zonder ?maak in de link.
  maak := maak or (v.opzet_nieuw and p_version = 'nieuw' and v.template in ('boutique', 'zomerdal', 'raster', 'longboard') and not coalesce(v.content ? 'proef', false));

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
    'region', v.region, 'country', v.country, 'sleeps', v.sleeps, 'expires_at', v.expires_at, 'ontwerp', v.ontwerp,
    'opzet_nieuw', v.opzet_nieuw
  );
end;
$function$;
