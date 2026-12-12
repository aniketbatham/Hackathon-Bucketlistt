-- ============================================================================
-- DropIn x Bucketlistt — Supabase Postgres Schema
-- Handles: Traveler Profiles, Badges, Live Stranger Squads, Chat & Analytics
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. PROFILES
create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  client_token text unique,
  display_name text not null check (char_length(trim(display_name)) between 1 and 50),
  age integer not null default 22 check (age between 18 and 80),
  home_city text not null default 'India' check (char_length(trim(home_city)) between 1 and 60),
  avatar text not null default '🪂',
  bio text not null default 'Down for spontaneous adventures!',
  instagram_handle text,
  vibes text[] not null default array['Solo-Friendly']::text[],
  trips_completed integer not null default 0 check (trips_completed >= 0),
  is_verified boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_profiles_client_token on public.profiles (client_token);

-- 2. BADGES CATALOG
create table if not exists public.badges (
  slug text primary key,
  name text not null,
  icon text not null,
  description text not null,
  color text not null default '#FFD233'
);

-- 3. PROFILE_BADGES (Many-to-Many)
create table if not exists public.profile_badges (
  id uuid primary key default gen_random_uuid(),
  profile_id uuid not null references public.profiles(id) on delete cascade,
  badge_slug text not null references public.badges(slug) on delete cascade,
  awarded_at timestamptz not null default now(),
  unique (profile_id, badge_slug)
);

create index if not exists idx_profile_badges_profile on public.profile_badges (profile_id);

-- 4. SQUADS (Same Place, Same Time Slot)
create table if not exists public.squads (
  id text primary key,
  title text not null check (char_length(trim(title)) between 2 and 100),
  adventure_type text not null,
  city text not null check (city in ('Rishikesh', 'Tehri', 'Mussoorie', 'Jaipur', 'Mount Abu', 'Jim Corbett')),
  spot_name text not null,
  date_label text not null,
  date_bucket text not null check (date_bucket in ('This Weekend', 'Next Weekend', 'Flexible')),
  time_slot text not null,
  total_price integer not null check (total_price > 0),
  deposit_price integer not null check (deposit_price > 0),
  max_members integer not null default 5 check (max_members between 2 and 12),
  vibes text[] not null default array['Solo-Friendly']::text[],
  cold_feet_reassurance text not null,
  bucketlistt_path text not null,
  accent_color text not null default '#E63928',
  host_profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_squads_city on public.squads (city);
create index if not exists idx_squads_date_bucket on public.squads (date_bucket);
create index if not exists idx_squads_created_at on public.squads (created_at desc);

-- 5. SQUAD_MEMBERS
create table if not exists public.squad_members (
  id uuid primary key default gen_random_uuid(),
  squad_id text not null references public.squads(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  display_name text not null check (char_length(trim(display_name)) between 1 and 50),
  age integer not null default 22 check (age between 18 and 80),
  from_city text not null default 'India',
  avatar text not null default '🪂',
  vibe_note text not null default 'Down for the adventure!',
  is_host boolean not null default false,
  is_verified boolean not null default true,
  joined_at timestamptz not null default now()
);

create index if not exists idx_squad_members_squad_id on public.squad_members (squad_id);
create index if not exists idx_squad_members_profile_id on public.squad_members (profile_id);

-- 6. SQUAD_MESSAGES (Icebreaker Chat)
create table if not exists public.squad_messages (
  id uuid primary key default gen_random_uuid(),
  squad_id text not null references public.squads(id) on delete cascade,
  profile_id uuid references public.profiles(id) on delete set null,
  sender_name text not null check (char_length(trim(sender_name)) between 1 and 50),
  sender_avatar text not null default '🪂',
  message text not null check (char_length(trim(message)) between 1 and 500),
  created_at timestamptz not null default now()
);

create index if not exists idx_squad_messages_squad_id on public.squad_messages (squad_id, created_at asc);

-- 7. CAMPAIGN_EVENTS (Analytics for The Next Bet x Bucketlistt)
create table if not exists public.campaign_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('session', 'squad_joined', 'squad_created', 'share', 'bucketlistt_click')),
  squad_id text,
  profile_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_campaign_events_type on public.campaign_events (event_type);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) & DATA API GRANTS
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.profiles to anon, authenticated;
grant select on public.badges to anon, authenticated;
grant select, insert on public.profile_badges to anon, authenticated;
grant select, insert on public.squads to anon, authenticated;
grant select, insert on public.squad_members to anon, authenticated;
grant select, insert on public.squad_messages to anon, authenticated;
grant select, insert on public.campaign_events to anon, authenticated;

alter table public.profiles enable row level security;
alter table public.badges enable row level security;
alter table public.profile_badges enable row level security;
alter table public.squads enable row level security;
alter table public.squad_members enable row level security;
alter table public.squad_messages enable row level security;
alter table public.campaign_events enable row level security;

-- Public read policies (no sign-up wall)
create policy "Public read profiles" on public.profiles for select to anon, authenticated using (true);
create policy "Public insert profiles" on public.profiles for insert to anon, authenticated with check (true);
create policy "Public update profiles" on public.profiles for update to anon, authenticated using (true) with check (true);

create policy "Public read badges" on public.badges for select to anon, authenticated using (true);
create policy "Public read profile_badges" on public.profile_badges for select to anon, authenticated using (true);
create policy "Public insert profile_badges" on public.profile_badges for insert to anon, authenticated with check (true);

create policy "Public read squads" on public.squads for select to anon, authenticated using (true);
create policy "Public insert squads" on public.squads for insert to anon, authenticated with check (true);

create policy "Public read squad_members" on public.squad_members for select to anon, authenticated using (true);
create policy "Public insert squad_members" on public.squad_members for insert to anon, authenticated with check (true);

create policy "Public read squad_messages" on public.squad_messages for select to anon, authenticated using (true);
create policy "Public insert squad_messages" on public.squad_messages for insert to anon, authenticated with check (true);

create policy "Public read campaign_events" on public.campaign_events for select to anon, authenticated using (true);
create policy "Public insert campaign_events" on public.campaign_events for insert to anon, authenticated with check (true);

-- ============================================================================
-- SEED DATA: BADGES
-- ============================================================================
insert into public.badges (slug, name, icon, description, color) values
  ('first-timer', 'First-Timer', '🌱', 'Taking the leap on their first Bucketlistt adventure', '#10B981'),
  ('no-flake', 'No-Flake Host', '🔥', 'Opened a live squad so solo travelers don''t go alone', '#E63928'),
  ('solo-pioneer', 'Solo Pioneer', '🎒', 'Dropped into a stranger squad instead of waiting on friends', '#FFD233'),
  ('adrenaline-junkie', '83m Club', '🪂', 'Down for high-adrenaline jumps, swings, and flights', '#8B5CF6'),
  ('icebreaker', 'Icebreaker', '💬', 'First to coordinate cabs, buses, and chai in squad chat', '#0EA5E9')
on conflict (slug) do nothing;

-- ============================================================================
-- SEED DATA: INITIAL SQUADS
-- ============================================================================
insert into public.squads (
  id, title, adventure_type, city, spot_name, date_label, date_bucket,
  time_slot, total_price, deposit_price, max_members, vibes,
  cold_feet_reassurance, bucketlistt_path, accent_color
) values
  (
    'sq-rishikesh-bungee-sat',
    '83m Bungee Jump',
    'Bungee',
    'Rishikesh',
    'Mohanchatti Jump Zone',
    'Sat, Dec 19',
    'This Weekend',
    '10:30 AM Slot',
    3700, 370, 5,
    array['First-Timers', 'Solo-Friendly', 'Adrenaline'],
    'Jump masters from New Zealand, dual ankle+chest harness & GoPro reel.',
    'rishikesh/bungee-jumping',
    '#E63928'
  ),
  (
    'sq-rishikesh-rafting-sun',
    '16km Ganga River Rafting',
    'Rafting',
    'Rishikesh',
    'Shivpuri to Laxman Jhula',
    'Sun, Dec 20',
    'This Weekend',
    '09:00 AM Slot',
    1200, 120, 6,
    array['College Crew', 'Solo-Friendly', 'Weekend Escape'],
    'Certified river guide in every raft + full life jackets.',
    'rishikesh/river-rafting',
    '#0EA5E9'
  ),
  (
    'sq-corbett-safari-sat',
    'Sunrise Gypsy Safari',
    'Safari',
    'Jim Corbett',
    'Bijrani Gate',
    'Sat, Dec 19',
    'This Weekend',
    '06:00 AM Slot',
    2200, 220, 6,
    array['Solo-Friendly', 'Weekend Escape'],
    'Sharing a 6-seater Gypsy cuts solo cost by 70%!',
    'jim-corbett',
    '#F59E0B'
  )
on conflict (id) do nothing;
