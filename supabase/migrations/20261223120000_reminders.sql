-- Practice reminders by Web Push. Every device gets one at 08:00 and 20:00 of its own time
-- zone, and "notify in 5m" schedules one test for all devices.
-- A cron job looks for due reminders every minute and calls the Edge Function
-- send-reminders, which claims them here and sends them.
-- Needs the project's address in Vault under the name project_url (README.md).

create extension if not exists pg_cron;
create extension if not exists pg_net;

create schema if not exists private;
revoke all on schema private from public;

-- A row means that reminders are on for this device.
create table public.push_devices (
  -- Only real push services: the Edge Function sends requests to this address.
  endpoint  text      primary key check (
    length(endpoint) <= 2048
    and endpoint ~ '^https://(web\.push\.apple\.com|fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|[a-z0-9-]+\.notify\.windows\.com)/[^#[:space:]]+$'
  ),
  user_id   uuid      not null references auth.users on delete cascade,
  p256dh    text      not null check (p256dh ~ '^[A-Za-z0-9_-]{87}$'),
  auth      text      not null check (auth ~ '^[A-Za-z0-9_-]{22}$'),
  zone      text      not null check (length(zone) <= 80),
  last_slot timestamp not null -- local hour of the last reminder, or of turning them on
);
create index on public.push_devices (user_id);

-- At most one test is waiting, for everybody.
create table public.test_reminder (
  only_row boolean     primary key default true check (only_row),
  due_at   timestamptz not null
);

-- No policies: the app reaches both tables only through the functions below.
alter table public.push_devices enable row level security;
alter table public.test_reminder enable row level security;
revoke all on public.push_devices, public.test_reminder from anon, authenticated;
grant select, delete on public.push_devices to service_role;

-- The local hour whose reminder is due now, or null. The hours are also in
-- src/shared/config/reminderHours.ts. Ten minutes leave room for a late cron run.
create function private.due_slot(zone text) returns timestamp
language sql stable set search_path = ''
as $$
  select date_trunc('hour', t) from (select now() at time zone zone as t) as local_time
  where extract(hour from t) in (8, 20) and extract(minute from t) < 10;
$$;

-- What the Home page shows. Also follows the device to a new time zone.
create function public.reminder_state(p_endpoint text, p_zone text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  update public.push_devices d
  set zone = p_zone, last_slot = date_trunc('hour', now() at time zone p_zone)
  where d.endpoint = p_endpoint and d.user_id = auth.uid() and d.zone <> p_zone;
  return jsonb_build_object(
    'daily', exists (
      select from public.push_devices d
      where d.endpoint = p_endpoint and d.user_id = auth.uid()
    ),
    'testAt', (select t.due_at from public.test_reminder t where t.due_at > now())
  );
end;
$$;

create function public.enable_reminders(
  p_endpoint text, p_p256dh text, p_auth text, p_zone text
) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  -- An unknown time zone fails here, so it never reaches the cron job.
  insert into public.push_devices as d (endpoint, user_id, p256dh, auth, zone, last_slot)
  values (p_endpoint, auth.uid(), p_p256dh, p_auth, p_zone,
    date_trunc('hour', now() at time zone p_zone))
  on conflict (endpoint) do update
  set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth,
    zone = excluded.zone,
    last_slot = case when d.zone = excluded.zone then d.last_slot else excluded.last_slot end;
  return public.reminder_state(p_endpoint, p_zone);
end;
$$;

create function public.disable_reminders(p_endpoint text, p_zone text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.push_devices d
  where d.endpoint = p_endpoint and d.user_id = auth.uid();
  return public.reminder_state(p_endpoint, p_zone);
end;
$$;

-- One test for all devices in five minutes. A test that is already waiting stays as it is.
create function public.schedule_test_reminder(p_endpoint text, p_zone text) returns jsonb
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;
  insert into public.test_reminder as t (due_at) values (now() + interval '5 minutes')
  on conflict (only_row) do update set due_at = excluded.due_at
  where t.due_at < now() - interval '2 minutes'; -- never sent
  return public.reminder_state(p_endpoint, p_zone);
end;
$$;

-- For the Edge Function. Marks what is due as sent before it is, so that overlapping calls
-- never send a reminder twice.
create function public.claim_due_reminders()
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
end;
$$;

create function private.send_due_reminders() returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if exists (select from public.test_reminder t where t.due_at <= now())
    or exists (
      select from public.push_devices d where d.last_slot <> private.due_slot(d.zone)
    )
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
revoke execute on function
  public.reminder_state(text, text),
  public.enable_reminders(text, text, text, text),
  public.disable_reminders(text, text),
  public.schedule_test_reminder(text, text),
  public.claim_due_reminders()
from public, anon, authenticated;
grant execute on function
  public.reminder_state(text, text),
  public.enable_reminders(text, text, text, text),
  public.disable_reminders(text, text),
  public.schedule_test_reminder(text, text)
to authenticated;
grant execute on function public.claim_due_reminders() to service_role;

select cron.schedule(
  'send-reminders', '* * * * *', 'select private.send_due_reminders()'
);
