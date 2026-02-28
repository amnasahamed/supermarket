-- Run this in the Supabase SQL editor for the project linked to
-- VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY.

begin;

create table if not exists public.supermarkets (
  id text primary key,
  name text not null,
  slug text not null unique,
  logo text,
  description text,
  address text,
  city text,
  area text,
  "pinCode" text,
  phone text,
  "whatsappNumber" text not null,
  "upiId" text,
  email text not null,
  "themeColor" text,
  "openHours" text,
  "supportLanguages" jsonb not null default '[]'::jsonb,
  "deliveryRadiusKm" numeric,
  "minOrderValue" numeric,
  "defaultDeliveryFee" numeric,
  "freeDeliveryAbove" numeric,
  "deliverySlots" jsonb not null default '[]'::jsonb,
  "acceptsUPI" boolean not null default true,
  "acceptsCash" boolean not null default true,
  "acceptsCard" boolean not null default true,
  "supportsCreditLedger" boolean not null default false,
  staff jsonb not null default '[]'::jsonb,
  "isActive" boolean not null default true,
  "createdAt" timestamptz not null default now(),
  "productsCount" integer not null default 0,
  "ordersCount" integer not null default 0,
  "updatedAt" timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  "localName" text,
  brand text,
  description text not null,
  price numeric not null,
  "comparePrice" numeric,
  mrp numeric,
  "gstRate" numeric,
  image text not null,
  category text not null,
  subcategory text,
  unit text not null,
  "minOrderQty" integer,
  stock integer not null default 0,
  "reorderLevel" integer,
  "isOrganic" boolean default false,
  popular boolean default false,
  tags jsonb not null default '[]'::jsonb,
  "isActive" boolean not null default true,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "supermarketId" text references public.supermarkets(id) on delete set null,
  "supermarketPrice" numeric
);

create table if not exists public.orders (
  id text primary key,
  "supermarketId" text not null references public.supermarkets(id) on delete cascade,
  "customerName" text not null,
  "customerPhone" text not null,
  "deliveryAddress" text,
  landmark text,
  "deliveryType" text not null,
  "deliverySlot" text,
  items jsonb not null default '[]'::jsonb,
  subtotal numeric not null default 0,
  "deliveryFee" numeric not null default 0,
  total numeric not null default 0,
  "paymentMethod" text not null,
  "paymentStatus" text not null,
  source text not null,
  "assignedStaffId" text,
  "assignedStaffName" text,
  "customerType" text not null,
  status text not null,
  notes text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now()
);

alter table public.supermarkets enable row level security;
alter table public.products enable row level security;
alter table public.orders enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'supermarkets' and policyname = 'public_full_access_supermarkets'
  ) then
    create policy public_full_access_supermarkets
      on public.supermarkets for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'products' and policyname = 'public_full_access_products'
  ) then
    create policy public_full_access_products
      on public.products for all
      using (true)
      with check (true);
  end if;

  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'orders' and policyname = 'public_full_access_orders'
  ) then
    create policy public_full_access_orders
      on public.orders for all
      using (true)
      with check (true);
  end if;
end $$;

commit;
