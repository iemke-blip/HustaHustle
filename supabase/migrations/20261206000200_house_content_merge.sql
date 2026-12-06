-- Velden in houses.content bijwerken zonder de rest te overschrijven (de eigenaar kan tegelijk in mijn.huusta.com werken).
-- Gebruikt door de edge function sales-agent (actie omgeving): eten, omgeving en omgevingsfoto's.
create or replace function house_content_merge(p_house uuid, p_patch jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  update houses
     set content = coalesce(content, '{}'::jsonb) || coalesce(p_patch, '{}'::jsonb),
         updated_at = now()
   where id = p_house;
$$;
revoke execute on function house_content_merge(uuid, jsonb) from public, anon, authenticated;
grant execute on function house_content_merge(uuid, jsonb) to service_role;
