# Contributing to Oddbean

Thanks for taking an interest in Oddbean. Contributions are welcome, especially focused bug fixes, accessibility improvements, documentation corrections, and tests.

## Before you start

1. Read the README, self-hosting guide, and security guide.
2. Search existing issues and pull requests before opening a duplicate.
3. For a significant change, open an issue first so the scope and compatibility impact can be discussed.
4. Never include API keys, OAuth secrets, personal data, or production credentials in issues, commits, screenshots, or test fixtures.

## Local development

Requirements: Node.js 22 or newer and a Git checkout.

Run the following commands from the repository root:

    npm install
    npm test
    npm run lint
    npm run build
    npm run dev

Configure local environment variables using .env.example. Keep real values in an ignored local environment file; never commit them. Supabase and provider credentials must be configured only in the appropriate local or hosting environment.

## Making a change

- Keep changes focused and preserve existing feature behavior unless the issue explicitly calls for a behavior change.
- Prefer accessible native controls, visible focus states, and responsive layouts.
- Validate all untrusted input at the server boundary.
- Do not execute imported extension repository code.
- Keep MCP calls behind explicit per-call confirmation and server-side approval validation.
- Do not weaken provider/MCP host allowlists, OAuth state/PKCE checks, Supabase RLS, or service-role boundaries to make a test pass.
- Update documentation when behavior, setup, data flow, or known limitations change.
- Add or update regression tests for security-sensitive and bug-fix changes.

## Pull requests

Even though maintainers may make small documentation-only updates directly on main, external contributions should use a focused branch and pull request so changes can be reviewed.

A good pull request includes:
- A clear description of the problem and the chosen fix.
- The user-visible behavior change, if any.
- Relevant screenshots for UI changes, without personal or secret data.
- Tests run and their results.
- Any migration, environment-variable, privacy, or compatibility implications.

Run all three checks before requesting review:

    npm test
    npm run lint
    npm run build

Do not claim browser or provider testing unless it was actually performed.

## Security reports

Do not publish exploitable vulnerabilities, credentials, or private user data in a public issue. Use the repository's private vulnerability-reporting channel if enabled. If it is not enabled, contact the repository maintainer privately before sharing technical details.

## Scope

Contributions must respect the Code of Conduct, applicable third-party licenses, provider terms, and the project's documented privacy and security limitations.
