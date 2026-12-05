import test from "node:test";
import assert from "node:assert/strict";
import { parseAgentSkill, parseGitHubRepositoryUrl, safeRelativePath, validateManifest } from "../lib/extensions.js";

const base = { id: "sample-extension", name: "Sample Extension", version: "1.2.3", description: "A sample extension.", type: "skill", developer: "Oddbean", category: "Writing", permissions: [], skills: ["skills/sample/SKILL.md"], commands: [{ id: "draft", description: "Draft text", prompt: "Help draft a clear text." }] };

test("validates a minimal Oddbean extension manifest", () => {
  assert.equal(validateManifest(base).id, "sample-extension");
  assert.equal(validateManifest(base).commands[0].id, "draft");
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

import { validateMcpUrl, assertSameOrigin as assertExtensionOrigin } from "../api/extensions.js";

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
