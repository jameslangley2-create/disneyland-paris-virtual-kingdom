-- Park-wide Friends directory: no location data, private identity or appearance.
-- Existing social RPC remains auth-bound, zone-scoped for avatars and chat.
-- Reuse the private social player record, so there are no newly exposed tables.
begin;
alter table vk_private.social_players add column last_active_at timestamptz;
create index vk_social_player_active on vk_private.social_players(last_active_at desc) where last_active_at is not null;
update vk_private.social_players sp set last_active_at=pr.updated_at
 from vk_private.social_presence pr where pr.user_id=sp.user_id and pr.updated_at>clock_timestamp()-interval '18 seconds';
create or replace function public.vk_social_sync(p_zone text,p_position jsonb,p_yaw double precision,p_wave boolean default false)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); me vk_private.social_presence;
 self_data jsonb; peer_data jsonb:='[]'; messages_data jsonb:='[]'; friend_data jsonb; directory_data jsonb;
begin
 if p_zone is null then delete from vk_private.social_presence where user_id=u;
 else
  if not vk_private.social_valid_position(p_zone,p_position,p_yaw) then raise exception 'Invalid social position' using errcode='22023';end if;
  insert into vk_private.social_presence(user_id,zone,x,y,z,yaw,wave,updated_at)
   values(u,p_zone,(p_position->>'x')::double precision,(p_position->>'y')::double precision,(p_position->>'z')::double precision,p_yaw,coalesce(p_wave,false),t)
   on conflict(user_id) do update set zone=excluded.zone,x=excluded.x,y=excluded.y,z=excluded.z,yaw=excluded.yaw,wave=excluded.wave,updated_at=excluded.updated_at
   where social_presence.updated_at<=t-interval '600 milliseconds' or social_presence.zone<>excluded.zone;
  select * into me from vk_private.social_presence where user_id=u;
  select coalesce(jsonb_agg(to_jsonb(q) - 'distance' order by q.distance),'[]') into peer_data from (
   select sp.player_id as id,vk_private.social_nickname(p.avatar) as nickname,vk_private.social_look(p.avatar) as look,
    jsonb_build_object('x',pr.x,'y',pr.y,'z',pr.z) as position,pr.yaw,pr.wave,
    (pr.x-me.x)^2+(pr.z-me.z)^2 as distance
   from vk_private.social_presence pr join vk_private.social_players sp using(user_id) join vk_private.profiles p using(user_id)
   where pr.zone=me.zone and pr.updated_at>t-interval '18 seconds' and pr.user_id<>u
    and p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,pr.user_id)
   order by distance,sp.player_id limit 24
  ) q;
  select coalesce(jsonb_agg(to_jsonb(q) order by q."createdAt",q.id),'[]') into messages_data from (
   select m.id,sp.player_id as "senderId",vk_private.social_nickname(p.avatar) as nickname,m.text,m.created_at as "createdAt"
   from vk_private.social_messages m join vk_private.social_players sp on sp.user_id=m.sender join vk_private.profiles p on p.user_id=m.sender
   where m.zone=me.zone and m.created_at>t-interval '5 minutes' and p.suspended_at is null
    and not vk_private.social_blocked(u,m.sender)
   order by m.created_at desc,m.id desc limit 30
  ) q;
 end if;
 -- An authenticated in-game heartbeat also covers rides and transitions
 -- where the position is intentionally null to preserve room privacy.
 update vk_private.social_players set last_active_at=t where user_id=u
  and (last_active_at is null or last_active_at<=t-interval '600 milliseconds');
 select coalesce(jsonb_agg(jsonb_build_object('id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar)) order by vk_private.social_nickname(p.avatar),sp.player_id),'[]') into directory_data
 from vk_private.social_players sp join vk_private.profiles p using(user_id)
 where sp.last_active_at>t-interval '18 seconds' and sp.user_id<>u
  and p.suspended_at is null and p.avatar is not null and not vk_private.social_blocked(u,sp.user_id);
 select jsonb_build_object('id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar)) into self_data
 from vk_private.social_players sp join vk_private.profiles p using(user_id) where sp.user_id=u;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.status,q.nickname,q.id),'[]') into friend_data from (
  select sp.player_id as id,vk_private.social_nickname(p.avatar) as nickname,
   case when f.accepted then 'accepted' when f.requester=u then 'outgoing' else 'incoming' end as status,
   (f.accepted and coalesce(sp.last_active_at>t-interval '18 seconds',false)) as online
  from vk_private.social_friends f join vk_private.social_players sp on sp.user_id=case when f.user_low=u then f.user_high else f.user_low end
  join vk_private.profiles p using(user_id)
  where u in (f.user_low,f.user_high) and p.suspended_at is null and not vk_private.social_blocked(u,sp.user_id)
  union all
  select sp.player_id,vk_private.social_nickname(p.avatar),'blocked',false
  from vk_private.social_blocks b join vk_private.social_players sp on sp.user_id=b.blocked join vk_private.profiles p using(user_id)
  where b.blocker=u
 ) q;
 return jsonb_build_object('self',self_data,'peers',peer_data,'messages',messages_data,'friends',friend_data,'directory',directory_data);
end; $$;

create or replace function public.vk_social_friend(p_player_id uuid,p_action text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity(); v uuid; lo uuid; hi uuid; f vk_private.social_friends;
 t timestamptz; result text:='invalid';
begin
 -- One global graph-write lock keeps incoming/outgoing/accepted caps exact
 -- even under simultaneous friend requests. Acquire it BEFORE the caller's
 -- social row lock so cross-user requests cannot deadlock on FK key-share.
 -- The identity function below rechecks pilot/suspension after waiting.
 perform pg_advisory_xact_lock(813253612);
 u:=vk_private.social_identity();
 t:=clock_timestamp();
 if p_player_id is null or p_action is null or p_action not in ('request','accept','decline','remove','block','unblock') then return jsonb_build_object('status','invalid');end if;
 if (select last_friend_action from vk_private.social_players where user_id=u)>t-interval '800 milliseconds' then return jsonb_build_object('status','rate_limited');end if;
 update vk_private.social_players set last_friend_action=t where user_id=u;
 select sp.user_id into v from vk_private.social_players sp join vk_private.profiles p using(user_id)
 where sp.player_id=p_player_id and (p.suspended_at is null or p_action in ('unblock','remove','block'));
 if not found or v=u then return jsonb_build_object('status','not_found');end if;
 lo:=least(u,v);hi:=greatest(u,v);
 select * into f from vk_private.social_friends where user_low=lo and user_high=hi;
 if p_action='block' then
  if not exists(select 1 from vk_private.social_blocks where blocker=u and blocked=v)
   and (select count(*) from vk_private.social_blocks where blocker=u)>=64 then return jsonb_build_object('status','rate_limited');end if;
  insert into vk_private.social_blocks values(u,v) on conflict do nothing;
  delete from vk_private.social_friends where user_low=lo and user_high=hi;
  result:='blocked';
 elsif p_action='unblock' then
  delete from vk_private.social_blocks where blocker=u and blocked=v;
  result:='unblocked';
 elsif vk_private.social_blocked(u,v) then result:='not_found';
 elsif p_action='request' then
  if f.user_low is not null then
   result:=case when f.accepted then 'accepted' when f.requester=u then 'requested' else 'invalid' end;
  elsif not exists(select 1 from vk_private.social_players a cross join vk_private.social_players b
    where a.user_id=u and b.user_id=v and a.last_active_at>t-interval '18 seconds' and b.last_active_at>t-interval '18 seconds') then result:='not_found';
  elsif (select count(*) from vk_private.social_friends where u in(user_low,user_high))>=64
     or (select count(*) from vk_private.social_friends where v in(user_low,user_high))>=64
     or (select count(*) from vk_private.social_friends where not accepted and u in(user_low,user_high))>=16
     or (select count(*) from vk_private.social_friends where not accepted and v in(user_low,user_high))>=16 then result:='rate_limited';
  else insert into vk_private.social_friends(user_low,user_high,requester) values(lo,hi,u);result:='requested';end if;
 elsif p_action='accept' and f.user_low is not null and not f.accepted and f.requester=v then
  update vk_private.social_friends set accepted=true where user_low=lo and user_high=hi;
  result:='accepted';
 elsif p_action='decline' and f.user_low is not null and not f.accepted and f.requester=v then
  delete from vk_private.social_friends where user_low=lo and user_high=hi;result:='declined';
 elsif p_action='remove' and f.user_low is not null then
  delete from vk_private.social_friends where user_low=lo and user_high=hi;result:='removed';
 end if;
 return jsonb_build_object('status',result);
end; $$;

create or replace function public.vk_social_leave() returns boolean
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity();
begin delete from vk_private.social_presence where user_id=u;update vk_private.social_players set last_active_at=null where user_id=u;return true;end; $$;


-- Explicitly preserve existing authenticated grants.
revoke execute on function public.vk_social_sync(text,jsonb,double precision,boolean),public.vk_social_friend(uuid,text),public.vk_social_leave() from public,anon,authenticated;
grant execute on function public.vk_social_sync(text,jsonb,double precision,boolean),public.vk_social_friend(uuid,text),public.vk_social_leave() to authenticated;
commit;
