<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />

**A focused workspace for AI-powered thinking, creating, and building.**

Bring your preferred AI provider into one place. Switch models, compare responses, organize project context, and experiment with front-end code.

<br />

<a href="https://oddbean.vercel.app"><strong>✦ OPEN ODDbean</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean"><strong>⌘ EXPLORE SOURCE</strong></a>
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

Oddbean is a home base for a flexible AI workflow. It brings conversations, model comparisons, project context, reusable prompts, and a lightweight code playground together in one interface.

> **Less tab-hopping. More room to think, build, and iterate.**

Whether you're exploring an idea, comparing model responses, or testing a small web project, Oddbean gives those workflows one place to live.

## ✦ Inside the workspace

| Workspace | What it does |
|---|---|
| **AI Chat** | Stream conversations and organize your chat history. |
| **Model Compare** | Put 2–3 model responses side by side. |
| **Projects** | Keep project instructions and related conversations together. |
| **Project Files** | Create and edit files stored in your current browser. |
| **Code Lab** | Edit and preview HTML, CSS, and JavaScript in a sandboxed browser frame. |
| **Patch Review** | Inspect, validate, and explicitly approve AI-proposed file changes. |
| **Prompt Library** | Keep reusable prompts close to your workflow. |

## ⇄ Bring your own provider

Oddbean connects to supported APIs, so you can choose the provider and model that fit your task.

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Model availability depends on the provider, API access, and selected model. Oddbean does not bundle AI credits; provider pricing, rate limits, and usage policies still apply.

## 🚀 Get started

The recommended setup is to deploy your own instance.

```text
Deploy your Oddbean instance
            ↓
Configure your provider endpoint
            ↓
Add your API key and test the connection
            ↓
Load available models
            ↓
Chat · Compare · Create · Build
```

**New here?** Follow the **[self-hosting guide](docs/SELF-HOSTING.md)** for deployment and configuration.

## 🔐 Designed for your own deployment

Oddbean is designed around **one owner per self-hosted deployment**. It is not intended to be a shared public API-key proxy.

- API keys are held in browser memory, sent to your Oddbean backend at `/api/chat`, and forwarded to the selected provider.
- The app does not intentionally save API keys in browser storage or provider profiles.
- Chats and project files are stored in the current browser. There is no automatic cloud sync.
- Attachment support varies by provider and selected model.
- Only use an instance that you operate or trust.

The hosted instance linked on this page is access-protected. It is not a public shared service.

For implementation details and known limitations, read the **[security notes](docs/SECURITY.md)**.

## 🧪 Current scope

Oddbean is actively being developed. Some boundaries are important to understand:

- **Code Lab is a browser preview, not a full IDE.** It does not provide a terminal, package installation, Git integration, or autonomous project editing.
- **AI changes are proposals.** Review and validate a patch before explicitly applying it.
- **Local means local to the browser.** Chat history and project files do not automatically sync between devices.

Treat generated code as a draft and check important changes before using them.

## 📚 Project documentation

| Document | What's inside |
|---|---|
| [Documentation index](docs/README.md) | Browse all project guides |\n| [Self-hosting guide](docs/SELF-HOSTING.md) | Deploying and configuring your own instance |
| [Security notes](docs/SECURITY.md) | Security controls, data flow, and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | A starting point for documenting your deployment's data practices |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Current licensing and third-party asset notes |

---

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="104" alt="Oddbean bean mascot" />

### Like this little bean?

If Oddbean is interesting or useful, consider leaving a ⭐. It helps others discover the project.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR ODDbean</strong></a>

<br /><br />

<sub>Small bean. Big ideas. Made with curiosity and a little green.</sub>

<br /><br />

<sub>Oddbean is an independent project and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>

<br />

<sub>No project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.</sub>

</div>
