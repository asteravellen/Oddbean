import test from "node:test";
import assert from "node:assert/strict";
import { validateStoredExtension } from "../api/extensions-data.js";

const skill = {
  manifest: {
    id: "clear-writing",
    name: "Clear Writing",
    version: "1.0.0",
    description: "A small writing helper.",
    type: "skill",
    developer: "Oddbean",
    category: "Writing",
    permissions: [],
    skills: [],
    commands: [{ id: "polish", description: "Polish a draft", prompt: "Improve this draft." }]
  },
  skills: [{ name: "clear-writing", description: "Writing helper", instructions: "Write clearly." }],
  source: { type: "builtin" },
  mcpTools: []
};

test("accepts bounded built-in skill extension records", () => {
  assert.equal(validateStoredExtension(skill), "clear-writing");
});

test("rejects unsupported manifest schema versions", () => {\n  assert.throws(() => validateStoredExtension({ ...skill, manifest: { ...skill.manifest, schemaVersion: 2 } }));\n});\n\ntest("rejects malformed extension identifiers and unapproved permissions", () => {
  assert.throws(() => validateStoredExtension({
    ...skill,
    manifest: { ...skill.manifest, id: "../escape" }
  }));
  assert.throws(() => validateStoredExtension({
    ...skill,
    manifest: { ...skill.manifest, permissions: ["read-secrets"] }
  }));
});

test("rejects oversized skill instructions and malformed commands", () => {
  assert.throws(() => validateStoredExtension({
    ...skill,
    skills: [{ name: "clear-writing", description: "Writing helper", instructions: "x".repeat(42001) }]
  }));
  assert.throws(() => validateStoredExtension({
    ...skill,
    manifest: { ...skill.manifest, commands: [{ id: "bad id", description: "Bad", prompt: "Run" }] }
  }));
});

test("requires an operator-allowlisted MCP endpoint and bounded tool metadata", () => {
  const previous = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com";
  try {
    const item = {
      manifest: { ...skill.manifest, id: "sample-mcp", type: "mcp", permissions: ["mcp-tools"] },
      source: { type: "mcp", url: "https://mcp.example.com/mcp" },
      skills: [],
      mcpTools: [{ name: "lookup", description: "Lookup public data", inputSchema: { type: "object" } }]
    };
    assert.equal(validateStoredExtension(item), "sample-mcp");
    assert.throws(() => validateStoredExtension({
      ...item,
      source: { type: "mcp", url: "https://evil.example.com/mcp" }
    }));
    assert.throws(() => validateStoredExtension({
      ...item,
      mcpTools: [{ name: "invalid tool name", inputSchema: {} }]
    }));
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = previous;
  }
});
