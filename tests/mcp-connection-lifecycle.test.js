import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("MCP connection schema permits all lifecycle states used by the app", () => {
  const migration = fs.readFileSync(new URL("../supabase/migrations/20261205101623_mcp_connection_recovery_statuses.sql", import.meta.url), "utf8");
  for (const status of ["pending", "connected", "revoked", "error", "disconnected", "reauth_required"]) {
    assert.ok(migration.includes("'" + status + "'::text"), "missing status " + status);
  }
});

test("disconnect clears pending OAuth transactions and one-time approvals", () => {
  const api = fs.readFileSync(new URL("../api/extensions-data.js", import.meta.url), "utf8");
  const start = api.indexOf('if (action === "disconnect")');
  const end = api.indexOf('if (action === "remove")', start);
  const block = api.slice(start, end);
  assert.match(block, /status:"disconnected", encrypted_tokens:null/);
  assert.match(block, /supabaseTable\("extension_oauth_transactions", ownerFilter, \{ method:"DELETE" \}\)/);
  assert.match(block, /supabaseTable\("mcp_tool_approvals", ownerFilter, \{ method:"DELETE" \}\)/);
});

test("OAuth callback only completes a still-pending connection", () => {
  const callback = fs.readFileSync(new URL("../api/mcp-oauth-callback.js", import.meta.url), "utf8");
  assert.match(callback, /user_id=eq\."\+encodeURIComponent\(tx\.user_id\)\+"&status=eq\.pending/);
});
