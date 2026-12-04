# Self-hosting & Security Guide

Oddbean is intended to be self-hosted: each operator deploys and operates their own copy, backend, and infrastructure. The upstream project does not provide a central API-key vault in this model.

## Request architecture
```text
User browser -- HTTPS: prompt + context + attachment + API key --> Operator's Oddbean /api/chat
Operator's backend -- HTTPS: provider request authenticated with that key --> Selected AI provider
```

The current UI keeps the key in page memory and does not intentionally persist it in browser storage or saved provider profiles. The key nevertheless passes through the deployment backend. Deploy only to infrastructure you control or trust. Do not add shared key storage, key pooling, resale, or a central proxy operated by the upstream project.

OpenAI's Services Agreement prohibits buying, selling, or transferring API keys to/from/with a third party. OpenAI also advises keeping API keys out of client-side applications and protecting them server-side. Self-hosting clarifies who operates the backend; it does not by itself determine whether a particular integration complies with every provider's terms. Operators must review current provider terms.

## Operator checklist
- [ ] Deploy a reviewed source revision to a hosting account you control.
- [ ] Enforce HTTPS and restrict repository/deployment access.
- [ ] Keep hosting credentials out of source code, client bundles, Git history, and logs.
- [ ] Redact API keys, authorization headers, prompts, and attachment bodies from logs and monitoring.
- [ ] Inspect hosting region, log retention, backups, subprocessors, and data-processing terms.
- [ ] Restrict provider destinations. Do not send credentials to an endpoint you do not control or trust.
- [ ] Test SSRF defenses for private/link-local IPv4 and IPv6 destinations and DNS rebinding. Simple hostname/string checks are insufficient.
- [ ] Add edge request-size limits, rate limits, and abuse controls before exposing an instance to untrusted users.
- [ ] Review dependency licenses and security advisories.
- [ ] Publish a completed privacy notice and a privacy/security contact.

## Current implementation notes
- Chats, projects, and project files are stored in the current browser; the current app does not synchronize them to a central Oddbean database.
- API keys are held in page memory by the UI and are not intentionally saved in browser storage or saved provider profiles.
- API keys and conversation payloads are sent to the deployment's /api/chat route for forwarding.
- The current backend accepts custom HTTPS Base URLs. Existing URL checks are not a complete SSRF defense; harden destination validation before allowing untrusted users to access an instance.
- Browser-local storage is not encrypted by Oddbean.
- A public demo is operated by whoever controls that deployment and is not equivalent to a private self-hosted instance.

## Responsible disclosure
Security contact: [CONFIGURE A PRIVATE SECURITY CONTACT]. Do not include live API keys or private user data in a report. Rotate any key suspected to be exposed.