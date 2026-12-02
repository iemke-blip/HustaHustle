-- Voorbeeldsites: per huis de inhoud (teksten, foto's, template) opslaan, zodat één
-- gehoste template er per previewlink een site van maakt. Dezelfde gegevens worden
-- later de echte site en de basis van de eigenaren-backend.

alter table houses
  add column if not exists template text not null default 'alpenlicht'
    check (template in ('alpenlicht', 'hutte', 'raster', 'zomerdal', 'boutique', 'spinnaker', 'longboard')),
  add column if not exists languages text[] not null default '{nl}',
  add column if not exists content jsonb not null default '{}',   -- teksten per taal, voorzieningen, ligging (VH_SITE-vorm)
  add column if not exists photos jsonb not null default '[]',    -- [{path, ruimte, bijschrift}] in bucket huisfotos
  add column if not exists updated_at timestamptz not null default now();

-- Foto's: publiek leesbaar via onraadbare paden (huis-id/willekeurig), alleen staff mag uploaden.
insert into storage.buckets (id, name, public) values ('huisfotos', 'huisfotos', true)
  on conflict (id) do nothing;
create policy huisfotos_staff_write on storage.objects for insert to authenticated
  with check (bucket_id = 'huisfotos' and is_staff());
create policy huisfotos_staff_select on storage.objects for select to authenticated
  using (bucket_id = 'huisfotos' and is_staff());  -- nodig voor upsert (foto vervangen)
create policy huisfotos_staff_update on storage.objects for update to authenticated
  using (bucket_id = 'huisfotos' and is_staff());
create policy huisfotos_staff_delete on storage.objects for delete to authenticated
  using (bucket_id = 'huisfotos' and is_staff());

-- Openbare toegang tot een voorbeeld loopt alleen via deze functie: geldige token,
-- niet verlopen. Elk bezoek wordt gelogd en komt in de tijdlijn van de lead.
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
  if p_version not in ('oud', 'nieuw', 'aanbod') then p_version := 'nieuw'; end if;

  insert into preview_views (preview_id, version) values (v.preview_id, p_version);
  insert into events (owner_id, kind, data)
    values (v.owner_id, 'preview_bekeken', jsonb_build_object('versie', p_version));

  return jsonb_build_object(
    'id', v.house_id, 'name', v.name, 'template', v.template, 'languages', v.languages,
    'content', v.content, 'photos', v.photos, 'existing_site_url', v.existing_site_url,
    'region', v.region, 'country', v.country, 'sleeps', v.sleeps, 'expires_at', v.expires_at
  );
end;
$$;

revoke all on function preview_get(text, text) from public;
grant execute on function preview_get(text, text) to anon, authenticated;
