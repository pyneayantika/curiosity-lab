-- Isolation check for parents, consents, children, mission_completions and questions (CLAUDE.md section 5).
--
-- Proves that one parent cannot read, change or delete another parent's data,
-- and that no child profile can be created before consent.
--
-- How to run on Supabase: Dashboard > SQL Editor > paste this file > Run.
-- It works inside one transaction and ROLLS BACK at the end, so it leaves no data behind.
-- Success: the last message reads "ALL RLS ISOLATION CHECKS PASSED".
-- Failure: it stops with an error starting "FAIL:".
-- Locally: npm run test:db

begin;

-- Two pretend parents (test-only addresses, rolled back at the end).
insert into auth.users (id, email) values
  ('00000000-0000-4000-a000-00000000000a', 'parent-a@example.test'),
  ('00000000-0000-4000-a000-00000000000b', 'parent-b@example.test');

do $$
begin
  if (select count(*) from public.parents
      where id in ('00000000-0000-4000-a000-00000000000a', '00000000-0000-4000-a000-00000000000b')) <> 2 then
    raise exception 'FAIL: sign-up did not create parent rows';
  end if;
end $$;

-- ===================== Act as parent A =====================
do $$ begin perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000000a","role":"authenticated"}', true); end $$;
set local role authenticated;

-- 1. No child before consent.
do $$
begin
  insert into public.children (parent_id, nickname, age_band, avatar)
  values ('00000000-0000-4000-a000-00000000000a', 'Riya', '6-8', 'butterfly');
  raise exception 'FAIL: child was created before consent';
exception when insufficient_privilege then
  raise notice 'ok 1: child blocked before consent';
end $$;

-- 2. Consent, then a child can be created.
insert into public.consents (parent_id, consent_version, is_guardian)
values ('00000000-0000-4000-a000-00000000000a', 'v1', true);
insert into public.children (parent_id, nickname, age_band, avatar)
values ('00000000-0000-4000-a000-00000000000a', 'Riya', '6-8', 'butterfly');

do $$
begin
  if (select count(*) from public.children) <> 1 then
    raise exception 'FAIL: parent A cannot see their own child';
  end if;
  raise notice 'ok 2: parent A sees their own child after consent';
end $$;

-- 2b. Parent A records a found mission for their own child.
insert into public.mission_completions (child_id, spark_id)
select id, 'leaf-detectives' from public.children where nickname = 'Riya';

do $$
begin
  if (select count(*) from public.mission_completions) <> 1 then
    raise exception 'FAIL: parent A cannot record or see their own child''s mission';
  end if;
  raise notice 'ok 2b: parent A records and sees their child''s found mission';
end $$;

-- 2d. Parent A saves a question to their child's journal; 30 a day, then the database says no.
insert into public.questions (child_id, input_type, question_text, status, answer)
select id, 'text', 'What is this bird?', 'unsure', '{}'::jsonb from public.children where nickname = 'Riya';

do $$
declare
  i int;
begin
  for i in 2..30 loop
    insert into public.questions (child_id, input_type, question_text, status, answer)
    select id, 'text', 'Question ' || i, 'unsure', '{}'::jsonb from public.children where nickname = 'Riya';
  end loop;
  if (select count(*) from public.questions) <> 30 then
    raise exception 'FAIL: parent A could not save 30 questions';
  end if;
  begin
    insert into public.questions (child_id, input_type, question_text, status, answer)
    select id, 'text', 'Question 31', 'unsure', '{}'::jsonb from public.children where nickname = 'Riya';
    raise exception 'FAIL: a 31st question was saved today';
  exception when insufficient_privilege then
    null;
  end;
  raise notice 'ok 2d: parent A saves questions; the 31st today is refused by the database';
end $$;

-- 2e. Parent A can mark their own child as onboarded, but cannot change who the child belongs to.
do $$
begin
  update public.children set onboarded_at = now() where nickname = 'Riya';
  if not exists (select 1 from public.children where nickname = 'Riya' and onboarded_at is not null) then
    raise exception 'FAIL: parent A could not mark their own child as onboarded';
  end if;
  update public.children set onboarded_at = null where nickname = 'Riya';
  begin
    update public.children set parent_id = '00000000-0000-4000-a000-00000000000b' where nickname = 'Riya';
    raise exception 'FAIL: parent A moved their child to another parent';
  exception when insufficient_privilege then
    null;
  end;
  raise notice 'ok 2e: parent A marks own child onboarded; cannot change the child''s parent';
end $$;

-- 2c. The completion date cannot be set by the app.
do $$
begin
  insert into public.mission_completions (child_id, spark_id, completed_on)
  select id, 'sparrow-chatter', date '2000-01-01' from public.children where nickname = 'Riya';
  raise exception 'FAIL: completion date could be set by the app';
exception when insufficient_privilege then
  raise notice 'ok 2c: completion date is always the server clock';
end $$;

-- 3. Consent time cannot be faked by the app.
do $$
begin
  insert into public.consents (parent_id, consent_version, is_guardian, agreed_at)
  values ('00000000-0000-4000-a000-00000000000a', 'v1', true, '2000-01-01');
  raise exception 'FAIL: consent time could be set by the app';
exception when insufficient_privilege then
  raise notice 'ok 3: consent time is always the server clock';
end $$;

-- 4. Consent records cannot be edited.
do $$
begin
  update public.consents set consent_version = 'v9';
  raise exception 'FAIL: consent record could be edited';
exception when insufficient_privilege then
  raise notice 'ok 4: consent records cannot be edited';
end $$;

-- 5. Data that looks like a phone number is rejected.
do $$
begin
  insert into public.children (parent_id, nickname, age_band, avatar)
  values ('00000000-0000-4000-a000-00000000000a', '9876543210', '6-8', 'bee');
  raise exception 'FAIL: a phone-number nickname was accepted';
exception when check_violation then
  raise notice 'ok 5: phone-number nickname rejected';
end $$;

reset role;

-- Remember parent A's child id for the next checks (admin only).
do $$ begin perform set_config('test.child_a',
  (select id::text from public.children where nickname = 'Riya'), true); end $$;

-- ===================== Act as parent B =====================
do $$ begin perform set_config('request.jwt.claims', '{"sub":"00000000-0000-4000-a000-00000000000b","role":"authenticated"}', true); end $$;
set local role authenticated;

-- 6. B cannot read anything of A's.
do $$
begin
  if (select count(*) from public.children) <> 0 then
    raise exception 'FAIL: parent B can read parent A''s child';
  end if;
  if (select count(*) from public.consents) <> 0 then
    raise exception 'FAIL: parent B can read parent A''s consent';
  end if;
  if (select count(*) from public.parents where id <> '00000000-0000-4000-a000-00000000000b') <> 0 then
    raise exception 'FAIL: parent B can read other parent rows';
  end if;
  raise notice 'ok 6: parent B cannot read parent A''s parent, consent or child rows';
end $$;

-- 6b. B cannot see or add found missions for A's child.
do $$
begin
  if (select count(*) from public.mission_completions) <> 0 then
    raise exception 'FAIL: parent B can read parent A''s found missions';
  end if;
  begin
    insert into public.mission_completions (child_id, spark_id)
    values (current_setting('test.child_a')::uuid, 'ant-highways');
    raise exception 'FAIL: parent B added a found mission to parent A''s child';
  exception when insufficient_privilege then
    null;
  end;
  raise notice 'ok 6b: parent B cannot read or add parent A''s found missions';
end $$;

-- 6c. B cannot read or add questions for A's child.
do $$
begin
  if (select count(*) from public.questions) <> 0 then
    raise exception 'FAIL: parent B can read parent A''s questions';
  end if;
  begin
    insert into public.questions (child_id, input_type, question_text, status, answer)
    values (current_setting('test.child_a')::uuid, 'text', 'Hello', 'unsure', '{}'::jsonb);
    raise exception 'FAIL: parent B added a question to parent A''s child';
  exception when insufficient_privilege then
    null;
  end;
  if public.questions_asked_today(current_setting('test.child_a')::uuid) <> 0 then
    raise exception 'FAIL: parent B can count parent A''s questions';
  end if;
  raise notice 'ok 6c: parent B cannot read, count or add parent A''s questions';
end $$;

-- 6d. B cannot mark A's child as onboarded (rows are invisible, so 0 rows change).
update public.children set onboarded_at = now() where parent_id = '00000000-0000-4000-a000-00000000000a';

-- 7. B cannot change or delete A's child (rows are invisible, so 0 rows change).
update public.children set nickname = 'Hacked' where parent_id = '00000000-0000-4000-a000-00000000000a';
delete from public.children where parent_id = '00000000-0000-4000-a000-00000000000a';

-- 8. B cannot create a child or consent under A's account.
do $$
begin
  insert into public.consents (parent_id, consent_version, is_guardian)
  values ('00000000-0000-4000-a000-00000000000a', 'v1', true);
  raise exception 'FAIL: parent B recorded consent for parent A';
exception when insufficient_privilege then
  raise notice 'ok 8a: parent B cannot record consent for parent A';
end $$;

insert into public.consents (parent_id, consent_version, is_guardian)
values ('00000000-0000-4000-a000-00000000000b', 'v1', true);

do $$
begin
  insert into public.children (parent_id, nickname, age_band, avatar)
  values ('00000000-0000-4000-a000-00000000000a', 'Intruder', '9-11', 'bee');
  raise exception 'FAIL: parent B added a child to parent A';
exception when insufficient_privilege then
  raise notice 'ok 8b: parent B cannot add a child to parent A';
end $$;

reset role;

-- 9. Signed-out visitors (anon) can read nothing.
do $$ begin perform set_config('request.jwt.claims', '{"role":"anon"}', true); end $$;
set local role anon;
do $$
begin
  perform 1 from public.children;
  raise exception 'FAIL: signed-out visitors can query children';
exception when insufficient_privilege then
  raise notice 'ok 9: signed-out visitors cannot query children';
end $$;
reset role;

-- Back as admin: confirm step 7 changed nothing.
do $$
begin
  if not exists (select 1 from public.children
                 where parent_id = '00000000-0000-4000-a000-00000000000a' and nickname = 'Riya') then
    raise exception 'FAIL: parent B changed or deleted parent A''s child';
  end if;
  if exists (select 1 from public.children
             where parent_id = '00000000-0000-4000-a000-00000000000a' and onboarded_at is not null) then
    raise exception 'FAIL: parent B marked parent A''s child as onboarded';
  end if;
  raise notice 'ok 7: parent B could not change, onboard or delete parent A''s child';
  raise notice 'ALL RLS ISOLATION CHECKS PASSED';
end $$;

rollback;

-- Shown in the SQL Editor only if every check above passed.
select 'ALL RLS ISOLATION CHECKS PASSED' as result;
