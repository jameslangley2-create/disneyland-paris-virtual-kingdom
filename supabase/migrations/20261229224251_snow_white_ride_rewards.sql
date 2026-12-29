-- Server-owned, replayable Snow White ride award. The timed pilot cannot
-- verify actual movement/location, but clients cannot choose reward amounts,
-- start timestamps, duration, identity, or credit the same token twice.
begin;
alter table vk_private.online_settings add column snow_white_rewards_enabled boolean not null default false;
create table vk_private.ride_attempts (
 token uuid primary key default gen_random_uuid(),
 user_id uuid not null references vk_private.profiles(user_id) on delete cascade,
 ride_id text not null check(ride_id='snow-white'),
 started_at timestamptz not null,
 expires_at timestamptz not null,
 status text not null default 'active' check(status in ('active','completed','aborted','expired')),
 ended_at timestamptz,
 check(expires_at=started_at+interval '12 minutes'),
 check((status='active' and ended_at is null) or (status<>'active' and ended_at is not null and ended_at>=started_at))
);
create unique index vk_one_active_ride on vk_private.ride_attempts(user_id) where status='active';
create index vk_ride_attempt_user_recent on vk_private.ride_attempts(user_id,started_at desc);
alter table vk_private.ride_attempts enable row level security;
revoke all on vk_private.ride_attempts from public,anon,authenticated;

-- Consistent lock order: feature settings then one profile row. Existing
-- economy RPCs also lock the profile. We recheck suspension after waiting
-- and sample server time only AFTER obtaining the locks.
create function vk_private.ride_identity() returns vk_private.profiles
language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); p vk_private.profiles;
begin
 perform 1 from vk_private.online_settings where id and snow_white_rewards_enabled for share;
 if not found then raise exception 'Ride rewards unavailable' using errcode='42501';end if;
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 return p;
end; $$;
revoke all on function vk_private.ride_identity() from public,anon,authenticated;

create function public.vk_ride_start(p_ride_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity(); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 last_end timestamptz; result text;
begin
 if p_ride_id is distinct from 'snow-white' then return jsonb_build_object('status','invalid');end if;
 -- An expired attempt is never revived, even after a disconnect. Its
 -- actual expiration time (not this new request's time) anchors cooldown.
 update vk_private.ride_attempts set status='expired',ended_at=expires_at
 where user_id=p.user_id and status='active' and expires_at<=t;
 select * into a from vk_private.ride_attempts where user_id=p.user_id and status='active';
 if found then result:='active';
 else
  select max(ended_at) into last_end from vk_private.ride_attempts where user_id=p.user_id;
  if last_end>t-interval '10 seconds' then
    return jsonb_build_object('status','cooldown','remainingSeconds',ceil(extract(epoch from last_end+interval '10 seconds'-t))::integer);
  end if;
  insert into vk_private.ride_attempts(user_id,ride_id,started_at,expires_at)
   values(p.user_id,p_ride_id,t,t+interval '12 minutes') returning * into a;
  result:='started';
  -- Bounded per-account history. Old unknown tokens remain forever
  -- non-payable; they simply lose the detailed terminal status.
  delete from vk_private.ride_attempts where user_id=p.user_id and status<>'active'
   and (ended_at<t-interval '30 days' or token in (
      select token from vk_private.ride_attempts where user_id=p.user_id and status<>'active'
      order by started_at desc,token offset 199));
 end if;
 return jsonb_build_object('status',result,'token',a.token,'startedAt',a.started_at,
 'expiresAt',a.expires_at,'minDurationSeconds',150,'serverNow',t);
end; $$;

create function public.vk_ride_complete(p_ride_id text,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity(); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 result text;
begin
 if p_ride_id is distinct from 'snow-white' or p_token is null then
   return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
 -- Lookup scoped by server-authenticated profile ID. A token from another
 -- account is indistinguishable from a random/unknown token.
 select * into a from vk_private.ride_attempts where token=p_token and user_id=p.user_id and ride_id=p_ride_id;
 if not found then result:='invalid';
 elsif a.status='completed' then result:='already_completed';
 elsif a.status='aborted' then result:='aborted';
 elsif a.status='expired' then result:='expired';
 elsif a.expires_at<=t then
   update vk_private.ride_attempts set status='expired',ended_at=expires_at where token=a.token;
   result:='expired';
 elsif t<a.started_at+interval '150 seconds' then
   return jsonb_build_object('status','too_early',
    'remainingSeconds',ceil(extract(epoch from a.started_at+interval '150 seconds'-t))::integer,
    'profile',vk_private.payload(p));
 else
   -- Both mutations in ONE transaction under the same account lock.
   -- A retry sees completed, receives the canonical current profile,
   -- and may never increment the wallet again.
   update vk_private.ride_attempts set status='completed',ended_at=t where token=a.token;
   update vk_private.profiles set coins=coins+50,version=version+1 where user_id=p.user_id returning * into p;
   result:='completed';
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;

create function public.vk_ride_abort(p_ride_id text,p_token uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.ride_identity(); t timestamptz:=clock_timestamp(); a vk_private.ride_attempts;
 result text;
begin
 if p_ride_id is distinct from 'snow-white' or p_token is null then return jsonb_build_object('status','invalid');end if;
 select * into a from vk_private.ride_attempts where token=p_token and user_id=p.user_id and ride_id=p_ride_id;
 if not found then result:='invalid';
 elsif a.status='completed' then result:='already_completed';
 elsif a.status='expired' then result:='expired';
 elsif a.status='aborted' then result:='aborted';
 elsif a.expires_at<=t then
   update vk_private.ride_attempts set status='expired',ended_at=expires_at where token=a.token;
   result:='expired';
 else
   update vk_private.ride_attempts set status='aborted',ended_at=t where token=a.token;
   result:='aborted';
 end if;
 return jsonb_build_object('status',result);
end; $$;

revoke execute on function public.vk_ride_start(text),public.vk_ride_complete(text,uuid),public.vk_ride_abort(text,uuid) from public,anon,authenticated;
grant execute on function public.vk_ride_start(text),public.vk_ride_complete(text,uuid),public.vk_ride_abort(text,uuid) to authenticated;
commit;
