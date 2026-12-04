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

Chats, projects, project files, preferences, and usage estimates are browser-local in the current implementation. Browser-local storage is not encrypted by Oddbean and may be accessible to someone who can access that browser profile or device.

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
