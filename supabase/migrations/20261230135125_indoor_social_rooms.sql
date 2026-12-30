-- Extend the existing authenticated room-scoped social pilot to the public
-- shop/lobby interiors and walkable fireworks terrace. No private profile,
-- chat history, RLS policy, RPC grants, account data, or economy is altered.
-- Existing sync/chat/friend/report RPCs already scope by current zone.
alter table vk_private.social_presence
 drop constraint social_presence_zone_check,
 add constraint social_presence_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop'));
alter table vk_private.social_messages
 drop constraint social_messages_zone_check,
 add constraint social_messages_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop'));

create or replace function vk_private.social_valid_position(zone text,p jsonb,yaw double precision) returns boolean
language plpgsql immutable set search_path=pg_catalog as $$
declare x numeric;y numeric;z numeric;
begin
 if zone is null or zone not in ('esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop') 
 or p is null or jsonb_typeof(p)<>'object'
 or octet_length(p::text)>256 or coalesce(jsonb_typeof(p->'x'),'')<>'number'
 or coalesce(jsonb_typeof(p->'y'),'')<>'number' or coalesce(jsonb_typeof(p->'z'),'')<>'number'
 or yaw is null or not(yaw between -10000 and 10000) then return false;end if;
 x:=(p->>'x')::numeric;y:=(p->>'y')::numeric;z:=(p->>'z')::numeric;
 return y between 0 and case when zone='castle-gallery' then 4.25 else 3.1 end and case zone
 when 'esplanade' then x between -40 and 40 and z>54 and z<=145
 when 'park' then x between -40 and 40 and z between -119.5 and 54
 when 'village' then x>40 and x<=124 and z between 113 and 129
 when 'hotel-lobby' then x between 147.2 and 172.8 and z between -11 and 11
 when 'caseys' then x between 199.2 and 220.8 and z between -10 and 10
 when 'storybook' then x between 251.5 and 268.5 and z between -8.6 and 8.6
 when 'castle-gallery' then x between 293 and 327 and z between -18 and 18
 when 'castle-cavern' then x between 347 and 383 and z between -15 and 15
 when 'emporium' then x between 430 and 450 and z between -9 and 9
 when 'boutique' then x between 490 and 510 and z between -9 and 9
 when 'disney-co' then x between 540 and 560 and z between -9 and 9
 when 'candy-palace' then x between 590 and 610 and z between -9 and 9
 when 'fireworks-rooftop' then x between -9.5 and 9.5 and z between -8.33 and 4.83
 else false end;
end; $$;
-- Preserve private helper ACL; all callers go through the existing
-- identity-checked authenticated public RPC.
