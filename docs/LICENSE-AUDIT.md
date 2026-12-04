# Third-party and asset license audit

**Status: preliminary inventory — not a legal clearance.** This file records what is visible in the repository and what still needs provenance evidence before redistribution or a public release.

## Runtime and development packages

- `package.json` currently declares no runtime dependencies.
- The only declared development dependency is `vercel` (`^39.2.0`).
- The exact installed dependency tree and transitive licenses must be checked from the lockfile/package manager output used for a release. No lockfile is currently present in the repository tree inspected for this audit.
- Do not assume the license of a direct package covers every transitive package.

## Fonts and external services

- `index.html` loads **Manrope** and **JetBrains Mono** from Google Fonts at runtime.
- Confirm the exact font files and their SIL Open Font License notices from the upstream font repositories before bundling or redistributing font files.
- Google Fonts is an external request. Operators should consider this in their privacy notice and may self-host properly licensed font files if they want to avoid that third-party browser request.
- No third-party icon package is declared. The interface primarily uses text glyphs and CSS.

## Project assets

- `public/mascot.svg` and `assets/oddbean-mascot.png` are project-specific Oddbean branding assets in this repository.
- Their creator, source files, and ownership/permission evidence are not documented in the repository. The rights holder should confirm authorship or obtain written permission before granting broad redistribution rights.
- Do not add a project-wide license until rights to all included assets and contributions are confirmed.

## Templates and copied source

- This inventory does not establish the provenance of every source file or any earlier design/code inspiration.
- Review commit history and source origins. Record upstream URL, exact version/commit, license, copyright notice, and modifications for every copied or adapted template, code snippet, image, and design asset.
- Remove or replace material whose license or permission cannot be established.

## Release gate

- [ ] Confirm ownership/permission for both mascot assets.
- [ ] Verify Manrope and JetBrains Mono upstream OFL notices for the exact font versions used.
- [ ] Generate and audit a dependency lockfile and all transitive package licenses.
- [ ] Record provenance and license notices for all copied/adapted code and templates.
- [ ] Add third-party notices where required.
- [ ] Only then choose a project-wide license with the rights holder's approval.

Until this audit is complete, the repository's no-project-license status remains intentional. A public GitHub repository is not automatically licensed for reuse.
