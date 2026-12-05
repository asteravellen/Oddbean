# Self-host Oddbean

> **Deployment model:** one owner per deployment. Run your own copy in a hosting account you control. Do not turn a personal instance into a shared API-key proxy.

[← Back to README](../README.md) · [Documentation index](README.md) · [Security](SECURITY.md) · [Privacy template](PRIVACY-POLICY.md)

## 1. What you need

- A GitHub account and a fork of this repository.
- A Vercel account (the repository currently targets Vercel's Node.js Functions).
- An AI provider account and an API key you are authorized to use.
- Multi-factor authentication enabled on GitHub and Vercel.

## 2. Deploy your fork

1. Fork [Oddbean](https://github.com/asteravellen/Oddbean) to your own GitHub account.
2. Sign in to Vercel and import your fork.
3. Keep the project configuration compatible with the repository: **Other** framework preset, with no custom build command or output directory unless the project configuration changes.
4. Deploy the project. The static interface and `/api/chat` serverless function are served from the same deployment.
5. Open your deployment and check that the app loads before adding provider credentials.
6. In the app's Settings, choose a supported provider, enter your own API key, and test the connection.

Never use a key provided by an unrelated person. Provider access, pricing, model availability, and rate limits are controlled by each provider.

## 3. Provider destinations

The backend contains an allowlist for supported provider hosts. Custom OpenAI-compatible hosts require explicit operator approval through `ODDBEAN_ALLOWED_PROVIDER_HOSTS`.

Example (replace with a hostname you have independently verified and trust):

```text
ODDBEAN_ALLOWED_PROVIDER_HOSTS=api.example-provider.com
```

Use exact hostnames only. Do not enter a scheme, path, wildcard, URL shortener, or a host you do not trust. If the implementation accepts a comma-separated list, separate exact hostnames with commas. Redeploy after changing environment variables.

An allowlist is not a complete SSRF defense. DNS behavior, private-address resolution, compromised upstreams, and hosting egress must also be considered. Use infrastructure-level outbound restrictions where available; do not assume hostname validation alone solves DNS rebinding.

## 4. Protect the instance

- Enable hosting-level access protection if the instance is for personal use.
- Protect GitHub and hosting accounts with MFA and least-privilege access.
- Configure platform, reverse-proxy, or WAF rate limits before exposing the endpoint publicly.
- Review hosting request logs, function logs, monitoring, backups, region, and retention settings.
- Ensure logs do not capture request bodies, API keys, Authorization headers, or attachment contents.
- Keep deployment credentials and provider keys out of Git, source files, screenshots, and support messages.
- Do not add a provider key to a client bundle or commit it to the repository.
- Browser-local chats and project files are not encrypted by Oddbean; protect the device and browser profile.
- If other people can access your instance, publish a completed privacy notice and assess your legal obligations first.

## 5. Understand the data flow

The browser holds the selected API key in page memory and sends it, together with the prompt, context, and supported attachments, to your deployment's `/api/chat` endpoint. The backend forwards the request to the selected provider.

This means the key and request content pass through your backend and hosting environment. The app does not intentionally persist API keys in browser storage or saved provider profiles, but this does not mean the key is visible only to the provider. Hosting logs and provider retention depend on their configuration and terms.

Chats, projects, and project files are stored in the current browser. They do not automatically sync to a central Oddbean database or across devices.

## 6. Provider terms

Review the current terms for every provider you enable. Self-hosting does not automatically make every API-key workflow compliant with every provider agreement. Do not accept unrelated users' keys, pool credentials, broker access, or resell API usage. Obtain qualified advice before offering a service to other users.

## 7. Updating safely

1. Review upstream changes and the full diff before merging them into your fork.
2. Deploy updates to a test deployment first.
3. Check chat, model discovery, streaming, Compare, and supported attachments.
4. Review hosting logs and security settings after deployment.
5. Promote only after the checks pass.

Back up any browser-local data you need before changing devices or browser profiles.

## 8. Current limitations

- The checked-in deployment configuration targets Vercel; a provider-neutral Docker deployment is not currently documented.
- There is no built-in app account system or application-level authentication. Use hosting-level access protection for a private instance.
- There is no built-in distributed rate limiter. Configure one at the hosting or edge layer.
- Browser-local data does not automatically sync between devices.
- Project files are browser-local and are not a hosted development environment; there is no terminal or package installation.

[Security guide](SECURITY.md) · [Privacy policy template](PRIVACY-POLICY.md) · [License audit](LICENSE-AUDIT.md)
