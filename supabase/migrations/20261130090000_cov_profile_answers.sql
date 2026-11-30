-- Kingdom First Covenant: profile at sign-up, pause end dates, consents, answers by id, who you're open to.
-- PROJECT: kingdom-first-covenant (ref afiyphuubmefjaofbmbx). NEVER run against Kingdom First Life's project.
-- DRAFT, NOT APPLIED (30 Nov 2026). Applied only with the owner present. From the milestone 1 review (26 Nov,
-- reviews/milestone1/combined-2026-11-26.md, "Still to build" item 1).
-- Still test data only: every write refuses unless sign-ups are open or the account is a test account.
-- Row level security on everywhere; members read only their own rows; writes only through security-definer functions.

-- 1. Test accounts are not flagged by default: an admin marks made-up accounts as test (review: product).
alter table public.profiles alter column is_test set default false;

-- 2. Pause with an end date: "two weeks", "a month" or "until I start again" (paused_until null).
alter table public.profiles add column if not exists paused_until timestamptz;

-- 3. A profile row is created at sign-up, so save_profile always has a row to update.
create or replace function public.cov_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end $$;
revoke all on function public.cov_new_user() from public, anon, authenticated;
drop trigger if exists cov_on_auth_user_created on auth.users;
create trigger cov_on_auth_user_created after insert on auth.users
  for each row execute function public.cov_new_user();

-- 4. Consents: one dated row per kind. Adds the story (marital history wording), the ID selfie and
--    Companions reading the conversation. The wording versions come from the solicitor-checked text.
alter table public.consents drop constraint if exists consents_kind_check;
alter table public.consents add constraint consents_kind_check
  check (kind in ('religion', 'marital_history', 'photos', 'terms', 'story', 'id_selfie', 'companion_read'));

-- Shared gate: signed in, and either sign-ups are open or this is a test account.
create or replace function public.cov_can_write()
returns boolean language plpgsql stable security definer set search_path = public as $$
declare open_ boolean;
begin
  if auth.uid() is null then return false; end if;
  select on_ into open_ from app_flags where key = 'signups';
  return coalesce(open_, false) or exists (select 1 from profiles where id = auth.uid() and is_test);
end $$;
revoke all on function public.cov_can_write() from public, anon;
grant execute on function public.cov_can_write() to authenticated;

create or replace function public.give_consent(p_kind text, p_wording_version text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not cov_can_write() then raise exception 'Kingdom First Covenant is not open yet'; end if;
  insert into consents (user_id, kind, wording_version) values (auth.uid(), p_kind, p_wording_version);
  insert into audit_log (actor, action, subject, detail) values (auth.uid(), 'give_consent', auth.uid(), jsonb_build_object('kind', p_kind, 'v', p_wording_version));
end $$;

create or replace function public.withdraw_consent(p_kind text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  update consents set withdrawn_at = now() where user_id = auth.uid() and kind = p_kind and withdrawn_at is null;
  insert into audit_log (actor, action, subject, detail) values (auth.uid(), 'withdraw_consent', auth.uid(), jsonb_build_object('kind', p_kind));
end $$;

-- 5. Faith and marriage answers, saved by fixed question and option ids (src/lib/questions.ts OPTION_IDS;
--    an id is never reused). "I'd rather not say" is skipped=true with no options. must = "This matters a lot
--    to me", only allowed with a real answer. No member can read anyone else's answers; no scores.
create table if not exists public.answers (
  user_id uuid not null references auth.users (id) on delete cascade,
  question_id text not null check (question_id ~ '^[a-z_]{2,40}$'),
  option_ids text[] not null default '{}',
  skipped boolean not null default false,
  must boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, question_id),
  check (not (skipped and must)),
  check (skipped or cardinality(option_ids) > 0)
);
alter table public.answers enable row level security;
create policy answers_own_read on public.answers for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.save_answer(p_question text, p_options text[], p_skipped boolean, p_must boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not cov_can_write() then raise exception 'Kingdom First Covenant is not open yet'; end if;
  if not exists (select 1 from consents where user_id = auth.uid() and kind = 'religion' and withdrawn_at is null) then
    raise exception 'consent needed first';
  end if;
  if exists (select 1 from unnest(coalesce(p_options, '{}')) o where o !~ '^[a-z0-9_]{1,60}$') then raise exception 'bad option id'; end if;
  insert into answers (user_id, question_id, option_ids, skipped, must, updated_at)
  values (auth.uid(), p_question, case when p_skipped then '{}' else p_options end, p_skipped, p_must and not p_skipped, now())
  on conflict (user_id, question_id) do update
    set option_ids = excluded.option_ids, skipped = excluded.skipped, must = excluded.must, updated_at = now();
end $$;

-- 6. Who you're open to: marital histories and the six church families (src/lib/churches.ts ids).
create table if not exists public.open_to (
  user_id uuid primary key references auth.users (id) on delete cascade,
  histories text[] not null check (histories <@ array['never','widowed','divorced','nullity','permission','process'] and cardinality(histories) > 0),
  families text[] not null check (families <@ array['catholic','eastern_orthodox','oriental_orthodox','anglican','protestant','between'] and cardinality(families) > 0),
  updated_at timestamptz not null default now()
);
alter table public.open_to enable row level security;
create policy open_to_own_read on public.open_to for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.save_open_to(p_histories text[], p_families text[])
returns void language plpgsql security definer set search_path = public as $$
begin
  if not cov_can_write() then raise exception 'Kingdom First Covenant is not open yet'; end if;
  insert into open_to (user_id, histories, families) values (auth.uid(), p_histories, p_families)
  on conflict (user_id) do update set histories = excluded.histories, families = excluded.families, updated_at = now();
end $$;

-- 7. Pause and start again. p_until null with p_paused = true means "until I start again".
create or replace function public.set_pause(p_paused boolean, p_until timestamptz)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  if p_until is not null and p_until <= now() then raise exception 'pause must end in the future'; end if;
  update profiles set paused = p_paused, paused_until = case when p_paused then p_until else null end where id = auth.uid();
  insert into audit_log (actor, action, subject, detail) values (auth.uid(), 'set_pause', auth.uid(), jsonb_build_object('paused', p_paused, 'until', p_until));
end $$;

revoke all on function public.give_consent(text, text), public.withdraw_consent(text),
  public.save_answer(text, text[], boolean, boolean), public.save_open_to(text[], text[]), public.set_pause(boolean, timestamptz)
  from public, anon;
grant execute on function public.give_consent(text, text), public.withdraw_consent(text),
  public.save_answer(text, text[], boolean, boolean), public.save_open_to(text[], text[]), public.set_pause(boolean, timestamptz)
  to authenticated;
revoke insert, update, delete, truncate on public.answers, public.open_to from anon, authenticated;
