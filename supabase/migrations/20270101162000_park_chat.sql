-- Apply before the park chat client. Existing messages and older clients
-- stay room scoped. Only the explicitly labelled park composer broadcasts.
begin;
alter table vk_private.social_messages add column park_wide boolean not null default false;
create index social_message_recent on vk_private.social_messages(created_at desc,id desc);

-- Shared validator, presence check and rate limits for both client generations.
create or replace function vk_private.send_chat(p_text text,p_park boolean) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); zone_name text;
 clean text; lowered text; folded text; compact text; digits text;
begin
 select z.zone into zone_name from vk_private.social_presence z where z.user_id=u and z.updated_at>t-interval '18 seconds';
 if not found then return jsonb_build_object('status','unavailable');end if;
 if p_text is null or char_length(p_text)>64 or octet_length(p_text)>256 then return jsonb_build_object('status','invalid');end if;
 -- Reject controls before normalization; NFKC catches fullwidth and common
 -- compatibility glyphs. Explicit ASCII input after normalization prevents
 -- invisible/control/unsupported-script spoofing. Do not strip these silently.
 if p_text ~ '[[:cntrl:]]' then return jsonb_build_object('status','unsupported_text');end if;
 clean:=normalize(p_text,NFKC);
 -- Common smart apostrophes and dashes from mobile keyboards are safe.
 clean:=replace(replace(replace(replace(clean,chr(8216),chr(39)),chr(8217),chr(39)),chr(8211),'-'),chr(8212),'-');
 clean:=btrim(regexp_replace(clean,' +',' ','g'));
 if char_length(clean) not between 1 and 64 then return jsonb_build_object('status','invalid');end if;
 if (clean collate "C") !~ '^[ -~]+$' then return jsonb_build_object('status','unsupported_text');end if;
 lowered:=lower(clean collate "C");
 -- Block common contact and link patterns before allowing punctuation.
 if position('@' in clean)>0 or lowered ~ '(https?[: /]|www[. ]|[a-z0-9][.][a-z]{2,}|[a-z0-9] *[.] *(com|net|org|io|gg|uk)([^a-z]|$))' then return jsonb_build_object('status','private_information');end if;
 if (clean collate "C") !~ '^[A-Za-z0-9 .,!?'':;()/\-]+$' then return jsonb_build_object('status','unsupported_text');end if;
 digits:=regexp_replace(clean,'[^0-9]','','g');
 if char_length(digits)>=6 or lowered ~ '(^|[^a-z])(zero|one|two|three|four|five|six|seven|eight|nine)([^a-z]+(zero|one|two|three|four|five|six|seven|eight|nine)){5,}([^a-z]|$)' or lowered ~ '(^|[^a-z0-9])[a-z]{1,2}[0-9][a-z0-9]?[ ]+[0-9][a-z]{2}([^a-z0-9]|$)' or lowered ~ '(^|[^0-9])[0-9]{1,5} +[a-z]+( +[a-z]+){0,3} +(road|street|avenue|lane|drive|close)([^a-z]|$)' then return jsonb_build_object('status','private_information');end if;
 -- Reject common age disclosures, while allowing game scores such as 'I got 9 points'.
 if lowered ~ '(^|[^a-z])(i am|i''m|im) +([0-9]{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty)([ ]+(years? +old|yrs? +old))? *([.!?]|$)' then return jsonb_build_object('status','private_information');end if;
 folded:=translate(lowered,'0134578269','oieastbzgg');
 compact:=regexp_replace(folded,'[^a-z]','','g');
 -- Conservative personal-data and contact requests, including commonly
 -- spaced/punctuated/leet spellings. Game player codes remain shareable only
 -- through the dedicated friend interface, never free-text chat.
 if compact ~ '(http|www|discord|snapchat|instagram|whatsapp|telegram|tiktok|facebook|skype|emailaddress|myemail|youremail|gmail|hotmail|outlookcom|dotcom|dotnet|dotorg|dotuk|dotgg|myphone|yourphone|phonenumber|mynumber|yournumber|myaddress|youraddress|homeaddress|mypostcode|yourpostcode|postalcode|zipcode|myrealname|yourrealname|myfullname|yourfullname|mynameis|iamcalled|whatisyourname|whatsyourname|tellmeyourname|whatyourname|wheredoyoulive|whereyoulive|iliveat|ilivein|myage|yourage|whatageareyou|howoldareyou|howoldareu|howoldru|howoldareya|whatsurage|whatyourage|tellyourage|whatschool|myschool|yourschool|schoolat|schoolis|schooldoyougoto|meetmeoutside|meetupoutside|meetmeirl|inreallife|talkoutside|offplatform|contactme|textme|callmeat|addmeon|sendmeyour|dmmeon|messagemeon|sendmeapicofyourself|sendmepicofyourself|sendmeaphotoofyourself|sendmeapictureofyourself|sendapictureofyourself|showmeyourface|showmeyourbody|photoofyourself|pictureofyourself)' then return jsonb_build_object('status','private_information');end if;
 -- Basic denylist, including common punctuation/spacing/leet obfuscations.
 -- Never claim complete protection from abuse or personal-data disclosure.
 if compact ~ '(fuck|fuk|fck|fvck|shit|shyt|bitch|btch|cunt|whore|slut|nigger|nigga|faggot|fagot|retard|dickhead|motherf|killyourself|kys|killyou|rapist|pedophile|paedophile|sexchat|sendnude|nudes|porn|suicide)' or compact in ('rape','cock') or folded ~ '(^|[^a-z])(asshole|bastard|dick|twat|wank|piss|arsehole|idiot|moron|rape|cock)([^a-z]|$)' then return jsonb_build_object('status','blocked_text');end if;
 if exists(select 1 from vk_private.social_messages where sender=u and created_at>t-interval '2 seconds')
 or (select count(*) from vk_private.social_messages where sender=u and created_at>t-interval '1 minute')>=12 then
 return jsonb_build_object('status','rate_limited');end if;
 insert into vk_private.social_messages(sender,zone,text,created_at,park_wide) values(u,zone_name,clean,t,p_park);
 -- Same five-minute display window and private 24-hour storage limit.
 delete from vk_private.social_messages where sender=u and created_at<t-interval '5 minutes';
 delete from vk_private.social_messages where created_at<t-interval '24 hours';
 return jsonb_build_object('status','sent');
end; $$;
revoke all on function vk_private.send_chat(text,boolean) from public,anon,authenticated;

create or replace function public.vk_social_chat(p_text text) returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.send_chat(p_text,false)
$$;
create function public.vk_park_chat(p_text text) returns jsonb
language sql security definer set search_path=pg_catalog as $$
 select vk_private.send_chat(p_text,true)
$$;
revoke all on function public.vk_park_chat(text) from public,anon;
grant execute on function public.vk_park_chat(text) to authenticated;

-- Only message visibility changes. Peers and trade partners remain local.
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
   where (m.park_wide or m.zone=me.zone) and m.created_at>t-interval '5 minutes' and p.suspended_at is null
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

-- Moderators receive the original message. Eligibility mirrors the visible feed.
create or replace function public.vk_social_report(p_message_id text) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); m vk_private.social_messages;
begin
 if p_message_id is null or p_message_id !~ '^[0-9A-Fa-f]{8}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}-[0-9A-Fa-f]{12}$' then return jsonb_build_object('status','not_found');end if;
 select sm.* into m from vk_private.social_messages sm join vk_private.social_presence pr on (sm.park_wide or pr.zone=sm.zone)
 join vk_private.profiles p on p.user_id=sm.sender
 where sm.id=p_message_id::uuid and pr.user_id=u and pr.updated_at>t-interval '18 seconds'
 and sm.created_at>t-interval '5 minutes' and p.suspended_at is null and sm.sender<>u and not vk_private.social_blocked(u,sm.sender)
 and sm.id in (select s.id from vk_private.social_messages s join vk_private.profiles p2 on p2.user_id=s.sender
  where (s.park_wide or s.zone=pr.zone) and s.created_at>t-interval '5 minutes' and p2.suspended_at is null and not vk_private.social_blocked(u,s.sender)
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
commit;
