<!-- Oddbean README · product overview -->

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />

<p><strong>An AI workspace with room to think.</strong></p>
<p>Chat with different models, compare their answers, organize project context, and test front-end ideas — without scattering your work across a dozen tabs.</p>

<br />

<a href="https://oddbean.vercel.app"><strong>OPEN THE DEMO</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/SELF-HOSTING.md"><strong>SELF-HOST</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/README.md"><strong>DOCUMENTATION</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/commits/main"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last commit" /></a>

<br />

<sub>INDEPENDENT PROJECT · MULTI-PROVIDER · SELF-HOSTABLE · IN DEVELOPMENT</sub>

</div>

## Overview

AI work tends to spread out: one tab for a conversation, another for a second opinion, somewhere else for project notes, and yet another for quick experiments.

**Oddbean brings those parts into one workspace.** It gives you a place to talk with supported AI models, compare responses, keep related project material together, and try small front-end ideas.

Oddbean is an independent, self-hostable project. You bring your own provider access and operate your own deployment.

## What you can do

<table>
<tr>
<td width="50%" valign="top">

### AI Chat
Stream conversations and keep chat history organized.

</td>
<td width="50%" valign="top">

### Model Compare
Put responses from 2–3 models side by side.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### Projects & Files
Keep project instructions, conversations, and browser-local files together.

</td>
<td width="50%" valign="top">

### Code Lab
Edit and preview HTML, CSS, and JavaScript in a sandboxed browser frame.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### AI Patch Review
Inspect, validate, approve, and undo proposed file changes.

</td>
<td width="50%" valign="top">

### Prompt Library
Save reusable prompts so they're easy to find again.

</td>
</tr>
</table>

## Supported providers

Oddbean currently includes integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Available models depend on your provider account and API access. Oddbean does not bundle provider credits; usage, pricing, and rate limits are managed by the provider.

## How a request works

For a self-hosted instance, requests pass through the backend you operate:

<div align="center">

**YOUR BROWSER**  
<sub>Prompt · selected model · API key held in page memory</sub>

<br />↓<br />

**YOUR ODDBEAN BACKEND**  
<sub>Same-deployment `/api/chat` endpoint</sub>

<br />↓<br />

**YOUR SELECTED AI PROVIDER**  
<sub>Processes the request under its own terms</sub>

</div>

A few important details:

- API keys are sent from the browser to your Oddbean backend, then forwarded to the selected provider.
- Oddbean does not intentionally store API keys in browser storage or saved provider profiles.
- Chat history, projects, and project files are stored in the current browser. They do not automatically sync across devices.
- Hosting and provider systems may process or retain request data under their own configurations and policies.

**The intended setup is one owner operating one deployment.** Oddbean is not designed to be a shared public API-key proxy.

## Run your own instance

The recommended way to use Oddbean is to deploy your own copy with accounts and provider credentials you control.

1. Fork this repository.
2. Import your fork into Vercel.
3. Deploy your instance.
4. Open Settings and configure a supported provider.
5. Add your own API key and test the connection.
6. Start using your workspace.

See the [self-hosting guide](docs/SELF-HOSTING.md) for the full setup.

The hosted demo is access-protected, not a public shared service. A GitHub update does not necessarily mean the hosted demo has already been redeployed to that revision.

## Current limitations

Oddbean is still being developed. Here's what the current implementation does and does not include:

| Area | Current behavior |
|---|---|
| Chat & projects | Stored in the current browser; no automatic cloud sync |
| API keys | Held in page memory and passed through your backend |
| Attachments | Support depends on provider/model; image and PDF binaries are not restored after reload |
| Code Lab | Sandboxed browser preview; no terminal, package installation, or Git integration |
| AI Patch Review | Proposed changes require review, validation, and explicit approval |
| Usage dashboard | Estimates usage; it is not an official provider billing record |

Treat generated code as a draft and review important changes before using them.

## Security & privacy

Security is ongoing work, not a claim that the project is production-ready. The source includes backend input and attachment validation, request limits, provider-host checks, and a restricted file-patch review flow. Additional operational protections and browser testing are still required before public release.

**For now, keep deployments private or access-protected.** Do not use this project as a public multi-user API service.

- [Security notes](docs/SECURITY.md) — controls, request flow, and known limitations
- [Privacy policy template](docs/PRIVACY-POLICY.md) — complete it for your actual deployment
- [Latest audit status](docs/AUDIT-STATUS.md) — reviewed areas, test status, and remaining release blockers

The privacy document is a template, not legal advice or a claim of compliance with Indonesia's Personal Data Protection Law (UU PDP).

## Project documentation

| Guide | Description |
|---|---|
| [Documentation index](docs/README.md) | All project guides |
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy and configure your instance |
| [Security](docs/SECURITY.md) | Security design and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Starting point for deployment-specific data practices |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Dependency, branding, and asset notes |
| [Audit status](docs/AUDIT-STATUS.md) | Engineering review and release checklist |

## Development status

Oddbean is an independent project in active development.

| Focus | Status |
|---|---|
| Core chat, providers, and workspace | Implemented; ongoing refinement |
| Backend validation and regression checks | Implemented; continued review |
| Operational rate limiting and SSRF hardening | Still required |
| Full browser QA and production verification | Still required |
| Privacy, licensing, and release review | Still required |

See the [latest audit status](docs/AUDIT-STATUS.md) before treating any deployment as production-ready.

## Contributing

Found a bug or have an idea? Contributions and clear feedback are welcome.

- **Bug report:** [Open an issue](https://github.com/asteravellen/Oddbean/issues) with steps to reproduce it.
- **Feature idea:** [Open an issue](https://github.com/asteravellen/Oddbean/issues) and explain the problem it would solve.
- **Code contribution:** Fork the repository, make a focused change, and open a pull request with a summary and test notes.
- **Follow development:** [Watch the repository](https://github.com/asteravellen/Oddbean) for updates.

Please don't post API keys, access tokens, private conversations, or other sensitive information in public issues.

---

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="104" alt="Oddbean green bean mascot" />

<br />

**Small bean. Serious ideas.**

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR THE PROJECT</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean/issues"><strong>SHARE FEEDBACK</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/README.md"><strong>READ THE DOCS</strong></a>

<br /><br />

<sub>Oddbean is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names are used only to describe compatibility.</sub>

<br /><br />

<sub>No project-wide open-source license is currently included. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before reuse.</sub>

</div>
