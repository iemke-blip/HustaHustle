-- Nieuwe pakketten (Iemke, 15 dec 2026):
--   Basis   € 195 opzet in één keer + € 49 p/m  (zelf inrichten, iCal-sync)
--   Plus    € 500 opzet in 3 termijnen + € 99 p/m (intake, Channex, gasteninbox)
--   Premium € 500 opzet in 3 termijnen + € 149 p/m (plus dynamic pricing, promotie, maandrapport)
-- Eerste jaar in één bedrag blijft mogelijk: € 745 / € 1.495 / € 1.995 (opzet in één keer).
-- Termijnen: de eerste betaling is termijn 1 + de eerste maand; termijn 2 en 3 gaan via een
-- tweede Mollie-abonnement (times = 2) naast het maandabonnement (edge function `betaling`).
-- Lopende offertes houden hun eigen bedragen (setup_terms = 1).

alter table packages add column if not exists setup_terms int not null default 1 check (setup_terms between 1 and 12);
update packages set setup = 195, first_year = 745, setup_terms = 1 where code = 'basis';
update packages set setup = 500, first_year = 1495, setup_terms = 3 where code = 'plus';
update packages set setup = 500, first_year = 1995, setup_terms = 3 where code = 'premium';

alter table agreements add column if not exists setup_terms int not null default 1 check (setup_terms between 1 and 12);

-- Abonnementen: het maandbedrag of de resterende opzettermijnen
alter table subscriptions add column if not exists soort text not null default 'abonnement'
  check (soort in ('abonnement', 'opzet_termijn'));

alter table invoices drop constraint if exists invoices_kind_check;
alter table invoices add constraint invoices_kind_check check (kind in ('eerste', 'maand', 'jaar', 'termijn', 'overig'));

-- Eerste termijn: wat overblijft na de gelijke vervolgtermijnen, zodat het totaal precies klopt.
create or replace function opzet_eerste_termijn(p_setup numeric, p_terms int) returns numeric
language sql immutable set search_path = public as $$
  select case when coalesce(p_terms, 1) <= 1 then p_setup
              else p_setup - round(p_setup / p_terms, 2) * (p_terms - 1) end;
$$;
grant execute on function opzet_eerste_termijn(numeric, int) to anon, authenticated;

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
  insert into agreements (owner_id, house_id, package, setup_price, monthly_price, setup_terms, terms_version, billing,
                          first_amount, note, status)
  values (p_owner, (select id from houses where owner_id = p_owner order by created_at limit 1), pk.code,
          pk.setup, pk.monthly, pk.setup_terms, '2026-12', p_billing,
          coalesce(p_first_amount, case when p_billing = 'jaar' then pk.first_year
                                        else opzet_eerste_termijn(pk.setup, pk.setup_terms) + pk.monthly end),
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

create or replace function offerte_get(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'package', p.name, 'package_code', a.package, 'billing', a.billing,
    'setup', a.setup_price, 'monthly', a.monthly_price, 'first_amount', a.first_amount, 'vat_rate', a.vat_rate,
    'setup_terms', a.setup_terms,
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
