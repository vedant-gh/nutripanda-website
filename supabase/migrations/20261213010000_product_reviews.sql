-- Customer reviews on product pages.
-- Anyone can submit (via the /api/reviews route, which uses the service role
-- and rate limits by hashed IP). Reviews are published immediately; set
-- is_published = false in Supabase to hide an abusive one.

create table if not exists public.product_reviews (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  reviewer_name text not null check (char_length(reviewer_name) between 2 and 60),
  reviewer_city text check (reviewer_city is null or char_length(reviewer_city) between 2 and 60),
  rating integer not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 10 and 1000),
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

create index if not exists product_reviews_product_idx
  on public.product_reviews (product_id, created_at desc)
  where is_published;

alter table public.product_reviews enable row level security;

drop policy if exists "Anyone can view published reviews" on public.product_reviews;
create policy "Anyone can view published reviews" on public.product_reviews
for select to anon, authenticated using (is_published = true);

grant select on public.product_reviews to anon, authenticated;
revoke insert, update, delete on public.product_reviews from anon, authenticated;
