-- Read-only ranked V4 leaderboard. Separate rollout gate, initially off.
begin;
alter table vk_private.online_settings add column jungle_safari_v4_leaderboard_enabled boolean not null default false;
create index jungle_safari_v4_board_best_idx on vk_private.jungle_safari_ranked_v4_runs(user_id,score desc,ended_at,token)
 where status='completed' and score is not null and ended_at is not null and elapsed_ticks is not null;
create index jungle_safari_v4_board_period_idx on vk_private.jungle_safari_ranked_v4_runs(ended_at,user_id,score desc,token)
 where status='completed' and score is not null and ended_at is not null and elapsed_ticks is not null;

-- Private deterministic helper accepts a clock only for internal verification.
-- The public endpoint never accepts caller time, user, result, or limit.
create function vk_private.jungle_safari_v4_board(p_user uuid,p_period text,p_now timestamptz) returns jsonb
language plpgsql stable set search_path=pg_catalog as $$
declare local_day date; first_day date; window_start timestamptz; window_end timestamptz; result jsonb;
begin
 if p_period is null or p_period not in ('daily','weekly','all-time') then
  return jsonb_build_object('status','invalid','period',null,'protocol',4,'windowStart',null,'windowEnd',null,'entries','[]'::jsonb,'personalBest',null);
 end if;
 local_day:=(p_now at time zone 'Europe/London')::date;
 if p_period='daily' then first_day:=local_day;
 elsif p_period='weekly' then first_day:=local_day-(extract(isodow from local_day)::int-1); end if;
 if first_day is not null then
  window_start:=first_day::timestamp at time zone 'Europe/London';
  window_end:=(first_day+case when p_period='daily' then 1 else 7 end)::timestamp at time zone 'Europe/London';
 end if;
 if not exists(select 1 from vk_private.online_settings where id and jungle_safari_ranked_v4_enabled and jungle_safari_v4_leaderboard_enabled)
  or not exists(select 1 from vk_private.profiles p join auth.users a on a.id=p.user_id where p.user_id=p_user and p.avatar is not null
   and p.suspended_at is null and a.is_anonymous is not true and a.deleted_at is null) then
  return jsonb_build_object('status','unavailable','period',p_period,'protocol',4,'windowStart',window_start,'windowEnd',window_end,'entries','[]'::jsonb,'personalBest',null);
 end if;
 with best as (
  select distinct on (r.user_id) r.user_id,r.score,r.ended_at
  from vk_private.jungle_safari_ranked_v4_runs r
  where r.status='completed' and r.score is not null and r.ended_at is not null and r.elapsed_ticks is not null
   and r.ended_at<=p_now and (window_start is null or r.ended_at>=window_start) and (window_end is null or r.ended_at<window_end)
  order by r.user_id,r.score desc,r.ended_at,r.token
 ), ranked as (
  select row_number() over(order by b.score desc,b.ended_at,b.user_id) as rank,b.user_id,
   vk_private.social_nickname(p.avatar) as nickname,b.score,b.ended_at as "achievedAt",
   case when b.score>=16000 then 'gold' when b.score>=9500 then 'silver' when b.score>=4500 then 'bronze' else 'complete' end as medal,
   (b.user_id=p_user) as "isSelf"
  from best b join vk_private.profiles p using(user_id) join auth.users a on a.id=b.user_id
  where p.avatar is not null and p.suspended_at is null and a.is_anonymous is not true and a.deleted_at is null
   and not vk_private.social_blocked(p_user,b.user_id)
 ), visible as (
  select rank, nickname, score, "achievedAt", medal, "isSelf" from ranked where rank<=50 or "isSelf"
 )
 select jsonb_build_object('status','ok','period',p_period,'protocol',4,'windowStart',window_start,'windowEnd',window_end,
  'entries',coalesce(jsonb_agg(to_jsonb(v) order by v.rank) filter(where v.rank<=50),'[]'::jsonb),
  'personalBest',(jsonb_agg(to_jsonb(v)) filter(where v."isSelf"))->0) into result from visible v;
 return result;
end $$;
revoke all on function vk_private.jungle_safari_v4_board(uuid,text,timestamptz) from public,anon,authenticated;

create function public.vk_jungle_safari_v4_leaderboard(p_period text) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();
begin return vk_private.jungle_safari_v4_board(u,p_period,statement_timestamp()); end $$;
revoke all on function public.vk_jungle_safari_v4_leaderboard(text) from public,anon,authenticated;
grant execute on function public.vk_jungle_safari_v4_leaderboard(text) to authenticated;
commit;
