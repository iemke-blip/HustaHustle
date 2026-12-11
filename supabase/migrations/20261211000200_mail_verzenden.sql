-- Eigen verzendroute (Iemke 11 dec): mails gaan vanuit het CRM via een mailservice (Resend) vanaf
-- iemke@huusta.com, zodat links niet meer door Google worden omgeleid. De sales-agent zet concepten
-- in mail_concepten; een medewerker kijkt ze na en drukt op Verzenden (edge function mail-verzenden).
create table mail_concepten (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid references owners (id) on delete set null,
  aan text not null,
  aan_naam text,
  onderwerp text not null,
  tekst text not null,                -- platte tekst; lege regel = nieuwe alinea, links worden klikbaar
  taal text not null default 'nl' check (taal in ('nl', 'en')),
  stap text,                          -- A, B, C, D, belaanbod, makelaar, antwoord, ...
  bron text not null default 'sales-manager',
  status text not null default 'concept' check (status in ('concept', 'verzonden', 'fout', 'geschrapt')),
  fout text,
  provider_id text,
  verzonden_door uuid references profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  verzonden_at timestamptz
);
create index mail_concepten_status on mail_concepten (status, created_at desc);
create index mail_concepten_owner on mail_concepten (owner_id);
alter table mail_concepten enable row level security;
create policy mail_concepten_staff on mail_concepten for all using (is_staff()) with check (is_staff());

-- Afmelden via de link onderaan elke mail (openbaar, alleen met het id van een verzonden mail).
create or replace function mail_afmelden(p_id uuid) returns text
language plpgsql security definer set search_path = public as $$
declare m mail_concepten;
begin
  select * into m from mail_concepten where id = p_id and status = 'verzonden';
  if not found then return null; end if;
  if not exists (select 1 from suppression_list where lower(email) = lower(m.aan)) then
    insert into suppression_list (email, reason) values (lower(m.aan), 'afgemeld via link in mail');
  end if;
  if m.owner_id is not null then
    update owners set status = 'afgemeld' where id = m.owner_id;
    update sequence_enrollments set stopped_at = now(), stop_reason = 'afgemeld'
     where owner_id = m.owner_id and stopped_at is null;
    insert into events (owner_id, kind, data) values (m.owner_id, 'afgemeld', jsonb_build_object('via', 'afmeldlink'));
  end if;
  update mail_concepten set status = 'geschrapt', updated_at = now()
   where lower(aan) = lower(m.aan) and status = 'concept';
  return m.aan;
end;
$$;
revoke execute on function mail_afmelden(uuid) from public;
grant execute on function mail_afmelden(uuid) to anon, authenticated;
