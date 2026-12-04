<div align="center">

<img src="assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />

<a href="https://oddbean.vercel.app"><strong>OPEN ODDBean ↗</strong></a>
&nbsp;&nbsp; <sub>·</sub> &nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean"><strong>VIEW SOURCE</strong></a>
&nbsp;&nbsp; <sub>·</sub> &nbsp;&nbsp;
<a href="docs/SELF-HOSTING.md"><strong>SELF-HOST</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=flat-square&color=9bd66b&label=STARS" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=flat-square&color=38583b&label=FORKS" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/issues"><img src="https://img.shields.io/github/issues/asteravellen/Oddbean?style=flat-square&color=38583b&label=ISSUES" alt="GitHub issues" /></a>
<img src="https://img.shields.io/badge/status-in%20development-9bd66b?style=flat-square" alt="In development" />

<br />

<sub>Independent project · Multi-provider · Self-hostable</sub>

</div>

---

## A little space for big ideas.

Oddbean is a self-hostable AI workspace that brings conversations, models, projects, and lightweight coding tools together — with the freedom to connect your own provider.

No one-size-fits-all model. **Choose the AI that fits the task.**

## The workspace

<table>
<tr>
<td width="50%" valign="top">

**01 — Chat**

Stream AI conversations and keep your chat history organized.

</td>
<td width="50%" valign="top">

**02 — Model hub**

Connect a provider, load its available models, and choose what powers your workspace.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**03 — Compare**

Run 2–3 models side by side to explore different answers.

</td>
<td width="50%" valign="top">

**04 — Projects & files**

Organize ideas, instructions, and local project files in one place.

</td>
</tr>
<tr>
<td width="50%" valign="top">

**05 — Code Lab**

Edit and preview HTML, CSS, and JavaScript in a sandboxed browser environment.

</td>
<td width="50%" valign="top">

**06 — Patch review**

Preview and validate AI-proposed file changes before choosing to apply them.

</td>
</tr>
</table>

## Connect your AI

Supported connections:

- Google Gemini
- Anthropic
- OpenAI-compatible APIs

Model availability and compatibility depend on the provider's API. Oddbean does not include AI credits; provider pricing and usage limits apply.

## Your own workspace in 4 steps

1. **Deploy** — follow the [self-hosting guide](docs/SELF-HOSTING.md).
2. **Connect** — open Settings and enter your provider configuration.
3. **Choose** — test the connection and load available models.
4. **Create** — start a chat, compare models, or open a project.

## Privacy, without the vague promises

Oddbean is designed for **one owner per self-hosted deployment**, not as a shared public API-key proxy.

- The API key is held in browser memory and sent to your Oddbean backend at `/api/chat`, which forwards it to the selected provider.
- The app does not intentionally save API keys in browser storage or provider profiles.
- Chats and project files are stored in the current browser. There is no automatic cloud sync.
- Attachment support depends on the provider and selected model.

Only use an instance you operate or trust. The owner instance linked above is access-protected and is not a public shared service.

## Still growing

Oddbean is in active development. Code Lab is a sandboxed browser preview, **not a full IDE**: no terminal, package installation, Git integration, or autonomous project-editing agent. AI-proposed changes require your review and explicit approval.

## Project guide

| Read this | When you need it |
| --- | --- |
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy your own instance |
| [Security](docs/SECURITY.md) | Understand security controls and limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Prepare deployment privacy information |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Review licensing and asset notes |

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="82" alt="Oddbean mascot" />

### If Oddbean sparks an idea, leave a ⭐

A star helps people discover the project and encourages continued development.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR ODDbean</strong></a>

<br /><br />

<sub>Made with curiosity and a little green.</sub>

<br />

<sub>Oddbean is independent and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>

<br /><br />

<sub>No project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.</sub>

</div>
