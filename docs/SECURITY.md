# Security guide

[← Back to README](../README.md) · [Documentation index](README.md) · [Self-hosting](SELF-HOSTING.md) · [Privacy template](PRIVACY-POLICY.md)

> **Scope:** this document describes the current project's intended data flow and implemented safeguards. It is not a security certification, penetration-test report, or guarantee that every deployment is secure.

## Deployment model

Oddbean is intended for one owner per self-hosted deployment. The operator controls the hosting account, backend, access controls, logs, backups, and privacy settings. Do not operate a personal deployment as a shared API-key proxy for unrelated users.

## Request and data flow

```text
Owner's browser
  | HTTPS: prompt + context + supported attachments + API key
  v
Owner's Oddbean deployment (/api/chat)
  | HTTPS: request authenticated with the selected key
  v
AI provider selected by the owner
```

The key is held in page memory by the UI and sent to the deployment backend for forwarding. It passes through the operator's backend and hosting environment and is also sent to the selected provider. The app does not intentionally save keys in browser storage or provider profiles. Do not describe keys as visible only to the provider.

Chats, projects, project files, and preferences are browser-local by default. Users may explicitly enable Cloud Sync in Settings; nothing is uploaded until they enable it and choose an initial upload or restore. Cloud Sync stores a per-account JSON snapshot in Supabase, protected by owner-scoped RLS and optimistic revision checks. Cloud data is not end-to-end encrypted: deployment operators with database access can access it. Browser-local storage is also not encrypted by Oddbean.

## Provider destination validation

The backend restricts provider requests to supported official hosts and explicitly approved custom OpenAI-compatible hosts. Custom hosts are configured by the operator through `ODDBEAN_ALLOWED_PROVIDER_HOSTS` using exact hostnames.

The backend applies URL and protocol checks, including HTTPS requirements, restrictions on URL credentials/query/fragment, nonstandard ports, literal IPs, localhost and local/internal hostnames, and rejection of redirects. These controls reduce arbitrary-destination SSRF exposure, but they are not a complete network security boundary.

**Important limitation:** hostname validation alone cannot guarantee that DNS resolution will never reach private infrastructure or that a hostname will not change behavior. Use hosting-level egress restrictions and DNS protections where available. Review the actual deployed environment, including IPv4, IPv6, redirects, and DNS behavior.

## API key handling

- Keys are held in page memory for the active session and are sent to the backend as part of request handling.
- Keys are not intentionally written by the app to localStorage, sessionStorage, provider profiles, or project files.
- Never put keys in query strings, source code, committed environment files, screenshots, logs, or support tickets.
- Use provider-side spending limits and rotate a key if exposure is suspected.
- Review the terms of each provider. Do not share, pool, broker, or resell credentials belonging to unrelated users.

## Safeguards in the application

The current backend includes these defense-in-depth measures:

- POST-only chat endpoint and same-origin checks when a browser Origin header is present.
- Request-body size ceiling and attachment validation.
- Provider URL validation and host allowlisting.
- Redirect rejection and an upstream request timeout.
- Upstream stream cancellation when the browser/client disconnects.
- No-store and nosniff response headers.
- Sanitized provider errors rather than returning raw upstream error bodies.
- Automated Node.js regression tests for security-sensitive validation and stream cancellation.

Run the repository's tests with:

```bash
node --test
```

Passing unit tests does not establish that a deployed environment is secure. Review the source, hosting configuration, and actual runtime behavior.

## Extension security model

The extension manager persists per-user installation metadata through authenticated backend routes. The backend validates stored manifests and bounds request and metadata sizes before writing. Imported repository code is never evaluated or executed. Skill instructions are model context, not executable code.

MCP discovery is a limited Streamable HTTP handshake. The operator must configure exact hostnames in `ODDBEAN_ALLOWED_MCP_HOSTS`; only HTTPS `/mcp` endpoints are accepted. The server re-discovers the live tool list before each invocation and verifies that the signed-in user owns the installation, the extension is enabled, and the `mcp-tools` permission is granted. The UI asks for confirmation before each tool call; this confirmation is a user-interface safeguard, not cryptographic proof of a human gesture against a fully compromised client.

MCP OAuth uses PKCE state transactions and encrypted token storage. OAuth tokens, connection lifecycle, audit events, and rate-limit counters are written through trusted server routes. Browser roles have no direct table privileges for the Extensions backend tables; the Vercel backend uses the Supabase service role. Never expose the service-role key in client code or public environment variables.

The live Supabase database has a hardening migration that revokes public/browser table grants, limits the rate-limit and OAuth transaction tables to server access, restricts execution of internal trigger functions, and scopes user-readable RLS policies to `auth.uid()`. The repository records this migration in `supabase/migrations/20261205062337_extensions_database_hardening.sql`.

Remaining limitations: Cloud Sync has not yet completed live browser/account testing; it is a snapshot-based sync with conflict pauses, not real-time collaborative editing. OAuth/provider and MCP behavior still needs end-to-end testing against real configured providers; and the deployment must remain access-protected until live smoke tests and a full security review are complete.
 
## Operator hardening checklist

- [ ] Deploy a reviewed revision to an account you control.
- [ ] Protect GitHub and hosting accounts with MFA and least-privilege access.
- [ ] Use HTTPS and hosting-level access protection for private instances.
- [ ] Configure edge/WAF rate limits and request limits; do not rely on in-memory serverless counters.
- [ ] Keep secrets out of source code, client bundles, Git history, and logs.
- [ ] Verify that logs and monitoring redact request bodies, API keys, Authorization headers, and attachment contents.
- [ ] Review hosting region, retention, backups, subprocessors, and data-processing terms.
- [ ] Approve only exact provider hostnames that you trust.
- [ ] Configure outbound network restrictions and DNS protections where available.
- [ ] Test IPv4, IPv6, DNS resolution, redirects, and private-address behavior in the deployed environment.
- [ ] Review dependency advisories, licenses, and asset provenance.
- [ ] Publish an accurate privacy notice before allowing other people to use the instance.
- [ ] Establish a private security contact and an incident/credential-rotation procedure.

## Third-party processing

Hosting providers may process request metadata and retain infrastructure logs under their own settings and terms. AI providers process prompts and supported attachments under their own terms, privacy notices, and account settings. Verify the actual providers, regions, settings, and retention behavior used by your deployment.

## Provider terms

Each operator is responsible for reviewing current agreements and policies for enabled providers. Self-hosting does not automatically establish that every workflow involving API keys complies with every provider agreement. Do not use a shared proxy model or accept keys from unrelated users.

## Responsible disclosure

Security contact: **[CONFIGURE A PRIVATE SECURITY CONTACT]**.

Do not include live API keys, credentials, or private user data in a report. Rotate any key suspected to be exposed.
