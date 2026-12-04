<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

# Oddbean

### One space. Many minds.

**A focused workspace for AI-powered thinking, creating, and building.**

Bring your own provider. Switch models. Keep project context organized. Explore ideas in a browser-based code workspace.

<br />

<a href="https://oddbean.vercel.app"><strong>✦ OPEN ODDbean</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean"><strong>⌘ SOURCE CODE</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/SELF-HOSTING.md"><strong>↗ SELF-HOST</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://img.shields.io/github/last-commit/asteravellen/Oddbean"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last commit" /></a>

<br />

<sub>INDEPENDENT PROJECT&nbsp; · &nbsp;MULTI-PROVIDER&nbsp; · &nbsp;SELF-HOSTABLE&nbsp; · &nbsp;IN DEVELOPMENT</sub>

</div>

---

## ✳ Meet Oddbean

Oddbean brings the everyday parts of an AI workflow into one workspace: conversations, model comparisons, project context, reusable prompts, and a lightweight place to experiment with front-end code.

> **Less tab-hopping. More room to think, build, and iterate.**

[Explore the live interface](https://oddbean.vercel.app) · [Read the self-hosting guide](docs/SELF-HOSTING.md) · [Review security notes](docs/SECURITY.md)

## What you can do

|  | Workspace | What you can do |
|:--:|---|---|
| ◉ | **AI Chat** | Stream conversations and organize chat history. |
| ⇄ | **Model Compare** | Compare answers from 2–3 models side by side. |
| ▦ | **Projects** | Keep project instructions and conversations organized. |
| ▤ | **Project Files** | Edit and manage browser-local project files. |
| ⌘ | **Code Lab** | Edit and preview HTML, CSS, and JavaScript in a sandbox. |
| ⬡ | **Patch Review** | Preview, validate, and approve AI-proposed file changes. |
| ✧ | **Prompt Library** | Keep reusable prompts close to your workflow. |

## Connect the AI providers you choose

Connect supported APIs:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Model availability depends on the provider and selected model. Oddbean does not include AI credits; provider pricing and usage limits still apply.

## Get your own instance

```text
Deploy your instance
       ↓
Add your provider URL + API key
       ↓
Test connection & load models
       ↓
Chat · Compare · Create
```

Start with the **[self-hosting guide](docs/SELF-HOSTING.md)**.

## Built around your own deployment

Oddbean is designed for **one owner per self-hosted deployment** — not as a shared public API-key proxy.

- API keys are held in browser memory, sent to your Oddbean backend at `/api/chat`, and forwarded to the selected provider.
- The app does not intentionally save API keys in browser storage or provider profiles.
- Chats and project files are stored in the current browser; there is no automatic cloud sync.
- Attachment support depends on the provider and selected model.

Only use an instance you operate or trust. The owner instance linked above is access-protected and is not a public shared service.

## Current scope

Oddbean is in active development. Code Lab is a sandboxed browser preview, **not a full IDE**: it has no terminal, package installation, Git integration, or autonomous agent that edits projects for you.

AI-proposed changes must be reviewed, validated, and explicitly applied. Check important code before using it.

## Documentation

| Guide | Purpose |
|---|---|
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy and configure your own instance |
| [Security](docs/SECURITY.md) | Security controls and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Prepare privacy information for your deployment |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Review licensing and asset notes |

---

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="112" alt="Oddbean bean mascot" />

### Give the bean a ⭐

Like the project? A star helps other people find Oddbean.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR ODDbean</strong></a>

<br /><br />

<sub>Small bean. Big ideas. Made with curiosity and a little green.</sub>

<br /><br />

<sub>Oddbean is an independent project and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>

<br />

<sub>No project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.</sub>

</div>
