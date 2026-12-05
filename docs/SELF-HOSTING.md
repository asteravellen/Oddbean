# Self-host Oddbean

> **Deployment model:** one owner per deployment. Run your own copy in a hosting account you control. Do not turn a personal instance into a shared API-key proxy.

[← Back to README](../README.md) · [Documentation index](README.md) · [Supabase setup](EXTENSIONS_SUPABASE.md) · [Security](SECURITY.md)

## 1. What you need

- A GitHub account and a fork of this repository.
- A Vercel account (the repository currently targets Vercel Node.js Functions).
- A Supabase project for account-backed Extensions features.
- An AI provider account and an API key you are authorized to use.
- Multi-factor authentication enabled on GitHub, Vercel, and Supabase.

## 2. Deploy your fork

1. Fork [Oddbean](https://github.com/asteravellen/Oddbean) to your own GitHub account.
2. Sign in to Vercel and import your fork.
3. Keep the project configuration compatible with the repository: **Other** framework preset, with no custom build command or output directory unless the project configuration changes.
4. Configure the Supabase project and server-side environment variables described in [Supabase backend setup](EXTENSIONS_SUPABASE.md).
5. In Supabase Authentication, enable only the sign-in methods you intend to support and configure the production and preview redirect URLs.
6. Deploy the project and confirm that the interface loads.
7. In Settings, choose a supported AI provider, enter your own API key, and test the connection.
8. Test account sign-in and account-backed Extensions separately from ordinary chat.

Never use a key provided by an unrelated person. Provider access, pricing, model availability, and rate limits are controlled by each provider.

## 3. Provider destinations

The backend contains an allowlist for supported provider hosts. Custom OpenAI-compatible hosts require explicit operator approval through `ODDBEAN_ALLOWED_PROVIDER_HOSTS`.

Example (replace with a hostname you have independently verified and trust):

```text
ODDBEAN_ALLOWED_PROVIDER_HOSTS=api.example-provider.com
```

Use exact hostnames only. Do not enter a scheme, path, wildcard, URL shortener, or a host you do not trust. If the implementation accepts a comma-separated list, separate exact hostnames with commas. Redeploy after changing environment variables.

An allowlist is not a complete SSRF defense. DNS behavior, private-address resolution, compromised upstreams, and hosting egress must also be considered. Use infrastructure-level outbound restrictions where available; do not assume hostname validation alone solves DNS rebinding.

## 4. Account and Extensions configuration

Supabase Auth provides the account identity used by Extensions. The supported sign-in UI includes email/password and OAuth providers Google, Discord, and GitHub, subject to the provider configuration in your Supabase project.

Follow [Supabase backend setup](EXTENSIONS_SUPABASE.md) for the required migrations, redirect URLs, and environment variables. Keep the service-role key and encryption key server-only. Do not expose them through a public framework variable or commit them to Git.

Signing in supports account-backed Extensions data. Chat history, Projects, and project files remain local by default. Users can opt in under Settings → Cloud Sync, then explicitly choose **Upload local data** or **Restore from cloud**. Once initialized, local changes are uploaded automatically while the account and sync setting remain active. Conflicts pause sync until the user chooses how to resolve them. Cloud data is not end-to-end encrypted.

## 5. Protect the instance

- Enable hosting-level access protection if the instance is for personal use.
- Protect GitHub, Supabase, and hosting accounts with MFA and least-privilege access.
- Configure platform, reverse-proxy, or WAF rate limits before exposing endpoints publicly.
- Review hosting request logs, function logs, monitoring, backups, region, and retention settings.
- Ensure logs do not capture request bodies, API keys, Authorization headers, OAuth tokens, or attachment contents.
- Keep deployment credentials and provider keys out of Git, source files, screenshots, and support messages.
- Do not add a provider key to a client bundle or commit it to the repository.
- Browser-local chats and project files are not encrypted by Oddbean; protect the device and browser profile.
- If other people can access your instance, publish a completed privacy notice and assess your legal obligations first.

## 6. Understand the data flow

The browser holds the selected AI provider API key in page memory and sends it, together with the prompt, context, and supported attachments, to your deployment's `/api/chat` endpoint. The backend forwards the request to the selected provider.

This means the key and request content pass through your backend and hosting environment. The app does not intentionally persist provider API keys in browser storage or saved provider profiles, but this does not mean the key is visible only to the provider. Hosting logs and provider retention depend on their configuration and terms.

Chats, Projects, and project files stay in the current browser unless the user opts in to Cloud Sync. The opt-in snapshot is stored in Supabase per authenticated account with owner-scoped RLS and revision conflict checks.

## 7. Provider terms

Review the current terms for every provider you enable. Self-hosting does not automatically make every API-key workflow compliant with every provider agreement. Do not accept unrelated users' keys, pool credentials, broker access, or resell API usage. Obtain qualified advice before offering a service to other users.

## 8. Updating safely

1. Review upstream changes and the full diff before merging them into your fork.
2. Deploy updates to a test deployment first.
3. Check chat, model discovery, streaming, Compare, and supported attachments.
4. Test email and OAuth sign-in, Extensions sync, MCP connection, and tool confirmation if those features are enabled.
5. Review hosting logs and security settings after deployment.
6. Promote only after the checks pass.

Back up any browser-local data you need before changing devices or browser profiles.

## 9. Current limitations

- The checked-in deployment configuration targets Vercel; a provider-neutral Docker deployment is not currently documented.
- Cloud Sync is opt-in, snapshot-based, limited to 3.5 MiB per workspace, and pauses on revision conflicts; it is not real-time collaboration or end-to-end encrypted.
- There is no built-in distributed IP-level rate limiter. Configure one at the hosting or edge layer.
- Without enabling Cloud Sync, browser-local data does not sync between devices.
- Project files are browser-local and are not a hosted development environment; there is no terminal or package installation.
- MCP interoperability and OAuth behavior depend on external servers and providers and require live testing in your deployment.

[Supabase setup](EXTENSIONS_SUPABASE.md) · [Security guide](SECURITY.md) · [Privacy policy template](PRIVACY-POLICY.md) · [License audit](LICENSE-AUDIT.md)
