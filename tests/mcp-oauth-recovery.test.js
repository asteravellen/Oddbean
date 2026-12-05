import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

test("rejected MCP refresh tokens transition to a recoverable reauth state", () => {
  const api = fs.readFileSync(new URL("../api/extensions.js", import.meta.url), "utf8");
  const ui = fs.readFileSync(new URL("../extensions.js", import.meta.url), "utf8");
  assert.match(api, /status:"reauth_required",encrypted_tokens:null,token_expires_at:null,granted_scopes:\[\]/);
  assert.match(api, /mcp\.oauth_reauth_required/);
  assert.match(ui, /\["reauth_required","error"\]\.includes\(connection\?\.status\)/);
  assert.match(ui, /Reconnect OAuth/);
});

test("MCP OAuth recovery UI does not display stored token fields", () => {
  const ui = fs.readFileSync(new URL("../extensions.js", import.meta.url), "utf8");
  assert.match(ui, /OAuth connection: /);
  assert.doesNotMatch(ui, /status\.textContent\s*=\s*.*encrypted_tokens/);
});