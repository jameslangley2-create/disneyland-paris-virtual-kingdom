-- Owner-only bindings. Apply AFTER 20261229160000_virtual_kingdom_online.sql.
-- No administrator is seeded automatically: project owner explicitly grants one.
begin;
alter table vk_private.profiles add column suspended_at timestamptz;
create table vk_private.administrators (
 user_id uuid primary key references auth.users(id) on delete cascade,
 granted_at timestamptz not null default now()
);
create table vk_private.admin_audit (
 request_id uuid primary key,
 actor_id uuid not null,
 target_id uuid not null,
 action text not null check(action in ('coins','suspend','restore')),
 reason text not null check(char_length(reason) between 3 and 240),
 before_coins integer not null,
 after_coins integer not null,
 before_suspended boolean not null,
 after_suspended boolean not null,
 created_at timestamptz not null default now()
);
create index vk_admin_audit_recent on vk_private.admin_audit(created_at desc,request_id);
create index vk_admin_audit_target on vk_private.admin_audit(target_id,created_at desc);
alter table vk_private.administrators enable row level security;
alter table vk_private.admin_audit enable row level security;
revoke all on vk_private.administrators,vk_private.admin_audit from public,anon,authenticated;

-- Authorize from protected membership on every request, never from
-- self-editable user metadata, a browser flag, email or URL.
create function vk_private.admin_identity() returns uuid
language plpgsql stable set search_path=pg_catalog as $$
declare u uuid:=auth.uid();
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','false')='true'
 or not exists(select 1 from vk_private.administrators where user_id=u)
 or exists(select 1 from vk_private.profiles where user_id=u and suspended_at is not null)
 then raise exception 'Administrator access required' using errcode='42501'; end if;
 return u;
end; $$;

create or replace function vk_private.identity() returns uuid
language plpgsql stable set search_path=pg_catalog as $$
declare u uuid:=auth.uid();
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then
  raise exception 'A registered account is required' using errcode='42501';
 end if;
 if exists(select 1 from vk_private.profiles where user_id=u and suspended_at is not null) then
  raise exception 'Park account suspended' using errcode='42501';
 end if;
 return u;
end; $$;
-- An economy request that was waiting on a row lock when suspension committed
-- must not subsequently mutate the suspended profile.
create function vk_private.guard_suspended_write() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if OLD.suspended_at is not null and auth.uid()=OLD.user_id then
  raise exception 'Park account suspended' using errcode='42501';
 end if;
 return NEW;
end; $$;
create trigger vk_guard_suspended_write before update on vk_private.profiles
for each row execute function vk_private.guard_suspended_write();

create function public.vk_world_allowed() returns boolean
language sql stable security definer set search_path=pg_catalog as $$
 select auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false') <> 'true'
 and not exists(select 1 from vk_private.profiles where user_id=auth.uid() and suspended_at is not null)
$$;
revoke execute on function public.vk_world_allowed() from public,anon,authenticated;
grant execute on function public.vk_world_allowed() to authenticated;
create policy vk_unsuspended_world_select on realtime.messages as restrictive for select to authenticated
using ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park') or (select public.vk_world_allowed()));
create policy vk_unsuspended_world_insert on realtime.messages as restrictive for insert to authenticated
with check ((select realtime.topic()) not in ('vk:world:esplanade','vk:world:park') or (select public.vk_world_allowed()));

create function public.vk_admin_access() returns boolean
language plpgsql stable security definer set search_path=pg_catalog as $$
begin perform vk_private.admin_identity();return true;end; $$;

create function public.vk_admin_players(p_search text default '', p_offset integer default 0) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog as $$
declare owner_id uuid:=vk_private.admin_identity(); q text:=lower(trim(coalesce(p_search,''))); result jsonb;
begin
 if char_length(q)>100 or p_offset is null or p_offset<0 or p_offset>100000 then
  raise exception 'Invalid search' using errcode='22023';end if;
 with matches as (
  select u.id, u.email, u.created_at, u.email_confirmed_at,u.last_sign_in_at,
    p.avatar->>'name' as name, p.user_id is not null as profile_created,
    coalesce(p.coins,250) as coins, coalesce(cardinality(p.pins),0) as pins,
    coalesce(p.version,0) as version, p.suspended_at,
    exists(select 1 from vk_private.administrators a where a.user_id=u.id) as administrator
  from auth.users u left join vk_private.profiles p on u.id=p.user_id
  where q='' or strpos(lower(coalesce(u.email,'')),q)>0 or strpos(lower(coalesce(p.avatar->>'name','')),q)>0 or strpos(u.id::text,q)>0
 ), page as (select * from matches order by created_at desc,id limit 50 offset p_offset)
 select jsonb_build_object('total',(select count(*) from matches),'players',coalesce((select jsonb_agg(to_jsonb(page) order by created_at desc,id) from page),'[]'::jsonb))
 into result;
 return result;
end; $$;

create function public.vk_admin_audit(p_target uuid default null) returns jsonb
language plpgsql stable security definer set search_path=pg_catalog as $$
declare owner_id uuid:=vk_private.admin_identity(); result jsonb;
begin
 select coalesce(jsonb_agg(to_jsonb(a) order by created_at desc,request_id),'[]'::jsonb) into result
 from (select * from vk_private.admin_audit where p_target is null or target_id=p_target order by created_at desc,request_id limit 50) a;
 return result;
end; $$;

create function public.vk_admin_action(p_target uuid,p_action text,p_delta integer,p_reason text,p_version bigint,p_request uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare actor uuid:=vk_private.admin_identity(); p vk_private.profiles; prior vk_private.admin_audit;
 q text:=trim(coalesce(p_reason,'')); new_coins integer; new_suspended timestamptz;
begin
 if p_target is null or p_request is null or p_version is null or p_version<0 or char_length(q) not between 3 and 240
 or p_action is null or p_action not in ('coins','suspend','restore')
 or (p_action='coins' and (p_delta is null or p_delta=0 or p_delta not between -100000 and 100000))
 or (p_action<>'coins' and coalesce(p_delta,0)<>0) then
  raise exception 'Invalid administration request' using errcode='22023';end if;
 if p_target=actor or exists(select 1 from vk_private.administrators where user_id=p_target) then
  raise exception 'Administrator accounts cannot be modified here' using errcode='42501';end if;
 if not exists(select 1 from auth.users where id=p_target) then
  raise exception 'Player not found' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended(p_request::text,0));
 select * into prior from vk_private.admin_audit where request_id=p_request;
 if found then
  if prior.actor_id<>actor or prior.target_id<>p_target or prior.action<>p_action or prior.reason<>q
   or (p_action='coins' and prior.after_coins-prior.before_coins<>p_delta)
  then raise exception 'Request identifier already used' using errcode='22023';end if;
  return jsonb_build_object('status','already_applied','request_id',p_request);
 end if;
 insert into vk_private.profiles(user_id) values(p_target) on conflict(user_id) do nothing;
 select * into strict p from vk_private.profiles where user_id=p_target for update;
 if p.version<>p_version then raise exception 'Player changed; refresh and retry' using errcode='40001';end if;
 new_coins:=p.coins;new_suspended:=p.suspended_at;
 if p_action='coins' then
  if p.coins::bigint+p_delta not between 0 and 1000000000 then raise exception 'Coin balance out of range' using errcode='22023';end if;
  new_coins:=p.coins+p_delta;
 elsif p_action='suspend' then
  if p.suspended_at is not null then raise exception 'Already suspended' using errcode='22023';end if;
  new_suspended:=now();
 else
  if p.suspended_at is null then raise exception 'Account is not suspended' using errcode='22023';end if;
  new_suspended:=null;
 end if;
 update vk_private.profiles set coins=new_coins,suspended_at=new_suspended,version=version+1 where user_id=p_target;
 insert into vk_private.admin_audit values(p_request,actor,p_target,p_action,q,p.coins,new_coins,p.suspended_at is not null,new_suspended is not null,now());
 return jsonb_build_object('status','applied','request_id',p_request);
end; $$;

revoke all on all functions in schema vk_private from public,anon,authenticated;
revoke execute on function public.vk_admin_access(),public.vk_admin_players(text,integer),public.vk_admin_audit(uuid),public.vk_admin_action(uuid,text,integer,text,bigint,uuid) from public,anon,authenticated;
grant execute on function public.vk_admin_access(),public.vk_admin_players(text,integer),public.vk_admin_audit(uuid),public.vk_admin_action(uuid,text,integer,text,bigint,uuid) to authenticated;
commit;
