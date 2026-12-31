-- Main Street Motors: exactly one new 150 earned-Park-Coins wearable.
-- Guard the exact existing private appearance function against schema drift.
-- Update only two literals inside its reviewed existing definition, preserve its
-- language, ownership, volatility, search path and existing ACL byte-for-byte.
begin;
do $guard$
declare
 f_oid oid := to_regprocedure('vk_private.social_look(jsonb)');
 old_hash text; new_hash text; old_definition text; new_definition text;
 old_acl aclitem[]; old_owner oid;
begin
 if f_oid is null then raise exception 'Vintage Tee precondition: social_look missing'; end if;
 select md5(btrim(regexp_replace(prosrc,'[[:space:]]+',' ','g'))),pg_get_functiondef(oid),proacl,proowner
 into strict old_hash,old_definition,old_acl,old_owner from pg_proc
 where oid=f_oid and prorettype='jsonb'::regtype and provolatile='i' and not prosecdef
 and proconfig=array['search_path=pg_catalog'];
 if old_hash <> 'ff4c36d676b67b7edead70f657cc850e' then
   raise exception 'Vintage Tee precondition: social_look definition drift (%); stop',old_hash;
 end if;
 if has_function_privilege('anon',f_oid,'EXECUTE') or has_function_privilege('authenticated',f_oid,'EXECUTE') then
   raise exception 'Vintage Tee precondition: private social_look execute permissions changed';
 end if;
 new_definition:=replace(replace(old_definition,
  '''sorcerer fleece'',''fantasy royal coat''',
  '''sorcerer fleece'',''vintage mickey tee'',''fantasy royal coat'''),
  '''#e6dfd1'',''#eadcc4''',
  '''#e6dfd1'',''#f5f2e9'',''#eadcc4''');
 if new_definition=old_definition then raise exception 'Vintage Tee exact literals missing'; end if;
 execute new_definition;
 select md5(btrim(regexp_replace(prosrc,'[[:space:]]+',' ','g'))) into strict new_hash
 from pg_proc where oid=f_oid and proacl is not distinct from old_acl and proowner=old_owner
 and prorettype='jsonb'::regtype and provolatile='i' and not prosecdef and proconfig=array['search_path=pg_catalog'];
 if new_hash <> '51596031ed4bd9c85045093034b65fc1' then
   raise exception 'Vintage Tee postcondition: unexpected function change (%); rollback',new_hash;
 end if;
end;
$guard$;
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit)
values ('motors-vintage-mickey-tee','outfitStyle','vintage mickey tee',150,'#f5f2e9',null);
commit;
