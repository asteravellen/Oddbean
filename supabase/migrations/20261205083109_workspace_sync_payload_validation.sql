-- Reject missing or null required workspace sections instead of relying on SQL NULL comparisons.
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
  if jsonb_typeof(p_payload) is distinct from 'object'
     or jsonb_typeof(p_payload -> 'chats') is distinct from 'array'
     or jsonb_typeof(p_payload -> 'projects') is distinct from 'array'
     or jsonb_typeof(p_payload -> 'projectFiles') is distinct from 'object' then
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
