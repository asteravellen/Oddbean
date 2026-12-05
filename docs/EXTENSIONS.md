# Oddbean Extensions

Oddbean Extensions is a lightweight extension manager for adding reusable Agent Skills, prompt commands, and read-only MCP server discovery without executing imported repository code.

## Current capabilities

- Discover built-in starter skills.
- Import a public GitHub repository using a selected branch or release tag.
- Validate the Oddbean manifest and referenced Agent Skills `SKILL.md` files.
- Create custom local skills and prompt commands.
- Enable, disable, inspect, update, and uninstall installed skills.
- Check GitHub-backed extension versions when the Extensions manager opens; applying an update always requires confirmation.
- Discover and manually invoke tools exposed by an operator-allowlisted MCP Streamable HTTP endpoint. Each invocation requires user-supplied JSON arguments and a separate confirmation.

Extension metadata and skill instructions are stored in the current browser's local storage. They do not sync between devices.

## GitHub repository format

Place one manifest at `.oddbean/extension.json`:

```json
{
  "schemaVersion": 1,
  "id": "clear-writing",
  "name": "Clear Writing",
  "version": "1.0.0",
  "description": "Guidance for clear, natural writing.",
  "type": "skill",
  "developer": "Example developer",
  "category": "Writing",
  "permissions": [],
  "skills": ["skills/clear-writing/SKILL.md"],
  "commands": [
    {
      "id": "polish-draft",
      "description": "Polish a draft",
      "prompt": "Help me improve the clarity of this draft:"
    }
  ]
}
```

Each skill follows the Agent Skills format: a directory containing a `SKILL.md` file with YAML frontmatter. Required frontmatter fields are `name` and `description`. The skill name must be lowercase kebab-case and match its containing directory.

```text
skills/
└── clear-writing/
    └── SKILL.md
```

The importer currently supports the required frontmatter fields and Markdown instructions; it does not execute optional scripts or load arbitrary repository files. Keep skills focused and review their instructions before enabling them.

## Custom manifest fields

| Field | Requirement |
|---|---|
| `schemaVersion` | Required; currently 1 |
| `id` | Unique lowercase kebab-case identifier |
| `name` | Required, up to 80 characters |
| `version` | Semantic version, such as 1.0.0 |
| `description` | Required, up to 500 characters |
| `type` | `skill`, `mcp`, or `integration` |
| `developer` | Optional display name |
| `category` | Optional category |
| `permissions` | Optional requested permissions; users approve them during install and can change grants in Details |
| `skills` | Up to 10 relative paths to `SKILL.md` files |
| `commands` | Up to 12 prompt-template commands |
| `mcp.url` | Required for an MCP manifest |

Supported declared permission labels are `read-chat-context`, `read-project-files`, `write-project-files`, `network`, and `mcp-tools`. Installation asks the user to approve all requested permissions or install without them; individual grants can later be changed in Details. The `mcp-tools` grant is enforced before an MCP tool can be invoked. Other labels are consent metadata only until their corresponding runtime capabilities are implemented; they do not grant file, chat, or arbitrary network access.

## MCP support boundary

MCP discovery uses the Streamable HTTP transport and performs `initialize` followed by `tools/list`. The operator must add exact trusted hostnames to the server environment variable:

```text
ODDBEAN_ALLOWED_MCP_HOSTS=mcp.example.com
```

Only HTTPS endpoints using the root path or `/mcp` are accepted. Wildcards are not supported. Unauthenticated remote tool invocation is supported for allowlisted servers. Before each call, Oddbean reinitializes the MCP session, verifies that the requested tool is currently listed, and sends only the user-confirmed arguments. The UI requires a separate confirmation because a tool may change remote data or trigger external actions. This release does not send bearer tokens, perform OAuth, or persist credentials; servers that require login are not supported.

Do not add a host to the allowlist unless the operator has reviewed and trusts that MCP service. Hosting-level outbound network and DNS protections remain necessary.

## Security and limitations

- GitHub import reads files through the fixed GitHub API host; it does not clone or execute code.
- Redirects are rejected and manifest/skill sizes and paths are bounded.
- Skill instructions are included in chat context only while the skill is enabled.
- Extension content is untrusted input. Review it before enabling.
- Extension data is local to the browser and is not encrypted by Oddbean.
- OAuth/PKCE, encrypted server-side credential storage, multi-user permission grants, durable audit logs, and background update scheduling are future work. Installation consent, locally stored per-extension grants, and per-call MCP tool confirmation are implemented. MCP calls are available only to unauthenticated services on the operator allowlist.

This prototype is intended for a private, single-owner deployment. See [Security](SECURITY.md) before enabling remote integrations.
