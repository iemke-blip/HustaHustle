-- Een lead wissen (bewaartermijn 60 dagen, of verzoek van de eigenaar) moet kunnen,
-- maar de tijdlijn blijft append-only. Oplossing: bij het wissen van een eigenaar
-- blijven de regels in `events` staan, zonder koppeling en zonder inhoud
-- (geanonimiseerd). Alleen die ene wijziging is toegestaan; al het andere blijft geblokkeerd.

create or replace function events_block_changes() returns trigger
language plpgsql set search_path = public as $$
begin
  if tg_op = 'UPDATE'
     and new.owner_id is null
     and new.data = '{}'::jsonb
     and new.id = old.id and new.kind = old.kind and new.created_at = old.created_at
     and new.actor is not distinct from old.actor then
    return new;
  end if;
  raise exception 'events is append-only';
end $$;

create or replace function owners_anonymise_events() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update events set owner_id = null, data = '{}'::jsonb where owner_id = old.id;
  return old;
end $$;

revoke execute on function owners_anonymise_events() from public, anon, authenticated;

create trigger owners_anonymise_events before delete on owners
for each row execute function owners_anonymise_events();
