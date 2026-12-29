-- One-time "extra ₹50" codes shown by the exit-intent popup to shoppers with a
-- cart. Each code lasts 30 minutes and works once. Only the service role
-- (server) reads or writes this table.
create table if not exists public.exit_offers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  used_ref text,
  order_id uuid references public.orders(id) on delete set null
);

create index if not exists exit_offers_expires_at_idx on public.exit_offers (expires_at);

alter table public.exit_offers enable row level security;
