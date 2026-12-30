-- Favorite pins are independently selected, never a second inventory or a
-- replacement for the 15 pin lanyard. Backfill existing displayed selections.
alter table vk_private.profiles add column favorite_pins text[] not null default '{}'::text[];
update vk_private.profiles p set favorite_pins=coalesce((select array_agg(id order by first_ord) from
 (select d.id,min(d.ord) first_ord from unnest(p.displayed_pins) with ordinality d(id,ord)
 where d.id=any(p.pins) group by d.id order by min(d.ord) limit 5) q),'{}'::text[]);
alter table vk_private.profiles add constraint vk_favorite_pins_max_five check(cardinality(favorite_pins)<=5 and array_position(favorite_pins,null) is null);
create or replace function vk_private.payload(p vk_private.profiles) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('avatar',p.avatar,'coins',p.coins,'pins',p.pins,'displayedPins',p.displayed_pins,
 'favoritePins',array(select id from unnest(p.favorite_pins) with ordinality f(id,ord) where id=any(p.pins) order by ord),
 'activePin',p.active_pin,'ownedItems',p.owned_items,'discoveries',p.discoveries,'meetGreetings',p.meet_greetings,'version',p.version)
$$;
create function public.vk_set_favorite_pins(p_pin_ids text[]) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;result text:='invalid';
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false) then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 if p_pin_ids is not null and coalesce(array_ndims(p_pin_ids),1)=1 and cardinality(p_pin_ids)<=5
 and array_position(p_pin_ids,null) is null and (select count(distinct id) from unnest(p_pin_ids) t(id))=cardinality(p_pin_ids) then
  if not(p_pin_ids <@ p.pins) then result:='unowned';
  else
   if p.favorite_pins is distinct from p_pin_ids then update vk_private.profiles set favorite_pins=p_pin_ids,version=version+1 where user_id=u returning * into p;end if;
   result:='saved';
  end if;
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_set_favorite_pins(text[]) from public,anon,authenticated;
grant execute on function public.vk_set_favorite_pins(text[]) to authenticated;
-- Same established privacy boundary: only same live room, fresh presence,
-- authenticated, unsuspended and mutually unblocked. Keep existing public
-- look/displayed pin projection for older clients. No private inventory.
create or replace function public.vk_social_peer_profile(p_player_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity();t timestamptz:=clock_timestamp();result jsonb;
begin
 select jsonb_build_object('status','ok','id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar),'look',vk_private.social_look(p.avatar),
 'displayedPins',to_jsonb(p.displayed_pins),'favoritePins',array(select id from unnest(p.favorite_pins) with ordinality f(id,ord) where id=any(p.pins) order by ord)) into result
 from vk_private.social_players sp join vk_private.profiles p on p.user_id=sp.user_id
 join vk_private.social_presence target on target.user_id=sp.user_id
 join vk_private.social_presence viewer on viewer.user_id=u and viewer.zone=target.zone
 where sp.player_id=p_player_id and sp.user_id<>u and viewer.updated_at>t-interval '18 seconds' and target.updated_at>t-interval '18 seconds'
 and p.avatar is not null and p.suspended_at is null and not vk_private.social_blocked(u,sp.user_id);
 return coalesce(result,jsonb_build_object('status','not_found'));
end $$;
revoke all on function public.vk_social_peer_profile(uuid) from public,anon,authenticated;
grant execute on function public.vk_social_peer_profile(uuid) to authenticated;
