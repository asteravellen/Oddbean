import test from "node:test";
import assert from "node:assert/strict";
import { validateMcpUrl } from "../api/extensions.js";
import { validateOAuthEndpoint } from "../lib/supabase.js";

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

test("OAuth endpoints require exact operator-approved public HTTPS hosts", () => {
  const previous = process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS;
  process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS = "auth.example.com";
  try {
    assert.equal(validateOAuthEndpoint("https://auth.example.com/token"), "https://auth.example.com/token");
    assert.throws(() => validateOAuthEndpoint("https://evil.example.com/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("http://auth.example.com/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("https://127.0.0.1/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("https://auth.example.com:8443/token"), /belum diizinkan/);
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS;
    else process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS = previous;
  }
});
