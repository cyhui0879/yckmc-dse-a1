-- ============================================================================
-- 余振強紀念中學 (YCKMC) 中六級 HKDSE 數學科卷一甲部(1) 操練系統
-- Supabase PostgreSQL 資料庫架構 (Schema — 支援 AES-256 密鑰封裝)
-- 使用方法：在 Supabase Dashboard -> SQL Editor 貼上本檔全部內容並按 Run
-- ============================================================================

create table if not exists public.yckmc_users (
  username text primary key,
  role text not null check (role in ('admin', 'teacher', 'student')),
  display_name text not null,
  class_name text default '',
  teacher_username text default '',
  seat_no integer default 0,
  salt text not null default '',
  iter integer not null default 150000,
  wrapped_key jsonb,
  initial_password text default '',
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.yckmc_attempts (
  id text primary key,
  username text not null references public.yckmc_users(username) on delete cascade,
  question_id text not null,
  topic_id text not null,
  year integer not null,
  earned_marks integer not null default 0,
  full_marks integer not null default 0,
  checked_rubric jsonb not null default '[]'::jsonb,
  student_note text default '',
  updated_at timestamptz not null default now()
);

create table if not exists public.yckmc_custom_questions (
  id text primary key,
  year integer not null,
  qnum integer not null,
  topic_id text not null,
  marks integer not null,
  status text not null default 'custom',
  payload jsonb not null,
  updated_by text default '',
  updated_at timestamptz not null default now()
);

create index if not exists idx_yckmc_users_teacher on public.yckmc_users(teacher_username);
create index if not exists idx_yckmc_attempts_user on public.yckmc_attempts(username);
create index if not exists idx_yckmc_attempts_topic on public.yckmc_attempts(topic_id);

alter table public.yckmc_users enable row level security;
alter table public.yckmc_attempts enable row level security;
alter table public.yckmc_custom_questions enable row level security;

grant usage on schema public to anon, authenticated;
grant select, insert, update, delete on public.yckmc_users to anon, authenticated;
grant select, insert, update, delete on public.yckmc_attempts to anon, authenticated;
grant select, insert, update, delete on public.yckmc_custom_questions to anon, authenticated;

drop policy if exists "yckmc_users_all" on public.yckmc_users;
create policy "yckmc_users_all" on public.yckmc_users for all using (true) with check (true);

drop policy if exists "yckmc_attempts_all" on public.yckmc_attempts;
create policy "yckmc_attempts_all" on public.yckmc_attempts for all using (true) with check (true);

drop policy if exists "yckmc_custom_questions_all" on public.yckmc_custom_questions;
create policy "yckmc_custom_questions_all" on public.yckmc_custom_questions for all using (true) with check (true);
