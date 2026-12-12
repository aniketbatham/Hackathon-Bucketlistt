-- ============================================================================
-- Bucketlistt SquadBet & Strangers Mystery Trip — Supabase Postgres Schema
-- ============================================================================

create extension if not exists pgcrypto;

-- 1. GLOBAL CAMPAIGN METRICS (Real-time counters for Navbar & Footer)
create table if not exists public.campaign_metrics (
  id text primary key default 'global',
  challenges_created integer not null default 14 check (challenges_created >= 0),
  squads_locked integer not null default 42 check (squads_locked >= 0),
  bucketlistt_clicks integer not null default 19 check (bucketlistt_clicks >= 0),
  cards_shared integer not null default 27 check (cards_shared >= 0),
  updated_at timestamptz not null default now()
);

insert into public.campaign_metrics (id, challenges_created, squads_locked, bucketlistt_clicks, cards_shared)
values ('global', 14, 42, 19, 27)
on conflict (id) do nothing;

-- 2. SQUAD GAME ARENA CHALLENGES (Level 1, 2, 3 state)
create table if not exists public.squad_challenges (
  id text primary key,
  squad_name text not null check (char_length(trim(squad_name)) between 1 and 100),
  mission_id text not null,
  players jsonb not null default '[]'::jsonb,
  scream_bet text not null default 'Aman',
  completed_dares jsonb not null default '[]'::jsonb,
  roast_votes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_squad_challenges_mission on public.squad_challenges (mission_id);
create index if not exists idx_squad_challenges_updated on public.squad_challenges (updated_at desc);

-- 3. STRANGERS MYSTERY TRIP MEMBERS (Max 20 per mission + time_slot)
create table if not exists public.stranger_trip_members (
  id text primary key,
  mission_id text not null,
  time_slot text not null,
  name text not null check (char_length(trim(name)) between 1 and 80),
  vibe text not null default 'Matched Solo',
  secret_badge text not null default 'sher' check (secret_badge in ('sher', 'fraidy-cat', 'fattu', 'kanjoos', 'drama')),
  cleared_tag boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_stranger_members_slot on public.stranger_trip_members (mission_id, time_slot, created_at desc);

-- 4. SECRET FATTU GUESS GAME RESULTS
create table if not exists public.stranger_guesses (
  id uuid primary key default gen_random_uuid(),
  mission_id text not null,
  time_slot text not null,
  guesser_name text not null default 'Solo Explorer',
  guessed_member_id text not null,
  result text not null check (result in ('won', 'escaped')),
  reward_won text,
  created_at timestamptz not null default now()
);

create index if not exists idx_stranger_guesses_slot on public.stranger_guesses (mission_id, time_slot);

-- 5. POST-TRIP STRANGERS ROAST VOTES
create table if not exists public.stranger_post_votes (
  id uuid primary key default gen_random_uuid(),
  mission_id text not null,
  time_slot text not null,
  target_member_id text not null,
  badge_id text not null check (badge_id in ('sher', 'fraidy-cat', 'fattu', 'kanjoos', 'drama')),
  created_at timestamptz not null default now()
);

create index if not exists idx_stranger_post_votes_slot on public.stranger_post_votes (mission_id, time_slot);

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) & DATA API GRANTS
-- ============================================================================
grant usage on schema public to anon, authenticated;
grant select, insert, update on public.campaign_metrics to anon, authenticated;
grant select, insert, update on public.squad_challenges to anon, authenticated;
grant select, insert, update on public.stranger_trip_members to anon, authenticated;
grant select, insert on public.stranger_guesses to anon, authenticated;
grant select, insert on public.stranger_post_votes to anon, authenticated;

alter table public.campaign_metrics enable row level security;
alter table public.squad_challenges enable row level security;
alter table public.stranger_trip_members enable row level security;
alter table public.stranger_guesses enable row level security;
alter table public.stranger_post_votes enable row level security;

create policy "Public read campaign_metrics" on public.campaign_metrics for select to anon, authenticated using (true);
create policy "Public insert campaign_metrics" on public.campaign_metrics for insert to anon, authenticated with check (true);
create policy "Public update campaign_metrics" on public.campaign_metrics for update to anon, authenticated using (true) with check (true);

create policy "Public read squad_challenges" on public.squad_challenges for select to anon, authenticated using (true);
create policy "Public insert squad_challenges" on public.squad_challenges for insert to anon, authenticated with check (true);
create policy "Public update squad_challenges" on public.squad_challenges for update to anon, authenticated using (true) with check (true);

create policy "Public read stranger_trip_members" on public.stranger_trip_members for select to anon, authenticated using (true);
create policy "Public insert stranger_trip_members" on public.stranger_trip_members for insert to anon, authenticated with check (true);
create policy "Public update stranger_trip_members" on public.stranger_trip_members for update to anon, authenticated using (true) with check (true);

create policy "Public read stranger_guesses" on public.stranger_guesses for select to anon, authenticated using (true);
create policy "Public insert stranger_guesses" on public.stranger_guesses for insert to anon, authenticated with check (true);

create policy "Public read stranger_post_votes" on public.stranger_post_votes for select to anon, authenticated using (true);
create policy "Public insert stranger_post_votes" on public.stranger_post_votes for insert to anon, authenticated with check (true);

-- 6. ADVENTURE REWARDS SUBMISSIONS (1 Million Views Creator Program)
create table if not exists public.adventure_reward_submissions (
  id text primary key,
  full_name text not null check (char_length(trim(full_name)) between 2 and 100),
  email text not null,
  platform text not null check (platform in ('Instagram', 'YouTube', 'Other')),
  video_url text not null,
  video_title text not null,
  views_count bigint not null check (views_count >= 0),
  proof_name text,
  proof_data_url text,
  status text not null default 'Pending' check (status in ('Pending', 'Under Review', 'Approved', 'Rejected')),
  reviewer_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_reward_submissions_created on public.adventure_reward_submissions (created_at desc);

grant select, insert, update on public.adventure_reward_submissions to anon, authenticated;
alter table public.adventure_reward_submissions enable row level security;

create policy "Public read adventure_reward_submissions" on public.adventure_reward_submissions for select to anon, authenticated using (true);
create policy "Public insert adventure_reward_submissions" on public.adventure_reward_submissions for insert to anon, authenticated with check (true);
create policy "Public update adventure_reward_submissions" on public.adventure_reward_submissions for update to anon, authenticated using (true) with check (true);
