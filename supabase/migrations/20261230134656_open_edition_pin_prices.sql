-- Standard open-edition pins cost 50 Park Coins; limited, rare, seasonal and rewards are unchanged.
update vk_private.pin_catalog set price=50
where id in ('castle-pin','cafe-pin','gifts-pin','bakery-pin','caseys-hotdog-pin','storybook-store-pin','disney-co-toy-pin','candy-palace-pin');
insert into vk_private.pin_catalog(id,price) values ('main-street-usa-pin',50) on conflict(id) do nothing;
