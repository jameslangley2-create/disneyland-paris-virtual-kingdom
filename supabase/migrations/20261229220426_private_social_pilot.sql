-- Private database-backed pilot; never enables or touches legacy Realtime.
begin;
alter table vk_private.online_settings add column social_enabled boolean not null default false;
create table vk_private.social_players (
 user_id uuid primary key references vk_private.profiles(user_id) on delete cascade,
 player_id uuid not null unique default gen_random_uuid(),
 last_friend_action timestamptz,
 last_report timestamptz
);
create table vk_private.social_presence (
 user_id uuid primary key references vk_private.social_players(user_id) on delete cascade,
 zone text not null check(zone in ('esplanade','park','village')),
 x double precision not null,y double precision not null,z double precision not null,
 yaw double precision not null,wave boolean not null default false,
 updated_at timestamptz not null default clock_timestamp()
);
create index vk_social_presence_zone on vk_private.social_presence(zone,updated_at desc);
create table vk_private.social_messages(
 id uuid primary key default gen_random_uuid(),
 sender uuid not null references vk_private.social_players(user_id) on delete cascade,
 zone text not null check(zone in ('esplanade','park','village')),
 text text not null,
 created_at timestamptz not null default clock_timestamp()
);
create index vk_social_message_zone on vk_private.social_messages(zone,created_at desc);
create index vk_social_message_sender on vk_private.social_messages(sender,created_at desc);
create table vk_private.social_friends(
 user_low uuid not null references vk_private.social_players(user_id) on delete cascade,
 user_high uuid not null references vk_private.social_players(user_id) on delete cascade,
 requester uuid not null,
 accepted boolean not null default false,
 created_at timestamptz not null default clock_timestamp(),
 primary key(user_low,user_high),
 check(user_low<user_high),check(requester in (user_low,user_high))
);
create index vk_social_friend_high on vk_private.social_friends(user_high);
create table vk_private.social_blocks(
 blocker uuid not null references vk_private.social_players(user_id) on delete cascade,
 blocked uuid not null references vk_private.social_players(user_id) on delete cascade,
 primary key(blocker,blocked),check(blocker<>blocked)
);
create index vk_social_block_reverse on vk_private.social_blocks(blocked,blocker);
create table vk_private.social_reports(
 reporter uuid not null references vk_private.social_players(user_id) on delete cascade,
 message_id uuid not null, sender uuid not null references vk_private.social_players(user_id) on delete cascade,
 zone text not null, text text not null, message_at timestamptz not null,
 reported_at timestamptz not null default clock_timestamp(),
 primary key(reporter,message_id)
);
alter table vk_private.social_players enable row level security;
alter table vk_private.social_presence enable row level security;
alter table vk_private.social_messages enable row level security;
alter table vk_private.social_friends enable row level security;
alter table vk_private.social_blocks enable row level security;
alter table vk_private.social_reports enable row level security;
revoke all on vk_private.social_players,vk_private.social_presence,vk_private.social_messages,
 vk_private.social_friends,vk_private.social_blocks,vk_private.social_reports from public,anon,authenticated;

-- All callers are authorized here, then lock their own social player row to
-- serialize chat/report/heartbeat operations. No caller-supplied auth IDs.
create function vk_private.social_identity() returns uuid
language plpgsql set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();
begin
 perform 1 from vk_private.online_settings where id and social_enabled for share;
 if not found then raise exception 'Social pilot unavailable' using errcode='42501';end if;
 perform 1 from vk_private.profiles where user_id=u and avatar is not null and suspended_at is null for share;
 if not found then raise exception 'Social pilot unavailable' using errcode='42501';end if;
 insert into vk_private.social_players(user_id) values(u) on conflict(user_id) do nothing;
 perform 1 from vk_private.social_players where user_id=u for no key update;
 return u;
end; $$;
create function vk_private.social_blocked(a uuid,b uuid) returns boolean
language sql stable set search_path=pg_catalog as $$
 select exists(select 1 from vk_private.social_blocks where (blocker=a and blocked=b) or (blocker=b and blocked=a))
$$;
create function vk_private.social_nickname(a jsonb) returns text
language sql immutable set search_path=pg_catalog as $$
 select case when char_length(a->>'name') between 1 and 18
 and a->>'name' ~ '^[[:alpha:]][[:alnum:] ''-]*$' then a->>'name' else 'Park Guest' end
$$;
create function vk_private.social_look(a jsonb) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select jsonb_build_object('skin',a->>'skin','hair',a->>'hair','outfit',a->>'outfit','trousers',a->>'trousers',
 'hat',a->>'hat','hairStyle',a->>'hairStyle')
$$;
create function vk_private.social_valid_position(zone text,p jsonb,yaw double precision) returns boolean
language plpgsql immutable set search_path=pg_catalog as $$
declare x numeric;y numeric;z numeric;
begin
 if zone not in ('esplanade','park','village') or zone is null or p is null or jsonb_typeof(p)<>'object'
 or octet_length(p::text)>256 or coalesce(jsonb_typeof(p->'x'),'')<>'number'
 or coalesce(jsonb_typeof(p->'y'),'')<>'number' or coalesce(jsonb_typeof(p->'z'),'')<>'number'
 or yaw is null or not(yaw between -10000 and 10000) then return false;end if;
 x:=(p->>'x')::numeric;y:=(p->>'y')::numeric;z:=(p->>'z')::numeric;
 return y between 0 and 3.1 and case zone
 when 'esplanade' then x between -40 and 40 and z>54 and z<=145
 when 'park' then x between -40 and 40 and z between -96 and 54
 when 'village' then x>40 and x<=124 and z between 113 and 129
 else false end;
end; $$;

create function public.vk_social_sync(p_zone text,p_position jsonb,p_yaw double precision,p_wave boolean default false)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); me vk_private.social_presence;
 self_data jsonb; peer_data jsonb:='[]'; messages_data jsonb:='[]'; friend_data jsonb;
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
 select jsonb_build_object('id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar)) into self_data
 from vk_private.social_players sp join vk_private.profiles p using(user_id) where sp.user_id=u;
 select coalesce(jsonb_agg(to_jsonb(q) order by q.status,q.nickname,q.id),'[]') into friend_data from (
  select sp.player_id as id,vk_private.social_nickname(p.avatar) as nickname,
   case when f.accepted then 'accepted' when f.requester=u then 'outgoing' else 'incoming' end as status,
   (f.accepted and coalesce(pr.updated_at>t-interval '18 seconds',false)) as online
  from vk_private.social_friends f join vk_private.social_players sp on sp.user_id=case when f.user_low=u then f.user_high else f.user_low end
  join vk_private.profiles p using(user_id) left join vk_private.social_presence pr using(user_id)
  where u in (f.user_low,f.user_high) and p.suspended_at is null and not vk_private.social_blocked(u,sp.user_id)
  union all
  select sp.player_id,vk_private.social_nickname(p.avatar),'blocked',false
  from vk_private.social_blocks b join vk_private.social_players sp on sp.user_id=b.blocked join vk_private.profiles p using(user_id)
  where b.blocker=u
 ) q;
 return jsonb_build_object('self',self_data,'peers',peer_data,'messages',messages_data,'friends',friend_data);
end; $$;

create function public.vk_social_chat(p_text text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); zone_name text; phrase text;
begin
 select z.zone into zone_name from vk_private.social_presence z where z.user_id=u and z.updated_at>t-interval '18 seconds';
 if not found then return jsonb_build_object('status','unavailable');end if;
 if p_text is null or char_length(p_text)>64 then return jsonb_build_object('status','invalid');end if;
 select q into phrase from unnest(array['Hello!','Hi!','Welcome to the park!','Good morning!','Good evening!','How are you?','Great to see you!','Thank you!','You''re welcome!','Let''s explore!','Meet me at the castle!','Nice pin!','I like your outfit!','Shall we take a photo?','Have fun!','See you later!','Goodbye!']) q where lower(q)=lower(trim(p_text));
 if not found then return jsonb_build_object('status','invalid');end if;
 if exists(select 1 from vk_private.social_messages where sender=u and created_at>t-interval '2 seconds')
 or (select count(*) from vk_private.social_messages where sender=u and created_at>t-interval '1 minute')>=12 then
 return jsonb_build_object('status','rate_limited');end if;
 insert into vk_private.social_messages(sender,zone,text,created_at) values(u,zone_name,phrase,t);
 -- Private pilot history: 5-minute display window, 24-hour maximum storage.
 -- Keep a bounded recent backlog per sender, rather than deleting rate-limit
 -- evidence when a busy zone fills up.
 delete from vk_private.social_messages where sender=u and created_at<t-interval '5 minutes';
 delete from vk_private.social_messages where created_at<t-interval '24 hours';
 return jsonb_build_object('status','sent');
end; $$;

create function public.vk_social_friend(p_player_id uuid,p_action text) returns jsonb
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
  elsif not exists(select 1 from vk_private.social_presence a join vk_private.social_presence b on b.zone=a.zone
    where a.user_id=u and b.user_id=v and a.updated_at>t-interval '18 seconds' and b.updated_at>t-interval '18 seconds') then result:='not_found';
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

create function public.vk_social_report(p_message_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); m vk_private.social_messages;
begin
 if p_message_id is null or p_message_id !~ '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$' then return jsonb_build_object('status','not_found');end if;
 select sm.* into m from vk_private.social_messages sm join vk_private.social_presence pr on pr.zone=sm.zone
 join vk_private.profiles p on p.user_id=sm.sender
 where sm.id=p_message_id::uuid and pr.user_id=u and pr.updated_at>t-interval '18 seconds'
 and sm.created_at>t-interval '5 minutes' and p.suspended_at is null and sm.sender<>u and not vk_private.social_blocked(u,sm.sender)
 and sm.id in (select s.id from vk_private.social_messages s join vk_private.profiles p2 on p2.user_id=s.sender
  where s.zone=pr.zone and s.created_at>t-interval '5 minutes' and p2.suspended_at is null and not vk_private.social_blocked(u,s.sender)
  order by s.created_at desc,s.id desc limit 30);
 if not found then return jsonb_build_object('status','not_found');end if;
 if exists(select 1 from vk_private.social_reports where reporter=u and message_id=m.id) then return jsonb_build_object('status','already_reported');end if;
 if (select last_report from vk_private.social_players where user_id=u)>t-interval '5 seconds'
 or (select count(*) from vk_private.social_reports where reporter=u and reported_at>t-interval '1 day')>=20 then return jsonb_build_object('status','rate_limited');end if;
 update vk_private.social_players set last_report=t where user_id=u;
 insert into vk_private.social_reports(reporter,message_id,sender,zone,text,message_at,reported_at) values(u,m.id,m.sender,m.zone,m.text,m.created_at,t);
 delete from vk_private.social_reports where reported_at<t-interval '30 days';
 return jsonb_build_object('status','reported');
end; $$;
create function public.vk_social_leave() returns boolean
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity();
begin delete from vk_private.social_presence where user_id=u;return true;end; $$;

-- Limit revocations to this migration's new functions; leave other private
-- function privileges untouched.
revoke all on function vk_private.social_identity(),vk_private.social_blocked(uuid,uuid),
 vk_private.social_nickname(jsonb),vk_private.social_look(jsonb),
 vk_private.social_valid_position(text,jsonb,double precision) from public,anon,authenticated;
revoke execute on function public.vk_social_sync(text,jsonb,double precision,boolean),
 public.vk_social_chat(text),public.vk_social_friend(uuid,text),public.vk_social_report(text),public.vk_social_leave() from public,anon,authenticated;
grant execute on function public.vk_social_sync(text,jsonb,double precision,boolean),
 public.vk_social_chat(text),public.vk_social_friend(uuid,text),public.vk_social_report(text),public.vk_social_leave() to authenticated;
commit;
