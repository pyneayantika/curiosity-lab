-- Session 2: parents, consents and children.
-- Row Level Security is enabled in this same migration for every table (CLAUDE.md section 5).
-- Rule: a parent can read and write only their own rows and their own children's rows.

-- ---------------------------------------------------------------------------
-- parents: one row per signed-in parent. The email stays in auth.users only.
-- ---------------------------------------------------------------------------
create table public.parents (
  id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.parents enable row level security;

create policy "parents_select_own" on public.parents
  for select to authenticated
  using (id = (select auth.uid()));

-- Rows are created by the trigger below, never directly by the app.
revoke all on table public.parents from anon, authenticated;
grant select on table public.parents to authenticated;

-- Create the parent row automatically when someone signs up.
create function public.handle_new_parent()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.parents (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

revoke execute on function public.handle_new_parent() from public, anon, authenticated;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_parent();

-- ---------------------------------------------------------------------------
-- consents: a permanent record of each parent agreeing to the consent text.
-- Parents can add and read their own; nobody can edit a consent record.
-- ---------------------------------------------------------------------------
create table public.consents (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  consent_version text not null check (consent_version ~ '^v[0-9]+$'),
  is_guardian boolean not null check (is_guardian),
  agreed_at timestamptz not null default now()
);

create index consents_parent_id_idx on public.consents (parent_id);

alter table public.consents enable row level security;

create policy "consents_select_own" on public.consents
  for select to authenticated
  using (parent_id = (select auth.uid()));

create policy "consents_insert_own" on public.consents
  for insert to authenticated
  with check (parent_id = (select auth.uid()));

-- Only these columns may be written, so agreed_at is always the server's clock.
revoke all on table public.consents from anon, authenticated;
grant select on table public.consents to authenticated;
grant insert (parent_id, consent_version, is_guardian) on table public.consents to authenticated;

-- ---------------------------------------------------------------------------
-- children: only nickname, age band, avatar and city (CLAUDE.md section 5).
-- A child can be created only after the parent has a consent record.
-- ---------------------------------------------------------------------------
create table public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.parents (id) on delete cascade,
  nickname text not null check (
    char_length(nickname) between 1 and 20
    and nickname = btrim(nickname)
    and nickname !~ '[0-9@]'
  ),
  age_band text not null check (age_band in ('6-8', '9-11')),
  avatar text not null check (
    avatar in (
      'butterfly', 'ladybird', 'bee', 'bird', 'tortoise',
      'snail', 'sunflower', 'tree', 'mushroom', 'squirrel'
    )
  ),
  city text not null default 'Pune' check (city in ('Pune')),
  created_at timestamptz not null default now()
);

create index children_parent_id_idx on public.children (parent_id);

alter table public.children enable row level security;

create policy "children_select_own" on public.children
  for select to authenticated
  using (parent_id = (select auth.uid()));

create policy "children_insert_own_after_consent" on public.children
  for insert to authenticated
  with check (
    parent_id = (select auth.uid())
    and exists (
      select 1 from public.consents c
      where c.parent_id = (select auth.uid())
    )
  );

create policy "children_update_own" on public.children
  for update to authenticated
  using (parent_id = (select auth.uid()))
  with check (parent_id = (select auth.uid()));

create policy "children_delete_own" on public.children
  for delete to authenticated
  using (parent_id = (select auth.uid()));

revoke all on table public.children from anon, authenticated;
grant select, delete on table public.children to authenticated;
grant insert (parent_id, nickname, age_band, avatar, city) on table public.children to authenticated;
grant update (nickname, age_band, avatar) on table public.children to authenticated;
