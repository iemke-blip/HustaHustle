-- Nieuwe opzet "huis eerst" met "Maak hem van jou" standaard voor nieuwe voorbeeldsites (Iemke, 27 dec 2026).
-- Bestaande voorbeeldsites blijven zoals ze zijn. Krijgt een huis hierna zijn eerste voorbeeldlink, dan gaat de nieuwe opzet vanzelf aan
-- (ook als de lead al langer in het CRM staat); een nieuwe link voor een oudere voorbeeldsite verandert niets.
alter table public.houses add column if not exists opzet_nieuw boolean not null default false;
comment on column public.houses.opzet_nieuw is 'Toont de site in de nieuwe opzet (kit/HuisCompleet.jsx), op voorbeeldsites met het paneel "Maak hem van jou".';

create or replace function public.eerste_voorbeeld_nieuwe_opzet()
 returns trigger
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
begin
  if not exists (select 1 from previews p where p.house_id = new.house_id and p.id <> new.id) then
    update houses set opzet_nieuw = true where id = new.house_id and not opzet_nieuw;
  end if;
  return new;
end;
$function$;
revoke all on function public.eerste_voorbeeld_nieuwe_opzet() from public, anon, authenticated;
drop trigger if exists previews_nieuwe_opzet on public.previews;
create trigger previews_nieuwe_opzet after insert on public.previews for each row execute function public.eerste_voorbeeld_nieuwe_opzet();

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
  maak := maak or (v.opzet_nieuw and p_version = 'nieuw' and v.template in ('boutique', 'zomerdal', 'raster') and not coalesce(v.content ? 'proef', false));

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

-- De echte site van een klant ziet eruit als het voorbeeld dat hij zag.
create or replace function public.site_get(p_slug text)
 returns jsonb
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select jsonb_build_object(
    'id', h.id, 'name', h.name, 'slug', h.slug, 'template', h.template, 'languages', h.languages,
    'content', h.content, 'photos', h.photos, 'region', h.region, 'country', h.country, 'sleeps', h.sleeps,
    'site_status', h.site_status, 'booking_open', h.site_status = 'live', 'opzet_nieuw', h.opzet_nieuw)
    from houses h
   where h.slug = lower(p_slug) and h.site_status in ('live', 'gepauzeerd');
$function$;
