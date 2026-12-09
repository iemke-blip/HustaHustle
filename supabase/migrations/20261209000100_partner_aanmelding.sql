-- Welkomstpagina per partner (huusta.com/partner/<code>/): aanmelding in het CRM.
-- Gebruikt quiz_aanmelding voor spamrem, owner, huis, taak en event; vult daarna naam, regio en
-- het moment waarop de eigenaar wil verhuren aan. Bron wordt 'doorverwijzing' (partnercode zonder utm_source)
-- of 'quiz' bij utm (bijv. kaart); de partnercode staat altijd in owners.partner_code.

create or replace function partner_aanmelding(
  p_name text,
  p_email text,
  p_phone text default null,
  p_country text default null,
  p_region text default null,
  p_listing_url text default null,
  p_when text default null,
  p_partner text default null,
  p_utm jsonb default '{}'::jsonb,
  p_website text default null          -- honeypot
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_name text := left(trim(coalesce(p_name, '')), 120);
  v_email text := lower(trim(coalesce(p_email, '')));
  v_region text := left(trim(coalesce(p_region, '')), 200);
  v_res jsonb;
begin
  if coalesce(trim(p_website), '') <> '' then
    return jsonb_build_object('ok', true);
  end if;
  if v_name = '' then
    return jsonb_build_object('ok', false, 'error', 'naam');
  end if;
  v_res := quiz_aanmelding(p_email, p_phone, p_listing_url, p_country,
             jsonb_build_object('via', 'partnerpagina', 'wanneer_verhuren', left(coalesce(p_when, ''), 60), 'regio', nullif(v_region, '')),
             'welkomstpakket', p_partner, coalesce(p_utm, '{}'::jsonb), '{}'::jsonb, null);
  if not coalesce((v_res->>'ok')::boolean, false) then
    return v_res;
  end if;
  update owners set
    name = case when name is null or name = split_part(v_email, '@', 1) then v_name else name end,
    region = coalesce(region, nullif(v_region, '')),
    -- utm_source 'kaart' telt ook als doorverwijzing
    source = case when partner_code is not null then 'doorverwijzing'::lead_source else source end
  where lower(email) = v_email;
  update houses set region = coalesce(region, nullif(v_region, ''))
  where owner_id = (select id from owners where lower(email) = v_email);
  update tasks set title = 'Welkomstpakket opvolgen: voorbeeldsite maken voor ' || v_name
  where owner_id = (select id from owners where lower(email) = v_email) and done_at is null and title like 'Quiz opvolgen%';
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function partner_aanmelding(text, text, text, text, text, text, text, text, jsonb, text) from public;
grant execute on function partner_aanmelding(text, text, text, text, text, text, text, text, jsonb, text) to anon, authenticated;
