-- Inloglink voor medewerkers (5 dec 2026): eenmalige link waarmee een medewerker (bijv. Iemke)
-- zelf een wachtwoord kiest voor crm.huusta.com, zonder dat Supabase een mail hoeft te sturen.
-- Aanmaken: insert into staff_invites (user_id) values ('<auth user id>') returning token;
-- link: https://crm.huusta.com/#/welkom/<token> (48 uur, eenmalig). Alleen de service role leest dit.
create table if not exists staff_invites (
  token text primary key default replace(gen_random_uuid()::text, '-', ''),
  user_id uuid not null references auth.users (id) on delete cascade,
  expires_at timestamptz not null default now() + interval '48 hours',
  used_at timestamptz,
  created_at timestamptz not null default now()
);
alter table staff_invites enable row level security;
revoke all on staff_invites from anon, authenticated;
