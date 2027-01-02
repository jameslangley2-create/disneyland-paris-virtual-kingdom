-- Existing best scores retain original earned medals and reward receipts.
-- The current leaderboard must present tiers using the current score thresholds,
-- otherwise clients reject a successful completion containing historical tiers.
create or replace function vk_private.fireworks_v7_leaderboard(u uuid) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) from (
  select row_number() over(order by b.score desc,b.completed_at,b.public_id) as rank,b.public_id as id,
   vk_private.social_nickname(p.avatar) as nickname,b.score,vk_private.fireworks_v7_tier(b.score) as tier,b.completed_at as "completedAt",7 as "protocolVersion"
  from vk_private.fireworks_v7_best b join vk_private.profiles p using(user_id)
  where p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,b.user_id)
  order by b.score desc,b.completed_at,b.public_id limit 20
 ) q
$$;
