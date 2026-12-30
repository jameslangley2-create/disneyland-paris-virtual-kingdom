-- A public character sheet is only available to a currently present,
-- unblocked guest sharing the viewer's live park room.
-- No account identifiers, currency, inventory, private settings or coordinates.
begin;
create function public.vk_social_peer_profile(p_player_id uuid)
returns jsonb language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity(); t timestamptz:=clock_timestamp(); result jsonb;
begin
 select jsonb_build_object(
   'status','ok','id',sp.player_id,
   'nickname',vk_private.social_nickname(p.avatar),
   'look',vk_private.social_look(p.avatar),
   'displayedPins',to_jsonb(p.displayed_pins)
 ) into result
 from vk_private.social_players sp
 join vk_private.profiles p on p.user_id=sp.user_id
 join vk_private.social_presence target on target.user_id=sp.user_id
 join vk_private.social_presence viewer on viewer.user_id=u and viewer.zone=target.zone
 where sp.player_id=p_player_id and sp.user_id<>u
   and viewer.updated_at>t-interval '18 seconds'
   and target.updated_at>t-interval '18 seconds'
   and p.avatar is not null and p.suspended_at is null
   and not vk_private.social_blocked(u,sp.user_id);
 return coalesce(result,jsonb_build_object('status','not_found'));
end; $$;
revoke execute on function public.vk_social_peer_profile(uuid) from public,anon,authenticated;
grant execute on function public.vk_social_peer_profile(uuid) to authenticated;
commit;
