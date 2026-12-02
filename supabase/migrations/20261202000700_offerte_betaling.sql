-- Offerte -> akkoord -> directe betaling -> abonnement.
-- De klant opent de offerte via een onraadbare link (huusta.com/offerte/#<token>), geeft akkoord
-- en betaalt meteen via Mollie (eerste betaling = machtiging). Vanaf dat moment loopt het
-- abonnement, los van of de site al live is. De Mollie-kant zit in edge function `betaling`.

-- Pakketten (bedragen excl. btw; voorstel, nog niet definitief)
create table if not exists packages (
  code text primary key,
  name text not null,
  setup numeric(10, 2) not null,          -- eenmalige opzet bij betalen per maand
  monthly numeric(10, 2) not null,
  first_year numeric(10, 2) not null,     -- opzet + eerste 12 maanden in één bedrag
  active boolean not null default true,
  sort int not null default 0
);
insert into packages (code, name, setup, monthly, first_year, active, sort) values
  ('basis', 'Basis', 500, 49, 995, true, 1),
  ('plus', 'Plus', 500, 99, 1495, true, 2),
  ('premium', 'Premium', 500, 149, 1995, false, 3)
on conflict (code) do nothing;
alter table packages enable row level security;
drop policy if exists packages_read on packages;
create policy packages_read on packages for select using (true);
drop policy if exists packages_admin on packages;
create policy packages_admin on packages for all using (current_role_name() = 'beheerder');

-- Offerte = agreements-rij met token, betaalwijze en status
alter table agreements
  add column if not exists house_id uuid references houses (id) on delete set null,
  add column if not exists billing text not null default 'maand' check (billing in ('maand', 'jaar')),
  add column if not exists first_amount numeric(10, 2),              -- excl. btw: opzet + eerste maand, of eerste jaar
  add column if not exists vat_rate numeric(4, 2) not null default 21,
  add column if not exists token text unique default encode(gen_random_bytes(16), 'hex'),
  add column if not exists expires_at timestamptz not null default now() + interval '30 days',
  add column if not exists accepted_name text,
  add column if not exists paid_at timestamptz,
  add column if not exists status text not null default 'concept'
    check (status in ('concept', 'verstuurd', 'geaccepteerd', 'betaald', 'verlopen', 'ingetrokken')),
  add column if not exists note text,
  add column if not exists created_at timestamptz not null default now();

-- Abonnement bij Mollie (bedrag excl. btw; Mollie rekent incl. btw af)
create table if not exists subscriptions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references owners (id) on delete cascade,
  agreement_id uuid references agreements (id) on delete set null,
  package text not null,
  amount numeric(10, 2) not null,
  vat_rate numeric(4, 2) not null default 21,
  interval text not null default '1 month',
  start_date date not null,
  mollie_customer_id text,
  mollie_mandate_id text,
  mollie_subscription_id text,
  status text not null default 'actief' check (status in ('actief', 'achterstand', 'opgezegd', 'gestopt')),
  failed_since timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now()
);
alter table subscriptions enable row level security;
drop policy if exists subscriptions_staff on subscriptions;
create policy subscriptions_staff on subscriptions for all using (is_staff());
drop policy if exists subscriptions_customer on subscriptions;
create policy subscriptions_customer on subscriptions for select using (
  exists (select 1 from owners o where o.id = owner_id and o.customer_user_id = auth.uid())
);

-- Facturen: ook bedrag excl. btw, periode en soort
alter table invoices
  add column if not exists agreement_id uuid references agreements (id) on delete set null,
  add column if not exists subscription_id uuid references subscriptions (id) on delete set null,
  add column if not exists kind text check (kind in ('eerste', 'maand', 'jaar', 'overig')),
  add column if not exists description text,
  add column if not exists amount_excl numeric(10, 2),
  add column if not exists vat numeric(10, 2),
  add column if not exists period_start date,
  add column if not exists period_end date,
  add column if not exists paid_at timestamptz;
create unique index if not exists invoices_mollie_payment_uniq on invoices (mollie_payment_id) where mollie_payment_id is not null;

create sequence if not exists invoice_seq;
create or replace function next_invoice_number() returns text
language sql volatile set search_path = public as $$
  select 'HU' || to_char(now(), 'YYYY') || '-' || lpad(nextval('invoice_seq')::text, 4, '0');
$$;
revoke execute on function next_invoice_number() from public, anon, authenticated;

-- Offerte aanmaken (CRM of agent). Bedragen uit packages; korting/afwijking kan via p_first_amount.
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
  update owners set status = 'aanbod'
   where id = p_owner and status in ('gevonden', 'benaderd', 'preview_bekeken', 'gesprek', 'geen_reactie');
  insert into events (owner_id, actor, kind, data)
    values (p_owner, auth.uid(), 'offerte_gemaakt', jsonb_build_object('pakket', pk.name, 'betaalwijze', p_billing, 'bedrag', a.first_amount));
  return a;
end;
$$;
revoke execute on function offerte_maken(uuid, text, text, numeric, text) from public, anon;
grant execute on function offerte_maken(uuid, text, text, numeric, text) to authenticated;

-- Openbaar: offerte tonen via token (geen persoonsgegevens behalve naam en huisnaam)
create or replace function offerte_get(p_token text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'package', p.name, 'package_code', a.package, 'billing', a.billing,
    'setup', a.setup_price, 'monthly', a.monthly_price, 'first_amount', a.first_amount, 'vat_rate', a.vat_rate,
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
