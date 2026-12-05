# Oddbean audit status

**Audit date:** 2026-12-05  
**Repository:** [asteravellen/Oddbean](https://github.com/asteravellen/Oddbean)  
**Scope:** static source review, backend regression-test review, repository documentation, and deployment metadata. This is not a penetration test, legal opinion, or browser end-to-end certification.

## Executive result

Oddbean is a useful self-hosted prototype, but it is **not yet ready to be presented as a secure public multi-user service**. Keep the deployment private or access-protected until the remaining operational controls and legal materials are completed.

## Reviewed areas

| Area | Audit result | Notes |
|---|---|---|
| Chat UI and navigation | Source reviewed; browser E2E pending | Static review only; verify all controls on mobile and desktop. |
| Provider settings and API keys | Partially verified | Keys are held in page memory and sent through the deployment backend; saved provider profiles intentionally omit the key. |
| Provider/model adapters | Source reviewed | Official OpenAI, Gemini, Anthropic, and OpenAI-compatible routes exist. Custom hosts require an exact operator allowlist. |
| Chat history | Source reviewed | Browser-local storage; no cross-device sync. Export is a JSON download. |
| Attachments | Hardened in source | Backend validates count, encoded size, MIME allowlist, base64 shape, and file signatures. Image/PDF binary data is not restored from saved chat history for reload/regenerate. |
| Streaming | Source reviewed and unit-tested | SSE parsing and client-disconnect cancellation are present. Verify real provider behavior in browser. |
| Compare models | Source reviewed | Parallel comparison uses provider credentials from the browser session; test mixed provider failures and abort behavior manually. |
| Workspace and project files | Hardened in source | Local-only storage; write failures now roll back in-memory mutations in the reviewed paths. |
| Patch review | Source reviewed | User confirmation required; validation is limited and is not a complete compiler, linter, or runtime test. |
| Usage dashboard | Removed from the simplified interface | Previous token counts were estimates, not provider billing records. |
| Backend security | Partially hardened | HTTPS/host validation, exact allowlist, redirect rejection, request caps, timeout, same-origin check when Origin exists, and sanitized errors. |
| Hosting / SSRF | Operational work required | DNS rebinding and private-address resolution need hosting-level egress/DNS controls. |
| Abuse / rate limiting | Per-user Extensions API limits implemented in Supabase | Configure additional Vercel/edge WAF limits for IP-level abuse, sign-up abuse, and traffic before public launch. |
| Privacy / UU PDP | Not ready to publish | Privacy policy remains a placeholder template; actual hosting/provider retention and legal basis must be verified. |
| Licensing / assets | Not cleared | No project-wide license; mascot and branding asset provenance need confirmation. |
| Deployment | Verify before release | GitHub main may be ahead of the currently deployed production commit. Confirm deployment commit and smoke-test the deployed URL. |

## Changes made during this audit

- Hardened backend attachment validation, including actual file-signature checks for supported image formats and PDF.
- Added aggregate message-text and content-part limits, plus a maximum of five attachments per message.
- Expanded backend regression tests for malformed base64, MIME spoofing, attachment counts, signatures, and payload limits.
- Made workspace/project-file persistence paths safer when browser storage is full or unavailable.
- Clarified in the UI that image/PDF binary attachments are not restored from chat history after reload or regeneration.
- Simplified the primary sidebar to New chat, Model hub, and Projects; moved archive/export actions into chat history and Project files into the Projects workspace.
- Removed a stale workspace initialization call to the deleted prompt renderer and connected the Project files entry point from the Projects modal.
- Added an initial Oddbean Extensions manager with GitHub manifest/Agent Skill import, local custom skills and commands, enable/disable/uninstall, update checks on opening the manager, and read-only MCP tool discovery behind an exact operator host allowlist.
- Extension imports do not execute repository code; MCP tool invocation and OAuth credential storage remain explicitly out of scope pending a secure identity and persistence layer.
- Updated privacy documentation to describe attachment handling accurately.

## Release blockers / operator actions

1. **Passed:** GitHub Actions run [47436588486](https://github.com/asteravellen/Oddbean/actions/runs/47436588486) completed successfully on code commit `b1f32a4` (backend security regression tests and JavaScript syntax checks). Subsequent commits in this audit only update documentation.
2. Deploy the reviewed code commit `b1f32a4` and verify the production deployment SHA; do not assume a GitHub push is already live. At the time of this audit, the latest Vercel production deployment is READY but still points to older commit `e66e994`.
3. Perform mobile and desktop browser smoke tests: first launch, create/send chat, regenerate, history reload, provider switching, model discovery, Compare, attachment flows, project switching, import/export, patch preview/validate/apply/undo, and modal/sidebar navigation.
4. Configure edge/WAF rate limits and request abuse controls at the hosting layer; Supabase per-user Extensions API limits are implemented, but do not replace edge controls.
5. Configure outbound network restrictions and DNS protections; test IPv4/IPv6 and private-address resolution.
6. Verify hosting logs, analytics, backups, provider retention, data regions, and secret redaction.
7. Replace every privacy-policy placeholder and obtain qualified Indonesian privacy/legal review before allowing other people to use the service.
8. Confirm rights-holder provenance for the mascot, banner, fonts, copied/adapted code, and third-party components. Choose a root license only after confirming authority to license all included material.
9. Review accessibility, keyboard navigation, responsive layouts, browser compatibility, and dependency advisories.

## Known product limitations

- Chat, projects, and project files are stored locally in the browser; they do not sync across devices.
- API keys pass through the deployment backend to reach the selected provider.
- Image/PDF attachment binaries are not recoverable from the stored chat after a reload.
- Patch validation is a limited structural check, not a full compiler or security review.
- Usage estimates were removed from the simplified interface because they were not provider billing data.
- A public repository does not automatically grant reuse rights; no root project license is currently declared.

## Release posture

**Recommendation:** keep the instance access-protected and treat it as a private self-hosted prototype until the operational release blockers above are completed. Do not describe this audit as a security certification or claim UU PDP compliance.
