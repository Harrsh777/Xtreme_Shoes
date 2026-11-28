-- =====================================================================
-- Xtreme Shoes — Complete Database Schema (Supabase Postgres)
-- Matches specification from project.md
-- Fully Idempotent (safe to re-run multiple times)
-- =====================================================================

-- 1. EXTENSIONS
create extension if not exists "uuid-ossp";
create extension if not exists "citext";
create extension if not exists "pg_trgm";

-- 2. ENUMS (Safe against re-runs)
do $$ begin create type user_role as enum ('customer', 'staff', 'admin'); exception when duplicate_object then null; end $$;
do $$ begin create type product_status as enum ('draft', 'active', 'archived'); exception when duplicate_object then null; end $$;
do $$ begin create type gender as enum ('men', 'women', 'unisex', 'kids'); exception when duplicate_object then null; end $$;
do $$ begin create type discount_type as enum ('percentage', 'fixed'); exception when duplicate_object then null; end $$;
do $$ begin create type coupon_type as enum ('percentage', 'fixed', 'free_shipping'); exception when duplicate_object then null; end $$;
do $$ begin create type payment_method as enum ('razorpay', 'cod'); exception when duplicate_object then null; end $$;
do $$ begin create type payment_status as enum ('pending', 'authorized', 'captured', 'failed', 'refunded', 'partially_refunded'); exception when duplicate_object then null; end $$;
do $$ begin create type order_status as enum ('pending_payment', 'placed', 'confirmed', 'packed', 'shipped', 'delivered', 'cancelled', 'return_requested', 'returned', 'refunded'); exception when duplicate_object then null; end $$;
do $$ begin create type movement_reason as enum ('restock', 'sale', 'cancel_restock', 'return_restock', 'damage', 'correction', 'offline_sale', 'initial'); exception when duplicate_object then null; end $$;
do $$ begin create type return_status as enum ('requested', 'approved', 'rejected', 'received', 'refunded', 'exchanged'); exception when duplicate_object then null; end $$;

-- 3. PROFILES & ADDRESSES
create table if not exists profiles (
  id            uuid primary key references auth.users(id) on delete cascade,
  full_name     text,
  phone         text,
  role          user_role not null default 'customer',
  is_blocked    boolean not null default false,
  marketing_opt_in boolean not null default false,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now()
);

create table if not exists addresses (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null references profiles(id) on delete cascade,
  full_name     text not null,
  phone         text not null,
  line1         text not null,
  line2         text,
  landmark      text,
  city          text not null,
  state         text not null,
  pincode       text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default    boolean not null default false,
  created_at    timestamptz not null default now()
);

-- 4. TAXONOMY & ATTRIBUTES
create table if not exists brands (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  slug          citext unique not null,
  logo_url      text,
  banner_url    text,
  description   text,
  is_local      boolean not null default false,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  created_at    timestamptz not null default now()
);

create table if not exists categories (
  id            uuid primary key default gen_random_uuid(),
  parent_id     uuid references categories(id) on delete restrict,
  name          text not null,
  slug          citext not null,
  path          text not null,             -- e.g. 'men/formal/oxfords'
  image_url     text,
  description   text,
  sort_order    int not null default 0,
  is_active     boolean not null default true,
  seo_title     text,
  seo_description text,
  unique (parent_id, slug)
);

create table if not exists colors (
  id            uuid primary key default gen_random_uuid(),
  name          text unique not null,      -- 'Black', 'Tan'
  hex           text not null check (hex ~ '^#[0-9A-Fa-f]{6}$'),
  sort_order    int not null default 0
);

create table if not exists sizes (
  id            uuid primary key default gen_random_uuid(),
  label         text unique not null,      -- 'UK 7'
  uk            numeric(3,1),
  us            numeric(3,1),
  eu            numeric(3,1),
  cm            numeric(4,1),
  sort_order    int not null default 0
);

create table if not exists size_charts (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  data          jsonb not null              -- rows/columns sizing data
);

-- 5. PRODUCTS & VARIANTS
create table if not exists products (
  id                    uuid primary key default gen_random_uuid(),
  name                  text not null,
  slug                  citext unique not null,
  brand_id              uuid not null references brands(id),
  category_id           uuid not null references categories(id),
  gender                gender not null,
  short_description     text,
  description_html      text,
  attributes            jsonb not null default '{}',
  tags                  text[] not null default '{}',
  hsn_code              text,
  gst_rate              numeric(4,2),
  base_price_paise      int not null check (base_price_paise > 0),
  compare_at_price_paise int check (compare_at_price_paise is null or compare_at_price_paise >= base_price_paise),
  cost_price_paise      int,
  max_qty_per_order     int not null default 5,
  status                product_status not null default 'draft',
  is_featured           boolean not null default false,
  is_new_arrival        boolean not null default false,
  size_chart_id         uuid references size_charts(id),
  seo_title             text,
  seo_description       text,
  published_at          timestamptz,
  archived_at           timestamptz,
  search_vector         tsvector,
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

-- Search vector trigger (maintains search_vector automatically)
create or replace function products_search_vector_trigger() returns trigger as $$
begin
  new.search_vector :=
    setweight(to_tsvector('simple', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('simple', coalesce(array_to_string(new.tags, ' '), '')), 'B') ||
    setweight(to_tsvector('simple', coalesce(new.short_description, '')), 'C');
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_products_search_vector on products;
create trigger trg_products_search_vector
before insert or update on products
for each row execute function products_search_vector_trigger();

create table if not exists product_variants (
  id                    uuid primary key default gen_random_uuid(),
  product_id            uuid not null references products(id) on delete cascade,
  color_id              uuid references colors(id),
  size_id               uuid references sizes(id),
  sku                   text unique not null,
  barcode               text,
  price_paise           int,
  compare_at_price_paise int,
  stock_on_hand         int not null default 0 check (stock_on_hand >= 0),
  stock_reserved        int not null default 0 check (stock_reserved >= 0),
  low_stock_threshold   int,
  is_active             boolean not null default true,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now(),
  unique (product_id, color_id, size_id),
  check (stock_reserved <= stock_on_hand)
);

create table if not exists product_images (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  color_id      uuid references colors(id),
  storage_path  text not null,
  alt_text      text,
  width         int,
  height        int,
  sort_order    int not null default 0,
  is_primary    boolean not null default false
);

create table if not exists collections (
  id            uuid primary key default gen_random_uuid(),
  title         text not null,
  slug          citext unique not null,
  description   text,
  image_url     text,
  rule          jsonb,
  is_active     boolean not null default true,
  sort_order    int not null default 0
);

create table if not exists collection_products (
  collection_id uuid references collections(id) on delete cascade,
  product_id    uuid references products(id) on delete cascade,
  sort_order    int not null default 0,
  primary key (collection_id, product_id)
);

create table if not exists price_history (
  id            bigint generated always as identity primary key,
  product_id    uuid references products(id) on delete cascade,
  variant_id    uuid references product_variants(id) on delete cascade,
  old_price_paise int,
  new_price_paise int,
  changed_by    uuid references profiles(id),
  changed_at    timestamptz not null default now()
);

-- 6. INVENTORY MOVEMENTS & RESERVATIONS
create table if not exists inventory_movements (
  id            bigint generated always as identity primary key,
  variant_id    uuid not null references product_variants(id) on delete cascade,
  delta         int not null,
  reason        movement_reason not null,
  order_id      uuid,
  note          text,
  actor_id      uuid references profiles(id),
  created_at    timestamptz not null default now()
);

create table if not exists stock_reservations (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null,
  variant_id    uuid not null references product_variants(id),
  quantity      int not null check (quantity > 0),
  expires_at    timestamptz not null,
  released_at   timestamptz
);

create table if not exists stock_alerts (
  id            uuid primary key default gen_random_uuid(),
  variant_id    uuid not null references product_variants(id) on delete cascade,
  email         citext not null,
  user_id       uuid references profiles(id),
  notified_at   timestamptz,
  unique (variant_id, email)
);

-- 7. PROMOTIONS & COUPONS
create table if not exists discounts (
  id            uuid primary key default gen_random_uuid(),
  name          text not null,
  type          discount_type not null,
  value         int not null check (value > 0),
  applies_to_all boolean not null default false,
  starts_at     timestamptz not null,
  ends_at       timestamptz,
  priority      int not null default 0,
  show_countdown boolean not null default false,
  is_active     boolean not null default true,
  created_by    uuid references profiles(id),
  created_at    timestamptz not null default now(),
  check (type <> 'percentage' or value between 1 and 90)
);

create table if not exists discount_targets (
  discount_id   uuid references discounts(id) on delete cascade,
  target_type   text not null check (target_type in ('product','variant','category','brand','collection')),
  target_id     uuid not null,
  primary key (discount_id, target_type, target_id)
);

create table if not exists coupons (
  id                    uuid primary key default gen_random_uuid(),
  code                  citext unique not null,
  description           text,
  type                  coupon_type not null,
  value                 int not null default 0,
  max_discount_paise    int,
  min_cart_paise        int not null default 0,
  min_quantity          int not null default 1,
  first_order_only      boolean not null default false,
  usage_limit_total     int,
  usage_limit_per_user  int default 1,
  times_used            int not null default 0,
  stackable_with_sale   boolean not null default true,
  starts_at             timestamptz not null default now(),
  ends_at               timestamptz,
  is_active             boolean not null default true,
  scope                 jsonb not null default '{}',
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now()
);

-- 8. CARTS & ITEMS
create table if not exists carts (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid unique references profiles(id) on delete cascade,
  guest_token_hash  text unique,
  coupon_id         uuid references coupons(id),
  updated_at        timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  check (user_id is not null or guest_token_hash is not null)
);

create table if not exists cart_items (
  id                uuid primary key default gen_random_uuid(),
  cart_id           uuid not null references carts(id) on delete cascade,
  variant_id        uuid not null references product_variants(id) on delete cascade,
  quantity          int not null check (quantity between 1 and 10),
  price_at_add_paise int not null,
  added_at          timestamptz not null default now(),
  unique (cart_id, variant_id)
);

-- 9. ORDERS & PAYMENTS
create table if not exists orders (
  id                    uuid primary key default gen_random_uuid(),
  order_number          text unique not null,
  user_id               uuid references profiles(id),
  email                 citext not null,
  phone                 text not null,
  status                order_status not null default 'pending_payment',
  payment_method        payment_method not null,
  payment_status        payment_status not null default 'pending',
  shipping_address      jsonb not null,
  billing_address       jsonb,
  subtotal_paise        int not null,
  mrp_total_paise       int not null,
  product_discount_paise int not null default 0,
  coupon_id             uuid references coupons(id),
  coupon_code           text,
  coupon_discount_paise int not null default 0,
  shipping_paise        int not null default 0,
  cod_fee_paise         int not null default 0,
  total_paise           int not null check (total_paise >= 0),
  tax_breakdown         jsonb,
  courier_name          text,
  tracking_number       text,
  tracking_url          text,
  notes_internal        text,
  customer_note         text,
  placed_at             timestamptz,
  shipped_at            timestamptz,
  delivered_at          timestamptz,
  cancelled_at          timestamptz,
  cancel_reason         text,
  idempotency_key       uuid unique not null,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists order_items (
  id                uuid primary key default gen_random_uuid(),
  order_id          uuid not null references orders(id) on delete cascade,
  variant_id        uuid references product_variants(id) on delete set null,
  product_id        uuid references products(id) on delete set null,
  product_name      text not null,
  brand_name        text not null,
  sku               text not null,
  color_name        text,
  size_label        text,
  image_path        text,
  unit_mrp_paise    int not null,
  unit_price_paise  int not null,
  quantity          int not null check (quantity > 0),
  line_total_paise  int not null,
  coupon_share_paise int not null default 0,
  hsn_code          text,
  gst_rate          numeric(4,2)
);

create table if not exists payments (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references orders(id) on delete cascade,
  provider              text not null default 'razorpay',
  provider_order_id     text unique,
  provider_payment_id   text unique,
  amount_paise          int not null,
  status                payment_status not null default 'pending',
  method                text,
  raw_event             jsonb,
  created_at            timestamptz not null default now(),
  updated_at            timestamptz not null default now()
);

create table if not exists refunds (
  id                    uuid primary key default gen_random_uuid(),
  order_id              uuid not null references orders(id),
  payment_id            uuid references payments(id),
  provider_refund_id    text unique,
  amount_paise          int not null check (amount_paise > 0),
  reason                text,
  status                text not null default 'pending',
  created_by            uuid references profiles(id),
  created_at            timestamptz not null default now()
);

create table if not exists order_status_history (
  id            bigint generated always as identity primary key,
  order_id      uuid not null references orders(id) on delete cascade,
  from_status   order_status,
  to_status     order_status not null,
  actor_id      uuid references profiles(id),
  note          text,
  created_at    timestamptz not null default now()
);

create table if not exists return_requests (
  id            uuid primary key default gen_random_uuid(),
  order_id      uuid not null references orders(id),
  order_item_id uuid not null references order_items(id),
  user_id       uuid references profiles(id),
  type          text not null check (type in ('return','exchange')),
  reason        text not null,
  exchange_variant_id uuid references product_variants(id),
  photos        text[] default '{}',
  status        return_status not null default 'requested',
  admin_note    text,
  created_at    timestamptz not null default now()
);

create table if not exists webhook_events (
  id            text primary key,
  provider      text not null,
  type          text not null,
  received_at   timestamptz not null default now(),
  processed_at  timestamptz
);

create table if not exists coupon_redemptions (
  id            uuid primary key default gen_random_uuid(),
  coupon_id     uuid not null references coupons(id),
  order_id      uuid not null references orders(id) on delete cascade,
  user_id       uuid references profiles(id),
  email         citext not null,
  discount_paise int not null,
  created_at    timestamptz not null default now(),
  unique (coupon_id, order_id)
);

-- 10. ENGAGEMENT, CMS & STORE CONFIG
create table if not exists wishlist_items (
  user_id       uuid references profiles(id) on delete cascade,
  product_id    uuid references products(id) on delete cascade,
  created_at    timestamptz not null default now(),
  primary key (user_id, product_id)
);

create table if not exists reviews (
  id            uuid primary key default gen_random_uuid(),
  product_id    uuid not null references products(id) on delete cascade,
  user_id       uuid not null references profiles(id) on delete cascade,
  order_item_id uuid references order_items(id),
  rating        int not null check (rating between 1 and 5),
  title         text,
  body          text,
  photos        text[] default '{}',
  is_approved   boolean not null default false,
  admin_reply   text,
  created_at    timestamptz not null default now(),
  unique (product_id, user_id)
);

create table if not exists banners (
  id            uuid primary key default gen_random_uuid(),
  title         text,
  subtitle      text,
  image_desktop_path text not null,
  image_mobile_path  text,
  cta_label     text,
  cta_href      text,
  placement     text not null default 'hero',
  starts_at     timestamptz,
  ends_at       timestamptz,
  sort_order    int not null default 0,
  is_active     boolean not null default true
);

create table if not exists homepage_sections (
  id            uuid primary key default gen_random_uuid(),
  type          text not null,
  title         text,
  config        jsonb not null default '{}',
  sort_order    int not null default 0,
  is_active     boolean not null default true
);

create table if not exists store_settings (
  id            int primary key default 1 check (id = 1),
  store_name    text not null default 'Xtreme Shoes',
  gstin         text,
  support_email text,
  support_phone text,
  whatsapp      text,
  address       jsonb,
  announcement_text text,
  announcement_href text,
  flat_shipping_paise int not null default 9900,
  free_shipping_min_paise int not null default 99900,
  cod_enabled   boolean not null default true,
  cod_fee_paise int not null default 0,
  cod_max_order_paise int not null default 500000,
  return_window_days int not null default 7,
  low_stock_default int not null default 3,
  reviews_require_approval boolean not null default true,
  staff_can_edit_prices boolean not null default false,
  invoice_prefix text not null default 'XS',
  updated_at    timestamptz not null default now()
);

create table if not exists audit_logs (
  id            bigint generated always as identity primary key,
  actor_id      uuid references profiles(id),
  action        text not null,
  entity_type   text not null,
  entity_id     text,
  before        jsonb,
  after         jsonb,
  ip            inet,
  user_agent    text,
  created_at    timestamptz not null default now()
);

create table if not exists visitors (
  id            uuid primary key default gen_random_uuid(),
  full_name     text,
  email         citext,
  phone         text,
  source        text default 'welcome_modal_10s',
  created_at    timestamptz not null default now()
);

-- 11. PUBLIC LISTING VIEW (Hides cost price, calculates available stock)
create or replace view product_listings with (security_invoker = true) as
select
  p.id, p.slug, p.name, p.gender, p.tags, p.is_featured, p.is_new_arrival, p.published_at,
  b.name as brand_name, b.slug as brand_slug,
  c.path as category_path,
  min(coalesce(v.price_paise, p.base_price_paise))                  as min_price_paise,
  max(coalesce(v.compare_at_price_paise, p.compare_at_price_paise)) as mrp_paise,
  sum(greatest(v.stock_on_hand - v.stock_reserved, 0))              as available_stock,
  array_agg(distinct v.size_id)  filter (where v.stock_on_hand - v.stock_reserved > 0) as in_stock_size_ids,
  array_agg(distinct v.color_id) as color_ids,
  (select storage_path from product_images i where i.product_id = p.id order by is_primary desc, sort_order limit 1) as primary_image
from products p
join brands b on b.id = p.brand_id
join categories c on c.id = p.category_id
left join product_variants v on v.product_id = p.id and v.is_active
where p.status = 'active' and p.archived_at is null
group by p.id, b.name, b.slug, c.path;

-- 12. ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
alter table profiles enable row level security;
alter table addresses enable row level security;
alter table brands enable row level security;
alter table categories enable row level security;
alter table colors enable row level security;
alter table sizes enable row level security;
alter table size_charts enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table product_images enable row level security;
alter table collections enable row level security;
alter table collection_products enable row level security;
alter table inventory_movements enable row level security;
alter table stock_reservations enable row level security;
alter table discounts enable row level security;
alter table discount_targets enable row level security;
alter table coupons enable row level security;
alter table coupon_redemptions enable row level security;
alter table carts enable row level security;
alter table cart_items enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table refunds enable row level security;
alter table order_status_history enable row level security;
alter table return_requests enable row level security;
alter table wishlist_items enable row level security;
alter table reviews enable row level security;
alter table banners enable row level security;
alter table homepage_sections enable row level security;
alter table store_settings enable row level security;
alter table audit_logs enable row level security;
alter table visitors enable row level security;

create policy "anyone can insert visitor" on visitors for insert with check (true);
create policy "anyone can view visitors" on visitors for select using (true);
