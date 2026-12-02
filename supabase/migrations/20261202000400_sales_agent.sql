-- Sales Manager-agent: sleutel voor de edge function sales-agent.
-- De sleutel staat versleuteld in Supabase Vault (naam sales_agent_token) en komt nooit in de repo.
-- De edge function controleert hem via agent_token_ok (alleen service_role mag die aanroepen).
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'sales_agent_token', 'Sleutel van de Sales Manager-agent')
where not exists (select 1 from vault.secrets where name = 'sales_agent_token');

create or replace function agent_token_ok(p_token text) returns boolean
language sql stable security definer set search_path = public, vault as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'sales_agent_token' and decrypted_secret = p_token)
$$;

revoke all on function agent_token_ok(text) from public, anon, authenticated;
grant execute on function agent_token_ok(text) to service_role;
