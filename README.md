<div align="center">

<img src="assets/readme-banner.svg" width="100%" alt="Oddbean — One space. Many minds." />

<br />

<a href="https://oddbean.vercel.app"><strong>✦ OPEN ODBEAN</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean"><strong>EXPLORE THE REPO</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="docs/SELF-HOSTING.md"><strong>SELF-HOST GUIDE</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&logo=github&label=STARS&color=9dce38" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/network/members"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&label=FORKS&color=38583b" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/issues"><img src="https://img.shields.io/github/issues/asteravellen/Oddbean?style=for-the-badge&label=ISSUES&color=38583b" alt="GitHub issues" /></a>

<br />

<sub>INDEPENDENT PROJECT &nbsp;·&nbsp; MULTI-PROVIDER &nbsp;·&nbsp; SELF-HOSTABLE &nbsp;·&nbsp; IN DEVELOPMENT</sub>

</div>

---

## Meet your new AI workspace.

Oddbean brings AI conversations, model choices, project context, and lightweight coding tools into one focused place.

**Bring your own provider. Pick the model. Make the idea happen.**

## Made for the way ideas grow.

<table>
<tr>
<td width="50%" valign="top">

### ◉ Talk it through

**AI Chat**

Stream conversations and keep your chat history organized.

</td>
<td width="50%" valign="top">

### ⇄ Think side by side

**Model Compare**

Compare responses from 2–3 models in one view.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ▤ Keep things together

**Projects & Files**

Organize project instructions and browser-local files. Choose what context to share with AI.

</td>
<td width="50%" valign="top">

### ⌘ Make it real

**Code Lab**

Edit and preview HTML, CSS, and JavaScript in a sandboxed browser environment.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⬡ Stay in control

**Patch Review**

Preview and validate AI-proposed file changes before explicitly applying them.

</td>
<td width="50%" valign="top">

### ✳ Your AI, your choice

**Provider Settings**

Connect supported APIs and choose from models available to your provider.

</td>
</tr>
</table>

## Connect the models you want.

| Provider | Connection |
| --- | --- |
| Google Gemini | Native Gemini API |
| Anthropic | Anthropic API |
| Other providers | OpenAI-compatible APIs |

Compatibility depends on the provider's API and selected model. Oddbean does not include AI credits; provider pricing and usage limits still apply.

## Your workspace, up and running.

1. **Deploy** your own instance using the [self-hosting guide](docs/SELF-HOSTING.md).
2. **Connect** your provider in Settings with its API URL and key.
3. **Test** the connection and load available models.
4. **Create** — start chatting, comparing, planning, or coding.

## Built with clear boundaries.

Oddbean is designed for **one owner per self-hosted deployment**, not as a shared public API-key proxy.

- API keys are held in browser memory, sent to your Oddbean backend at `/api/chat`, and forwarded to the selected provider.
- The app does not intentionally save API keys in browser storage or provider profiles.
- Chats and project files are stored in the current browser. There is no automatic cloud sync.
- Attachment support depends on the provider and selected model.

Only use an instance you operate or trust. The owner instance linked above is access-protected and is not a public shared service.

## Still growing. No pretend features.

Oddbean is in active development. Code Lab is a sandboxed browser preview, not a full IDE: it has no terminal, package installation, Git integration, or autonomous agent that edits projects for you.

AI-proposed changes must be reviewed, validated, and explicitly applied. Check important code before using it.

## Explore the project.

| Documentation | What you'll find |
| --- | --- |
| [Self-hosting guide](docs/SELF-HOSTING.md) | Deploy and configure your own instance |
| [Security notes](docs/SECURITY.md) | Security controls and known limitations |
| [Privacy policy template](docs/PRIVACY-POLICY.md) | Starting point for deployment privacy information |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Licensing and asset notes |

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="88" alt="Oddbean mascot" />

### If you like the space, give the bean a ⭐

A star helps more people discover Oddbean and supports its continued development.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ STAR ODDbean</strong></a>

<br /><br />

<sub>Small bean. Big ideas. Made with curiosity and a little green.</sub>

<br /><br />

<sub>Oddbean is an independent project and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>

<br />

<sub>No project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.</sub>

</div>
