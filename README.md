# Oddbean

<div align="center">

# 🫘 Oddbean

**A flexible AI workspace for the models you choose.**

A browser-based chat workspace that connects to compatible AI providers, streams responses, and keeps your conversations organized.

[Open the app](https://oddbean.vercel.app) · [Source code](https://github.com/asteravellen/Oddbean)

</div>

---

## ✦ What is Oddbean?

Oddbean brings AI conversations into one focused workspace. Connect a supported provider with your own API key, choose a model, and chat from a single interface.

It is designed to be provider-flexible: you can use compatible services with their own pricing, free tiers, models, and API credentials. Availability and cost depend on the provider and the model you select.

## ✦ Features

| Feature | Description |
| --- | --- |
| **Provider profiles** | Keep multiple provider configurations ready to switch between. |
| **Model hub** | Load a provider's available models or enter a model ID manually. |
| **Live streaming** | Receive generated responses as the provider streams them. |
| **Chat history** | Keep conversations in the browser, with tools to organize them. |
| **Chat actions** | Copy and regenerate assistant responses. |
| **Markdown responses** | Read formatted headings, lists, links, inline code, and code blocks. |
| **Coding mode** | Add coding-focused instructions to a conversation. |
| **File attachments** | Add supported text files as context for a prompt. |
| **Image and PDF input** | Send supported image/PDF attachments through compatible provider adapters and models. |
| **Usage overview** | Review local request activity and estimated usage information. |

## ✦ Supported provider connections

Oddbean supports provider adapters for:

- **Gemini**
- **Anthropic**
- **OpenAI-compatible APIs** — including services that expose compatible chat-completion and model-list endpoints.

For OpenAI-compatible services, use the provider's own API base URL, API key, and model ID. Not every provider implements the same features, so image input, PDF input, model discovery, and streaming depend on the selected adapter and model.

## ✦ Quick start

1. Open [Oddbean](https://oddbean.vercel.app).
2. Open **Settings**.
3. Enter your provider's API key and HTTPS base URL.
4. Select the provider protocol/adapter that matches your service.
5. Choose **Test & load models**.
6. Open **Model hub** and select a model. If discovery is unavailable, enter its model ID manually.
7. Start a conversation.

### Provider setup checklist

- [ ] Get an API key from your chosen provider.
- [ ] Copy the provider's HTTPS API base URL.
- [ ] Select the correct protocol/adapter.
- [ ] Load models or enter a model ID.
- [ ] Check the provider's pricing and usage limits before sending requests.

> **Important:** An API key is required for the selected provider. Oddbean does not provide API credits or guarantee that a model is free. A provider may charge for requests even when the app itself is free to use.

## ✦ Privacy and storage

- API keys are held in page memory while the page is open; they are not saved in browser storage or persisted in provider profiles.
- Provider profiles store configuration details such as the base URL, model ID, and protocol. You need to enter the API key again after reloading or switching profiles.
- Chat history, projects, and local usage information are stored in the browser on the device being used.
- Conversations are not automatically synchronized between devices.
- Attachment contents are used for the active request and are not preserved as reusable attachment data in chat history.

Use your own trusted device and review the privacy and data-handling policies of the provider you connect.

## ✦ Attachments and compatibility

Attachment support depends on the provider adapter and selected model:

- Text-based files can be added as prompt context.
- Image input is available when the selected adapter and model support it.
- PDF input is handled by supported Gemini and Anthropic adapters.
- Generic OpenAI-compatible connections accept image input only when the selected model supports the required vision format; PDF extraction is not provided by that generic adapter.
- Attachment size and type limits are enforced by the app and API.

## ✦ Run locally

**Requirements:** Node.js 20 or newer.

```bash
git clone https://github.com/asteravellen/Oddbean.git
cd Oddbean
npm install
npm run dev
```

Open the local address printed by the development server.

## ✦ Deployment

Oddbean can be deployed to [Vercel](https://vercel.com/). Import this repository, configure the project, and deploy the `main` branch. The chat API is served from `/api/chat`.

Provider credentials are entered in the app's Settings; do not commit API keys or other secrets to the repository.

## ✦ Current scope and limitations

Oddbean is a client-side chat workspace with a serverless API layer. It does not currently provide:

- Built-in web search or guaranteed real-time information.
- Arbitrary code execution or a hosted development environment.
- Cloud-drive connectors or cross-device chat synchronization.
- A universal adapter for every AI provider.
- Exact billing totals from every provider; local usage figures are estimates.

Some features vary by provider, protocol, model, and API implementation.

---

<div align="center">

**Oddbean** · Pick a model. Bring your own key. Make something useful.

<sub>Built to be flexible, transparent, and easy to extend.</sub>

</div>
