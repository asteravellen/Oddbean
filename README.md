<!-- Oddbean README · product-first overview -->
<div align="center">

<img src="https://raw.githubusercontent.com/asteravellen/Oddbean/main/assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />
<p><strong>Your AI workspace, with room to think.</strong></p>
<p>Chat with AI, compare models, organize projects, and extend your workflow — all in one calm, botanical workspace.</p>
<br />
<a href="https://oddbean.vercel.app"><strong>🌱 OPEN ODDBEAN</strong></a> · <a href="#-what-you-can-do"><strong>EXPLORE FEATURES</strong></a> · <a href="docs/SELF-HOSTING.md"><strong>SELF-HOST</strong></a>
<br /><br />
<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://img.shields.io/github/last-commit/asteravellen/Oddbean"><img src="https://img.shields.io/github/last-commit/asteravellen/Oddbean?style=for-the-badge&color=38583b&label=LAST%20UPDATE" alt="Last update" /></a>
<br />
<sub>OPEN SOURCE PROJECT · MULTI-MODEL · EXTENSIBLE · SELF-HOSTABLE</sub>
</div>

## 🌱 Meet Oddbean

Your ideas shouldn't be scattered across a dozen tabs.

**Oddbean brings AI conversations, model comparisons, project context, and powerful extensions into one workspace** — wrapped in a warm botanical interface designed to make focused work feel a little more natural.

Whether you're exploring an idea, writing code, or building something new, Oddbean gives your AI workflow one place to grow.

## ❧ What you can do

<table>
<tr>
<td width="50%" valign="top">

### 🌿 AI conversations
Chat with supported AI models in a focused workspace. Keep your thinking moving without jumping between provider dashboards.

</td>
<td width="50%" valign="top">

### 🍃 Compare models
Run models side by side and compare their answers, approaches, and ideas.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🪴 Projects & context
Keep project instructions, conversations, and files organized around the work you're doing.

</td>
<td width="50%" valign="top">

### ❧ Review code changes
Inspect proposed file patches, validate changes, and choose whether to apply or undo them.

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

### 🌿 Your data, your choice
Cloud Sync starts off. Choose whether to upload local data or restore a cloud copy; pause or delete the cloud copy any time.

</td>
</tr>
</table>

## 🍃 Workspace backups

Export and restore chats, Projects, and project files with a portable JSON backup. Oddbean supports migration from backup schema v1 to v2; see [Workspace Backup compatibility](docs/WORKSPACE-BACKUP.md) for the format and restore behavior.

## 🌿 Bring your preferred models

Oddbean currently includes integrations for:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Available models depend on your provider access and configuration. Oddbean does not bundle AI credits; provider usage and pricing are set by each provider.

## 🍃 Why Oddbean?

- **One workspace:** conversations, projects, comparisons, and tools live together.
- **Your workflow, your way:** choose supported models and add skills or compatible MCP tools.
- **A calmer interface:** a distinctive botanical design instead of another crowded developer dashboard.
- **Built to be explored:** inspect the code, self-host your instance, and help shape the project.

## 🪴 Try it or run your own

**Want to explore?** Open the [Oddbean](https://oddbean.vercel.app).

**Want your own instance?** Start with the [self-hosting guide](docs/SELF-HOSTING.md). It covers deployment, provider configuration, and the services needed for the features you want to run.

Useful setup references:
- [Documentation index](docs/README.md)
- [Extensions & MCP guide](docs/EXTENSIONS.md)
- [Supabase setup](docs/EXTENSIONS_SUPABASE.md)
- [Cloud Sync guide](docs/CLOUD-SYNC.md)
- [Security guide](docs/SECURITY.md)

## 🌱 Project status

Oddbean is actively developed. Some integrations and workflows still need broader real-world testing, and the hosted version may not always run the latest commit. Check the project documentation for current setup notes and known limitations before deploying it for other people.

A few current boundaries:
- Chat history, Projects, and project files stay local by default. Optional Supabase Cloud Sync is available after sign-in and explicit opt-in; it is snapshot-based and not end-to-end encrypted.
- Provider access, model availability, and rate limits depend on your own provider configuration.
- MCP compatibility depends on each server's transport and authentication support.
- A feature being present in the source does not by itself mean every deployment is production-ready.

## ❧ Help Oddbean grow

Oddbean is an independent project, and thoughtful contributions make it better.

- **Like the idea?** [Give the repository a star](https://github.com/asteravellen/Oddbean/stargazers).
- **Found a bug?** [Open an issue](https://github.com/asteravellen/Oddbean/issues) with steps to reproduce it.
- **Have an idea?** Share the problem you'd like Oddbean to solve.
- **Want to contribute?** Fork the repo and open a focused pull request.
- **Contributor guide:** read [CONTRIBUTING.md](CONTRIBUTING.md) before sending code or documentation.
- **Community standards:** see the [Code of Conduct](CODE_OF_CONDUCT.md).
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
