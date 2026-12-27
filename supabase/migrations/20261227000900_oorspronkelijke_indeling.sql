-- Iemke (27 dec 2026): de oorspronkelijke indeling van de voorbeeldsites is weer de standaard, voor alle zeven stijlen. houses.opzet_nieuw
-- betekent vanaf nu alleen nog "met het paneel Maak hem van jou" en gaat nog steeds vanzelf aan bij de eerste voorbeeldlink van een huis.
comment on column public.houses.opzet_nieuw is 'Nieuwe voorbeeldsite: toont het paneel "Maak hem van jou". De indeling is altijd de oorspronkelijke, tenzij content.opzet.aan = true.';

-- Appartementen Albir houdt "huis eerst" tot Iemke het afgevinkte voorbeeld heeft gezien.
update public.houses set content = jsonb_set(content, '{opzet,aan}', 'true')
 where id = 'b1904d42-824c-4a77-9c64-07628732f47e' and content ? 'opzet' and content->'opzet'->'aan' is null;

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

  -- Nieuwe voorbeeldsites hebben het paneel "Maak hem van jou" altijd, ook zonder ?maak in de link.
  maak := maak or (v.opzet_nieuw and p_version = 'nieuw' and not coalesce(v.content ? 'proef', false));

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
