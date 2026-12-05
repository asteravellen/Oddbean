-- Opt-in per-user cloud sync for chats, projects, and project files.
create table if not exists public.workspace_sync (
  user_id uuid primary key references auth.users(id) on delete cascade,
  revision bigint not null default 1 check (revision > 0),
  payload jsonb not null,
  updated_at timestamptz not null default now(),
  constraint workspace_sync_payload_object check (jsonb_typeof(payload) = 'object')
);

alter table public.workspace_sync enable row level security;

drop policy if exists "Users read their own workspace sync" on public.workspace_sync;
create policy "Users read their own workspace sync"
  on public.workspace_sync for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users delete their own workspace sync" on public.workspace_sync;
create policy "Users delete their own workspace sync"
  on public.workspace_sync for delete to authenticated
  using (auth.uid() = user_id);

revoke all on table public.workspace_sync from anon, authenticated;
grant select, delete on table public.workspace_sync to authenticated;

create or replace function public.save_my_workspace_sync(
  p_payload jsonb,
  p_expected_revision bigint
) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_row public.workspace_sync%rowtype;
begin
  if v_user_id is null then
    raise exception 'authentication required' using errcode = '42501';
  end if;
  if p_expected_revision is null or p_expected_revision < 0 then
    raise exception 'invalid sync revision' using errcode = '22023';
  end if;
  if jsonb_typeof(p_payload) <> 'object'
     or jsonb_typeof(p_payload -> 'chats') <> 'array'
     or jsonb_typeof(p_payload -> 'projects') <> 'array'
     or jsonb_typeof(p_payload -> 'projectFiles') <> 'object' then
    raise exception 'invalid workspace payload shape' using errcode = '22023';
  end if;
  if pg_column_size(p_payload) > 4194304 then
    raise exception 'workspace sync payload exceeds 4 MiB' using errcode = '22023';
  end if;

  if p_expected_revision = 0 then
    insert into public.workspace_sync (user_id, revision, payload, updated_at)
    values (v_user_id, 1, p_payload, now())
    on conflict (user_id) do nothing
    returning * into v_row;
  else
    update public.workspace_sync
      set revision = revision + 1, payload = p_payload, updated_at = now()
      where user_id = v_user_id and revision = p_expected_revision
      returning * into v_row;
  end if;

  if not found then
    raise exception 'workspace sync conflict; reload before saving' using errcode = '40001';
  end if;

  return jsonb_build_object('revision', v_row.revision, 'updated_at', v_row.updated_at);
end;
$$;

revoke all on function public.save_my_workspace_sync(jsonb, bigint) from public, anon;
grant execute on function public.save_my_workspace_sync(jsonb, bigint) to authenticated;

comment on table public.workspace_sync is
  'Opt-in cloud copy of a single user workspace. Payload is JSON and is readable by the account owner and project operators; it is not end-to-end encrypted.';
