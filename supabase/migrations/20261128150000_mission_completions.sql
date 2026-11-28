-- Session 3: records each time a child taps "I found it" on a Spark's mission.
-- This feeds the north-star metric: real-world missions completed per week.
-- Row Level Security is enabled in this same migration (CLAUDE.md section 5).

create table public.mission_completions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  spark_id text not null check (spark_id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' and char_length(spark_id) <= 64),
  -- The day in Pune, set by the database clock (never by the app).
  completed_on date not null default (now() at time zone 'Asia/Kolkata')::date,
  created_at timestamptz not null default now(),
  unique (child_id, spark_id, completed_on)
);

create index mission_completions_child_id_idx on public.mission_completions (child_id, completed_on);

alter table public.mission_completions enable row level security;

-- A parent can see and add completions only for their own children.
create policy "mission_completions_select_own_child" on public.mission_completions
  for select to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_id and c.parent_id = (select auth.uid())
    )
  );

create policy "mission_completions_insert_own_child" on public.mission_completions
  for insert to authenticated
  with check (
    exists (
      select 1 from public.children c
      where c.id = child_id and c.parent_id = (select auth.uid())
    )
  );

-- No edits. Deleting a child removes their completions automatically (on delete cascade).
revoke all on table public.mission_completions from anon, authenticated;
grant select on table public.mission_completions to authenticated;
grant insert (child_id, spark_id) on table public.mission_completions to authenticated;
