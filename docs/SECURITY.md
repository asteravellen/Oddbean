# Self-hosting & Security Guide

Oddbean Personal Self-Hosted is intended for one owner per deployment. The person or organization operating an instance controls its hosting account, backend, secrets, access controls, logs, backups, and privacy obligations. Do not use one personal instance as a shared API-key proxy for unrelated users.

## Personal-instance architecture

```text
Owner's browser
  | HTTPS: prompt + selected context + attachments + API key
  v
Owner's own Oddbean deployment and /api/chat backend
  | HTTPS: provider request authenticated with the owner's key
  v
Provider selected by the owner
```

The public upstream repository is source code, not a central key vault. Each operator deploys their own copy. The browser UI holds the key in page memory and sends it to that deployment's backend for forwarding. The key is therefore visible to the operator and hosting environment for request handling; it is not stored intentionally by the app in browser storage or provider profiles. It is also sent to the selected provider. Do not promise that a key is visible only to the provider.

## Provider destination controls

The backend allows the API hosts for OpenAI, Anthropic, Google Gemini, and OpenRouter. Other OpenAI-compatible services are denied unless the instance operator explicitly adds their exact hostname to the `ODDBEAN_ALLOWED_PROVIDER_HOSTS` environment variable as a comma-separated list.

Example (only after independently verifying and trusting the host):

```text
ODDBEAN_ALLOWED_PROVIDER_HOSTS=api.example-provider.com,openrouter.ai
```

Use hostnames only, not full URLs. Do not add wildcard domains, user-controlled hosts, URL shorteners, public URL fetchers, or hosts that can redirect elsewhere. Custom endpoints use the OpenAI-compatible adapter. Redirects are rejected, and only HTTPS on the standard port is accepted.

This allowlist reduces arbitrary-destination SSRF exposure, but it is not a substitute for infrastructure-level egress controls, DNS protections, and security review. Do not approve a hostname unless you control it or have verified its operator and DNS behavior. The application cannot guarantee protection against every compromised DNS, hosting, or upstream provider scenario.

## API key handling

- Keys are held in page memory by the current UI and are not intentionally written to localStorage, sessionStorage, provider profiles, or project files.
- Keys are sent in request headers to the selected provider, and from the browser to this instance's backend in the request payload.
- Never put keys in query strings, URLs, source code, environment files committed to Git, screenshots, support tickets, or logs.
- Use a separate, least-privilege key for each personal installation where the provider supports it.
- Set provider spending limits and rotate a key immediately if exposure is suspected.
- Do not share a personal instance with other people's keys. Do not pool, resell, or broker provider credentials.
- Review each provider's current terms before enabling its integration. Self-hosting does not automatically make every API-key workflow compliant with every provider agreement.

## Backend protections in this revision

- POST-only API route and same-origin checks when a browser Origin header is present.
- 4 MiB request-body ceiling and existing attachment validation.
- HTTPS-only provider URLs, no URL credentials/query/fragment, no custom ports, and no literal IP/localhost/local/internal hosts.
- Exact hostname allowlist for official providers; custom hosts require explicit operator approval.
- Provider redirects are rejected and upstream requests have a timeout.
- Streaming requests abort the upstream provider fetch when the browser/client disconnects, reducing unnecessary provider work after Stop or a dropped connection.
- API responses use no-store and nosniff headers; provider error bodies are not returned verbatim.
- Node's built-in regression tests cover provider host allowlisting, same-origin behavior, attachment validation, and client-disconnect cancellation; run them with `node --test`.
- No application-level distributed rate limiter is included. Configure rate limiting at the hosting platform, reverse proxy, or WAF before exposing an instance to the public internet.

These controls are defense-in-depth, not a security certification. Review the implementation and test the deployed environment.

## Operator deployment checklist

- [ ] Deploy a reviewed source revision to a hosting account you control.
- [ ] Keep the repository and hosting account protected with MFA and least-privilege access.
- [ ] Use HTTPS and, if the instance is not intended for public use, enable hosting-level access protection.
- [ ] Configure platform/WAF rate limits and request limits; do not rely on in-memory serverless counters.
- [ ] Keep deployment credentials and provider keys out of source code, client bundles, Git history, and logs.
- [ ] Verify that hosting logs, error reporting, and monitoring do not capture request bodies, API keys, Authorization headers, or attachment contents.
- [ ] Inspect hosting region, log retention, backups, subprocessors, and data-processing terms.
- [ ] Approve only exact provider hostnames you trust; configure outbound network restrictions where available.
- [ ] Test IPv4, IPv6, DNS resolution, redirect behavior, and DNS rebinding assumptions in the actual hosting environment.
- [ ] Review dependency licenses, asset provenance, and security advisories.
- [ ] Complete and publish the instance's privacy notice before allowing other people to use it.
- [ ] Maintain a private security contact and an incident/credential-rotation procedure.

## Data storage notes

- Chats, projects, project files, and usage estimates are stored in the current browser by the current app; they are not synchronized to an upstream Oddbean database.
- Browser-local storage is not encrypted by Oddbean and can be accessible to someone with access to the browser profile/device.
- API keys are not intentionally persisted in browser storage or saved provider profiles, but they pass through the instance backend and selected provider.
- Hosting providers may process request metadata and retain infrastructure logs according to their own settings and terms. Verify this rather than assuming logs are absent.
- AI providers process prompts and attachments under their own terms, privacy notices, and account settings.

## OpenAI and other provider terms

The owner of an instance must review the current agreement and policies for every enabled provider. OpenAI's terms include restrictions concerning buying, selling, or transferring API keys to/from/with third parties, and OpenAI recommends keeping API keys out of client-side applications. This project does not provide a legal determination that every deployment or workflow satisfies those terms. Do not operate a shared key proxy or accept keys belonging to unrelated users.

## Responsible disclosure

Security contact: [CONFIGURE A PRIVATE SECURITY CONTACT]. Do not include live API keys or private user data in a report. Rotate any key suspected to be exposed.
