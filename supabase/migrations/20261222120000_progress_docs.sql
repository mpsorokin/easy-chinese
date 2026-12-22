-- Learning progress of each account, as one document per lesson, story or kind of data.
-- The app merges documents itself; the server only checks the owner, the name, the size
-- and that a device writes over the version it has already seen.

create table public.progress_docs (
  user_id    uuid        not null default auth.uid()
             references auth.users on delete cascade,
  doc        text        not null check (
    doc in ('hsk', 'words', 'activity')
    or doc ~ '^(class|story|radical):[a-z0-9-]{1,48}$'
  ),
  version    bigint      not null default 1,
  schema     smallint    not null check (schema > 0),
  data       jsonb       not null check (
    jsonb_typeof(data) = 'object' and octet_length(data::text) <= 1000000
  ),
  updated_at timestamptz not null default now(),
  primary key (user_id, doc)
);

alter table public.progress_docs enable row level security;

-- New projects expose no table to the Data API without an explicit grant.
revoke all on public.progress_docs from anon, authenticated;
grant select, insert, update on public.progress_docs to authenticated;

create policy "read own" on public.progress_docs
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "insert own" on public.progress_docs
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "update own" on public.progress_docs
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- known:   {"class:3": 12, "words": 4}, the versions this device has already merged
-- changes: [{"doc": "class:3", "base": 12, "schema": 1, "data": {...}}]
-- Returns  {"accepted": {"class:3": 13}, "docs": [{"doc", "version", "schema", "data"}]}
create function public.sync_progress(known jsonb, changes jsonb default '[]')
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  c record;
  saved bigint;
  accepted jsonb := '{}';
  docs jsonb;
begin
  if me is null then
    raise exception 'not signed in' using errcode = '42501';
  end if;

  -- A fixed order, so two devices never wait for each other's rows.
  for c in
    select * from jsonb_to_recordset(changes)
      as x(doc text, base bigint, schema smallint, data jsonb)
    order by x.doc
  loop
    saved := null;
    if c.base = 0 then
      insert into public.progress_docs (user_id, doc, schema, data)
      values (me, c.doc, c.schema, c.data)
      on conflict (user_id, doc) do nothing
      returning version into saved;
    else
      update public.progress_docs p
      set data = c.data, schema = c.schema, version = p.version + 1, updated_at = now()
      where p.user_id = me and p.doc = c.doc
        and p.version = c.base and p.schema <= c.schema
      returning p.version into saved;
    end if;
    if saved is not null then
      accepted := accepted || jsonb_build_object(c.doc, saved);
    end if;
  end loop;

  -- Documents this device has not seen, and those whose change was refused.
  -- What it has just saved is not sent back.
  select coalesce(jsonb_agg(jsonb_build_object(
    'doc', p.doc, 'version', p.version, 'schema', p.schema, 'data', p.data)), '[]')
  into docs
  from public.progress_docs p
  where p.user_id = me
    and not accepted ? p.doc
    and (
      p.version is distinct from (known ->> p.doc)::bigint
      or changes @> jsonb_build_array(jsonb_build_object('doc', p.doc))
    );

  return jsonb_build_object('accepted', accepted, 'docs', docs);
end;
$$;

revoke execute on function public.sync_progress(jsonb, jsonb) from public, anon;
grant execute on function public.sync_progress(jsonb, jsonb) to authenticated;
