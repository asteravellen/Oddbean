-- One-time, argument-bound MCP tool approvals. Server-only table; no browser policies.
create table if not exists public.mcp_tool_approvals (
  id uuid primary key default gen_random_uuid(),
  token_hash text not null unique check (token_hash ~ '^[a-f0-9]{64}$'),
  user_id uuid not null references auth.users(id) on delete cascade,
  extension_id text not null,
  server_url text not null,
  tool_name text not null,
  arguments_hash text not null check (arguments_hash ~ '^[a-f0-9]{64}$'),
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);
create index if not exists mcp_tool_approvals_expiry_idx on public.mcp_tool_approvals(expires_at);
alter table public.mcp_tool_approvals enable row level security;
revoke all on table public.mcp_tool_approvals from anon, authenticated;
grant select, insert, delete on table public.mcp_tool_approvals to service_role;
comment on table public.mcp_tool_approvals is
  'Short-lived, one-time MCP approvals bound to user, extension, server, tool and exact JSON arguments. Server only.';
