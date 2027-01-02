-- Both Village targets were inaccessible after its scenic-only closure.
-- Move the existing IDs, not the discoveries. Existing rewards and progress
-- continue to count; no extra collectible or reward is created.
do $$
begin
 if not exists(select 1 from vk_private.hidden_mickey_targets
    where id='hm04' and ((zone='village' and x=58 and z=128.4)
      or (zone='esplanade' and x=5.376 and z=141.94)))
    or not exists(select 1 from vk_private.hidden_mickey_targets
    where id='hm05' and ((zone='village' and x=92.4 and z=116.8)
      or (zone='esplanade' and x=-20 and z=137.60))) then
  raise exception 'Hidden Mickey relocation unexpectedly differs from prior target data';
 end if;
 if (select count(*) from vk_private.hidden_mickey_targets)<>20 then
  raise exception 'Hidden Mickey target count must remain 20';
 end if;
 update vk_private.hidden_mickey_targets set zone='esplanade',x=5.376,z=141.94 where id='hm04';
 update vk_private.hidden_mickey_targets set zone='esplanade',x=-20,z=137.60 where id='hm05';
end $$;
