-- Session 4: the child's question journal (docs/ai-safety.md section 1, step 6).
-- Stores the question text and the safe answer. Never photos (only whether one was sent).
-- Row Level Security is enabled in this same migration (CLAUDE.md section 5).

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  child_id uuid not null references public.children (id) on delete cascade,
  input_type text not null check (input_type in ('text', 'voice', 'photo')),
  question_text text check (char_length(question_text) <= 300),
  had_photo boolean not null default false,
  status text not null check (status in ('identified', 'unsure', 'redirect', 'fallback')),
  answer jsonb not null,
  -- The day in Pune, set by the database clock (never by the app).
  asked_on date not null default (now() at time zone 'Asia/Kolkata')::date,
  created_at timestamptz not null default now()
);

create index questions_child_day_idx on public.questions (child_id, asked_on);

alter table public.questions enable row level security;

create policy "questions_select_own_child" on public.questions
  for select to authenticated
  using (
    exists (
      select 1 from public.children c
      where c.id = child_id and c.parent_id = (select auth.uid())
    )
  );

-- Counts today's questions for one child, only if that child belongs to the signed-in parent.
-- A policy cannot query its own table directly (Postgres would loop), so this small locked-down
-- function does the count. It returns a number only, never question text.
create function public.questions_asked_today(p_child_id uuid)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer
  from public.questions q
  join public.children c on c.id = q.child_id
  where q.child_id = p_child_id
    and c.parent_id = (select auth.uid())
    and q.asked_on = (now() at time zone 'Asia/Kolkata')::date;
$$;

revoke execute on function public.questions_asked_today(uuid) from public, anon;
grant execute on function public.questions_asked_today(uuid) to authenticated;

-- Own child only, and at most 30 questions per child per Pune day (protects the free AI quota).
create policy "questions_insert_own_child_daily_limit" on public.questions
  for insert to authenticated
  with check (
    exists (
      select 1 from public.children c
      where c.id = child_id and c.parent_id = (select auth.uid())
    )
    and public.questions_asked_today(child_id) < 30
  );

-- No edits. Deleting a child removes their questions automatically (on delete cascade).
revoke all on table public.questions from anon, authenticated;
grant select on table public.questions to authenticated;
grant insert (child_id, input_type, question_text, had_photo, status, answer) on table public.questions to authenticated;
