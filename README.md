<div align="center">

<img src="assets/oddbean-mascot.png" width="196" alt="Oddbean — the green bean mascot" />

# 𝙊𝙙𝙙𝙗𝙚𝙖𝙣

### One space. Many minds.

**Your AI space. Your models. Your rules.**

An independent, self-hostable AI workspace for conversations, experiments, and making things — bringing supported models and creative tools together under your control.

<br />

<a href="https://oddbean.vercel.app">
  <img src="https://img.shields.io/badge/✳%20OWNER%20INSTANCE--ACCESS%20PROTECTED-536B35?style=for-the-badge&logoColor=white" alt="Open Oddbean" />
</a>
<a href="https://github.com/asteravellen/Oddbean">
  <img src="https://img.shields.io/badge/⌘%20EXPLORE%20SOURCE-202020?style=for-the-badge&logo=github&logoColor=white" alt="Explore source code" />
</a>

<br /><br />

<img src="https://img.shields.io/badge/IN%20ACTIVE-DEVELOPMENT-8BC34A?style=flat-square" alt="In active development" />
<img src="https://img.shields.io/badge/AI-MULTI--PROVIDER-26352A?style=flat-square" alt="Multi-provider AI" />
<img src="https://img.shields.io/badge/ACCESS-WEB%20APP-26352A?style=flat-square" alt="Web app" />

<br /><br />

*Small bean. Big conversations.*

</div>

---

<div align="center">

**A home base for ideas, AI, and making things.**

Connect a supported model, explore an idea, work through code, and keep your projects close in one browser-based workspace.

</div>

## ✳︎ Inside Oddbean

<table>
<tr>
<td width="50%" valign="top">

### ◉ Your own AI lineup

Create provider profiles and switch between supported API configurations. Choose the model that fits the task.

</td>
<td width="50%" valign="top">

### ◉ Conversations, organized

Keep chats together with rename, pin, archive, restore, and delete actions.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ◉ Responses in real time

Watch answers stream in as they are generated, then read completed replies with Markdown formatting.

</td>
<td width="50%" valign="top">

### ◉ A place to build

Open Code Lab to edit HTML, CSS, and JavaScript with a live preview in an isolated browser sandbox, save drafts per project, and send the current code to your connected AI for help.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### ◉ More than plain text

Send supported image and PDF attachments through compatible provider adapters and models.

</td>
<td width="50%" valign="top">

### ◉ A view of usage

Review local request activity and estimated usage information in the workspace.

</td>
</tr>
</table>

## ⌘ Connect your provider

Oddbean currently includes these provider connections:

| Provider | Connection |
| :--- | :--- |
| **Google Gemini** | Gemini API adapter |
| **Anthropic** | Anthropic Messages API adapter |
| **OpenAI-compatible APIs** | Services that expose compatible chat-completion endpoints |

OpenAI-compatible services can differ in model discovery, streaming, and supported input types. The features available in a conversation depend on the provider, its API implementation, and the selected model.

> **Your key. Your provider.** Oddbean does not bundle API credits or guarantee that a model is free. Providers set their own prices, limits, and availability. Check those details before sending requests.

## Self-hosting is the default

Oddbean Personal Self-Hosted is designed for one owner per deployment. The owner deploys and operates the app and backend in a hosting account they control. The upstream Oddbean project does not collect users' provider keys or run a shared key proxy. Do not use one personal deployment as a multi-user service for unrelated users.

At runtime, the browser sends the API key and conversation payload to the `/api/chat` endpoint of the deployment being used. That backend forwards the request to the configured AI provider. The key is held in page memory by the current UI, but it **does pass through the deployment backend**. It is not accurate to say the key never leaves the browser or is visible only to the provider. Use only a deployment you operate or trust. The public `oddbean.vercel.app` deployment is operated by its deployment owner; it is not automatically a private instance for visitors. Do not enter another person's API key into an instance you do not control.

Read [Self-hosting & security](docs/SECURITY.md), follow the [personal deployment guide](docs/SELF-HOSTING.md), and complete the [Privacy Policy template](docs/PRIVACY-POLICY.md) before allowing anyone else to use an instance.

## ⇄ Multi-Model Workspace

Use **Compare** in the top bar to send one prompt to two or three targets, including models from different saved provider profiles. Choose a profile for each target, enter its API key, and use **Load models** to fetch available model IDs or enter an ID manually. API keys are held in page memory and are not written to provider profiles or browser storage; they are sent through the current installation's own backend to the selected provider. Responses stream side by side; each provider controls model availability and billing. Comparison results are shown in the workspace and are not automatically saved as chat messages.

## ⌁ Make something in Code Lab

Code Lab is a lightweight, local playground for HTML, CSS, and JavaScript. Edit each file, run a live preview, and save drafts separately for each project in your current browser. Use **Ask AI** to send the current code to your configured model for suggestions or rewritten code. AI responses still need to be reviewed and pasted into the editor; this is not yet an autonomous file-editing agent. The preview runs in a sandboxed iframe separated from the main Oddbean app.

Code Lab is an early foundation for vibecoding — it is not yet a full IDE. It does not currently include a terminal, package installation, Git integration, cloud project storage, or an autonomous agent that edits a project for you.

## ⇢ Get started

<ol>
<li>Deploy your own Oddbean instance by following <a href="docs/SELF-HOSTING.md">the self-hosting guide</a>. The upstream hosted URL is the maintainer's own instance, not a shared BYOK service.</li>
<li>Go to <strong>Settings</strong>.</li>
<li>Choose the adapter that matches your provider.</li>
<li>Enter the provider's HTTPS API base URL and API key.</li>
<li>Select <strong>Test &amp; load models</strong>.</li>
<li>Choose a model in <strong>Model hub</strong>, or enter its model ID manually if needed.</li>
<li>Start a conversation.</li>
</ol>

### Before you connect

- [ ] Check the provider's pricing and rate limits.
- [ ] Make sure the API key matches the selected provider.
- [ ] Confirm that your chosen model supports the features you need.
- [ ] Keep your API key private.

## ◈ Privacy, storage & compatibility

| Data or feature | How it works |
| :--- | :--- |
| **API keys** | Held in page memory by the browser UI; sent to the deployment backend for forwarding to the provider. Not intentionally saved in browser storage or provider profiles. |
| **Provider profiles** | Store configuration such as base URL, model ID, and protocol. Re-enter the API key after reloading or switching profiles. |
| **Chats and projects** | Stored in the browser on the current device. |
| **Cross-device sync** | Conversations are not automatically synchronized between devices. |
| **Attachments** | Contents are sent with the active request through the deployment backend to the selected provider; review hosting and provider policies. |
| **Usage information** | Local figures are estimates, not guaranteed provider billing totals. |

### Image and PDF support

Support depends on the provider adapter and selected model:

- PDF input is supported by the Gemini and Anthropic adapters.
- Generic OpenAI-compatible connections support images only when the selected model supports the required vision format.
- Not every provider or model supports every attachment type.

## ? Frequently asked

<details>
<summary><strong>Does Oddbean provide free AI models?</strong></summary>

Oddbean does not provide its own model credits. Some providers may offer free tiers, while others charge for usage. Pricing depends on the provider and model.
</details>

<details>
<summary><strong>Can I connect different AI providers?</strong></summary>

Yes. Oddbean includes Gemini, Anthropic, and OpenAI-compatible API connections. Compatibility depends on the service's API implementation.
</details>

<details>
<summary><strong>Why do I need to enter my API key again?</strong></summary>

API keys are kept in page memory and are not saved in browser storage or provider profiles. You need to enter the key again after reloading the page or switching profiles.
</details>

<details>
<summary><strong>Are my chats synchronized across devices?</strong></summary>

No. Chat history and projects are stored locally in the browser on the device being used.
</details>

## ⚑ A quick note on scope

Oddbean is an evolving AI creation workspace — not a universal gateway to every AI service. Code Lab can run HTML/CSS/JavaScript previews inside an isolated browser sandbox, but Oddbean does not currently provide a general-purpose terminal, server-side code execution, cloud-drive connectors, or cross-device history sync. Coding mode in chat adds coding-oriented instructions; it does not operate on a project automatically.

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="82" alt="Oddbean mascot" />

### A little space to make big things.

**Bring an idea. Connect an AI. Build something useful.**

<sub>Made with curiosity, a little green, and room for many ideas.</sub>

<br />

<a href="https://oddbean.vercel.app">OWNER INSTANCE · VERCEL ACCESS REQUIRED ↗</a>

</div>


## Project files
Create, edit, import, rename, delete, and export text-based files in a project workspace. Files are stored locally in the current browser. Choose which files are included as AI context. AI suggestions are not automatically written to files.


## AI Coding Agent foundation
Project chats can include a lightweight file-structure summary and selected file contents as context. When an assistant returns a valid JSON patch envelope (`{"changes":[{"name":"file.ext","content":"complete file content"}]}`), Oddbean shows a **Review as patch** action that stages the proposal in Project Files. Review proposed content before applying; changes are never written automatically. A single local undo snapshot is available for the most recent applied patch.


## AI response → Code Lab
When an assistant response includes at least two labeled HTML, CSS, or JavaScript code blocks, use **Open in Code Lab** beneath the message to load those blocks into the matching editors. The response is staged as an unsaved draft: it does not overwrite Project Files or run automatically. Review the code, choose **Run** to preview it in the sandbox, and choose **Save draft** only when you want to keep it on this device.


## Coordinated multi-file coding workflow
In coding mode, when you explicitly ask the assistant to implement project changes and project context is available, it is instructed to inspect cross-file dependencies and return complete changed files in a single JSON patch. Use **Review as patch** to inspect the coordinated changes, run validation, and explicitly apply them. Preview alone never enables Apply; validation is required first.


## Independent project & trademarks

Oddbean is an independent project. It is not affiliated with, endorsed by, sponsored by, or an official product of OpenAI, Anthropic, Google, or any other AI provider. Provider and model names identify compatibility only; their respective owners retain their trademarks.

## Licensing status

No project-wide open-source license is currently included. Until a license is added by the rights holder, do not assume that the repository may be redistributed, modified, or used commercially. Third-party components and assets may have separate licenses; review them before release. The presence of source code on GitHub does not by itself grant reuse rights. See the [preliminary license and asset audit](docs/LICENSE-AUDIT.md); unresolved asset ownership and dependency notices remain release gates.
