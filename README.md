<!-- Oddbean README · responsive product overview -->

<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />
<p><strong>Your AI workspace, with room to think.</strong></p>
<p>Chat with AI, compare models, organize projects, and extend your workflow — in a calm, dark botanical workspace.</p>
<br />
<a href="https://oddbean.vercel.app"><strong>🌱 OPEN ODDBEAN</strong></a> · <a href="#-the-workspace"><strong>EXPLORE THE UI</strong></a> · <a href="docs/SELF-HOSTING.md"><strong>SELF-HOST</strong></a>
<br /><br />
<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://img.shields.io/github/last-commit/asteravellen/Oddbean"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last update" /></a>
<br />
<sub>OPEN SOURCE PROJECT · MULTI-MODEL · RESPONSIVE · EXTENSIBLE · SELF-HOSTABLE</sub>
</div>

## 🌱 Meet Oddbean

Your ideas shouldn't be scattered across a dozen tabs.

**Oddbean brings AI conversations, model comparisons, project context, and useful extensions into one workspace** — wrapped in a dark botanical interface with soft green accents and a friendly bean mascot.

Whether you're exploring an idea, writing code, or building something new, Oddbean gives your AI workflow one place to grow.

## 🌿 The workspace

Oddbean adapts its layout to the screen you're using. The desktop workspace keeps navigation and recent chats in a persistent sidebar, while the mobile layout prioritizes the conversation and provides a compact bottom navigation.

### Desktop

- **Workspace sidebar:** start a chat, search conversations, open Compare models, Projects, Skills & commands, and Extensions.
- **Top workspace bar:** access the selected model, active project, model comparison, sharing, and temporary-chat controls.
- **Central canvas:** a focused welcome screen, conversation area, and message composer.
- **Workspace panels:** configure providers, manage project context and files, review model comparisons, and manage extensions.

### Mobile

- **Compact navigation:** Chat, Compare, Projects, and Extensions stay within reach in a bottom navigation bar.
- **Slide-out workspace menu:** open chat history, search, Skills & commands, and account/settings controls when needed.
- **Touch-friendly composer:** send messages and attach supported files from a narrow screen.
- **Responsive panels:** dialogs, project tools, and comparison views are sized for smaller screens.

The interface uses the same workspace features across desktop and mobile; the navigation changes to fit the available space.

## ❧ What you can do

<table>
<tr>
<td width="50%" valign="top">

### 🌿 AI conversations
Chat with supported AI models in a focused workspace. Keep your thinking moving without jumping between provider dashboards.

</td>
<td width="50%" valign="top">

### 🍃 Compare models
Run one prompt across multiple configured model targets and compare their responses side by side.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🪴 Projects & context
Organize work with project descriptions, custom instructions, conversations, and project-specific files.

</td>
<td width="50%" valign="top">

### ❧ Project files & patch review
Create, import, edit, and export project files. Preview and validate AI-proposed patches before choosing to apply or undo them.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🌾 Skills & commands
Bring reusable skills into your workflow and create prompt commands for tasks you repeat.

</td>
<td width="50%" valign="top">

### 🌱 MCP extensions
Connect compatible MCP tools, review requested permissions, and confirm tool calls before they run.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ☁️ Optional Cloud Sync
Keep chats, Projects, and project files available across devices with an explicit opt-in Supabase sync.

</td>
<td width="50%" valign="top">

### 🌿 Workspace backups
Export or restore chats, Projects, and project files together using a portable JSON backup.

</td>
</tr>
</table>

## 🌿 Bring your preferred models

Oddbean currently includes integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Available models depend on your provider access and configuration. Oddbean does not bundle AI credits; provider usage and pricing are set by each provider. API keys are held in page memory for the active session and must be entered again after a page reload. Saved provider profiles contain configuration details, not API keys.

## 🍃 Your data and privacy

- Chat history, Projects, and project files stay local by default.
- Optional Supabase Cloud Sync is off until you enable it and explicitly choose **Upload local data** or **Restore from cloud**.
- Cloud data is associated with the signed-in account and protected by Supabase row-level security.
- Cloud Sync is snapshot-based and is **not end-to-end encrypted**. Operators of the deployment may be able to access stored data.
- Workspace backups are created on your device. Backup files can contain conversations and project contents, so store them carefully.

Read the [Security guide](docs/SECURITY.md) and [Cloud Sync guide](docs/CLOUD-SYNC.md) before enabling hosted sync.

## 🪴 Try it or run your own

**Want to explore?** Open the [Oddbean web app](https://oddbean.vercel.app).

**Want your own instance?** Start with the [self-hosting guide](docs/SELF-HOSTING.md). It covers deployment, provider configuration, and the services needed for the features you want to run.

Useful setup references:

- [Documentation index](docs/README.md)
- [Extensions & MCP guide](docs/EXTENSIONS.md)
- [Supabase setup](docs/EXTENSIONS_SUPABASE.md)
- [Cloud Sync guide](docs/CLOUD-SYNC.md)
- [Workspace Backup compatibility](docs/WORKSPACE-BACKUP.md)
- [Security guide](docs/SECURITY.md)

## 🌱 Project status

Oddbean is actively developed. Some integrations and workflows still need broader real-world testing, and the hosted version may not always run the latest commit. Check the project documentation for current setup notes and known limitations before deploying it for other people.

A few current boundaries:

- Provider access, model availability, and rate limits depend on your own provider configuration.
- MCP compatibility depends on each server's transport and authentication support.
- Cloud Sync is optional, snapshot-based, and not end-to-end encrypted.
- A feature being present in the source does not by itself mean every deployment is production-ready.

## ❧ Help Oddbean grow

Oddbean is an independent project, and thoughtful contributions make it better.

- **Like the idea?** [Give the repository a star](https://github.com/asteravellen/Oddbean/stargazers).
- **Found a bug?** [Open an issue](https://github.com/asteravellen/Oddbean/issues) with steps to reproduce it.
- **Have an idea?** Share the problem you'd like Oddbean to solve.
- **Want to contribute?** Fork the repo and open a focused pull request.
- **Contributor guide:** read [CONTRIBUTING.md](CONTRIBUTING.md) before sending code or documentation.
- **Community standards:** see [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
- **Follow the journey:** [Watch the repository](https://github.com/asteravellen/Oddbean).

Please don't include API keys, access tokens, private conversations, or other sensitive information in public issues.

---

<div align="center">
<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/public/mascot.svg" width="104" alt="Oddbean green bean mascot" />
<br />
<strong>Small bean. Serious ideas.</strong>
<br />
<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>🌿 STAR ODDBEAN</strong></a> · <a href="https://oddbean.vercel.app"><strong>OPEN ODDBEAN</strong></a> · <a href="https://github.com/asteravellen/Oddbean/issues"><strong>SHARE FEEDBACK</strong></a>
<br /><br />
<sub>Oddbean is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>
<br />
<sub>No project-wide open-source license is currently included. Check repository terms before redistributing or using it commercially.</sub>
</div>
