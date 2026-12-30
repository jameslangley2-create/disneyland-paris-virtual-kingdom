-- Castle Fireworks Champion Hat: five consecutive newly verified perfect ranked shows.
-- No backfill from old leaderboard scores or prior show history.
begin;
insert into vk_private.clothing_catalog(id,slot,style,price,color,kit)
 values('fireworks-champion-hat','hat','fireworks champion hat',0,null,null);
alter table vk_private.fireworks_progress add column perfect_streak integer not null default 0
 check(perfect_streak between 0 and 5);
alter table vk_private.fireworks_runs add column champion_hat_awarded boolean not null default false;

-- Lifecycle RPCs already serialize through the account's locked profile. An
-- active run's single transition to abort/expiry breaks the current streak.
-- Subsequent duplicate abort/expiry or deletion of ancient ledger rows never
-- affects a later streak. The permanent wardrobe reward is never revoked.
create function vk_private.fireworks_reset_streak() returns trigger
language plpgsql set search_path=pg_catalog as $$
begin
 if old.status='active' and new.status in ('aborted','expired') then
  update vk_private.fireworks_progress set perfect_streak=0
   where user_id=new.user_id and perfect_streak<>0;
 end if;
 return new;
end; $$;
revoke all on function vk_private.fireworks_reset_streak() from public,anon,authenticated;
create trigger vk_fireworks_reset_streak after update of status on vk_private.fireworks_runs
 for each row when (old.status is distinct from new.status) execute function vk_private.fireworks_reset_streak();

create or replace function vk_private.fireworks_progress_payload(p vk_private.profiles) returns jsonb
language sql stable set search_path=pg_catalog as $$
select jsonb_build_object('best',coalesce(b.score,0),'hasPlayed',b.user_id is not null,
 'shows',coalesce(g.shows,0),'goldShows',coalesce(g.gold_shows,0),
 'keys',coalesce(g.keys_earned-g.chests_opened,0),'chestsOpened',coalesce(g.chests_opened,0),
 'perfectStreak',case when exists(select 1 from vk_private.fireworks_runs r where r.user_id=p.user_id and r.status='active' and r.expires_at<=now()) then 0 else coalesce(g.perfect_streak,0) end,
 'championHatOwned','wear:fireworks-champion-hat'=any(p.owned_items),
 'pins',to_jsonb(array(select id from unnest(p.pins) as id where id in
 ('fireworks-bronze-medal','fireworks-silver-medal','fireworks-gold-medal','fireworks-champion-pin','fireworks-treasure-pin'))))
from (select p.user_id as user_id) u
left join vk_private.fireworks_progress g using(user_id)
left join vk_private.fireworks_best b using(user_id);
$$;
revoke execute on function vk_private.fireworks_progress_payload(vk_private.profiles) from public,anon,authenticated;

create or replace function public.vk_fireworks_progress() returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();
begin
 update vk_private.fireworks_runs set status='expired',ended_at=expires_at
  where user_id=p.user_id and status='active' and expires_at<=clock_timestamp();
 return vk_private.fireworks_progress_payload(p);
end; $$;
create or replace function public.vk_fireworks_complete(p_token uuid,p_events jsonb) returns jsonb
language plpgsql security definer set search_path=pg_catalog as $$
declare p vk_private.profiles:=vk_private.fireworks_identity();t timestamptz:=clock_timestamp();r vk_private.fireworks_runs;
 result text;v_score integer;v_tier text;award integer;first_pin boolean; g vk_private.fireworks_progress; old_best integer; v_new_best boolean; medal_ids text[]:='{}'; earned_pins text[]:='{}'; v_key_awarded boolean; v_hat_awarded boolean:=false; pin_id text;
begin
 select * into r from vk_private.fireworks_runs where token=p_token and user_id=p.user_id;
 if not found then result:='invalid';
 elsif r.status='completed' then result:='already_completed';
 elsif r.status='aborted' then result:='aborted';
 elsif r.status='expired' then result:='expired';
 elsif t>=r.expires_at then
  update vk_private.fireworks_runs set status='expired',ended_at=expires_at where token=r.token;
  result:='expired';
 elsif t<r.started_at+interval '75 seconds' then
  return jsonb_build_object('status','too_early','remainingSeconds',ceil(extract(epoch from r.started_at+interval '75 seconds'-t))::integer,'profile',vk_private.payload(p));
 else
  v_score:=vk_private.fireworks_score(r.seed,p_events);
  if v_score is null then return jsonb_build_object('status','invalid','profile',vk_private.payload(p));end if;
  v_tier:=vk_private.fireworks_tier(v_score);
  award:=case when v_score=0 then 0 when v_tier='gold' then 100 when v_tier='silver' then 75 when v_tier='bronze' then 50 else 25 end;
  first_pin:=not ('castle-fireworks-game-pin'=any(p.pins));
  if first_pin then
   p.pins:=array_append(p.pins,'castle-fireworks-game-pin');
   if cardinality(p.displayed_pins)<15 then
    p.displayed_pins:=array_append(p.displayed_pins,'castle-fireworks-game-pin');
    p.active_pin:=coalesce(p.active_pin,'castle-fireworks-game-pin');
   end if;
  end if;
  if not ('castle-fireworks-game-pin'=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,'castle-fireworks-game-pin');end if;
  select score into old_best from vk_private.fireworks_best where user_id=p.user_id;
  v_new_best:=old_best is null or v_score>old_best;
  v_key_awarded:=v_score>=30000;
  insert into vk_private.fireworks_progress(user_id,shows,gold_shows,keys_earned,perfect_streak)
   values(p.user_id,1,case when v_score>=27000 then 1 else 0 end,case when v_key_awarded then 1 else 0 end,case when v_score=36000 then 1 else 0 end)
   on conflict(user_id) do update set shows=fireworks_progress.shows+1,
    gold_shows=fireworks_progress.gold_shows+excluded.gold_shows,keys_earned=fireworks_progress.keys_earned+excluded.keys_earned,
    perfect_streak=case when v_score=36000 then least(5,fireworks_progress.perfect_streak+1) else 0 end
   returning * into g;
  -- Only a newly completed verified 36,000 run advances the consecutive streak.
  -- The canonical wardrobe item is granted once and survives later resets.
  if g.perfect_streak=5 and not ('wear:fireworks-champion-hat'=any(p.owned_items)) then
   p.owned_items:=array_append(p.owned_items,'wear:fireworks-champion-hat');
   v_hat_awarded:=true;
  end if;
  -- Previous personal best counts for the medal collection; keys and gold-show
  -- count are earned on new runs after this release.
  if greatest(v_score,coalesce(old_best,0))>=11000 then medal_ids:=array_append(medal_ids,'fireworks-bronze-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=19000 then medal_ids:=array_append(medal_ids,'fireworks-silver-medal');end if;
  if greatest(v_score,coalesce(old_best,0))>=27000 then medal_ids:=array_append(medal_ids,'fireworks-gold-medal');end if;
  if g.gold_shows>=10 then medal_ids:=array_append(medal_ids,'fireworks-champion-pin');end if;
  foreach pin_id in array medal_ids loop
   if not (pin_id=any(p.pins)) then
    p.pins:=array_append(p.pins,pin_id);earned_pins:=array_append(earned_pins,pin_id);
    if cardinality(p.displayed_pins)<15 then p.displayed_pins:=array_append(p.displayed_pins,pin_id);p.active_pin:=coalesce(p.active_pin,pin_id);end if;
   end if;
   if not (pin_id=any(p.owned_items)) then p.owned_items:=array_append(p.owned_items,pin_id);end if;
  end loop;
  update vk_private.fireworks_runs set status='completed',ended_at=t,score=v_score,tier=v_tier,coins_awarded=award,first_pin_awarded=first_pin,new_best=v_new_best,key_awarded=v_key_awarded,progress_pins=earned_pins,champion_hat_awarded=v_hat_awarded
   where token=r.token returning * into r;
  update vk_private.profiles set coins=coins+award,pins=p.pins,displayed_pins=p.displayed_pins,active_pin=p.active_pin,
   owned_items=p.owned_items,version=version+1 where user_id=p.user_id returning * into p;
  insert into vk_private.fireworks_best(user_id,score,tier,completed_at) values(p.user_id,v_score,v_tier,t)
   on conflict(user_id) do update set score=excluded.score,tier=excluded.tier,completed_at=excluded.completed_at
   where fireworks_best.score<excluded.score;
  result:='completed';
 end if;
 if result in ('completed','already_completed') then
  return jsonb_build_object('status',result,'profile',vk_private.payload(p),'score',r.score,'tier',r.tier,
   'coinsAwarded',r.coins_awarded,'firstPinAwarded',r.first_pin_awarded,'leaderboard',vk_private.fireworks_leaderboard(p.user_id),
   'newBest',r.new_best,'keyAwarded',r.key_awarded,'newPins',to_jsonb(r.progress_pins),'championHatAwarded',r.champion_hat_awarded,'progress',vk_private.fireworks_progress_payload(p));
 end if;
 return jsonb_build_object('status',result,'profile',vk_private.payload(p));
end; $$;
create or replace function vk_private.social_look(a jsonb) returns jsonb
language sql immutable set search_path=pg_catalog as $$
 select coalesce(jsonb_object_agg(k,a->>k),'{}'::jsonb) from (values
    ('gender',array['male','female']),
    ('face',array['oval','angular','round']),
    ('skin',array['#f1c7a5','#ffdbbf','#d6a27e','#ba7959','#a96f4f','#865238','#70452f','#472b24']),
    ('eyes',array['brown','hazel','blue','green','grey']),
    ('hair',array['#503a32','#241b18','#a8753e','#d8c18a','#8b929c']),
    ('hairStyle',array['taper fade','classic','long','bun','spiky','curly','crop','bob','ponytail','side part','twin buns','curly bob','long curls','high curls','textured crop','slick back','layered waves','buzz cut','bald']),
    ('beard',array['none','stubble','moustache','goatee','full beard','heavy stubble','short boxed beard','circle beard','van dyke','handlebar moustache']),
    ('build',array['athletic','average','slim','muscular']),
    ('eyeShape',array['almond','soft','lifted']),
    ('eyeSize',array['medium','small','large']),
    ('brows',array['natural','bold','arched','fine']),
    ('nose',array['classic','button','broad']),
    ('earrings',array['none','studs','hoops']),
    ('freckles',array['none','light']),
    ('hat',array['none','round ears','rose ears','stitch ears','safari','backwards cap','navy cap','red cap','green cap','fireworks champion hat']),
    ('glasses',array['none','round','square','sunglasses']),
    ('outfitStyle',array['varsity','field','letter','hoodie','breton','sweater','adventurer','royal','classic']),
    ('bottoms',array['jeans','cargo trousers','shorts','skirt','chinos']),
    ('shoes',array['trainers','boots','high tops']),
    ('outfit',array['#21395c','#63633d','#b02132','#207577','#943843','#c39740','#465f44','#654076','#375570','#385b78']),
    ('trousers',array['#486987','#ac956a','#527295','#543854','#9c8c74','#303b4a'])
 ) as cosmetics(k,allowed)
 where a->>k=any(allowed)
$$;
revoke all on function vk_private.social_look(jsonb) from public,anon,authenticated;
commit;
