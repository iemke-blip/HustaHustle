-- Contactformulier van huusta.com: een aanvraag komt als lead (bron 'website') in het CRM.
-- Publiek aan te roepen (anon) via rpc website_aanvraag. Rem tegen spam:
--   * honeypot-veld p_website: gevuld = bot, we doen niets maar melden wel "ok";
--   * max. 3 aanvragen per e-mailadres per dag en 30 per uur in totaal.

alter type lead_source add value if not exists 'website';

create or replace function website_aanvraag(
  p_name text,
  p_email text,
  p_message text default null,
  p_place text default null,
  p_listing_url text default null,
  p_phone text default null,
  p_utm jsonb default '{}'::jsonb,
  p_website text default null          -- honeypot: moet leeg blijven
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_name text := left(trim(coalesce(p_name, '')), 120);
  v_msg text := left(trim(coalesce(p_message, '')), 4000);
  v_place text := left(trim(coalesce(p_place, '')), 200);
  v_listing text := left(trim(coalesce(p_listing_url, '')), 500);
  v_phone text := left(trim(coalesce(p_phone, '')), 40);
  v_owner uuid;
  v_new boolean := false;
begin
  if coalesce(trim(p_website), '') <> '' then
    return jsonb_build_object('ok', true);
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 200 then
    return jsonb_build_object('ok', false, 'error', 'email');
  end if;
  if v_name = '' then
    return jsonb_build_object('ok', false, 'error', 'naam');
  end if;
  if v_listing <> '' and v_listing !~* '^https?://' then
    v_listing := 'https://' || v_listing;
  end if;

  if (select count(*) from events where kind = 'aanvraag_website' and data->>'email' = v_email
        and created_at > now() - interval '1 day') >= 3
     or (select count(*) from events where kind = 'aanvraag_website'
        and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'error', 'te_vaak');
  end if;

  select id into v_owner from owners where lower(email) = v_email;
  if v_owner is null then
    insert into owners (name, email, phone, source, status, interest, region, consent_at,
                        utm_source, utm_medium, utm_campaign, utm_content,
                        listing_url)
    values (v_name, v_email, nullif(v_phone, ''), 'website', 'gevonden', 'warm', nullif(v_place, ''), now(),
            p_utm->>'utm_source', p_utm->>'utm_medium', p_utm->>'utm_campaign', p_utm->>'utm_content',
            nullif(v_listing, ''))
    returning id into v_owner;
    v_new := true;
    if v_place <> '' or v_listing <> '' then
      insert into houses (owner_id, region, listing_urls)
      values (v_owner, nullif(v_place, ''), case when v_listing <> '' then array[v_listing] else '{}' end);
    end if;
  else
    update owners set
      phone = coalesce(phone, nullif(v_phone, '')),
      consent_at = coalesce(consent_at, now()),
      interest = case when interest in ('geen', 'lauw') then 'warm' else interest end,
      updated_at = now()
    where id = v_owner;
  end if;

  insert into contacts (owner_id, channel, subject, body)
  values (v_owner, 'contactformulier', 'Aanvraag via huusta.com',
          concat_ws(E'\n', nullif(v_msg, ''),
                    case when v_place <> '' then 'Huis: ' || v_place end,
                    case when v_listing <> '' then 'Advertentie: ' || v_listing end,
                    case when v_phone <> '' then 'Telefoon: ' || v_phone end));
  -- Eén open opvolgtaak per lead is genoeg.
  if not exists (select 1 from tasks where owner_id = v_owner and done_at is null and title like 'Aanvraag via huusta.com opvolgen%') then
    insert into tasks (owner_id, title, due_at)
    values (v_owner, 'Aanvraag via huusta.com opvolgen: ' || v_name, now() + interval '1 day');
  end if;
  insert into events (owner_id, kind, data)
  values (v_owner, 'aanvraag_website', jsonb_build_object('email', v_email, 'nieuw', v_new, 'plaats', nullif(v_place, ''),
          'advertentie', nullif(v_listing, ''), 'bericht', nullif(left(v_msg, 500), ''), 'utm', p_utm));

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function website_aanvraag(text, text, text, text, text, text, jsonb, text) from public;
grant execute on function website_aanvraag(text, text, text, text, text, text, jsonb, text) to anon, authenticated;
