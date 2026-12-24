-- Word checks. Run this before the app version that has them is deployed: until then the server
-- refuses their documents, and with them the whole sync.
-- 1. A started check gets a document of its own, "check:check1-20261224-1x9k2f".
-- 2. At 09:00 of its own time zone a device with reminders on gets a notification, only when
--    its account has a check that can be started. It goes through the same cron job and Edge
--    Function as the practice reminders.

alter table public.progress_docs
  drop constraint progress_docs_doc_check,
  add constraint progress_docs_doc_check check (
    doc in ('hsk', 'words', 'activity')
    or doc ~ '^(class|story|radical|grammar|check):[a-z0-9-]{1,48}$'
  );

-- The local day of the last notification about a check.
alter table public.push_devices add column last_check date;

-- Whether an account has enough words for a new check at `p_at`. The rules and the numbers are
-- those of the app: src/shared/config/checks.ts and src/features/word-checks/model/checkPlan.ts.
-- What an app has written is checked before it is read, so that one bad entry cannot stop the
-- reminders of everybody.
create function private.checks_ready(p_user uuid, p_at timestamptz) returns boolean
language sql stable set search_path = ''
as $$
  with stages (stage, source, hours) as (
    values ('check1', 'known', 168), ('check2', 'check1', 168), ('mastered', 'check2', 320)
  ),
  words as (
    select w.key as word, w.value as mark
    from public.progress_docs p
    cross join lateral jsonb_each(
      case when jsonb_typeof(p.data -> 'words') = 'object' then p.data -> 'words' else '{}' end
    ) w
    where p.user_id = p_user and p.doc = 'words'
  ),
  ready as (
    select s.stage, w.word,
      case when jsonb_typeof(w.mark -> 'at') = 'number' then (w.mark -> 'at')::numeric else 0 end
        as changed
    from words w
    join stages s on s.source = w.mark ->> 'status'
    where case when jsonb_typeof(w.mark -> 'dates' -> s.source) = 'number'
      then (w.mark -> 'dates' -> s.source)::numeric + s.hours * 3600000
        <= extract(epoch from p_at) * 1000
      else false end
  ),
  -- The words of the checks already started.
  taken as (
    select c.value ->> 'stage' as stage, t.word,
      case when jsonb_typeof(c.value -> 'at') = 'number' then (c.value -> 'at')::numeric else 0 end
        as started
    from public.progress_docs p
    cross join lateral jsonb_each(
      case when jsonb_typeof(p.data -> 'checkPools') = 'object'
        then p.data -> 'checkPools' else '{}' end
    ) c
    cross join lateral jsonb_array_elements_text(
      case when jsonb_typeof(c.value -> 'words') = 'array' then c.value -> 'words' else '[]' end
    ) t (word)
    where p.user_id = p_user and p.doc like 'check:%'
  )
  select exists (
    select from ready r
    where not exists (
      select from taken t
      where t.stage = r.stage and t.word = r.word and t.started >= r.changed
    )
    group by r.stage
    having count(*) >= 6
  );
$$;

-- The devices to tell about a check now. Ten minutes leave room for a late cron run.
create function private.due_checks() returns table (endpoint text, day date)
language sql stable set search_path = ''
as $$
  select d.endpoint, l.now::date
  from public.push_devices d
  cross join lateral (select now() at time zone d.zone as now) l
  where extract(hour from l.now) = 9 and extract(minute from l.now) < 10
    and d.last_check is distinct from l.now::date
    and private.checks_ready(d.user_id, date_trunc('hour', l.now) at time zone d.zone);
$$;

create or replace function public.claim_due_reminders()
returns table (endpoint text, p256dh text, auth text, kind text)
language plpgsql security definer set search_path = ''
as $$
declare
  test_due timestamptz;
begin
  delete from public.test_reminder t where t.due_at <= now() returning t.due_at into test_due;
  -- A test that is long overdue (sending was down) would only confuse.
  if test_due > now() - interval '10 minutes' then
    return query select d.endpoint, d.p256dh, d.auth, 'test' from public.push_devices d;
  end if;
  return query
    update public.push_devices d set last_slot = private.due_slot(d.zone)
    where d.last_slot <> private.due_slot(d.zone)
    returning d.endpoint, d.p256dh, d.auth, 'daily';
  return query
    update public.push_devices d set last_check = c.day
    from private.due_checks() c
    where c.endpoint = d.endpoint and d.last_check is distinct from c.day
    returning d.endpoint, d.p256dh, d.auth, 'checks';
end;
$$;

create or replace function private.send_due_reminders() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select from public.test_reminder t where t.due_at <= now())
    or exists (
      select from public.push_devices d where d.last_slot <> private.due_slot(d.zone)
    )
    or exists (select from private.due_checks())
  then
    perform net.http_post(
      url := (select s.decrypted_secret from vault.decrypted_secrets s
        where s.name = 'project_url') || '/functions/v1/send-reminders',
      body := '{}'::jsonb,
      timeout_milliseconds := 30000
    );
  end if;
end;
$$;

revoke execute on all functions in schema private from public, anon, authenticated;
