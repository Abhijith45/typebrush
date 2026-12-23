-- TypeBrush V2.1 Cloud Sync Schema (Supabase PostgreSQL with RLS)
-- Run this once in your Supabase project's SQL Editor.
-- Safe to re-run: uses IF NOT EXISTS and DROP POLICY IF EXISTS.

-- 1. Typing results (standard timed tests)
create table if not exists public.typing_results (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  timestamp bigint not null default 0,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_typing_results_user_ts
  on public.typing_results (user_id, timestamp desc);

alter table public.typing_results enable row level security;

drop policy if exists "typing_results_select_own" on public.typing_results;
create policy "typing_results_select_own" on public.typing_results
  for select using (auth.uid() = user_id);

drop policy if exists "typing_results_insert_own" on public.typing_results;
create policy "typing_results_insert_own" on public.typing_results
  for insert with check (auth.uid() = user_id);

drop policy if exists "typing_results_update_own" on public.typing_results;
create policy "typing_results_update_own" on public.typing_results
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "typing_results_delete_own" on public.typing_results;
create policy "typing_results_delete_own" on public.typing_results
  for delete using (auth.uid() = user_id);

-- 2. Government exam attempts (V2 Exam Simulator)
create table if not exists public.exam_attempts (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  exam_preset text,
  timestamp bigint not null default 0,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_exam_attempts_user_ts
  on public.exam_attempts (user_id, timestamp desc);

alter table public.exam_attempts enable row level security;

drop policy if exists "exam_attempts_select_own" on public.exam_attempts;
create policy "exam_attempts_select_own" on public.exam_attempts
  for select using (auth.uid() = user_id);

drop policy if exists "exam_attempts_insert_own" on public.exam_attempts;
create policy "exam_attempts_insert_own" on public.exam_attempts
  for insert with check (auth.uid() = user_id);

drop policy if exists "exam_attempts_update_own" on public.exam_attempts;
create policy "exam_attempts_update_own" on public.exam_attempts
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "exam_attempts_delete_own" on public.exam_attempts;
create policy "exam_attempts_delete_own" on public.exam_attempts
  for delete using (auth.uid() = user_id);

-- 3. Gym sessions
create table if not exists public.gym_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  id text not null,
  timestamp bigint not null default 0,
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  primary key (user_id, id)
);

create index if not exists idx_gym_sessions_user_ts
  on public.gym_sessions (user_id, timestamp desc);

alter table public.gym_sessions enable row level security;

drop policy if exists "gym_sessions_select_own" on public.gym_sessions;
create policy "gym_sessions_select_own" on public.gym_sessions
  for select using (auth.uid() = user_id);

drop policy if exists "gym_sessions_insert_own" on public.gym_sessions;
create policy "gym_sessions_insert_own" on public.gym_sessions
  for insert with check (auth.uid() = user_id);

drop policy if exists "gym_sessions_update_own" on public.gym_sessions;
create policy "gym_sessions_update_own" on public.gym_sessions
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "gym_sessions_delete_own" on public.gym_sessions;
create policy "gym_sessions_delete_own" on public.gym_sessions
  for delete using (auth.uid() = user_id);

-- 4. Gym progress tracking
create table if not exists public.progress_tracking (
  user_id uuid not null references auth.users(id) on delete cascade,
  program_id text not null,
  level integer not null default 1,
  updated_at timestamptz not null default now(),
  primary key (user_id, program_id)
);

alter table public.progress_tracking enable row level security;

drop policy if exists "progress_tracking_select_own" on public.progress_tracking;
create policy "progress_tracking_select_own" on public.progress_tracking
  for select using (auth.uid() = user_id);

drop policy if exists "progress_tracking_insert_own" on public.progress_tracking;
create policy "progress_tracking_insert_own" on public.progress_tracking
  for insert with check (auth.uid() = user_id);

drop policy if exists "progress_tracking_update_own" on public.progress_tracking;
create policy "progress_tracking_update_own" on public.progress_tracking
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "progress_tracking_delete_own" on public.progress_tracking;
create policy "progress_tracking_delete_own" on public.progress_tracking
  for delete using (auth.uid() = user_id);

-- 5. Bigram latency & error stats (last-write-wins via updated_at ms)
create table if not exists public.bigram_stats (
  user_id uuid not null references auth.users(id) on delete cascade,
  pair text not null,
  attempts integer not null default 0,
  errors integer not null default 0,
  total_latency_ms integer not null default 0,
  avg_latency_ms integer not null default 0,
  updated_at bigint not null default 0,
  primary key (user_id, pair)
);

alter table public.bigram_stats enable row level security;

drop policy if exists "bigram_stats_select_own" on public.bigram_stats;
create policy "bigram_stats_select_own" on public.bigram_stats
  for select using (auth.uid() = user_id);

drop policy if exists "bigram_stats_insert_own" on public.bigram_stats;
create policy "bigram_stats_insert_own" on public.bigram_stats
  for insert with check (auth.uid() = user_id);

drop policy if exists "bigram_stats_update_own" on public.bigram_stats;
create policy "bigram_stats_update_own" on public.bigram_stats
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "bigram_stats_delete_own" on public.bigram_stats;
create policy "bigram_stats_delete_own" on public.bigram_stats
  for delete using (auth.uid() = user_id);

-- 6. Lightweight user preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  goals jsonb,
  theme text,
  last_timer integer,
  last_mode text,
  updated_at timestamptz not null default now()
);

alter table public.user_preferences enable row level security;

drop policy if exists "user_preferences_select_own" on public.user_preferences;
create policy "user_preferences_select_own" on public.user_preferences
  for select using (auth.uid() = user_id);

drop policy if exists "user_preferences_insert_own" on public.user_preferences;
create policy "user_preferences_insert_own" on public.user_preferences
  for insert with check (auth.uid() = user_id);

drop policy if exists "user_preferences_update_own" on public.user_preferences;
create policy "user_preferences_update_own" on public.user_preferences
  for update using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "user_preferences_delete_own" on public.user_preferences;
create policy "user_preferences_delete_own" on public.user_preferences
  for delete using (auth.uid() = user_id);
