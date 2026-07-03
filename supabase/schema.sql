-- ============================================================================
--  PASAR — Supabase database schema (production)
--  Marketplace: users list items for sale; buyers contact sellers.
--  No on-site payments. Singapore / SGD. PDPA-conscious (emails never public).
--
--  HOW TO RUN:
--    Supabase dashboard  ->  SQL Editor  ->  New query  ->  paste all of this
--    ->  Run.  Safe to run once on a fresh project.
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 0. Enums & helper types
-- ---------------------------------------------------------------------------
create type listing_condition as enum ('brand_new', 'like_new', 'good', 'well_used');
create type listing_status    as enum ('active', 'sold', 'removed');

-- Categories are kept as text with a CHECK so you can add more later without
-- altering an enum. Keep this list in sync with the front-end.
-- allowed: electronics, furniture, fashion, home, vehicles, sports, books, others

-- ---------------------------------------------------------------------------
-- 1. Profiles  (public-facing user info; the private email stays in auth.users)
-- ---------------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(display_name) between 1 and 60),
  created_at   timestamptz not null default now()
);

-- Auto-create a profile row whenever a new user signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. Listings
-- ---------------------------------------------------------------------------
create table public.listings (
  id          uuid primary key default gen_random_uuid(),
  seller_id   uuid not null references public.profiles (id) on delete cascade,
  title       text not null check (char_length(title) between 3 and 120),
  description text not null check (char_length(description) between 1 and 4000),
  price_cents integer not null check (price_cents >= 0),           -- store money as cents
  category    text not null check (category in
                 ('electronics','furniture','fashion','home',
                  'vehicles','sports','books','others')),
  condition   listing_condition not null default 'good',
  location    text not null check (char_length(location) between 1 and 80),
  status      listing_status not null default 'active',
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Keep updated_at fresh on every change.
create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

create trigger listings_touch
  before update on public.listings
  for each row execute function public.touch_updated_at();

-- Indexes for the common queries + full-text search over title/description.
create index listings_status_created_idx on public.listings (status, created_at desc);
create index listings_category_idx       on public.listings (category);
create index listings_seller_idx         on public.listings (seller_id);
create index listings_search_idx on public.listings
  using gin (to_tsvector('english', coalesce(title,'') || ' ' || coalesce(description,'')));

-- ---------------------------------------------------------------------------
-- 3. Listing images  (files live in Storage; we store their paths here)
-- ---------------------------------------------------------------------------
create table public.listing_images (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings (id) on delete cascade,
  storage_path text not null,
  position     smallint not null default 0
);
create index listing_images_listing_idx on public.listing_images (listing_id);

-- ---------------------------------------------------------------------------
-- 4. Messages  (the contact relay — sender email is visible ONLY to the seller)
-- ---------------------------------------------------------------------------
create table public.messages (
  id           uuid primary key default gen_random_uuid(),
  listing_id   uuid not null references public.listings (id) on delete cascade,
  sender_name  text not null check (char_length(sender_name) between 1 and 80),
  sender_email text not null check (sender_email ~* '^[^@]+@[^@]+\.[^@]+$'),
  body         text not null check (char_length(body) between 1 and 2000),
  created_at   timestamptz not null default now()
);
create index messages_listing_idx on public.messages (listing_id);

-- ---------------------------------------------------------------------------
-- 5. Reports  (moderation queue — reviewed by you via the service role)
-- ---------------------------------------------------------------------------
create table public.reports (
  id          uuid primary key default gen_random_uuid(),
  listing_id  uuid not null references public.listings (id) on delete cascade,
  reporter_id uuid references public.profiles (id) on delete set null,
  reason      text not null check (char_length(reason) between 1 and 500),
  resolved    boolean not null default false,
  created_at  timestamptz not null default now()
);
create index reports_unresolved_idx on public.reports (resolved, created_at desc);

-- ============================================================================
--  ROW LEVEL SECURITY
--  Turned on for every table. Nothing is readable/writable unless a policy
--  below explicitly allows it. The service role (used only in your trusted
--  server/admin code) bypasses all of these.
-- ============================================================================
alter table public.profiles       enable row level security;
alter table public.listings       enable row level security;
alter table public.listing_images enable row level security;
alter table public.messages       enable row level security;
alter table public.reports        enable row level security;

-- ---- profiles --------------------------------------------------------------
create policy "profiles are public to read"
  on public.profiles for select using (true);

create policy "users insert their own profile"
  on public.profiles for insert with check (auth.uid() = id);

create policy "users update their own profile"
  on public.profiles for update using (auth.uid() = id);

-- ---- listings --------------------------------------------------------------
create policy "anyone can view active listings"
  on public.listings for select
  using (status = 'active' or auth.uid() = seller_id);   -- owners also see their sold/removed ones

create policy "authenticated users create their own listings"
  on public.listings for insert
  with check (auth.uid() = seller_id);

create policy "owners update their listings"
  on public.listings for update using (auth.uid() = seller_id);

create policy "owners delete their listings"
  on public.listings for delete using (auth.uid() = seller_id);

-- ---- listing_images --------------------------------------------------------
create policy "anyone can view images of active listings"
  on public.listing_images for select
  using (exists (
    select 1 from public.listings l
    where l.id = listing_id and (l.status = 'active' or l.seller_id = auth.uid())
  ));

create policy "owners add images to their listings"
  on public.listing_images for insert
  with check (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.seller_id = auth.uid()
  ));

create policy "owners delete images from their listings"
  on public.listing_images for delete
  using (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.seller_id = auth.uid()
  ));

-- ---- messages  (privacy relay) --------------------------------------------
-- Anyone (even signed-out buyers) may SEND a message about an active listing.
create policy "anyone can send a message about an active listing"
  on public.messages for insert
  with check (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.status = 'active'
  ));

-- Only the SELLER who owns the listing can READ the messages (incl. sender email).
create policy "only the seller reads their messages"
  on public.messages for select
  using (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.seller_id = auth.uid()
  ));

-- ---- reports ---------------------------------------------------------------
-- Anyone can file a report; nobody can read them except your admin/service role
-- (there is deliberately no SELECT policy for normal users).
create policy "anyone can report an active listing"
  on public.reports for insert
  with check (exists (
    select 1 from public.listings l
    where l.id = listing_id and l.status = 'active'
  ));

-- ============================================================================
--  STORAGE  — bucket for listing photos
--  Run this after the bucket exists. Create the bucket first in the dashboard:
--    Storage -> New bucket -> name: "listing-photos" -> Public bucket: ON
--  Files are stored under a path that starts with the uploader's user id,
--  e.g.  <uid>/<listing_id>/<filename>.jpg  — the policies enforce that.
-- ============================================================================
create policy "listing photos are publicly readable"
  on storage.objects for select
  using (bucket_id = 'listing-photos');

create policy "users upload to their own folder"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "users delete their own photos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'listing-photos'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- ============================================================================
--  Done. Next: point the Next.js app at this project and start building pages.
-- ============================================================================
