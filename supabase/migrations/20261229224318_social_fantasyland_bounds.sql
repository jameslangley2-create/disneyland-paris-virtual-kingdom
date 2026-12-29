-- Extend only the park coordinate envelope for the new Fantasyland forecourt.
-- CREATE OR REPLACE preserves existing function owner and privileges.
begin;
create or replace function vk_private.social_valid_position(zone text,p jsonb,yaw double precision) returns boolean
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
 when 'park' then x between -40 and 40 and z between -119.5 and 54
 when 'village' then x>40 and x<=124 and z between 113 and 129
 else false end;
end; $$;
commit;
