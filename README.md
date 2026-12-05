<!-- Oddbean README · product overview -->
<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />
<p><strong>An AI workspace with room to think.</strong></p>
<p>Bring AI conversations, model comparisons, projects, and extensible tools into one calm, botanical workspace.</p>
<br />
<a href="https://oddbean.vercel.app"><strong>OPEN THE DEMO</strong></a> · <a href="docs/SELF-HOSTING.md"><strong>SELF-HOST</strong></a> · <a href="docs/README.md"><strong>DOCUMENTATION</strong></a>
<br /><br />
<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/commits/main"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last commit" /></a>
<br />
<sub>INDEPENDENT PROJECT · MULTI-PROVIDER · MCP-EXTENSIBLE · SELF-HOSTABLE · IN DEVELOPMENT</sub>
</div>

## Meet Oddbean

AI work can get scattered across chats, model providers, project notes, and tools. **Oddbean brings those workflows into one workspace** with a warm botanical interface.

Use supported AI providers, compare model responses, organize project context, and extend the workspace with reusable skills and permissioned MCP tools. Oddbean is an independent project: you control your provider accounts and, when self-hosting, your deployment.

## Features

<table>
<tr><td width="50%" valign="top">

### AI Chat
Stream conversations, manage chat history, and work with supported models from one interface.

</td><td width="50%" valign="top">

### Model Compare
Compare responses from multiple models side by side to explore different approaches.

</td></tr>
<tr><td width="50%" valign="top">

### Projects & Files
Organize project instructions, conversations, and browser-local project files.

</td><td width="50%" valign="top">

### AI Patch Review
Review proposed file changes, validate them, and explicitly approve or undo changes.

</td></tr>
<tr><td width="50%" valign="top">

### Accounts & Extensions
Sign in with email/password or Google, Discord, and GitHub through Supabase Auth. Sync extension installs and permissions across signed-in sessions.

</td><td width="50%" valign="top">

### MCP & Agent Skills
Import skills from GitHub, create prompt commands, discover allowlisted MCP tools, and confirm each tool invocation.

</td></tr>
</table>

## AI providers

The workspace currently includes integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

The exact models available depend on your provider account and API access. Oddbean does not bundle provider credits. Provider pricing, usage, availability, and rate limits are controlled by the provider.

## Accounts and data storage

Oddbean uses Supabase Auth for account-backed Extensions features. Available sign-in methods depend on which providers the deployment operator enables:

- Email and password
- Google
- Discord
- GitHub

The current storage model is intentionally mixed:

| Data | Where it is stored |
|---|---|
| Chat history, projects, project instructions, and project files | Current browser profile |
| Active AI provider key | Page memory during use; sent through the Oddbean backend to the selected provider |
| Extension installs, permission grants, MCP connection metadata, and related account records | Supabase, scoped to the signed-in user |
| MCP OAuth credentials | Encrypted server-side before database storage |

**Important:** signing in does not currently make chat history or project files sync across devices. Account-backed Extensions data is separate from browser-local workspace data.

## Request flow and API keys

For a self-hosted instance, an AI request follows this path:

<div align="center">

**YOUR BROWSER**  
<sub>Prompt · context · selected model · API key held in page memory</sub>
<br />↓<br />
**YOUR ODDBEAN BACKEND**  
<sub>Validates the request and forwards it to the selected provider</sub>
<br />↓<br />
**YOUR SELECTED AI PROVIDER**  
<sub>Processes the request under its own terms and settings</sub>

</div>

- Provider keys pass through your Oddbean backend before reaching the provider.
- Oddbean does not intentionally save provider API keys in browser storage or saved provider profiles.
- Hosting and provider systems may process or retain request data under their own configurations and policies.
- Do not use a personal deployment as a shared public API-key proxy.

## Run your own instance

For the most control, deploy your own copy using accounts and credentials you manage.

1. Fork this repository.
2. Import your fork into Vercel.
3. Create and configure a Supabase project for account-backed Extensions.
4. Apply the documented Supabase migrations and configure Auth providers and callback URLs.
5. Add the required server-side environment variables in Vercel.
6. Deploy, then test sign-in, provider connections, and the features you plan to use.

Follow the complete [self-hosting guide](docs/SELF-HOSTING.md) and [Supabase setup guide](docs/EXTENSIONS_SUPABASE.md). Never put service-role keys, encryption keys, OAuth client secrets, or provider API keys in source code or public client variables.

The hosted demo may be access-protected. A GitHub update does not necessarily mean the hosted demo has already been redeployed to that revision. Check the deployment commit before assuming the live site contains the latest code.

## Current limitations

Oddbean is actively developed. Keep these boundaries in mind:

- Chat history, projects, and project files remain local to the current browser; they do not automatically sync across devices.
- Account-backed Extensions features require a correctly configured Supabase project and enabled sign-in providers.
- MCP compatibility depends on the server's transport and OAuth support, plus the operator's exact host allowlists.
- Image/PDF attachment binaries are not restored from saved chat history after a reload.
- Patch validation is a limited structural check, not a full compiler, runtime, or security review.
- Real-provider, OAuth, MCP, and browser end-to-end behavior must be tested in the target deployment.

## Security and privacy

Security is ongoing engineering work, not a certification or a guarantee that every deployment is safe for public use. The source includes backend validation, request limits, provider and MCP host restrictions, authenticated Extensions routes, permission checks, and explicit confirmation before MCP tool calls.

**Keep personal deployments access-protected until operational hardening and live testing are complete.** Before allowing other people to use an instance, configure edge rate limits and outbound network protections, review hosting/provider data handling, and publish a deployment-specific privacy notice.

- [Security guide](docs/SECURITY.md) — request flow, safeguards, and operator hardening
- [Privacy policy template](docs/PRIVACY-POLICY.md) — complete it for your actual deployment
- [Latest audit status](docs/AUDIT-STATUS.md) — reviewed areas, test status, and release blockers
- [Extensions guide](docs/EXTENSIONS.md) — skills, MCP, permissions, and OAuth boundaries

The privacy document is a template, not legal advice or a claim of compliance with Indonesia's Personal Data Protection Law (UU PDP).

## Documentation

| Guide | Description |
|---|---|
| [Documentation index](docs/README.md) | All project guides |
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy and configure your instance |
| [Supabase setup](docs/EXTENSIONS_SUPABASE.md) | Auth, migrations, and server-side environment variables |
| [Extensions](docs/EXTENSIONS.md) | GitHub imports, Agent Skills, permissions, MCP, and OAuth |
| [Security](docs/SECURITY.md) | Security design and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Starting point for deployment-specific data practices |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Dependency, branding, and asset notes |
| [Audit status](docs/AUDIT-STATUS.md) | Engineering review and release checklist |

## Development status

Oddbean is an independent project in active development. Features in the repository are not automatically proof of production readiness.

| Focus | Status |
|---|---|
| Core chat, provider adapters, and workspace | Implemented; ongoing refinement |
| Supabase account-backed Extensions | Implemented in source; deployment configuration and live provider testing required |
| GitHub skill imports and MCP tool approval | Implemented in source; live interoperability testing required |
| Backend validation and regression checks | Automated checks available; continued review required |
| Operational rate limiting and outbound network hardening | Additional operator controls still required |
| Mobile/desktop browser QA and production verification | Still required |
| Privacy, licensing, and release review | Still required |

See the [latest audit status](docs/AUDIT-STATUS.md) before treating any deployment as production-ready.

## Contributing

Bug reports, thoughtful feature requests, and focused pull requests are welcome.

- **Bug report:** [Open an issue](https://github.com/asteravellen/Oddbean/issues) with clear reproduction steps.
- **Feature idea:** [Open an issue](https://github.com/asteravellen/Oddbean/issues) and describe the problem it would solve.
- **Code contribution:** Fork the repository, make a focused change, and open a pull request with a summary and test notes.
- **Follow development:** [Watch the repository](https://github.com/asteravellen/Oddbean) for updates.

Please never post API keys, access tokens, OAuth secrets, private conversations, or other sensitive information in public issues.

---

<div align="center">
<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="104" alt="Oddbean green bean mascot" />
<br />
**Small bean. Serious ideas.**
<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR THE PROJECT</strong></a> · <a href="https://github.com/asteravellen/Oddbean/issues"><strong>SHARE FEEDBACK</strong></a> · <a href="docs/README.md"><strong>READ THE DOCS</strong></a>
<br /><br />
<sub>Oddbean is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names are used only to describe compatibility.</sub>
<br /><br />
<sub>No project-wide open-source license is currently included. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before reuse.</sub>
</div>
