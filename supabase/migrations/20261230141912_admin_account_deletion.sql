-- Permanent account removal, limited to a live administrator session.
-- No deletion occurs when this migration is installed. Only an explicit,
-- confirmed RPC call against a non-administrator account can delete a player.
begin;

alter table vk_private.admin_audit drop constraint admin_audit_action_check;
alter table vk_private.admin_audit add constraint admin_audit_action_check
 check(action in ('coins','suspend','restore','delete'));

-- A removed auth user may retain a previously minted JWT until expiry.
-- Reject that identity at every game-economy, ride and social RPC entry point.
create or replace function vk_private.identity() returns uuid
language plpgsql stable set search_path=pg_catalog as $$
declare u uuid:=auth.uid();
begin
 if u is null or coalesce(auth.jwt()->>'is_anonymous','false')='true' then
  raise exception 'A registered account is required' using errcode='42501';
 end if;
 if not exists(select 1 from auth.users where id=u) then
  raise exception 'Park account deleted' using errcode='42501';
 end if;
 if exists(select 1 from vk_private.profiles where user_id=u and suspended_at is not null) then
  raise exception 'Park account suspended' using errcode='42501';
 end if;
 return u;
end; $$;

-- Keep the existing rollout gate also closed to tokens from deleted accounts.
create or replace function public.vk_world_allowed() returns boolean
language sql stable security definer set search_path=pg_catalog as $$
 select auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false') <> 'true'
 and coalesce((select multiplayer_enabled from vk_private.online_settings where id),false)
 and exists(select 1 from auth.users where id=auth.uid())
 and not exists(select 1 from vk_private.profiles where user_id=auth.uid() and suspended_at is not null)
$$;

create function public.vk_admin_delete_account(
 p_target uuid,p_confirmation text,p_reason text,p_version bigint,p_request uuid
) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare
 actor uuid:=vk_private.admin_identity();
 sid text:=auth.jwt()->>'session_id';
 q text:=trim(coalesce(p_reason,''));
 target_email text; expected text; p vk_private.profiles; prior vk_private.admin_audit;
 deleted_rows integer;
begin
 -- Unlike ordinary account viewing, permanent deletion additionally requires
 -- a current server-side Auth session, not just an unexpired signed JWT.
 if sid is null or sid !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$' then
  raise exception 'Administrator session expired; sign in again' using errcode='42501';
 end if;
 perform 1 from auth.sessions where id=sid::uuid and user_id=actor for key share;
 if not found then
  raise exception 'Administrator session expired; sign in again' using errcode='42501';
 end if;
 -- Hold the membership through the transaction, so a concurrent revocation
 -- cannot be followed by a destructive action based on its old snapshot.
 perform 1 from vk_private.administrators where user_id=actor for key share;
 if not found then raise exception 'Administrator access required' using errcode='42501';end if;

 if p_target is null or p_request is null or p_version is null or p_version<0
  or char_length(q) not between 3 and 240 or p_confirmation is null
  or char_length(p_confirmation) not between 8 and 270 then
  raise exception 'Invalid account deletion request' using errcode='22023';
 end if;
 if p_target=actor or exists(select 1 from vk_private.administrators where user_id=p_target) then
  raise exception 'Administrator accounts cannot be deleted here' using errcode='42501';
 end if;
 perform pg_advisory_xact_lock(hashtextextended(p_request::text,0));
 select * into prior from vk_private.admin_audit where request_id=p_request;
 if found then
  if prior.actor_id<>actor or prior.target_id<>p_target or prior.action<>'delete' or prior.reason<>q then
   raise exception 'Request identifier already used' using errcode='22023';
  end if;
  return jsonb_build_object('status','already_deleted','request_id',p_request);
 end if;

 -- The Auth row lock serializes deletion/re-registration and prevents a new
 -- administrator membership from being created while the target is deleted.
 select email into target_email from auth.users where id=p_target for update;
 if not found then raise exception 'Player not found; refresh' using errcode='22023';end if;
 if exists(select 1 from vk_private.administrators where user_id=p_target) then
  raise exception 'Administrator accounts cannot be deleted here' using errcode='42501';
 end if;

 expected:='DELETE '||coalesce(nullif(target_email,''),p_target::text);
 if p_confirmation collate "C" <> expected collate "C" then
  raise exception 'Typed deletion confirmation does not match' using errcode='22023';
 end if;
 select * into p from vk_private.profiles where user_id=p_target for update;
 if coalesce(p.version,0)<>p_version then
  raise exception 'Player changed; refresh and retry' using errcode='40001';
 end if;
 -- Do not silently delete files that may reside in Storage. This park has no
 -- owned objects yet; if that changes, clean them up explicitly first.
 if exists(select 1 from storage.objects where owner_id=p_target::text or owner=p_target) then
  raise exception 'Account owns storage objects; remove those explicitly first' using errcode='22023';
 end if;

 -- Supabase Auth documents hard deletion directly from auth.users. Its FKs
 -- remove identities, sessions and refresh tokens; the park's cascading FKs
 -- remove profile, possessions, progress, presence, friends and game records.
 delete from auth.users where id=p_target;
 get diagnostics deleted_rows=row_count;
 if deleted_rows<>1 then raise exception 'Player not found; refresh' using errcode='22023';end if;
 -- Preserve an operational audit receipt, keyed by opaque IDs, not the email
 -- or confirmation phrase. Its lack of a target FK is intentional.
 insert into vk_private.admin_audit
  (request_id,actor_id,target_id,action,reason,before_coins,after_coins,before_suspended,after_suspended)
 values(p_request,actor,p_target,'delete',q,coalesce(p.coins,250),0,p.suspended_at is not null,false);
 return jsonb_build_object('status','deleted','request_id',p_request);
end; $$;

revoke all on function vk_private.identity() from public,anon,authenticated;
revoke all on function public.vk_world_allowed() from public,anon,authenticated;
grant execute on function public.vk_world_allowed() to authenticated;
revoke all on function public.vk_admin_delete_account(uuid,text,text,bigint,uuid) from public,anon,authenticated;
grant execute on function public.vk_admin_delete_account(uuid,text,text,bigint,uuid) to authenticated;

commit;
