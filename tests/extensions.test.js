import test from "node:test";
import assert from "node:assert/strict";
import { parseAgentSkill, parseGitHubRepositoryUrl, safeRelativePath, validateManifest } from "../lib/extensions.js";

const base = { schemaVersion: 1, id: "sample-extension", name: "Sample Extension", version: "1.2.3", description: "A sample extension.", type: "skill", developer: "Oddbean", category: "Writing", permissions: [], skills: ["skills/sample/SKILL.md"], commands: [{ id: "draft", description: "Draft text", prompt: "Help draft a clear text." }] };

test("validates a minimal Oddbean extension manifest", () => {
  assert.equal(validateManifest(base).id, "sample-extension");
  assert.equal(validateManifest(base).commands[0].id, "draft");
});

test("rejects unsupported manifest schema versions", () => {
  assert.throws(() => validateManifest({ ...base, schemaVersion: 2 }));
  assert.throws(() => validateManifest({ ...base, schemaVersion: undefined }));
});

test("rejects invalid manifest IDs, versions, permissions, paths, and duplicate commands", () => {
  for (const value of [
    { ...base, id: "../bad" },
    { ...base, version: "latest" },
    { ...base, permissions: ["read-secrets"] },
    { ...base, skills: ["../../evil/SKILL.md"] },
    { ...base, commands: [base.commands[0], base.commands[0]] }
  ]) assert.throws(() => validateManifest(value));
});

test("validates Agent Skills frontmatter and folder name", () => {
  const skill = "---\nname: sample-skill\ndescription: Helps write concise notes.\n---\n# Instructions\nWrite clearly.";
  assert.equal(parseAgentSkill(skill, "sample-skill").name, "sample-skill");
  assert.throws(() => parseAgentSkill(skill, "other-folder"));
  assert.throws(() => parseAgentSkill("# Missing frontmatter"));
});

test("rejects unsafe file paths", () => {
  for (const path of ["../secret", "/etc/passwd", "skills/../SKILL.md", "skills\\evil\\SKILL.md", ""]) assert.equal(safeRelativePath(path), false);
  assert.equal(safeRelativePath("skills/sample/SKILL.md"), true);
});

test("accepts GitHub repository and selected branch URLs only", () => {
  assert.deepEqual(parseGitHubRepositoryUrl("https://github.com/example/repo"), { owner: "example", repo: "repo", ref: "main" });
  assert.deepEqual(parseGitHubRepositoryUrl("https://github.com/example/repo/tree/develop"), { owner: "example", repo: "repo", ref: "develop" });
  assert.throws(() => parseGitHubRepositoryUrl("https://github.com.attacker.example/example/repo"));
  assert.throws(() => parseGitHubRepositoryUrl("http://github.com/example/repo"));
  assert.throws(() => parseGitHubRepositoryUrl("https://github.com/example/repo?ref=main"));
});

test("supports an explicit branch or release tag without URL query tricks", () => {
  assert.deepEqual(parseGitHubRepositoryUrl("https://github.com/example/repo", "v2.1.0"), { owner: "example", repo: "repo", ref: "v2.1.0" });
  assert.throws(() => parseGitHubRepositoryUrl("https://github.com/example/repo/tree/develop", "main"));
  assert.throws(() => parseGitHubRepositoryUrl("https://github.com/example/repo", "../private"));
});

test("rejects manifest skills with a missing or empty skill list", () => {
  assert.throws(() => validateManifest({ ...base, skills: undefined }));
  assert.throws(() => validateManifest({ ...base, skills: [] }));
});

import { validateMcpUrl, assertSameOrigin as assertExtensionOrigin, importGitHub, discoverMcp, invokeMcp } from "../api/extensions.js";

test("MCP discovery requires an exact operator allowlist and a safe endpoint path", () => {
  const original = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com";
  try {
    assert.equal(validateMcpUrl("https://mcp.example.com/mcp"), "https://mcp.example.com/mcp");
    assert.throws(() => validateMcpUrl("https://mcp.example.com/admin"));
    assert.throws(() => validateMcpUrl("https://other.example.com/mcp"));
    assert.throws(() => validateMcpUrl("http://mcp.example.com/mcp"));
    assert.throws(() => validateMcpUrl("https://127.0.0.1/mcp"));
  } finally {
    if (original === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = original;
  }
});

test("extension endpoint rejects cross-origin browser requests", () => {
  assert.doesNotThrow(() => assertExtensionOrigin({ headers:{ origin:"https://oddbean.example", host:"oddbean.example" } }));
  assert.throws(() => assertExtensionOrigin({ headers:{ origin:"https://evil.example", host:"oddbean.example" } }), error => error.status === 403);
});

test("imports a GitHub extension manifest and Agent Skill from the selected ref", async () => {
  const originalFetch = globalThis.fetch;
  const manifest = {
    schemaVersion: 1, id: "remote-skill", name: "Remote Skill", version: "1.0.0",
    description: "A test skill.", type: "skill", developer: "Test",
    category: "Testing", permissions: [], skills: ["skills/remote-skill/SKILL.md"], commands: []
  };
  const skill = "---\nname: remote-skill\ndescription: A remote test skill.\n---\n# Instructions\nBe accurate.";
  const encode = value => Buffer.from(value, "utf8").toString("base64");
  globalThis.fetch = async input => {
    const url = new URL(input);
    if (url.pathname === "/repos/example/repo") return new Response(JSON.stringify({ full_name:"example/repo", description:"Test repository", html_url:"https://github.com/example/repo" }), { status:200, headers:{"content-type":"application/json"} });
    if (url.pathname === "/repos/example/repo/contents/.oddbean/extension.json") return new Response(JSON.stringify({ type:"file", encoding:"base64", content:encode(JSON.stringify(manifest)) }), { status:200, headers:{"content-type":"application/json"} });
    if (url.pathname === "/repos/example/repo/contents/skills/remote-skill/SKILL.md") return new Response(JSON.stringify({ type:"file", encoding:"base64", content:encode(skill) }), { status:200, headers:{"content-type":"application/json"} });
    return new Response("Not found", { status:404 });
  };
  try {
    const imported = await importGitHub("https://github.com/example/repo", "release-1");
    assert.equal(imported.manifest.id, "remote-skill");
    assert.equal(imported.skills[0].name, "remote-skill");
    assert.equal(imported.source.ref, "release-1");
  } finally { globalThis.fetch = originalFetch; }
});

test("performs MCP initialize and tools/list without forwarding credentials", async () => {
  const originalFetch = globalThis.fetch;
  const originalAllowlist = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com";
  const calls = [];
  globalThis.fetch = async (input, options = {}) => {
    const body = JSON.parse(options.body || "{}");
    calls.push({ body, headers:options.headers || {} });
    if (body.method === "initialize") return new Response(JSON.stringify({ jsonrpc:"2.0", id:1, result:{ protocolVersion:"2025-11-25", serverInfo:{ name:"Test MCP", version:"1.0.0" } } }), { status:200, headers:{"content-type":"application/json","Mcp-Session-Id":"test-session"} });
    if (body.method === "notifications/initialized") return new Response(null, { status:202 });
    if (body.method === "tools/list") return new Response(JSON.stringify({ jsonrpc:"2.0", id:2, result:{ tools:[{ name:"lookup", description:"Look up a public item", inputSchema:{ type:"object" } }] } }), { status:200, headers:{"content-type":"application/json"} });
    return new Response("Bad request", { status:400 });
  };
  try {
    const result = await discoverMcp("https://mcp.example.com/mcp");
    assert.equal(result.server.name, "Test MCP");
    assert.equal(result.tools[0].name, "lookup");
    assert.equal(calls.length, 3);
    assert.equal(calls[2].headers["MCP-Session-Id"], "test-session");
    assert.equal(calls.some(call => Object.keys(call.headers).some(key => key.toLowerCase() === "authorization")), false);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalAllowlist === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = originalAllowlist;
  }
});

test("executes an explicitly selected MCP tool only after server-side discovery", async () => {
  const originalFetch = globalThis.fetch;
  const originalAllowlist = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com";
  const calls = [];
  globalThis.fetch = async (input, options = {}) => {
    const body = JSON.parse(options.body || "{}");
    calls.push(body);
    if (body.method === "initialize") return new Response(JSON.stringify({ jsonrpc:"2.0", id:1, result:{ protocolVersion:"2025-11-25", serverInfo:{ name:"Test MCP", version:"1.0.0" } } }), { status:200, headers:{"content-type":"application/json","Mcp-Session-Id":"call-session"} });
    if (body.method === "notifications/initialized") return new Response(null, { status:202 });
    if (body.method === "tools/list") return new Response(JSON.stringify({ jsonrpc:"2.0", id:2, result:{ tools:[{ name:"lookup", inputSchema:{ type:"object" } }] } }), { status:200, headers:{"content-type":"application/json"} });
    if (body.method === "tools/call") return new Response(JSON.stringify({ jsonrpc:"2.0", id:3, result:{ content:[{ type:"text", text:"Found it" }] } }), { status:200, headers:{"content-type":"application/json"} });
    return new Response("Bad request", { status:400 });
  };
  try {
    const result = await invokeMcp("https://mcp.example.com/mcp", "lookup", { query:"hello" });
    assert.equal(result.isError, false);
    assert.equal(result.content[0].text, "Found it");
    assert.deepEqual(calls.map(call => call.method), ["initialize","notifications/initialized","tools/list","tools/call"]);
    assert.equal(calls[3].params.name, "lookup");
    await assert.rejects(invokeMcp("https://mcp.example.com/mcp", "not-listed", {}), /Tool tidak ditemukan/);
    await assert.rejects(invokeMcp("https://mcp.example.com/mcp", "lookup", []), /object JSON/);
  } finally {
    globalThis.fetch = originalFetch;
    if (originalAllowlist === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = originalAllowlist;
  }
});
