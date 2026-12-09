-- Quiz op huusta.com/quiz: lead opslaan in het CRM.
-- Publiek aan te roepen (anon) via rpc quiz_aanmelding, net als website_aanvraag:
--   * honeypot p_website: gevuld = bot, wel "ok" melden, niets opslaan;
--   * max. 3 per e-mailadres per dag en 30 per uur in totaal.
-- Partnercode (?partner= of ?ref=) wordt bewaard; zonder utm_source is de bron 'doorverwijzing'.

alter table owners
  add column if not exists partner_code text,
  add column if not exists quiz_profile text;

create index if not exists owners_partner_idx on owners (partner_code);

create or replace function quiz_aanmelding(
  p_email text,
  p_phone text default null,
  p_listing_url text default null,
  p_country text default null,
  p_answers jsonb default '{}'::jsonb,
  p_profile text default null,
  p_partner text default null,
  p_utm jsonb default '{}'::jsonb,
  p_estimates jsonb default '{}'::jsonb,
  p_website text default null          -- honeypot: moet leeg blijven
) returns jsonb
language plpgsql security definer set search_path = public as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_phone text := left(trim(coalesce(p_phone, '')), 40);
  v_listing text := left(trim(coalesce(p_listing_url, '')), 500);
  v_country text := left(trim(coalesce(p_country, '')), 80);
  v_profile text := left(trim(coalesce(p_profile, '')), 40);
  v_partner text := left(regexp_replace(trim(coalesce(p_partner, '')), '[^A-Za-z0-9_-]', '', 'g'), 60);
  v_source lead_source;
  v_owner uuid;
  v_new boolean := false;
begin
  if coalesce(trim(p_website), '') <> '' then
    return jsonb_build_object('ok', true);
  end if;
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or length(v_email) > 200 then
    return jsonb_build_object('ok', false, 'error', 'email');
  end if;
  if v_listing <> '' and v_listing !~* '^https?://' then
    v_listing := 'https://' || v_listing;
  end if;
  if (select count(*) from events where kind = 'quiz_lead' and data->>'email' = v_email
        and created_at > now() - interval '1 day') >= 3
     or (select count(*) from events where kind = 'quiz_lead'
        and created_at > now() - interval '1 hour') >= 30 then
    return jsonb_build_object('ok', false, 'error', 'te_vaak');
  end if;

  v_source := case when v_partner <> '' and coalesce(p_utm->>'utm_source', '') = '' then 'doorverwijzing' else 'quiz' end;

  select id into v_owner from owners where lower(email) = v_email;
  if v_owner is null then
    insert into owners (name, email, phone, source, status, interest, country, consent_at,
                        utm_source, utm_medium, utm_campaign, utm_content,
                        quiz_answers, quiz_profile, partner_code, is_test)
    values (split_part(v_email, '@', 1), v_email, nullif(v_phone, ''), v_source, 'gevonden', 'warm',
            nullif(v_country, ''), now(),
            p_utm->>'utm_source', p_utm->>'utm_medium', p_utm->>'utm_campaign', p_utm->>'utm_content',
            p_answers, nullif(v_profile, ''), nullif(v_partner, ''),
            v_email like '%@test.huusta.com')  -- testleads tellen nergens mee
    returning id into v_owner;
    v_new := true;
    insert into houses (owner_id, country, listing_urls)
    values (v_owner, nullif(v_country, ''), case when v_listing <> '' then array[v_listing] else '{}' end);
  else
    update owners set
      phone = coalesce(phone, nullif(v_phone, '')),
      consent_at = coalesce(consent_at, now()),
      quiz_answers = p_answers,
      quiz_profile = coalesce(nullif(v_profile, ''), quiz_profile),
      partner_code = coalesce(partner_code, nullif(v_partner, '')),
      interest = case when interest in ('geen', 'lauw') then 'warm' else interest end,
      updated_at = now()
    where id = v_owner;
    if v_listing <> '' then
      update houses set listing_urls = array_append(listing_urls, v_listing)
      where id = (select id from houses where owner_id = v_owner order by created_at limit 1)
        and not (v_listing = any(listing_urls));
    end if;
  end if;

  insert into contacts (owner_id, channel, subject, body)
  values (v_owner, 'contactformulier', 'Quiz ingevuld op huusta.com',
          concat_ws(E'\n',
                    case when v_profile <> '' then 'Profiel: ' || v_profile end,
                    case when v_country <> '' then 'Land: ' || v_country end,
                    case when v_listing <> '' then 'Advertentie of site: ' || v_listing end,
                    case when v_phone <> '' then 'Telefoon: ' || v_phone end,
                    case when v_partner <> '' then 'Partnercode: ' || v_partner end));
  if not exists (select 1 from tasks where owner_id = v_owner and done_at is null and title like 'Quiz opvolgen%') then
    insert into tasks (owner_id, title, due_at)
    values (v_owner, 'Quiz opvolgen: voorbeeldsite maken voor ' || v_email, now() + interval '1 day');
  end if;
  insert into events (owner_id, kind, data)
  values (v_owner, 'quiz_lead', jsonb_build_object('email', v_email, 'nieuw', v_new, 'profiel', nullif(v_profile, ''),
          'partner', nullif(v_partner, ''), 'utm', p_utm, 'schattingen', p_estimates));

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function quiz_aanmelding(text, text, text, text, jsonb, text, text, jsonb, jsonb, text) from public;
grant execute on function quiz_aanmelding(text, text, text, text, jsonb, text, text, jsonb, jsonb, text) to anon, authenticated;
