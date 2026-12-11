-- Algemene voorwaarden definitief (Iemke 11 dec): nieuwe offertes krijgen versie 2026-12.
-- Openstaande offertes linken al naar dezelfde tekst op huusta.com/voorwaarden en krijgen ook 2026-12.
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
          pk.setup, pk.monthly, '2026-12', p_billing,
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

update agreements set terms_version = '2026-12' where terms_version = 'concept-2026-12' and status = 'verstuurd';
