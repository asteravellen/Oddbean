<div align="center">

<img src="assets/oddbean-mascot.png" width="132" alt="Oddbean mascot" />

# O D D B E A N

### One space. Many minds.

**A workspace for your AI-powered ideas.**

Chat with different models. Compare their answers. Build and preview ideas in one focused workspace.

<br />

<a href="https://oddbean.vercel.app"><strong>✦ Explore Oddbean</strong></a>
&nbsp;&nbsp;·&nbsp;&nbsp;
<a href="https://github.com/asteravellen/Oddbean"><strong>⌘ View source</strong></a>

<br /><br />

<a href="https://github.com/asteravellen/Oddbean/stargazers"><img src="https://img.shields.io/github/stars/asteravellen/Oddbean?style=for-the-badge&color=8BC34A&label=STARS" alt="GitHub stars" /></a>
<a href="https://github.com/asteravellen/Oddbean/forks"><img src="https://img.shields.io/github/forks/asteravellen/Oddbean?style=for-the-badge&color=26352A&label=FORKS" alt="GitHub forks" /></a>
<a href="https://github.com/asteravellen/Oddbean/issues"><img src="https://img.shields.io/github/issues/asteravellen/Oddbean?style=for-the-badge&color=26352A&label=ISSUES" alt="GitHub issues" /></a>

<br />

<sub>✳ Independent · Multi-provider · Self-hostable · In active development</sub>

</div>

---

## 01 / The idea

Oddbean brings your AI workflow into one place.

Instead of jumping between separate tools, use one workspace to talk to models, compare responses, organize project context, and experiment with code.

**Your workspace. Your provider. Your way of building.**

## 02 / Inside the workspace

<table>
<tr>
<td width="50%" valign="top">

### ◈ AI Chat

Stream conversations, keep chat history organized, and work with the model you choose.

</td>
<td width="50%" valign="top">

### ⇄ Model Compare

Put 2–3 models side by side and compare their responses.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ▤ Project Files

Keep project files in your browser and choose which context to share with AI.

</td>
<td width="50%" valign="top">

### ⌘ Code Lab

Edit HTML, CSS, and JavaScript with a sandboxed browser preview.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ⬡ Patch Review

Inspect AI-proposed file changes, validate them, and apply them when you're ready.

</td>
<td width="50%" valign="top">

### ✳ Provider Choice

Connect supported providers using your own API configuration.

</td>
</tr>
</table>

## 03 / Bring your own AI

Connect to supported APIs:

- **Google Gemini**
- **Anthropic**
- **OpenAI-compatible APIs**

Compatibility depends on the provider's API and the selected model. Oddbean does not include model credits; provider pricing and usage limits still apply.

## 04 / Get started

Want your own workspace? Run your own deployment.

1. Follow the [self-hosting guide](docs/SELF-HOSTING.md).
2. Open **Settings** in your deployment.
3. Add your provider's API URL and API key.
4. Test the connection, load available models, and start building.

<sub>Always check provider pricing and only enter API keys on an instance you operate or trust.</sub>

## 05 / Privacy & architecture

Oddbean is designed for **one owner per self-hosted deployment** — not as a shared public API-key proxy.

- API keys are held in browser memory, then sent to your Oddbean backend at `/api/chat` and forwarded to the selected provider.
- Keys are not intentionally saved in browser storage or provider profiles.
- Chats and project files are stored in the current browser; there is no automatic cloud sync.
- Attachment support depends on the provider and selected model.

**The owner instance is access-protected.** It is not a public demo or a shared service.

## 06 / Honest limits

Oddbean is still in active development. Code Lab is a browser-based preview environment, not a full IDE. It does not provide a terminal, package installation, Git integration, or an autonomous agent that edits projects for you.

AI-proposed changes must be reviewed, validated, and explicitly applied. Always review code before using it.

## 07 / Project documentation

| Guide | Description |
| --- | --- |
| [Self-hosting](docs/SELF-HOSTING.md) | Deploy your own instance |
| [Security](docs/SECURITY.md) | Security design and limitations |
| [Privacy Policy](docs/PRIVACY-POLICY.md) | Privacy policy template |
| [License & asset audit](docs/LICENSE-AUDIT.md) | Licensing and asset notes |

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="76" alt="Oddbean mascot" />

### Like the idea? Leave a ⭐

If Oddbean feels useful or interesting, consider starring the repository. It helps others discover the project.

<a href="https://github.com/asteravellen/Oddbean/stargazers"><strong>★ Star Oddbean on GitHub</strong></a>

<br />

<sub>Made with curiosity and a little green.</sub>

<br /><br />

<sub>Oddbean is an independent project and is not affiliated with OpenAI, Anthropic, Google, or other AI providers. Provider names describe compatibility only.</sub>

<br />

<sub>No project-wide open-source license is included yet. Do not assume the repository is licensed for redistribution or commercial use. Review third-party asset and dependency terms before release.</sub>

</div>
