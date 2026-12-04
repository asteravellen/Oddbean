# Oddbean

A responsive AI chat workspace with provider-configurable OpenAI-compatible APIs.

## Features
- Chat with a model through an OpenAI-compatible provider.
- Load available models from the provider's `/models` endpoint and choose one.
- Save chat history and projects in this browser's local storage.
- Keep the API key in session storage for the current browser tab.
- Attach text-based files (TXT, MD, CSV, JSON, HTML, CSS, JS, Python, XML, YAML and LOG) as chat context.
- Use prompt presets and a coding instruction mode.

## Configure a provider
1. Open **Settings** from the sidebar.
2. Enter your provider API key and HTTPS API base URL, for example `https://openrouter.ai/api/v1`.
3. Select **Test & load models**.
4. Open **Model hub** and select a model returned by your provider.
5. Start chatting.

The API key is held in browser session storage, sent to the same-origin serverless API for each request, and is not saved as a Vercel environment variable. Do not use a shared device. Chat history and projects are stored locally in the browser and are not synced across devices.

## File support
Text-based files up to 2 MB are read in the browser and included in the prompt. PDF and image files are not parsed in this version and are rejected with a notice.

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Run `npm run dev`.
4. Open the local URL shown by Vercel CLI.

## Deployment
Import the repository into Vercel and deploy. The API route is `/api/chat`; it supports chat completion requests and model discovery. Your provider must support the OpenAI-compatible `/chat/completions` and `/models` endpoints.

## Current limitations
Web search, code execution, cloud connectors, PDF/image extraction, and cross-device history sync are not implemented. The coding mode adds coding-oriented instructions to the model request; it does not execute code.
