-- Ranked receipts for the approved photo safari. Old Jungle Cruise tables stay.
create table if not exists vk_private.jungle_safari_runs(
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id),
 started_at timestamptz not null,
 expires_at timestamptz not null,
 ended_at timestamptz,
 status text not null default 'active' check(status in ('active','completed','aborted','expired')),
 score integer,
 coins_awarded integer check(coins_awarded in (0,50,100,150,200)),
 elapsed_ms integer
);

create or replace function public.vk_jungle_safari_start() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_safari_runs;last_end timestamptz;
begin
 update vk_private.jungle_safari_runs set status='expired',ended_at=expires_at where user_id=p.user_id and status='active' and expires_at<=t;
 if exists(select 1 from vk_private.jungle_safari_runs where user_id=p.user_id and status='active' and expires_at>t) then
  select * into r from vk_private.jungle_safari_runs where user_id=p.user_id and status='active' order by started_at desc limit 1;
  return jsonb_build_object('status','active','token',r.token);
 end if;
 select max(ended_at) into last_end from vk_private.jungle_safari_runs where user_id=p.user_id and ended_at is not null;
 if last_end is not null and last_end>t-interval '10 seconds' then
  return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::int);
 end if;
 insert into vk_private.jungle_safari_runs(user_id,started_at,expires_at) values(p.user_id,t,t+interval '30 minutes') returning * into r;
 return jsonb_build_object('status','started','token',r.token);
end $$;

create or replace function public.vk_jungle_safari_complete(p_token uuid,p_events jsonb,p_elapsed integer,p_score integer) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();t timestamptz:=clock_timestamp();r vk_private.jungle_safari_runs;award int;st text;photo_sum int:=0;photo_count int:=0;ev jsonb;
begin
 select * into r from vk_private.jungle_safari_runs where token=p_token and user_id=p.user_id;
 if not found then st:='invalid';
 elsif r.status='completed' then st:='already_completed';
 elsif r.status<>'active' then st:=r.status;
 elsif t>=r.expires_at then update vk_private.jungle_safari_runs set status='expired',ended_at=expires_at where token=r.token;st:='expired';
 elsif p_elapsed is null or p_elapsed<20000 or p_elapsed>720000 then st:='invalid';
 elsif t<r.started_at+(p_elapsed-1500)*interval '1 millisecond' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+p_elapsed*interval '1 millisecond'-t))::int);
 elsif p_events is null or jsonb_typeof(p_events)<>'array' or jsonb_array_length(p_events)>80 then st:='invalid';
 else
  for ev in select value from jsonb_array_elements(p_events) loop
   if ev->>'kind'='photo' then
    photo_count:=photo_count+1;
    if coalesce((ev->>'points')::int,-1)<0 or coalesce((ev->>'points')::int,0)>1600 then return jsonb_build_object('status','invalid');end if;
    photo_sum:=photo_sum+coalesce((ev->>'points')::int,0);
   end if;
  end loop;
  if photo_count>20 or photo_sum<>p_score or p_score<0 or p_score>24000 then return jsonb_build_object('status','invalid');end if;
  award:=case when p_score>=12800 then 200 when p_score>=8200 then 150 when p_score>=4200 then 100 when p_score>0 then 50 else 0 end;
  update vk_private.jungle_safari_runs set status='completed',ended_at=t,score=p_score,coins_awarded=award,elapsed_ms=p_elapsed where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,version=version+1 where user_id=p.user_id returning * into p;
  st:='completed';
 end if;
 if st in ('completed','already_completed') then
  return jsonb_build_object('status',st,'score',r.score,'coinsAwarded',r.coins_awarded,'profile',vk_private.payload(p));
 end if;
 return jsonb_build_object('status',st);
end $$;

create or replace function public.vk_jungle_safari_abort(p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.pirates_identity();r vk_private.jungle_safari_runs;
begin
 update vk_private.jungle_safari_runs set status='aborted',ended_at=clock_timestamp() where token=p_token and user_id=p.user_id and status='active' returning * into r;
 return jsonb_build_object('status',case when r.token is null then 'invalid' else 'aborted' end);
end $$;

revoke all on function public.vk_jungle_safari_start(),public.vk_jungle_safari_complete(uuid,jsonb,integer,integer),public.vk_jungle_safari_abort(uuid) from public,anon,authenticated;
grant execute on function public.vk_jungle_safari_start(),public.vk_jungle_safari_complete(uuid,jsonb,integer,integer),public.vk_jungle_safari_abort(uuid) to authenticated;
