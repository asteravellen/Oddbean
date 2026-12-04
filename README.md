<div align="center">

<img src="assets/oddbean-mascot.png" width="220" alt="Oddbean green bean mascot" />

# 𝙊𝙙𝙙𝙗𝙚𝙖𝙣

### Your AI space. Your models. Your rules.

A playful-looking workspace with a serious goal: bring your favorite AI providers together in one clean chat experience.

<p>
  <a href="https://oddbean.vercel.app"><img src="https://img.shields.io/badge/OPEN%20ODDBEAN-78B82A?style=for-the-badge&logo=vercel&logoColor=white" alt="Open Oddbean" /></a>
  <a href="https://github.com/asteravellen/Oddbean"><img src="https://img.shields.io/badge/SOURCE%20CODE-202020?style=for-the-badge&logo=github&logoColor=white" alt="Source code" /></a>
</p>

<img src="https://img.shields.io/badge/STATUS-ACTIVE%20DEVELOPMENT-8BC34A?style=flat-square" alt="Active development" />
<img src="https://img.shields.io/badge/BUILT%20FOR-MULTI--PROVIDER%20AI-242424?style=flat-square" alt="Multi-provider AI" />

<br />

**Meet the bean. Say hi to a better-organized AI workflow.**

</div>

---

## ✳︎ The idea

Oddbean is a browser-based AI chat workspace. Instead of being tied to one model provider, you can connect supported services using your own API credentials, pick a model, and keep your conversations in one place.

The mascot is friendly. The goal is simple. The provider choice stays yours.

## ◈ What you can do

<table>
<tr>
<td width="50%">

### ◉ One workspace
Keep chats together and organize conversations with rename, pin, archive, restore, and delete actions.

</td>
<td width="50%">

### ◉ Your provider setup
Create provider profiles and switch between supported API configurations.

</td>
</tr>
<tr>
<td width="50%">

### ◉ Live responses
Stream model output as it arrives, then read completed answers with formatted Markdown.

</td>
<td width="50%">

### ◉ Useful chat tools
Copy responses, regenerate answers, and use coding-focused instructions.

</td>
</tr>
<tr>
<td width="50%">

### ◉ Multimodal input
Send supported images and PDFs through compatible providers and models.

</td>
<td width="50%">

### ◉ Usage overview
Review local request activity and estimated usage information.

</td>
</tr>
</table>

## ⌘ Provider connections

Oddbean currently includes adapters for:

| Provider connection | Notes |
| --- | --- |
| **Google Gemini** | Uses the Gemini API adapter. |
| **Anthropic** | Uses the Anthropic Messages API adapter. |
| **OpenAI-compatible APIs** | Works with services exposing compatible chat-completion endpoints; model discovery depends on the service. |

> **Bring your own API key.** Oddbean does not include provider credits and does not promise that a model is free. Pricing, limits, and feature support are determined by the provider and the model you select.

## ⇢ Get started

1. Open [Oddbean](https://oddbean.vercel.app).
2. Go to **Settings**.
3. Choose the provider adapter that matches your service.
4. Enter the provider's HTTPS API base URL and API key.
5. Select **Test & load models**.
6. Choose a model in **Model hub** (or enter its model ID manually if needed).
7. Start chatting.

### Before your first request

- [ ] Check the provider's pricing and rate limits.
- [ ] Confirm that the API key belongs to the selected provider.
- [ ] Choose a model that supports the features you need.
- [ ] Keep your API key private.

## ⌘ Run it locally

**Requirements:** Node.js 20+

```bash
git clone https://github.com/asteravellen/Oddbean.git
cd Oddbean
npm install
npm run dev
```

Open the local URL printed by the development server.

## ◈ Privacy, storage & compatibility

- API keys stay in page memory while the page is open; they are not saved in browser storage or provider profiles.
- Provider profiles store configuration such as base URL, model ID, and protocol. Re-enter the API key after reloading or switching profiles.
- Chat history, projects, and local usage information are stored in the browser on the current device.
- Conversations are not automatically synchronized across devices.
- Attachment contents are used for the active request and are not retained as reusable attachment data in chat history.
- Image and PDF support varies by provider adapter and model. PDF input is supported by the Gemini and Anthropic adapters; generic OpenAI-compatible connections support images only when the selected model supports the required vision format.
- Local usage figures are estimates, not guaranteed provider billing totals.

## ⚑ What Oddbean is not

Oddbean is a chat workspace, not a universal gateway to every AI service. It does not currently provide built-in web search, arbitrary code execution, cloud-drive connectors, or cross-device history sync. Coding mode adds coding-oriented instructions; it does not execute code.

---

<div align="center">

<img src="assets/oddbean-mascot.png" width="88" alt="Oddbean mascot" />

### Thanks for stopping by.

**Pick a model. Bring your key. Make something useful.**

<sub>Oddbean · Made to keep AI work a little more organized.</sub>

</div>
