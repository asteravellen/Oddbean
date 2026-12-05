import test from "node:test";
import assert from "node:assert/strict";
import { validateMcpUrl } from "../api/extensions.js";

test("MCP URL validation requires an exact HTTPS operator allowlist", () => {
  const previous = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com,other.example.org";
  try {
    assert.equal(validateMcpUrl("https://mcp.example.com/mcp"), "https://mcp.example.com/mcp");
    assert.throws(() => validateMcpUrl("https://sub.mcp.example.com/mcp"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("http://mcp.example.com/mcp"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("https://mcp.example.com/private"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("https://mcp.example.com./mcp"), /trailing dot/);
    assert.throws(() => validateMcpUrl("https://127.0.0.1/mcp"), /belum diizinkan/);
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = previous;
  }
});
