# Oddbean Extensions

Oddbean Extensions adds reusable Agent Skills, prompt commands, GitHub imports, and permissioned MCP tools to the Oddbean workspace. Imported repository code is never executed.

## Current capabilities

- Discover built-in starter skills and create custom local skills and prompt commands.
- Import a public GitHub repository using a selected branch or release tag; validate its manifest and referenced Agent Skills files.
- Enable, disable, inspect, update, and uninstall extensions. GitHub update checks run when the manager opens; applying an update requires confirmation.
- Sign in with a Supabase Auth account and sync extension installs, permission grants, MCP tool metadata, and connection status across devices.
- Discover MCP Streamable HTTP servers on an operator allowlist, including protected servers that require OAuth.
- Connect protected MCP servers through OAuth Authorization Code + PKCE (S256), Protected Resource Metadata, Authorization Server Metadata, and Dynamic Client Registration.
- Store OAuth access and refresh tokens encrypted server-side with AES-256-GCM. Refresh tokens are renewed server-side when needed.
- Let AI Chat request enabled MCP tools using a bounded tool-call protocol. Every tool call is checked against the installed extension and mcp-tools grant, then requires explicit user confirmation.
- Record server-side audit events for extension changes and MCP OAuth/tool activity. Users can disconnect a connection from Details.

## GitHub repository format

Place one manifest at .oddbean/extension.json:

~~~json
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
~~~

Each skill follows the Agent Skills format: a directory containing a SKILL.md file with YAML frontmatter. Required frontmatter fields are name and description. The skill name must be lowercase kebab-case and match its containing directory.

~~~text
skills/
└── clear-writing/
    └── SKILL.md
~~~

The importer supports required frontmatter fields and Markdown instructions; it does not execute optional scripts or load arbitrary repository files. Review skill instructions before enabling them.

## Custom manifest fields

| Field | Requirement |
|---|---|
| schemaVersion | Required; currently 1 |
| id | Unique lowercase kebab-case identifier |
| name | Required, up to 80 characters |
| version | Semantic version, such as 1.0.0 |
| description | Required, up to 500 characters |
| type | skill, mcp, or integration |
| developer | Optional display name |
| category | Optional category |
| permissions | Requested permissions; user approves during install and can change grants in Details |
| skills | Up to 10 relative paths to SKILL.md files |
| commands | Up to 12 prompt-template commands |
| mcp.url | Required for an MCP manifest |

Supported declared permission labels are read-chat-context, read-project-files, write-project-files, network, and mcp-tools. The mcp-tools grant is enforced before a tool can be invoked. Other labels remain consent metadata until their corresponding runtime capabilities exist; they do not grant arbitrary file, chat, or network access.

## MCP and OAuth boundary

MCP uses Streamable HTTP. Operators must add exact trusted hostnames to:

~~~text
ODDBEAN_ALLOWED_MCP_HOSTS=mcp.example.com
ODDBEAN_ALLOWED_OAUTH_HOSTS=auth.example.com
~~~

Only HTTPS endpoints using the root path or /mcp are accepted. Wildcards are not supported. OAuth discovery follows the server's Protected Resource Metadata and Authorization Server Metadata, then uses Dynamic Client Registration and Authorization Code + PKCE with S256. Servers that do not publish the required metadata, do not support Dynamic Client Registration, or require unsupported token authentication methods cannot currently connect.

OAuth scopes are not automatically requested by Oddbean; the provider may apply its own defaults. The provider's consent screen is the final account-level authorization step. Installation permissions and OAuth account consent are separate. Access and refresh tokens, plus PKCE verifiers, are encrypted server-side; raw tokens are never returned to the browser. Disconnecting removes the stored local credentials, but users may also need to revoke the app from the provider's own account settings.

AI Chat's MCP tool-call bridge is a prompt-mediated protocol rather than native provider function calling. The tool must be listed by an enabled extension, its mcp-tools grant must be present, and the user confirms each invocation. Tool results are treated as untrusted content. A maximum of three tool calls is handled per assistant turn.

Do not add a host to the allowlist unless the operator has reviewed and trusts that MCP service. Hosting-level outbound network and DNS protections remain necessary.

## Supabase setup

See Supabase backend setup (EXTENSIONS_SUPABASE.md) for the migration, Auth configuration, and required Vercel environment variables. The service-role key and encryption key must remain server-only. Apply the SQL migration before enabling the backend.

## Security and remaining limitations

- GitHub import reads files through the fixed GitHub API host; it does not clone or execute code.
- Redirects are rejected and manifest/skill sizes and paths are bounded.
- Extension content and MCP tool output are untrusted input. Review imported skills before enabling them.
- User extension records are scoped to Supabase identities and protected by Row Level Security.
- OAuth tokens and PKCE verifiers are encrypted with AES-256-GCM using a server-side key.
- Durable audit events are user-scoped and written by trusted server routes.
- Per-user server-side API rate limits are enforced through a Supabase Postgres RPC. Hosting-level WAF/edge limits, live third-party MCP interoperability coverage, and browser/mobile end-to-end QA are still required before a public production release.
- Automatic background extension updates are not enabled; users can check and apply updates from the manager.

This is a self-hostable project. Configure Supabase and Vercel secrets before using account-backed Extensions. Do not consider the feature production-ready until the live OAuth providers and MCP servers used by the deployment have been tested.
