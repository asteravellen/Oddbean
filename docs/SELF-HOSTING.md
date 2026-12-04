# Deploy your own Oddbean instance

Oddbean Personal Self-Hosted is designed for one owner per deployment. This guide deploys the app and its `/api/chat` backend into a hosting account you control. Do not treat the maintainer's `oddbean.vercel.app` instance as a shared service for other people's API keys.

## Before you start

- A GitHub account and your own fork of the Oddbean repository.
- A hosting account that supports the Vercel Node.js Functions configuration in `vercel.json`.
- An AI provider account and an API key you are authorized to use.
- MFA enabled on GitHub and the hosting account.

## Deploy

1. Fork `asteravellen/Oddbean` into your own GitHub account.
2. Sign in to Vercel using your own account and import your fork.
3. Keep the project settings compatible with the repository: framework preset **Other**, build command unset, output directory unset, and install command using the package manager detected by Vercel.
4. Deploy the project. Vercel serves the static app and the `api/chat.js` serverless function from the same deployment origin.
5. Open the deployment URL and configure your own provider key in Settings.
6. Use a key belonging to your own provider account. Never use a key supplied by an unrelated person.

## Custom OpenAI-compatible providers

The backend allows the official OpenAI, Anthropic, and Gemini API hosts by default. To enable another OpenAI-compatible API, add only its exact, verified hostname to the deployment environment variable:

```text
ODDBEAN_ALLOWED_PROVIDER_HOSTS=api.example-provider.com
```

Do not include a scheme, path, wildcard, or comma-separated URL. After changing an environment variable, redeploy. Custom endpoints are allowed only through the OpenAI-compatible adapter. Do not approve endpoints that redirect, resolve to private infrastructure, or are controlled by an untrusted party.

## Protect your personal instance

- Keep the deployment and source repository private if you do not need public source access.
- Enable hosting-level access protection if the instance should only be used by you.
- Configure platform or WAF rate limits before exposing the endpoint publicly.
- Review hosting region, request logs, error monitoring, backups, and retention settings.
- Do not assume serverless logs are empty; verify the platform configuration.
- Do not add API keys to Vercel environment variables for browser-selected BYOK flows. The current app sends the owner's key per request; environment variables here are for operator configuration such as the optional custom-host allowlist.
- Keep browser/device access protected. Browser-local chat and project data are not encrypted by Oddbean.
- Complete your own Privacy Policy using [the template](PRIVACY-POLICY.md) if anyone else can access the instance.

## Important provider-terms note

Self-hosting means you operate the backend that receives your own browser request. It does not automatically resolve every provider's API-key terms. Review the current agreement for each provider. Do not offer a shared proxy, accept keys from unrelated users, pool keys, or resell API access. For OpenAI in particular, obtain qualified review of the applicable API agreement before enabling workflows involving third-party keys.

## Updating

Pull changes into your fork only after reviewing the diff and release notes. Test chat, model discovery, streaming, Compare, and attachments on a non-production deployment before promoting an update. Back up any local data you need; the current application stores workspace data in each browser rather than a central database.

## Current limitations

This repository's deployment configuration targets Vercel. It is not yet a provider-neutral Docker deployment. There is no built-in account system or app-level authentication; use hosting-level access protection for a personal/private deployment. There is no distributed application rate limiter included in the code; configure one at the edge or hosting layer.
