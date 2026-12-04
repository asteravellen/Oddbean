# Oddbean

![Oddbean mascot](public/mascot.webp)

A little space for big ideas — a responsive AI workspace.

## Run locally
1. Install Node.js 20+
2. `npm install`
3. Copy `.env.example` to `.env.local` and fill in your provider settings.
4. `npm run dev`
5. Open the local URL shown by Vercel CLI.

## Environment variables
- `OPENAI_API_KEY` — required, kept server-side.
- `OPENAI_BASE_URL` — optional OpenAI-compatible API base URL, e.g. `https://api.openai.com/v1`.
- `OPENAI_MODEL` — model ID used by your provider.

The UI is a working responsive chat shell. Actual model access requires a valid provider endpoint, model ID and API key. Search, code execution, connectors, projects, and file analysis are currently UI entry points and are not wired to external services yet.

## Deploy to Vercel
Import this folder as a project in Vercel. Add the environment variables above in Project Settings → Environment Variables, then deploy/redeploy.

Do not put provider secrets in frontend JavaScript.
