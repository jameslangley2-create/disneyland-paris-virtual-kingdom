-- Extend the existing authenticated social room envelopes for Sir Mickey.
-- Existing outdoor and private room rules, ACL and chat protections are unchanged.
alter table vk_private.social_presence
 drop constraint social_presence_zone_check,
 add constraint social_presence_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors','small-world-imports','sir-mickeys'));
alter table vk_private.social_messages
 drop constraint social_messages_zone_check,
 add constraint social_messages_zone_check check(zone in (
 'esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors','small-world-imports','sir-mickeys'));

CREATE OR REPLACE FUNCTION vk_private.social_valid_position(zone text, p jsonb, yaw double precision)
 RETURNS boolean
 LANGUAGE plpgsql
 IMMUTABLE
 SET search_path TO 'pg_catalog'
AS $function$
declare x numeric;y numeric;z numeric;
begin
 if zone is null or zone not in ('esplanade','park','village','hotel-lobby','caseys','storybook','castle-gallery','castle-cavern','emporium','boutique','disney-co','candy-palace','fireworks-rooftop','pirates-treasure-room','jungle-cruise-dock','motors','small-world-imports','sir-mickeys') 
 or p is null or jsonb_typeof(p)<>'object'
 or octet_length(p::text)>256 or coalesce(jsonb_typeof(p->'x'),'')<>'number'
 or coalesce(jsonb_typeof(p->'y'),'')<>'number' or coalesce(jsonb_typeof(p->'z'),'')<>'number'
 or yaw is null or not(yaw between -10000 and 10000) then return false;end if;
 x:=(p->>'x')::numeric;y:=(p->>'y')::numeric;z:=(p->>'z')::numeric;
 return y between 0 and case when zone='castle-gallery' then 4.25 when zone='pirates-treasure-room' then 4 else 3.1 end and case zone
 when 'esplanade' then x between -40 and 40 and z>54 and z<=145
 when 'park' then (x between -40 and 40 and z between -119.5 and 54) or (x between -78 and -31 and z between -150 and -93) or (x between -31 and 40 and z>=-132 and z< -119.5)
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
 when 'motors' then x between 786.2 and 813.8 and z between -12.5 and 12.5
 when 'small-world-imports' then x between 847.5 and 872.5 and z between -11 and 11
 when 'sir-mickeys' then x between 907 and 933 and z between -12.5 and 12.5
 when 'fireworks-rooftop' then x between -9.5 and 9.5 and z between -8.33 and 4.83
 when 'pirates-treasure-room' then x between 646.65 and 673.35 and z between -13.35 and 13.35 and ((x-660)*(x-660)+z*z)<=13.55*13.55
 when 'jungle-cruise-dock' then (
  (x between 720.5 and 739.5 and z between 7.7 and 16.7)
  or (x between 727.95 and 732.05 and z between 2.15 and 9.25)
  or (x between 718.9 and 741.1 and z between -6.85 and 2.65)
  or (x between 721.3 and 738.7 and z between -13.25 and -6.75)
  or (x between 740.8 and 742.5 and z between -2.40 and -.30)
 )
 else false end;
end; $function$;

