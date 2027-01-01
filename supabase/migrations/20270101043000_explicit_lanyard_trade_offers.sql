-- Five favourite pins are wearable; the separate trade board contains
-- only consciously selected, owned and tradeable pins. Never backfill from
-- displayed_pins: older reward/purchase RPCs automatically populate that list.
alter table vk_private.profiles add column trade_offer_pins text[] not null default '{}'::text[];
alter table vk_private.profiles add constraint vk_trade_offer_pins_max_fifteen check(
 cardinality(trade_offer_pins)<=15 and array_position(trade_offer_pins,null) is null);

-- Project valid offers defensively, preserving the user's selected order.
-- Both ownership ledgers are checked, just as in the existing secure trade.
create function vk_private.valid_trade_offers(p vk_private.profiles) returns text[]
language sql stable set search_path=pg_catalog as $$
 select array(select k from
  (select k,min(ord) first_ord from unnest(p.trade_offer_pins) with ordinality q(k,ord)
   where k=any(p.pins) and k=any(p.owned_items) and vk_private.tradeable_pin(k)
   group by k order by min(ord) limit 15) s order by first_ord)
$$;
revoke all on function vk_private.valid_trade_offers(vk_private.profiles) from public,anon,authenticated;

-- Prune stale selections on every ownership change (trade or revocation).
-- This never adds a pin, touches currency or modifies either ownership ledger.
create function vk_private.prune_trade_offers() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 new.trade_offer_pins:=vk_private.valid_trade_offers(new);
 return new;
end $$;
revoke all on function vk_private.prune_trade_offers() from public,anon,authenticated;
create trigger vk_prune_trade_offers before update of pins,owned_items,trade_offer_pins on vk_private.profiles
for each row execute function vk_private.prune_trade_offers();

-- Preserve every field/legacy displayed selection in the private profile.
create or replace function vk_private.payload(p vk_private.profiles) returns jsonb
language sql stable set search_path=pg_catalog as $$
 select jsonb_build_object('avatar',p.avatar,'coins',p.coins,'pins',p.pins,'displayedPins',p.displayed_pins,
 'favoritePins',array(select id from unnest(p.favorite_pins) with ordinality f(id,ord) where id=any(p.pins) order by ord),
 'tradeOfferPins',vk_private.valid_trade_offers(p),
 'activePin',p.active_pin,'ownedItems',p.owned_items,'discoveries',p.discoveries,'meetGreetings',p.meet_greetings,'version',p.version)
$$;

-- Explicit opt-in setter. Server enforces current ownership, tradeability,
-- size and uniqueness; no asset, wallet, identity or ownership change.
create function public.vk_set_trade_offer_pins(p_pin_ids text[]) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.identity();p vk_private.profiles;result text:='invalid';
begin
 select * into p from vk_private.profiles where user_id=u for update;
 if not found or p.avatar is null or not coalesce(p.avatar->>'starter' in ('park','explorer','classic'),false)
 then raise exception 'Create your park character first' using errcode='42501';end if;
 if p.suspended_at is not null then raise exception 'Park account suspended' using errcode='42501';end if;
 if p_pin_ids is not null and coalesce(array_ndims(p_pin_ids),1)=1 and cardinality(p_pin_ids)<=15
 and array_position(p_pin_ids,null) is null and (select count(distinct id) from unnest(p_pin_ids) q(id))=cardinality(p_pin_ids) then
  if not(p_pin_ids <@ p.pins and p_pin_ids <@ p.owned_items) then result:='unowned';
  elsif exists(select 1 from unnest(p_pin_ids) q(id) where not vk_private.tradeable_pin(id)) then result:='not_tradeable';
  else
   if p.trade_offer_pins is distinct from p_pin_ids then
    update vk_private.profiles set trade_offer_pins=p_pin_ids,version=version+1 where user_id=u returning * into p;
   end if;
   result:='saved';
  end if;
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end $$;
revoke all on function public.vk_set_trade_offer_pins(text[]) from public,anon,authenticated;
grant execute on function public.vk_set_trade_offer_pins(text[]) to authenticated;

-- Retain exact existing room/TTL/block/privacy checks and old clients'
-- field name as a safe compatibility alias of explicit offers; never
-- return auto-populated legacy displays. Both old and new clients see only
-- opted-in offers and favourite pins, never the private pinbook or wallet.
create or replace function public.vk_social_peer_profile(p_player_id uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare u uuid:=vk_private.social_identity();t timestamptz:=clock_timestamp();result jsonb;
begin
 select jsonb_build_object('status','ok','id',sp.player_id,'nickname',vk_private.social_nickname(p.avatar),'look',vk_private.social_look(p.avatar),
 'displayedPins',vk_private.valid_trade_offers(p),'favoritePins',array(select id from unnest(p.favorite_pins) with ordinality f(id,ord) where id=any(p.pins) order by ord),
 'tradeOfferPins',vk_private.valid_trade_offers(p)) into result
 from vk_private.social_players sp join vk_private.profiles p on p.user_id=sp.user_id
 join vk_private.social_presence target on target.user_id=sp.user_id
 join vk_private.social_presence viewer on viewer.user_id=u and viewer.zone=target.zone
 where sp.player_id=p_player_id and sp.user_id<>u and viewer.updated_at>t-interval '18 seconds' and target.updated_at>t-interval '18 seconds'
 and p.avatar is not null and p.suspended_at is null and not vk_private.social_blocked(u,sp.user_id);
 return coalesce(result,jsonb_build_object('status','not_found'));
end $$;
revoke all on function public.vk_social_peer_profile(uuid) from public,anon,authenticated;
grant execute on function public.vk_social_peer_profile(uuid) to authenticated;
