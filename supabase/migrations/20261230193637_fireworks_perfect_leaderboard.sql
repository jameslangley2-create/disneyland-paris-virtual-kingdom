-- Lifetime perfect-ranked counts outlive the bounded replay ledger. Backfill
-- only server-verified completed 36,000-point records, never inferred streaks.
lock table vk_private.fireworks_runs in share row exclusive mode;
create table vk_private.fireworks_perfect_totals (
 user_id uuid primary key references auth.users(id) on delete cascade,
 public_id uuid not null unique default gen_random_uuid(),
 perfect_shows bigint not null check(perfect_shows>0),
 last_perfect_at timestamptz not null
);
alter table vk_private.fireworks_perfect_totals enable row level security;
revoke all on vk_private.fireworks_perfect_totals from public,anon,authenticated;
insert into vk_private.fireworks_perfect_totals(user_id,perfect_shows,last_perfect_at)
 select user_id,count(*),max(ended_at) from vk_private.fireworks_runs
 where status='completed' and score=36000 and ended_at is not null group by user_id;
create index fireworks_perfect_rank_idx on vk_private.fireworks_perfect_totals(perfect_shows desc,last_perfect_at,public_id);
create function vk_private.count_perfect_fireworks() returns trigger language plpgsql set search_path=pg_catalog as $$
begin
 insert into vk_private.fireworks_perfect_totals(user_id,perfect_shows,last_perfect_at)
 values(new.user_id,1,new.ended_at)
 on conflict(user_id) do update set perfect_shows=vk_private.fireworks_perfect_totals.perfect_shows+1,
 last_perfect_at=greatest(vk_private.fireworks_perfect_totals.last_perfect_at,excluded.last_perfect_at);
 return new;
end $$;
revoke all on function vk_private.count_perfect_fireworks() from public,anon,authenticated;
create trigger count_perfect_fireworks_after_verify after update of status,score on vk_private.fireworks_runs
 for each row when(old.status='active' and new.status='completed' and new.score=36000 and new.ended_at is not null)
 execute function vk_private.count_perfect_fireworks();
create function public.vk_fireworks_perfect_leaderboard() returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity(); result jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(q) order by q.rank),'[]'::jsonb) into result
 from (select row_number() over(order by b.perfect_shows desc,b.last_perfect_at,b.public_id) as rank,
 b.public_id as id,vk_private.social_nickname(a.avatar) as nickname,b.perfect_shows as "perfectShows"
 from vk_private.fireworks_perfect_totals b join vk_private.profiles a using(user_id)
 where a.suspended_at is null and a.avatar is not null and not vk_private.social_blocked(p.user_id,b.user_id)
 order by b.perfect_shows desc,b.last_perfect_at,b.public_id limit 20) q;
 return result;
end $$;
revoke all on function public.vk_fireworks_perfect_leaderboard() from public,anon,authenticated;
grant execute on function public.vk_fireworks_perfect_leaderboard() to authenticated;
