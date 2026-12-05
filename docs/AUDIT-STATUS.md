# Oddbean audit status

**Audit date:** 2026-12-05  
**Repository:** https://github.com/asteravellen/Oddbean  
**Scope:** current-main source and documentation review, automated test status, and repository readiness. This is not a penetration test, legal opinion, or browser end-to-end certification.

## Executive result

Oddbean has a substantial working feature set, but it is **not yet cleared for an unrestricted public multi-user launch**. Keep the hosted instance access-protected until operational security, privacy, licensing, and live-runtime checks are completed.

## Current feature inventory

| Area | Current implementation | Remaining verification |
|---|---|---|
| AI chat | OpenAI-compatible, Gemini, and Anthropic adapters; streaming and model discovery | Real provider smoke tests and mixed-provider error handling |
| Model Compare | Parallel model responses | Test partial failures, cancellation, and mobile layout |
| Chat history | Browser-local history, search, rename, pin, archive, export | Storage quota and recovery behavior in browsers |
| Attachments | Image/PDF validation and provider adapters | Verify real provider support and size limits |
| Projects | Project switching, instructions, project-local files | Browser storage behavior and import/export |
| Patch Review | Preview, structural validation, apply, undo | Validation is not a compiler or runtime sandbox |
| Extensions | GitHub manifest/skill import, custom skills/commands, install controls, Supabase-backed sync | Test real accounts and concurrent sync |
| MCP | Discovery, tool allowlist, per-call UI confirmation, one-time server-validated approval token | Test real MCP servers, OAuth refresh, and failure/replay paths |
| MCP OAuth | PKCE transaction flow and encrypted server-side token storage | Verify each supported provider's live OAuth behavior |
| Supabase | Server-only service-role access for internal tables, RLS and owner-scoped data access | Verify production project configuration and backups |
| UI | Botanical theme, responsive CSS, Inter/Space Grotesk/JetBrains Mono typography | Manual keyboard, accessibility, mobile and desktop QA |

## Security and operational findings

| Area | Status | Notes |
|---|---|---|
| Backend request validation | Implemented in source | Request limits, attachment checks, URL validation, redirect rejection, timeouts, sanitized errors |
| MCP approval | Implemented in source and migration | Approval is short-lived, one-time, and bound to user, extension, server, tool, and exact arguments |
| Supabase internal tables | Hardened migration applied previously | Internal tables are intended for service-role-only access; info-level RLS-without-policy notices are expected for those tables |
| Provider/MCP SSRF | Partially mitigated | Exact host allowlists and URL checks do not fully prevent DNS rebinding or private-address resolution |
| Abuse protection | Partial | Extensions routes have per-user Supabase rate limits; chat and hosting still need edge/WAF controls appropriate to the deployment |
| Secrets/logging | Needs operator verification | Confirm hosting logs and monitoring never retain API keys, Authorization headers, prompts, or attachment contents |
| Browser storage / Cloud Sync / Backup | Implemented, runtime verification pending | Local remains default; opt-in Supabase snapshot sync, owner-scoped RLS, revision conflict checks, 3.5 MiB sync limit; local full-workspace JSON backup supports schema v1, app-version metadata, validation, restore rollback, and automated clean-device restore simulation; not end-to-end encrypted |
| Privacy / UU PDP | Not ready to publish | Privacy document is a template; operator, lawful bases, processors, locations, retention, rights process, and age policy must be completed |
| Licensing / assets | Not cleared | No root project license; rights-holder provenance for mascot, banner, fonts, and adapted code must be confirmed |
| Production deployment | Not verified in this audit | A GitHub commit or preview deployment does not prove the production site runs that commit |

## Automated validation

The latest backup portability audit commit checked here is `ef4f80bad70f93c0fba5cb135406e1e9f1551736`. GitHub Actions run [47525897988](https://github.com/asteravellen/Oddbean/actions/runs/47525897988) completed successfully: 91 tests passed, JavaScript lint passed, and production build-configuration verification passed. Automated restore onto an empty second-device workspace is covered; real Android/browser transfer, download picker behavior, and live Cloud Sync between signed-in devices remain unverified.

Passing CI is not equivalent to live browser, OAuth, provider, MCP, or penetration testing.

## Release blockers / operator actions

1. Keep the deployment access-protected until live smoke tests and operational controls are complete.
2. Configure hosting-level rate limits/WAF and outbound network restrictions; verify DNS and private-address behavior for IPv4 and IPv6.
3. Verify Vercel production points to the intended reviewed commit, then test the deployed site.
4. Test first launch, sign-in providers, chat, streaming, regenerate, history, provider switching, model discovery, Compare, attachments, projects, import/export, Patch Review, Extensions sync, MCP discovery, OAuth, tool approval, and replay rejection.
5. Verify Cloud Sync account isolation, upload/restore, sign-out/account switching, conflict handling, deletion, logs, backups, data regions, provider retention, and secret redaction.
6. Replace every privacy-policy placeholder and obtain qualified Indonesian privacy/legal review before allowing other people to use the service.
7. Confirm rights-holder provenance for the mascot, banner, fonts, copied/adapted code, and third-party components. Choose a root license only after confirming authority to license all included material.
8. Review keyboard navigation, screen-reader labels, reduced motion, responsive layouts, browser compatibility, and dependency advisories.
9. Configure a private security contact and incident/credential-rotation process.

## Known product limitations

- Chat history, Projects, and project files remain local unless the user opts in to Cloud Sync. Sync is snapshot-based, has a 3.5 MiB client limit, and pauses on revision conflicts. Full-workspace JSON backup is a separate manual transfer path (20 MiB limit); live cross-device browser behavior still requires manual QA.
- API keys pass through the deployment backend to reach the selected provider.
- Image/PDF attachment binaries are not recoverable from saved chat history after reload or regeneration.
- Patch validation is a limited structural check, not a full compiler, linter, or runtime security test.
- A public GitHub repository does not automatically grant reuse rights; no root project license is currently declared.

## Release posture

**Recommendation:** treat Oddbean as an actively developed, access-protected self-hosted product until the release blockers above are completed. Do not claim security certification, full production readiness, or UU PDP compliance based on this audit.
