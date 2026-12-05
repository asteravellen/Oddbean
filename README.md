<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

# Oddbean

**A thoughtful, multi-model AI workspace.**

Chat with AI, compare model responses, organize projects, and extend your workflow — in one calm, responsive workspace.

[Open Oddbean](https://oddbean.vercel.app) · [Documentation](docs/README.md) · [Self-hosting](docs/SELF-HOSTING.md) · [Report a bug](https://github.com/asteravellen/Oddbean/issues)

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=flat&logo=github&label=stars&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=flat&label=forks&color=38583b" alt="GitHub forks" /></a>
<a href="https://img.shields.io/github/last-commit/asteravellen/Oddbean"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=flat&color=38583b" alt="Last commit" /></a>

<sub>OPEN SOURCE REPOSITORY · MULTI-MODEL · RESPONSIVE · EXTENSIBLE · SELF-HOSTABLE</sub>
</div>

---

## What is Oddbean?

Oddbean brings AI conversations and the tools around them into a single workspace. Instead of scattering prompts, project notes, and model experiments across separate tabs, you can keep them together and move between them as your work evolves.

The interface is designed for both desktop and mobile, with a quiet botanical visual language, a friendly bean mascot, and light/dark color palettes.

## Workspace features

| Feature | What it does |
| --- | --- |
| **AI chat** | Send prompts to configured AI providers, continue conversations, and keep a local chat history. |
| **Model comparison** | Send one prompt to multiple configured model targets and review their responses side by side. |
| **Projects** | Group conversations with project descriptions, custom instructions, and project-specific context. |
| **Project files** | Create, import, edit, and export files associated with a project. |
| **Patch review** | Inspect AI-proposed file changes and validate them before applying or undoing them. |
| **Skills & commands** | Reuse workflow instructions and prompt commands for recurring tasks. |
| **MCP extensions** | Connect supported MCP servers, review requested permissions, and approve tool calls. |
| **Workspace backup** | Export or restore chats, Projects, and project files in a portable JSON backup. |
| **Optional Cloud Sync** | Sync workspace data across devices through a configured Supabase project. Cloud Sync is opt-in and disabled by default. |
| **Account access** | Use the configured authentication service for sign-in and account-based features. |

## Responsive by design

- **Desktop:** persistent workspace sidebar, recent chats, model controls, and a centered conversation area.
- **Mobile:** slide-out navigation, touch-friendly controls, a compact composer, and bottom navigation for the main workspace areas.
- **Small screens:** dialogs and project tools adapt to narrow viewports; long messages and code blocks remain horizontally contained.

## Supported model providers

Oddbean includes provider integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

The models you can use depend on the provider endpoint, credentials, account access, and model availability you configure. Oddbean does not include AI credits or guarantee free access to any provider.

Provider API keys are held in page memory for the active session and must be entered again after a page reload. Saved provider profiles store configuration details, not API keys.

## Data, privacy, and security

- Chats, Projects, and project files are stored in the browser by default.
- Cloud Sync remains off until you enable it and explicitly choose **Upload local data** or **Restore from cloud**.
- Cloud data is associated with the signed-in account and protected by the configured Supabase row-level security policies.
- Cloud Sync uses workspace snapshots; it is **not end-to-end encrypted**. Operators of the deployment may be able to access stored data.
- Workspace backup files may contain private conversations and project contents. Keep exported files somewhere secure.
- Only connect MCP servers and provider endpoints you trust. Review requested permissions and tool actions before approving them.

Before enabling hosted features, read the [Security guide](docs/SECURITY.md), [Cloud Sync guide](docs/CLOUD-SYNC.md), and [Extensions guide](docs/EXTENSIONS.md).

## Run Oddbean

### Try the hosted workspace

Open **[oddbean.vercel.app](https://oddbean.vercel.app)**. Availability and configured features depend on the current deployment.

### Self-host

Start with the [Self-hosting guide](docs/SELF-HOSTING.md). It explains deployment, environment configuration, provider setup, and optional services.

For local development:

```bash
git clone https://github.com/asteravellen/Oddbean.git
cd Oddbean
npm install
npm run dev
```

The development command uses the Vercel CLI. Configure the required environment variables and optional services described in the documentation before expecting hosted features such as authentication, Cloud Sync, or MCP OAuth to work.

### Quality checks

Run the repository checks before submitting changes:

```bash
npm test
npm run lint
npm run build
```

## Documentation

- [Documentation index](docs/README.md)
- [Self-hosting](docs/SELF-HOSTING.md)
- [Security](docs/SECURITY.md)
- [Cloud Sync](docs/CLOUD-SYNC.md)
- [Extensions & MCP](docs/EXTENSIONS.md)
- [Supabase setup](docs/EXTENSIONS_SUPABASE.md)
- [Workspace backup format](docs/WORKSPACE-BACKUP.md)
- [Contributing](CONTRIBUTING.md)
- [Code of Conduct](CODE_OF_CONDUCT.md)

## Project status

Oddbean is actively developed. Features and integrations are subject to provider limits, deployment configuration, and ongoing testing. A feature present in the repository does not automatically mean it is enabled or production-ready in every deployment. Check the documentation and deployment configuration for current requirements and limitations.

## Contribute

Ideas, focused bug reports, and improvements are welcome.

1. Check the existing documentation and issues.
2. Describe bugs with clear reproduction steps and expected behavior.
3. Avoid posting API keys, access tokens, private conversations, or personal data in public issues.
4. For code changes, read [CONTRIBUTING.md](CONTRIBUTING.md) and open a focused pull request.

---

<div align="center">
<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="88" alt="Oddbean bean mascot" />

**Small bean. Serious ideas.**

[Star Oddbean](https://github.com/asteravellen/Oddbean) · [Open the app](https://oddbean.vercel.app) · [Share feedback](https://github.com/asteravellen/Oddbean/issues)

<sub>Oddbean is an independent project and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names indicate compatibility only. No project-wide open-source license is currently included; review repository terms before redistribution or commercial use.</sub>
</div>
