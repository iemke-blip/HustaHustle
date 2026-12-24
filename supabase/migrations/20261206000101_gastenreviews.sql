-- Gastenreviews op voorbeeld- en klantsites (6 dec 2026).
-- De reviews staan, net als de rest van de site, in houses.content:
--   content.reviews      [{id, name, from, date 'JJJJ-MM', score, scale, text, source, url, stay, hidden, hide_reason, added_by}]
--   content.reviewScores [{source, score, scale, count, url}]   totaalscore per platform met link (Booking.com, Airbnb, Google)
-- De eigenaar beheert ze in mijn.huusta.com (valt onder de bestaande rechten op houses.content),
-- medewerkers in het CRM, en de sales-agent zet ze via de edge function sales-agent (actie reviews).

-- Alleen de twee reviewvelden bijwerken, zonder de rest van content te overschrijven
-- (eigenaar en agent kunnen tegelijk bezig zijn). Alleen voor de service-rol (edge functions).
create or replace function house_reviews_set(p_house uuid, p_reviews jsonb, p_scores jsonb)
returns void
language sql
security definer
set search_path = public
as $$
  update houses
     set content = coalesce(content, '{}'::jsonb)
                   || jsonb_build_object('reviews', coalesce(p_reviews, '[]'::jsonb), 'reviewScores', coalesce(p_scores, '[]'::jsonb)),
         updated_at = now()
   where id = p_house;
$$;
revoke execute on function house_reviews_set(uuid, jsonb, jsonb) from public, anon, authenticated;
grant execute on function house_reviews_set(uuid, jsonb, jsonb) to service_role;
