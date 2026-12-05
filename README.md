<!-- Oddbean README · product overview -->

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />

<p><strong>🌿 A little garden for big AI ideas.</strong></p>
<p>Grow conversations, compare model minds, keep project context close, and let your experiments take root — all in one focused workspace.</p>
<p><sub>✦ ROOTED IN CURIOSITY &nbsp; · &nbsp; GROWN FOR CREATORS &nbsp; · &nbsp; POWERED BY YOUR OWN PROVIDER ACCESS ✦</sub></p>

<br />

<a href="https://oddbean.vercel.app"><strong>✦ OPEN THE DEMO</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/SELF-HOSTING.md"><strong>↗ RUN YOUR OWN</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/README.md"><strong>⌘ READ THE DOCS</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/commits/main"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last commit" /></a>

<br />

<sub>INDEPENDENT PROJECT&nbsp; · &nbsp;MULTI-PROVIDER&nbsp; · &nbsp;SELF-HOSTABLE&nbsp; · &nbsp;IN DEVELOPMENT</sub>

</div>


## ✧ Navigate

<p align="center">
  <a href="#the-idea">Overview</a> ·
  <a href="#one-workspace-different-ways-to-create">Features</a> ·
  <a href="#bring-the-models-you-work-with">Providers</a> ·
  <a href="#how-oddbean-handles-a-request">Architecture</a> ·
  <a href="#get-your-own-oddbean">Get started</a> ·
  <a href="#honest-boundaries">Limitations</a> ·
  <a href="#security--privacy">Security</a> ·
  <a href="#explore-the-project">Docs</a>
</p>

<table>
<tr><td bgcolor="#10251b" align="center">
<strong>🌱 THE ODDBEAN GARDEN</strong><br />
<sub>Plant an idea · grow it with AI · shape it into something real</sub><br /><br />
<strong>CHAT&nbsp; ✦ &nbsp;COMPARE&nbsp; ✦ &nbsp;ORGANIZE&nbsp; ✦ &nbsp;EXPERIMENT</strong><br />
<sub>A self-hostable AI workspace prototype. Your deployment, your provider access, your workflow.</sub>
</td></tr>
</table>

---

## ✳ The idea

AI work gets scattered across tabs, chats, prompts, and half-finished experiments. **Oddbean brings those pieces into one workspace**—so you can explore an idea, compare model responses, keep project context close, and try front-end code without constantly switching tools.

> One space for different models, connected ideas, and the things you're building.

Oddbean is designed for people who want more control over their AI workflow. Choose a supported provider, bring your own API access, and run your own instance.

## 🪴 One workspace. Different ways to create.

<table>
<tr>
<td width="50%" valign="top">

### ✦ AI Chat
Stream conversations and keep your chat history organized.

</td>
<td width="50%" valign="top">

### ⇄ Model Compare
Compare responses from 2–3 models side by side.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ◫ Projects & Files
Keep project instructions, conversations, and browser-local files together.

</td>
<td width="50%" valign="top">

### ⌘ Code Lab
Edit and preview HTML, CSS, and JavaScript in a sandboxed browser frame.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⤷ AI Patch Review
Inspect, validate, approve, and undo proposed file changes.

</td>
<td width="50%" valign="top">

### ☷ Prompt Library
Keep reusable prompts close and ready for your next task.

</td>
</tr>
</table>

### ✧ A simple flow, from idea to experiment

<div align="center">

**01 · EXPLORE**  
<sub>Start with a conversation in AI Chat.</sub>

<br />↓<br />

**02 · COMPARE**  
<sub>Check different model responses side by side.</sub>

<br />↓<br />

**03 · ORGANIZE**  
<sub>Keep related conversations and files in Projects.</sub>

<br />↓<br />

**04 · EXPERIMENT**  
<sub>Try front-end ideas in Code Lab and review proposed changes.</sub>

</div>

The pieces are designed to sit close together, so you can move from asking a question to testing an idea without losing the surrounding project context.

## 🍃 Bring the models you work with

Oddbean currently includes integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Choose a supported provider and model for the task at hand. Availability depends on your provider account, API access, and the model itself.

**Your API usage is yours to manage.** Oddbean does not bundle provider credits. Provider pricing, rate limits, and terms still apply.

## 🌾 How Oddbean handles a request

For a self-hosted instance, the request travels through the backend you operate:

<div align="center">

**YOUR BROWSER**  
<sub>Prompt · selected model · API key held in page memory</sub>

<br />↓<br />

**YOUR ODDBEAN BACKEND**  
<sub>Same-deployment `/api/chat` endpoint</sub>

<br />↓<br />

**YOUR SELECTED AI PROVIDER**  
<sub>Provider processes the request under its own terms</sub>

</div>

A few things worth knowing:

- API keys are sent from the browser to your Oddbean backend, then forwarded to the selected provider.
- Oddbean does not intentionally store API keys in browser storage or saved provider profiles.
- Chat history, projects, and project files are stored in the current browser; they do not automatically sync across devices.
- Hosting and provider systems may process or retain request data under their own configurations and policies.

**Self-hosting is the intended model:** one owner operates one deployment. Oddbean is not designed to be a shared public API-key proxy.

## 🌱 Grow your own Oddbean

The recommended path is to deploy your own copy using an account and provider credentials you control.

1. Fork this repository.
2. Import your fork into Vercel.
3. Deploy your instance.
4. Open Settings and configure a supported provider.
5. Add your own API key and test the connection.
6. Start exploring.

**Full instructions:** [Self-hosting guide →](docs/SELF-HOSTING.md)

The hosted demo linked above is access-protected and is not a public shared service. A GitHub update does not necessarily mean the hosted demo has already been redeployed to that revision.

## 🍂 Honest boundaries

Oddbean is evolving. Here's what the current implementation does—and does not—promise:

| Area | Current behavior |
|---|---|
| Chat & projects | Stored in the current browser; no automatic cloud sync |
| API keys | Held in page memory and passed through your backend |
| Attachments | Support depends on provider/model; image and PDF binaries are not restored after reload |
| Code Lab | Sandboxed browser preview; no terminal, package installation, or Git integration |
| AI Patch Review | Proposed changes require review, validation, and explicit approval |
| Usage dashboard | Estimates usage; it is not an official provider billing record |

Treat generated code as a draft. Review important changes before using them.

## 🌳 Security & privacy

Security is an ongoing engineering task, not a badge or a promise. The source has backend input and attachment validation, request limits, provider-host checks, and a restricted Code Lab preview. However, additional operational protections and browser testing are still required before public release.

**Current recommendation: keep deployments private or access-protected.** Do not use this project as a public multi-user API service.

- [Security notes](docs/SECURITY.md) — controls, request flow, and known limitations
- [Privacy policy template](docs/PRIVACY-POLICY.md) — must be completed for the actual deployment
- [Latest audit status](docs/AUDIT-STATUS.md) — reviewed areas, test status, and remaining release blockers

The privacy document is a template, not legal advice or a claim of compliance with Indonesia's Personal Data Protection Law (UU PDP).

## 🌼 Explore the project

| Guide | What you'll find |
|---|---|
| [Documentation index](docs/README.md) | All project guides in one place |
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy and configure your own instance |
| [Security](docs/SECURITY.md) | Security design and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Data-practice policy starting point |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Dependency, branding, and asset notes |
| [Audit status](docs/AUDIT-STATUS.md) | Current engineering review and release checklist |

## 🌱 Project status

Oddbean is an independent project in active development. The core experience is being refined, while production readiness work continues.

| Focus | Status |
|---|---|
| Core chat, providers, and workspace | Implemented; ongoing refinement |
| Backend validation and regression checks | Implemented; continued review |
| Operational rate limiting and SSRF hardening | Still required |
| Full browser QA and production verification | Still required |
| Privacy, licensing, and release review | Still required |

See the [latest audit status](docs/AUDIT-STATUS.md) before treating any deployment as production-ready.

## 🌻 Build with Oddbean

Have an idea, found a bug, or want to improve the experience? Start here:

- **Found a bug?** [Open an issue](https://github.com/asteravellen/Oddbean/issues) with steps to reproduce it.
- **Have a feature idea?** [Start a discussion in Issues](https://github.com/asteravellen/Oddbean/issues) and describe the problem it would solve.
- **Want to contribute code?** Fork the repository, work on a focused change, and open a pull request with a clear summary and test notes.
- **Want to follow development?** [Watch the repository](https://github.com/asteravellen/Oddbean) for updates.

Please avoid posting API keys, access tokens, private conversations, or other sensitive information in public issues.

## 🌿 Help the bean grow

If Oddbean feels useful or interesting, a ⭐ helps more builders discover the project.

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="112" alt="Oddbean green bean mascot" />

<br />

### Small bean. Deep roots. Big ideas.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR ODDbean</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean/issues"><strong>✳ SHARE FEEDBACK</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/README.md"><strong>⌘ EXPLORE DOCS</strong></a>

<br /><br />

<sub>Independent project · Grown with curiosity, patience, and a little green.</sub>

<br /><br />

<sub>Oddbean is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names are used only to describe compatibility.</sub>

<br />

<sub>No project-wide open-source license is currently included. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before reuse.</sub>

</div>
