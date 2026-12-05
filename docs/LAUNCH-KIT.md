# Oddbean launch kit

A practical, honest launch plan for introducing Oddbean to developers. This is a preparation document, not an announcement that the project is production-ready.

## Positioning

**One workspace. Many minds.**

Oddbean is an independent, self-hostable AI workspace for chatting with supported models, comparing responses, and keeping project context together.

### What makes it distinct

- Multi-provider chat in one workspace.
- Side-by-side model comparison.
- Projects and browser-local files for keeping work organized.
- An extension system for imported skills and explicitly confirmed MCP tools.
- A botanical visual identity built around the Oddbean mascot.

### Who it is for

Developers and curious builders who want to experiment with multiple AI providers while keeping control of their own deployment and provider credentials.

## Honest status statement

Oddbean is in active development and should currently be treated as a **private, self-hosted prototype**. Do not market it as a secure public multi-user service.

Before a public launch:
- Complete the release blockers in [AUDIT-STATUS.md](AUDIT-STATUS.md).
- Finish Supabase and OAuth operator configuration for Extensions, then verify the real provider flow.
- Run mobile and desktop browser smoke tests.
- Add hosting-level abuse controls and outbound network protections.
- Complete the privacy notice and rights-holder/license review.
- Verify the deployed production commit and test the live deployment.

The hosted demo may be access-protected, and a commit on GitHub does not mean the demo is updated.

## Launch checklist

### Product readiness
- [ ] Core chat works with each supported provider.
- [ ] Model comparison works, including partial provider failures.
- [ ] Project and history behavior is clear and reliable.
- [ ] Extensions install, permissions, OAuth, MCP discovery, and confirmed tool calls are tested end to end.
- [ ] Mobile and desktop navigation and accessibility receive a manual pass.
- [ ] Known limitations are visible in the README.

### Repository readiness
- [ ] README screenshots show the real current interface.
- [ ] Documentation links and setup steps are checked.
- [ ] CI is green on the exact release commit.
- [ ] License and asset provenance are resolved before inviting reuse.
- [ ] A tagged release includes concise notes and known limitations.
- [ ] Issues include useful bug-report and feature-request templates.

### Release operations
- [ ] Production deployment points to the intended release commit.
- [ ] Access protection, WAF/rate limits, DNS and egress controls are configured.
- [ ] Logs do not expose API keys, authorization headers, prompts, or attachment contents.
- [ ] Privacy notice accurately describes hosting, provider, and browser-local data handling.
- [ ] A rollback plan is ready.

## Announcement copy — preview / development stage

Use this version while the release checklist is still open:

> I've been building **Oddbean** — an independent AI workspace with a little botanical personality.
>
> The idea is simple: bring supported AI models into one workspace, compare their responses, and keep project context together instead of spreading everything across tabs.
>
> Oddbean is self-hostable and currently in active development. I'm sharing the project early to get thoughtful feedback on the product direction, UX, and developer experience.
>
> GitHub: https://github.com/asteravellen/Oddbean
>
> Feedback and issues are welcome. Please check the current limitations and audit notes before deploying it.

## Announcement copy — public release stage

Only use this after every release blocker is closed and the deployed release has been verified:

> Meet **Oddbean** — an independent, self-hostable AI workspace.
>
> Chat with supported AI providers, compare model responses side by side, and keep project context in one place. Oddbean also includes an extension workflow for importing skills and connecting explicitly approved tools.
>
> Built with its own botanical identity and designed for people who want to operate their own workspace.
>
> Explore the code, setup guide, and release notes:
> https://github.com/asteravellen/Oddbean
>
> [Add verified demo URL and exact release tag here.]

Do not use this copy until the public-release checklist is complete.

## Where to share

Prioritize communities where builders can give useful feedback. Read each community's current rules before posting; avoid repetitive cross-posting or asking for stars.

1. **GitHub** — release notes, focused issues, contribution guide, and a short demo.
2. **Relevant developer communities** — share the problem, what is implemented, and what feedback is useful.
3. **Show HN / Hacker News** — only when there is a genuinely usable public demo, clear technical details, and transparent limitations.
4. **Reddit communities** — choose communities that allow project showcases; participate in discussions before posting.
5. **Indie maker communities** — share progress, design decisions, and lessons learned rather than promotional spam.

## First-week rhythm

| Day | Action |
|---|---|
| 1 | Verify README links, screenshots, and documentation. |
| 2 | Publish a short product walkthrough using the real interface. |
| 3 | Share the development-stage announcement and ask for specific feedback. |
| 4 | Respond to questions and turn actionable feedback into issues. |
| 5 | Fix one small, visible onboarding or UX problem. |
| 6 | Publish a concise progress update with what changed and what remains. |
| 7 | Review visits, stars, forks, issues, and contributor feedback; plan the next iteration. |

## What to measure

Track meaningful signals rather than chasing a star count:

- People successfully completing first-time setup.
- Successful core chat and compare flows.
- Useful bug reports and feature discussions.
- Repeat contributors and pull requests.
- Documentation issues discovered by new users.
- Release regressions and time to resolve them.

**North star:** developers can understand what Oddbean does, run their own instance, and give informed feedback without being misled about its maturity.
