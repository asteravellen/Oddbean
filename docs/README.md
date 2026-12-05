# Oddbean documentation

A quick index for operators, contributors, and people evaluating the project.

[← Back to project README](../README.md) · [Open Oddbean](https://oddbean.vercel.app) · [GitHub repository](https://github.com/asteravellen/Oddbean)

## Start here

| Document | Use it when |
|---|---|
| [Self-hosting guide](SELF-HOSTING.md) | You want to deploy and operate your own Oddbean instance. |
| [Supabase setup](EXTENSIONS_SUPABASE.md) | You are configuring Auth, account-backed Extensions, Cloud Sync, database migrations, or server-side secrets. |
| [Cloud Sync guide](CLOUD-SYNC.md) | You want to understand opt-in workspace backup, restore, conflict handling, and privacy boundaries. |
| [Security guide](SECURITY.md) | You need to understand request flow, safeguards, and deployment hardening. |
| [Privacy policy template](PRIVACY-POLICY.md) | You are preparing a privacy notice for your own deployment. |
| [License & asset audit](LICENSE-AUDIT.md) | You are reviewing dependencies, fonts, branding, and reuse permissions. |
| [Audit status](AUDIT-STATUS.md) | You need the latest reviewed findings, completed fixes, and release blockers. |
| [Launch kit](LAUNCH-KIT.md) | You need the launch checklist, announcement drafts, and community plan. |
| [Extensions](EXTENSIONS.md) | You want the manifest format, GitHub imports, Agent Skills, MCP, permissions, and OAuth boundaries. |

## Important project boundaries

- Oddbean is designed for one owner per self-hosted deployment, not a shared API-key proxy.
- Provider API keys pass through the owner's backend before being forwarded to the selected provider.
- Chat history, Projects, and project files remain local by default. Signed-in users can explicitly enable the optional Supabase Cloud Sync, then choose whether to upload the current device data or restore the existing cloud copy.
- Cloud Sync stores one versioned workspace snapshot per account, uses owner-scoped RLS and revision checks, and pauses on cross-device conflicts rather than silently overwriting newer data.
- MCP tools require an enabled extension, the mcp-tools permission grant, and explicit confirmation for each invocation.
- The privacy template is a draft and must be completed and reviewed before publication.
- No project-wide open-source license is currently declared.

## Contributing and community

- [Contribution guide](../CONTRIBUTING.md) — development setup, coding expectations, tests, and pull-request guidance.
- [Code of Conduct](../CODE_OF_CONDUCT.md) — expectations for respectful participation.

When changing application behavior, update the relevant documentation in the same change. Keep security and privacy statements aligned with the implementation, and clearly label limitations that have not been verified.
