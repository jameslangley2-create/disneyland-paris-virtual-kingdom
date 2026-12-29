begin;
create table vk_private.online_settings(id boolean primary key default true check (id),multiplayer_enabled boolean not null default false);
insert into vk_private.online_settings(id,multiplayer_enabled) values(true,false);
alter table vk_private.online_settings enable row level security;
revoke all on vk_private.online_settings from public,anon,authenticated;
create or replace function public.vk_world_allowed() returns boolean
language sql stable security definer set search_path=pg_catalog as $$
 select auth.uid() is not null and coalesce(auth.jwt()->>'is_anonymous','false') <> 'true'
 and coalesce((select multiplayer_enabled from vk_private.online_settings where id),false)
 and not exists(select 1 from vk_private.profiles where user_id=auth.uid() and suspended_at is not null)
$$;
revoke execute on function public.vk_world_allowed() from public,anon,authenticated;
grant execute on function public.vk_world_allowed() to authenticated;
commit;
