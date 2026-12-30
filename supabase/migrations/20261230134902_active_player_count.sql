-- Anonymous splash-screen total: one recently active social-presence row
-- per signed-in account, across all rooms. Expose no user-specific data.
begin;

create index if not exists vk_social_presence_fresh on vk_private.social_presence(updated_at desc);

create or replace function public.vk_active_player_count()
returns bigint
language sql
stable
security definer
set search_path=pg_catalog
as $$
 select case
  when exists(select 1 from vk_private.online_settings where id and social_enabled)
  then (select count(*)
        from vk_private.social_presence pr
        join vk_private.profiles p using(user_id)
        where pr.updated_at>statement_timestamp()-interval '18 seconds'
          and p.avatar is not null and p.suspended_at is null)
  else null
 end
$$;

-- A deliberately public, no-argument aggregate endpoint. The source tables
-- remain private and RLS protected; no names, IDs, locations or sessions are exposed.
revoke all on function public.vk_active_player_count() from public, anon, authenticated;
grant execute on function public.vk_active_player_count() to anon, authenticated;

commit;
