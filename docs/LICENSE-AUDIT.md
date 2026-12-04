# Third-party and asset license audit

> **Status: preliminary inventory, not legal clearance.** This document records the current known dependencies and assets. Confirm every item against the exact source, version, and applicable license before redistribution or public release.

[← Back to README](../README.md) · [Documentation index](README.md)

## Runtime and development packages

- The current `package.json` declares no application runtime dependencies.
- The declared development dependency is `vercel`.
- Check the exact lockfile and installed dependency tree used for each release. A direct dependency's license does not automatically cover every transitive dependency.
- Generate and retain a dependency/license inventory for release builds.

## Fonts and external resources

The current interface typography system references:

- **Inter** — general UI and body text.
- **Space Grotesk** — display and heading typography.
- **JetBrains Mono** — code and technical text.

The README banner also references Space Grotesk and Inter. The interface and banner load Google Fonts resources at runtime. Before bundling or redistributing font files, verify the exact upstream font versions and include their applicable SIL Open Font License notices and copyright information.

Google Fonts requests may disclose connection metadata to Google. Operators should account for this in their privacy notice or choose to self-host properly licensed font files.

## Project branding and assets

- `public/mascot.svg` is used as the Oddbean mascot.
- `assets/oddbean-mascot.png` is present as a project asset.
- `assets/readme-banner.svg` is the README banner.

The repository does not currently provide complete provenance and rights-holder evidence for every branding asset. Confirm authorship or obtain written permission before granting broad redistribution rights. Do not assume that inclusion in a public repository grants permission to reuse an asset.

## Source code and design provenance

This inventory does not establish the origin or license of every source file, design pattern, copied snippet, or adapted template.

For each third-party component or adapted work, record:

- Original project and source URL.
- Exact version or commit.
- License and copyright notice.
- Files or sections used and modifications made.
- Required attribution, notice, or source-distribution obligations.

Remove or replace material whose provenance or permission cannot be established.

## Release checklist

- [ ] Confirm rights and provenance for all mascot and branding assets.
- [ ] Verify the exact Inter, Space Grotesk, and JetBrains Mono font licenses and notices.
- [ ] Generate and audit a dependency lockfile and all transitive package licenses.
- [ ] Record provenance for copied or adapted code, templates, and design assets.
- [ ] Include third-party notices where required.
- [ ] Choose a project-wide license only after the rights holder confirms authority to license all included material.

Until this audit is complete, the absence of a project-wide license is intentional. A public GitHub repository is not automatically licensed for reuse.
