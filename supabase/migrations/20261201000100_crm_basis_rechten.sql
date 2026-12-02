-- Aanscherping na de Supabase security-advisor:
-- vaste search_path op de triggerfunctie, en geen aanroep van de hulpfuncties
-- door niet-ingelogde bezoekers (anon). RLS gebruikt current_role_name() en
-- is_staff() voor ingelogde gebruikers, dus die houden execute.

alter function events_block_changes() set search_path = public;
revoke execute on function current_role_name() from public, anon;
revoke execute on function is_staff() from public, anon;
revoke execute on function owners_log_status() from public, anon, authenticated;
revoke execute on function events_block_changes() from public, anon, authenticated;
grant execute on function current_role_name() to authenticated;
grant execute on function is_staff() to authenticated;
