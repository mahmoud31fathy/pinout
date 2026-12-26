-- Pinout: schema for the store, its orders and its stock ledger.
-- Money is stored in piastres (1 EGP = 100 piastres) so totals never hit rounding errors.

create type public.user_role as enum ('customer', 'admin');
create type public.order_status as enum ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled');
create type public.movement_reason as enum ('received', 'sale', 'order_cancelled', 'correction');

-- People ---------------------------------------------------------------------

create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text not null check (length(full_name) between 1 and 80),
  role        public.user_role not null default 'customer',
  created_at  timestamptz not null default now()
);

-- Every new account gets a profile. The role is never read from sign-up data,
-- so nobody can register themselves as an admin.
create function public.create_profile() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name)
  values (
    new.id,
    coalesce(nullif(left(trim(new.raw_user_meta_data ->> 'full_name'), 80), ''), 'Customer')
  );
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.create_profile();

-- Catalog --------------------------------------------------------------------

create table public.categories (
  id        smallint primary key,
  slug      text not null unique,
  name      text not null,
  position  smallint not null unique
);

create table public.products (
  id              uuid primary key default gen_random_uuid(),
  sku             text not null unique check (sku ~ '^[A-Z0-9-]{3,24}$'),
  name            text not null check (length(name) between 2 and 80),
  description     text not null default '',
  category_id     smallint not null references public.categories (id),
  drawing         text not null default 'generic',
  specs           jsonb not null default '[]' check (jsonb_typeof(specs) = 'array'),
  price_piastres  integer not null check (price_piastres > 0),
  stock_qty       integer not null default 0 constraint stock_not_negative check (stock_qty >= 0),
  reorder_level   integer not null default 5 check (reorder_level >= 0),
  archived_at     timestamptz,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index products_category_idx on public.products (category_id) where archived_at is null;

-- Cart -----------------------------------------------------------------------

create table public.cart_items (
  user_id     uuid not null references public.profiles (id) on delete cascade,
  product_id  uuid not null references public.products (id) on delete cascade,
  quantity    integer not null check (quantity between 1 and 999),
  added_at    timestamptz not null default now(),
  primary key (user_id, product_id)
);

-- Orders ---------------------------------------------------------------------

create table public.orders (
  id              uuid primary key default gen_random_uuid(),
  number          bigint generated always as identity (start with 1001) unique,
  user_id         uuid not null references public.profiles (id),
  status          public.order_status not null default 'pending',
  recipient       text not null,
  phone           text not null,
  address         text not null,
  city            text not null,
  total_piastres  integer not null check (total_piastres > 0),
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create index orders_user_idx on public.orders (user_id, created_at desc);
create index orders_created_idx on public.orders (created_at desc);

-- Name, SKU and price are copied in, so an old order never changes when a product does.
create table public.order_items (
  order_id             uuid not null references public.orders (id) on delete cascade,
  product_id           uuid not null references public.products (id),
  sku                  text not null,
  name                 text not null,
  unit_price_piastres  integer not null check (unit_price_piastres > 0),
  quantity             integer not null check (quantity > 0),
  primary key (order_id, product_id)
);

-- Stock ledger ---------------------------------------------------------------

create table public.stock_movements (
  id          bigint generated always as identity primary key,
  product_id  uuid not null references public.products (id),
  change      integer not null check (change <> 0),
  reason      public.movement_reason not null,
  order_id    uuid references public.orders (id),
  note        text,
  created_by  uuid references public.profiles (id),
  created_at  timestamptz not null default now()
);

create index stock_movements_product_idx on public.stock_movements (product_id, id desc);

-- products.stock_qty is a running total of this ledger. The trigger keeps it in step,
-- and the stock_not_negative check rejects any movement that would oversell.
create function public.apply_stock_movement() returns trigger
language plpgsql set search_path = '' as $$
begin
  update public.products
  set stock_qty = stock_qty + new.change, updated_at = now()
  where id = new.product_id;
  return new;
end $$;

create trigger on_stock_movement
  after insert on public.stock_movements
  for each row execute function public.apply_stock_movement();

-- Access ---------------------------------------------------------------------
-- The app reads and writes through its own REST API, which connects as the table owner.
-- Row-level security with no policies means the public Supabase key can read nothing.

alter table public.profiles         enable row level security;
alter table public.categories       enable row level security;
alter table public.products         enable row level security;
alter table public.cart_items       enable row level security;
alter table public.orders           enable row level security;
alter table public.order_items      enable row level security;
alter table public.stock_movements  enable row level security;

revoke all on all tables in schema public from anon, authenticated;
revoke all on function public.create_profile() from public, anon, authenticated;
