-- Supabase: SQL Editor -> New query -> paste -> Run. Run this file first, then seed.sql once.

-- Profiles hold the role. Clients can read their own row but cannot change it.
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'customer' check (role in ('customer', 'admin'))
);
create function handle_new_user() returns trigger language plpgsql security definer set search_path = public as $$
begin insert into profiles (id) values (new.id); return new; end $$;
create trigger on_auth_user_created after insert on auth.users for each row execute function handle_new_user();

create function is_admin() returns boolean language sql security definer stable set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

create table products (
  id bigint generated always as identity primary key,
  name text not null, description text not null default '', category text not null,
  price numeric(10,2) not null check (price >= 0),
  stock int not null default 0 check (stock >= 0),
  emoji text not null default '📦'
);

create table orders (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id),
  items jsonb not null,
  total numeric(10,2) not null,
  status text not null default 'Processing' check (status in ('Processing','Shipped','Delivered','Cancelled')),
  shipping jsonb not null,
  created_at timestamptz not null default now()
);
create index orders_user_idx on orders (user_id, created_at desc);

alter table profiles enable row level security;
alter table products enable row level security;
alter table orders enable row level security;

create policy "read own profile" on profiles for select to authenticated using (id = auth.uid());

create policy "anyone can browse products" on products for select to anon, authenticated using (true);
create policy "admins add products" on products for insert to authenticated with check (is_admin());
create policy "admins edit products" on products for update to authenticated using (is_admin()) with check (is_admin());
create policy "admins delete products" on products for delete to authenticated using (is_admin());

create policy "own orders or admin" on orders for select to authenticated using (user_id = auth.uid() or is_admin());
create policy "admins update orders" on orders for update to authenticated using (is_admin()) with check (is_admin());
-- No insert policy on orders: customers can only create orders through place_order() below.

-- Server-side checkout: prices and stock come from the database, never from the browser.
create function place_order(p_items jsonb, p_shipping jsonb) returns orders
language plpgsql security definer set search_path = public as $$
declare it jsonb; pr products; q int; total numeric := 0; lines jsonb := '[]'::jsonb; o orders;
begin
  if auth.uid() is null then raise exception 'Sign in to place an order.'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then raise exception 'Your cart is empty.'; end if;
  if length(trim(coalesce(p_shipping->>'name', ''))) < 2 or length(trim(coalesce(p_shipping->>'address', ''))) < 8
     or length(trim(coalesce(p_shipping->>'phone', ''))) < 7 then raise exception 'Complete your delivery details.'; end if;
  for it in select * from jsonb_array_elements(p_items) loop
    q := (it->>'qty')::int;
    if q is null or q < 1 then raise exception 'Invalid quantity.'; end if;
    select * into pr from products where id = (it->>'id')::bigint for update;
    if not found then raise exception 'A product in your cart no longer exists.'; end if;
    if pr.stock < q then raise exception 'Not enough stock for %.', pr.name; end if;
    update products set stock = stock - q where id = pr.id;
    total := total + pr.price * q;
    lines := lines || jsonb_build_object('product_id', pr.id, 'name', pr.name, 'price', pr.price, 'qty', q);
  end loop;
  insert into orders (user_id, items, total, shipping)
    values (auth.uid(), lines, total, jsonb_build_object('name', trim(p_shipping->>'name'), 'phone', trim(p_shipping->>'phone'), 'address', trim(p_shipping->>'address')))
    returning * into o;
  return o;
end $$;
revoke execute on function place_order(jsonb, jsonb) from public, anon;
grant execute on function place_order(jsonb, jsonb) to authenticated;

-- Cancelling an order puts its stock back.
create function restock_on_cancel() returns trigger language plpgsql security definer set search_path = public as $$
declare l jsonb;
begin
  if new.status = 'Cancelled' and old.status <> 'Cancelled' then
    for l in select * from jsonb_array_elements(old.items) loop
      update products set stock = stock + (l->>'qty')::int where id = (l->>'product_id')::bigint;
    end loop;
  end if;
  return new;
end $$;
create trigger orders_restock after update of status on orders for each row execute function restock_on_cancel();
