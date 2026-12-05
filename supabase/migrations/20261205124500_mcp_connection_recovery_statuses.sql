alter table public.mcp_connections
  drop constraint if exists mcp_connections_status_check;

alter table public.mcp_connections
  add constraint mcp_connections_status_check
  check (status = any (array[
    'pending'::text,
    'connected'::text,
    'revoked'::text,
    'error'::text,
    'disconnected'::text,
    'reauth_required'::text
  ]));

comment on column public.mcp_connections.status is
  'Connection lifecycle: pending, connected, revoked, error, disconnected, or reauth_required.';