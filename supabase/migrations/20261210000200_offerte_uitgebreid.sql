-- Offerte uitgebreider (wens Iemke 10 dec): link naar de voorbeeldsite en beide betaalwijzen
-- (per maand of eerste jaar vooruit met korting), zodat de klant zelf kiest.
create or replace function offerte_get(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'package', p.name, 'package_code', a.package, 'billing', a.billing,
    'setup', a.setup_price, 'monthly', a.monthly_price, 'first_amount', a.first_amount, 'vat_rate', a.vat_rate,
    'first_year', p.first_year,
    'preview_token', (select pv.token from previews pv where pv.house_id = a.house_id
                       order by (pv.expires_at > now()) desc, pv.created_at desc limit 1),
    'owner_name', o.name, 'house_name', h.name, 'status',
    case when a.status in ('verstuurd', 'geaccepteerd') and a.expires_at < now() then 'verlopen' else a.status end,
    'expires_at', a.expires_at, 'terms_version', a.terms_version, 'note', a.note)
    from agreements a
    join owners o on o.id = a.owner_id
    left join houses h on h.id = a.house_id
    left join packages p on p.code = a.package
   where a.token = p_token;
$$;
revoke execute on function offerte_get(text) from public;
grant execute on function offerte_get(text) to anon, authenticated;

-- Voorbeeldsite van een lead met een offerte blijft bereikbaar zolang de offerte geldig is.
update previews pv set expires_at = a.expires_at
  from agreements a
 where a.house_id = pv.house_id and a.status in ('verstuurd', 'geaccepteerd') and pv.expires_at < a.expires_at;

-- Bij een nieuwe offerte: voorbeeldsite even lang geldig als de offerte.
create or replace function offerte_maken(p_owner uuid, p_package text, p_billing text default 'maand',
                                         p_first_amount numeric default null, p_note text default null)
returns agreements
language plpgsql security invoker set search_path = public as $$
declare
  pk packages;
  a agreements;
begin
  if auth.uid() is not null and not is_staff() then raise exception 'Alleen voor medewerkers'; end if;
  select * into pk from packages where code = p_package;
  if not found then raise exception 'Onbekend pakket %', p_package; end if;
  if p_billing not in ('maand', 'jaar') then raise exception 'Betaalwijze is maand of jaar'; end if;
  insert into agreements (owner_id, house_id, package, setup_price, monthly_price, terms_version, billing,
                          first_amount, note, status)
  values (p_owner, (select id from houses where owner_id = p_owner order by created_at limit 1), pk.code,
          pk.setup, pk.monthly, 'concept-2026-12', p_billing,
          coalesce(p_first_amount, case when p_billing = 'jaar' then pk.first_year else pk.setup + pk.monthly end),
          p_note, 'verstuurd')
  returning * into a;
  update previews set expires_at = a.expires_at where house_id = a.house_id and expires_at < a.expires_at;
  update owners set status = 'aanbod'
   where id = p_owner and status in ('gevonden', 'benaderd', 'preview_bekeken', 'gesprek', 'geen_reactie');
  insert into events (owner_id, actor, kind, data)
    values (p_owner, auth.uid(), 'offerte_gemaakt', jsonb_build_object('pakket', pk.name, 'betaalwijze', p_billing, 'bedrag', a.first_amount));
  return a;
end;
$$;
revoke execute on function offerte_maken(uuid, text, text, numeric, text) from public, anon;
grant execute on function offerte_maken(uuid, text, text, numeric, text) to authenticated;
