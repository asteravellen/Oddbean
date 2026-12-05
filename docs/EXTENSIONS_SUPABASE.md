# Supabase backend setup

Oddbean Extensions uses Supabase Auth for user identity and Postgres with Row Level Security for per-user installs, grants, MCP connections, OAuth transactions, and audit events.

## Required Vercel environment variables

Set these in Vercel Project Settings → Environment Variables (never commit their values):

- `SUPABASE_URL`: project URL.
- `SUPABASE_ANON_KEY`: publishable/anon key used by the browser Auth client.
- `SUPABASE_SERVICE_ROLE_KEY`: server-only service role key. Never expose it to browser code.
- `ODDBEAN_ENCRYPTION_KEY`: random 32-byte key encoded as 64 hexadecimal characters. Used only by server-side AES-256-GCM encryption.
- `ODDBEAN_APP_URL`: canonical HTTPS origin, e.g. `https://oddbean.vercel.app`.
- `ODDBEAN_ALLOWED_MCP_HOSTS`: comma-separated exact MCP server hostnames approved by the operator.
- `ODDBEAN_ALLOWED_OAUTH_HOSTS`: comma-separated exact OAuth issuer, authorization, token, and dynamic-client-registration hostnames approved by the operator. No wildcards.

Do not put service-role keys, encryption keys, OAuth tokens, or provider client secrets in chat, source code, `.env.example`, or client-visible variables.

## Database

1. Create a Supabase project.
2. Apply the migrations in `supabase/migrations/` in timestamp order, including the Extensions backend, database hardening, MCP approval, `workspace_cloud_sync`, and `workspace_sync_revision_guard` migrations.
3. Enable the sign-in methods you intend to offer under Authentication → Providers.
4. Add the production and preview callback URLs to Authentication → URL Configuration.
5. Configure the Vercel environment variables above and redeploy after the implementation is complete.

## Security model

- Browser sessions authenticate users; API routes verify the access token with Supabase Auth.
- User data is scoped by `auth.uid()` and RLS.
- The service-role key is used only in server routes and must never be returned to the browser.
- MCP resource metadata is fetched only from an exact allowlisted MCP host; OAuth issuer and endpoint hosts must independently appear in `ODDBEAN_ALLOWED_OAUTH_HOSTS` to reduce server-side request forgery risk.
- MCP OAuth access/refresh tokens and PKCE verifiers are encrypted server-side with AES-256-GCM before persistence.
- OAuth state is random, hashed at rest, short-lived, and single-use.
- Audit events are written by server routes; users can read only their own events.
- The database migrations intentionally do not grant browser access to OAuth transactions or encrypted credentials.
- Optional Cloud Sync uses a separate `workspace_sync` table with per-user RLS. Authenticated clients can read/delete only their own row; a narrowly scoped `SECURITY DEFINER` RPC validates the signed-in user, payload shape, size, and expected revision before writing. No service-role key is exposed to the browser.
- Cloud Sync is off by default and requires an explicit initial Upload or Restore choice. Workspace snapshots are not end-to-end encrypted; operators with database access can read them.

## Current rollout status

The migration is the database foundation. The app must not be considered production-ready until the matching auth UI, authenticated API middleware, OAuth callback flow, encrypted token handling, chat tool orchestration, and end-to-end tests are all merged and configured. Do not merge this foundation alone as a completed Extensions release.
