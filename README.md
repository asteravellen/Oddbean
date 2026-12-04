<div align="center">

<img src="assets/oddbean-mascot.png" width="150" alt="Oddbean mascot" />

# Oddbean

### One space. Many minds.

**Your AI space. Your models. Your rules.**

A self-hostable AI workspace for chatting, comparing models, and building ideas.

<a href="https://github.com/asteravellen/Oddbean"><strong>Explore the source ↗</strong></a> · <a href="https://oddbean.vercel.app"><strong>Owner instance ↗</strong></a>

![In active development](https://img.shields.io/badge/status-in%20active%20development-8BC34A?style=flat-square)
![Multi-provider](https://img.shields.io/badge/AI-multi--provider-26352A?style=flat-square)
![Self-hosted](https://img.shields.io/badge/deployment-self--hosted-26352A?style=flat-square)

*Small bean. Big ideas.*

</div>

---

## What you can do

| Workspace | What it does |
| --- | --- |
| **AI Chat** | Stream conversations and organize chat history. |
| **Model Compare** | Run 2–3 models side by side. |
| **Project Files** | Keep project files and choose what AI can read. |
| **Code Lab** | Edit and preview HTML, CSS, and JavaScript. |
| **Patch Review** | Review, validate, and apply AI-proposed file changes. |

## Supported connections

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Compatibility depends on each provider's API and the selected model. Oddbean does not include model credits; provider pricing and limits still apply.

## Get started

1. [Deploy your own instance](docs/SELF-HOSTING.md).
2. Open **Settings** and choose a provider.
3. Add the provider's API URL and API key.
4. Test the connection, load models, and start creating.

Before connecting, check the provider's pricing and keep your key private.

## Your deployment, your data

Oddbean is designed for **one owner per self-hosted deployment**, not as a shared public API-key proxy.

Your API key is held in browser memory, but it is sent to your Oddbean backend at `/api/chat` and forwarded to the selected provider. It is not intentionally saved in browser storage or provider profiles. Only use an instance you operate or trust.

Chats and project files are stored in the current browser; there is no automatic cloud sync. Attachment handling depends on the provider and model.

**Important:** the public [owner instance](https://oddbean.vercel.app) is access-protected and is not a public demo or a shared service.

## Know the limits

Oddbean is still evolving. Code Lab provides a sandboxed browser preview, not a full IDE: there is no terminal, package installation, Git integration, or autonomous agent that edits projects for you. AI-generated file changes must be reviewed and applied explicitly.

## Project notes

- [Self-hosting guide](docs/SELF-HOSTING.md)
- [Security notes](docs/SECURITY.md)
- [Privacy Policy template](docs/PRIVACY-POLICY.md)
- [License & asset audit](docs/LICENSE-AUDIT.md)

Oddbean is independent and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names are used only to describe compatibility.

**Licensing:** no project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="64" alt="Oddbean mascot" />

**Bring an idea. Connect an AI. Make something.**

<sub>Made with curiosity and a little green.</sub>

</div>
