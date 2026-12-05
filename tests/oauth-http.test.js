import test from "node:test";
import assert from "node:assert/strict";
import { readBoundedResponseText } from "../lib/http.js";

test("bounded response reader combines chunks under the byte limit", async () => {
  const response = new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(new TextEncoder().encode("Odd"));
      controller.enqueue(new TextEncoder().encode("bean"));
      controller.close();
    }
  }));
  assert.equal(await readBoundedResponseText(response, 7), "Oddbean");
});

test("bounded response reader cancels an oversized response stream", async () => {
  let cancelled = false;
  const response = new Response(new ReadableStream({
    pull(controller) {
      controller.enqueue(new Uint8Array(5));
    },
    cancel() { cancelled = true; }
  }));
  await assert.rejects(readBoundedResponseText(response, 4), /Respons terlalu besar/);
  assert.equal(cancelled, true);
});

test("bounded response reader handles an empty body", async () => {
  assert.equal(await readBoundedResponseText(new Response(null), 10), "");
});

test("MCP OAuth callback binds token persistence to the transaction owner", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("../api/mcp-oauth-callback.js", import.meta.url), "utf8");
  assert.match(source, /id=eq\.\"\+encodeURIComponent\(tx\.connection_id\)\+\"&user_id=eq\.\"\+encodeURIComponent\(tx\.user_id\)/);
  assert.match(source, /if \(!saved\?\.length\)/);
});

test("MCP OAuth refresh bounds responses, coalesces local refreshes, and uses owner/version compare-and-swap", async () => {
  const source = await (await import("node:fs/promises")).readFile(new URL("../api/extensions.js", import.meta.url), "utf8");
  assert.match(source, /const mcpRefreshPromises = new Map\(\)/);
  assert.match(source, /readBoundedResponseText\(response, 64 \* 1024/);
  assert.match(source, /encrypted_tokens=eq\."\+encodeURIComponent\(connection\.encrypted_tokens\)/);
  assert.match(source, /user_id=eq\."\+encodeURIComponent\(userId\)/);
});

test("MCP rejected credentials transition to recoverable reauthentication state", async () => {
  const fs = await import("node:fs/promises");
  const api = await fs.readFile(new URL("../api/extensions.js", import.meta.url), "utf8");
  const ui = await fs.readFile(new URL("../extensions.js", import.meta.url), "utf8");
  assert.match(api, /async function markMcpReauthRequired\(userId, extensionId\)/);
  assert.match(api, /status:"reauth_required",encrypted_tokens:null,token_expires_at:null,granted_scopes:\[\]/);
  assert.match(api, /if \(accessToken && result\.requiresOAuth\)/);
  assert.match(api, /if \(accessToken && error\.status === 424\)/);
  assert.match(ui, /reauthentication required — reconnect to continue/);
  assert.match(ui, /connection\?\.status === "reauth_required"/);
});

test("uninstall removes MCP credentials, pending OAuth transactions, and approvals", async () => {
  const fs = await import("node:fs/promises");
  const api = await fs.readFile(new URL("../api/extensions-data.js", import.meta.url), "utf8");
  const ui = await fs.readFile(new URL("../extensions.js", import.meta.url), "utf8");
  assert.match(api, /supabaseTable\("mcp_connections", ownerFilter, \{ method:"DELETE" \}\)/);
  assert.match(api, /supabaseTable\("extension_oauth_transactions", ownerFilter, \{ method:"DELETE" \}\)/);
  assert.match(api, /supabaseTable\("mcp_tool_approvals", ownerFilter, \{ method:"DELETE" \}\)/);
  assert.match(ui, /if \(!response\.ok\) throw new Error\("Gagal menghapus data extension dari cloud/);
});

test("OAuth disconnect clears Oddbean tokens without claiming provider-side revocation", async () => {
  const fs = await import("node:fs/promises");
  const api = await fs.readFile(new URL("../api/extensions-data.js", import.meta.url), "utf8");
  const ui = await fs.readFile(new URL("../extensions.js", import.meta.url), "utf8");
  assert.match(api, /status:"disconnected", encrypted_tokens:null, token_expires_at:null/);
  assert.match(ui, /provider may keep it active until it expires or is revoked there/);
  assert.match(ui, /disconnect\.textContent = "Remove saved token"/);
});
