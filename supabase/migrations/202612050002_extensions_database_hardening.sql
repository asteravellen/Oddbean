-- Matches the extensions_database_hardening migration applied to the live Oddbean Supabase project.
-- Keep browser roles away from privileged persistence tables; the Vercel API uses service_role.
grant usage on schema public to service_role;

grant select, insert, update, delete on table
  public.extension_installs,
  public.mcp_connections,
  public.extension_oauth_transactions,
  public.extension_audit_logs,
  public.extension_rate_limits
to service_role;

grant usage, select on sequence public.extension_audit_logs_id_seq to service_role;

revoke all privileges on table
  public.extension_installs,
  public.mcp_connections,
  public.extension_oauth_transactions,
  public.extension_audit_logs,
  public.extension_rate_limits
from anon, authenticated;

revoke all on function public.rls_auto_enable() from public, anon, authenticated;
revoke all on function public.set_extension_updated_at() from public, anon, authenticated;

drop policy if exists "Users manage their own extension installs" on public.extension_installs;
create policy "Users manage their own extension installs"
  on public.extension_installs for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists "Users read their own MCP connections" on public.mcp_connections;
create policy "Users read their own MCP connections"
  on public.mcp_connections for select to authenticated
  using ((select auth.uid()) = user_id);

drop policy if exists "Users read their own audit events" on public.extension_audit_logs;
create policy "Users read their own audit events"
  on public.extension_audit_logs for select to authenticated
  using ((select auth.uid()) = user_id);

create index if not exists extension_oauth_transactions_connection_idx
  on public.extension_oauth_transactions(connection_id);
create index if not exists extension_oauth_transactions_user_idx
  on public.extension_oauth_transactions(user_id);

comment on table public.extension_oauth_transactions is
  'Server-only OAuth transaction state; no browser grants or RLS policies.';
comment on table public.extension_rate_limits is
  'Server-only atomic rate-limit counters; no browser grants or RLS policies.';
