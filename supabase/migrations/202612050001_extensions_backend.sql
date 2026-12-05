-- Oddbean Extensions: user-scoped persistence and encrypted OAuth credentials.
-- Apply with: supabase db push
create extension if not exists pgcrypto;

create table if not exists public.extension_installs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  extension_id text not null check (extension_id ~ '^[a-z0-9][a-z0-9._-]{1,79}$'),
  manifest jsonb not null,
  source jsonb not null default '{}'::jsonb,
  mcp_tools jsonb not null default '[]'::jsonb,
  enabled boolean not null default false,
  granted_permissions text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, extension_id)
);

create table if not exists public.mcp_connections (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  extension_id text not null,
  server_url text not null check (server_url ~ '^https://'),
  server_name text not null default 'MCP server',
  protocol_version text,
  status text not null default 'pending' check (status in ('pending','connected','revoked','error')),
  oauth_issuer text,
  oauth_client_id text,
  encrypted_tokens text,
  token_expires_at timestamptz,
  granted_scopes text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, extension_id),
  foreign key (user_id, extension_id)
    references public.extension_installs(user_id, extension_id) on delete cascade
);

create table if not exists public.extension_oauth_transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  connection_id uuid not null references public.mcp_connections(id) on delete cascade,
  state_hash text not null unique,
  encrypted_code_verifier text not null,
  redirect_uri text not null,
  authorization_endpoint text not null,
  token_endpoint text not null,
  client_id text not null,
  resource_url text not null,
  scopes text[] not null default '{}',
  expires_at timestamptz not null,
  consumed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.extension_installs add column if not exists mcp_tools jsonb not null default '[]'::jsonb;

create index if not exists extension_installs_user_idx on public.extension_installs(user_id);
create index if not exists mcp_connections_user_idx on public.mcp_connections(user_id);
create index if not exists extension_oauth_transactions_expiry_idx on public.extension_oauth_transactions(expires_at);

create table if not exists public.extension_audit_logs (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  extension_id text,
  connection_id uuid,
  action text not null check (length(action) between 1 and 80),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists extension_audit_user_created_idx
  on public.extension_audit_logs(user_id, created_at desc);

create or replace function public.set_extension_updated_at()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists extension_installs_updated_at on public.extension_installs;
create trigger extension_installs_updated_at before update on public.extension_installs
for each row execute function public.set_extension_updated_at();
drop trigger if exists mcp_connections_updated_at on public.mcp_connections;
create trigger mcp_connections_updated_at before update on public.mcp_connections
for each row execute function public.set_extension_updated_at();

alter table public.extension_installs enable row level security;
alter table public.mcp_connections enable row level security;
alter table public.extension_oauth_transactions enable row level security;
alter table public.extension_audit_logs enable row level security;

drop policy if exists "Users manage their own extension installs" on public.extension_installs;
create policy "Users manage their own extension installs"
  on public.extension_installs for all to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "Users read their own MCP connections" on public.mcp_connections;
create policy "Users read their own MCP connections"
  on public.mcp_connections for select to authenticated
  using (auth.uid() = user_id);
-- MCP tokens and connection lifecycle are written only by the trusted server (service role).

drop policy if exists "Users read their own audit events" on public.extension_audit_logs;
create policy "Users read their own audit events"
  on public.extension_audit_logs for select to authenticated
  using (auth.uid() = user_id);
-- Audit events are append-only from trusted server code; no client insert/update/delete policies.

-- OAuth transactions are server-only. No authenticated client policies are created.
