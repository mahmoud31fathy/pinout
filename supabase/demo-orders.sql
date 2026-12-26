-- Optional. Adds two weeks of sample orders so the dashboard has something to show.
-- Run it once, after creating an account and making it an admin. The names are invented.
do $$
declare
  buyer uuid; new_order uuid; line record; days_ago int; state public.order_status; placed timestamptz;
  names text[] := array['Omar Nabil','Hana Mostafa','Youssef Sami','Mariam Tarek','Karim Fouad','Nour Hassan'];
  cities text[] := array['Cairo','Zagazig','Mansoura','Giza','Ismailia'];
begin
  select id into buyer from public.profiles where role = 'admin' order by created_at limit 1;
  if buyer is null then raise exception 'Create an account and make it an admin first.'; end if;
  perform setseed(0.42);

  for n in 0..17 loop
    days_ago := 13 - (n * 13 / 17);
    placed := now() - make_interval(days => days_ago, hours => (n % 5));
    state := case when n = 6 then 'cancelled' when days_ago > 5 then 'delivered' when days_ago > 2 then 'shipped'
                  when days_ago > 1 then 'confirmed' else 'pending' end;
    insert into public.orders (user_id, status, recipient, phone, address, city, total_piastres, created_at, updated_at)
    values (buyer, state, names[1 + n % 6], '01012345678', (n + 3) || ' Example Street', cities[1 + n % 5], 1, placed, placed)
    returning id into new_order;

    for line in select id, sku, name, price_piastres, 1 + floor(random() * 3)::int as quantity
                from public.products where archived_at is null and stock_qty >= 12 order by random() limit 1 + n % 3 loop
      insert into public.order_items values (new_order, line.id, line.sku, line.name, line.price_piastres, line.quantity);
      insert into public.stock_movements (product_id, change, reason, order_id, created_by, created_at)
      values (line.id, -line.quantity, 'sale', new_order, buyer, placed);
      if state = 'cancelled' then
        insert into public.stock_movements (product_id, change, reason, order_id, created_by, created_at)
        values (line.id, line.quantity, 'order_cancelled', new_order, buyer, placed);
      end if;
    end loop;
    update public.orders set total_piastres = (select sum(unit_price_piastres * quantity) from public.order_items where order_id = new_order)
    where id = new_order;
  end loop;
end $$;
