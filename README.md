<div align="center">

<img src="assets/oddbean-mascot.png" width="196" alt="Oddbean — the green bean mascot" />

# 𝙊𝙙𝙙𝙗𝙚𝙖𝙣

### One space. Many minds.

**Your AI space. Your models. Your rules.**

A flexible AI chat workspace that brings supported providers, models, and conversations together — with a little personality.

<br />

<a href="https://oddbean.vercel.app">
  <img src="https://img.shields.io/badge/✳%20OPEN%20ODDBEAN-78B82A?style=for-the-badge&logoColor=white" alt="Open Oddbean" />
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

**A calmer place to work with AI.**

Connect the services you use, choose a model, and keep your chats organized in one browser-based workspace.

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

### ◉ Tools for the flow

Copy and regenerate responses, or use coding-focused instructions when working on code.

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

## ⇢ Get started

<ol>
<li>Open <a href="https://oddbean.vercel.app">Oddbean</a>.</li>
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
| **API keys** | Held in page memory while the page is open; not saved in browser storage or provider profiles. |
| **Provider profiles** | Store configuration such as base URL, model ID, and protocol. Re-enter the API key after reloading or switching profiles. |
| **Chats and projects** | Stored in the browser on the current device. |
| **Cross-device sync** | Conversations are not automatically synchronized between devices. |
| **Attachments** | Contents are used for the active request and are not retained as reusable attachment data in chat history. |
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

Oddbean is an AI chat workspace — not a universal gateway to every AI service. It does not currently provide built-in web search, arbitrary code execution, cloud-drive connectors, or cross-device history sync. Coding mode adds coding-oriented instructions; it does not execute code.

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="82" alt="Oddbean mascot" />

### Thanks for hanging out with Oddbean.

**Pick a model. Bring your key. Make something useful.**

<sub>Made with curiosity, a little green, and room for many ideas.</sub>

<br />

<a href="https://oddbean.vercel.app">OPEN THE WEB APP ↗</a>

</div>
