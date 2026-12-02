-- Session 4.8: remember when a child finished "Become a Nature Explorer", so it shows only once.
-- Not personal data: a timestamp only. Existing RLS on children applies (own children only).

alter table public.children add column onboarded_at timestamptz;

grant update (onboarded_at) on table public.children to authenticated;
