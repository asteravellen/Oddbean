import test from "node:test";
import assert from "node:assert/strict";
import { decryptSecret, encryptSecret } from "../lib/supabase.js";

test("encrypts and decrypts OAuth credential payloads with AES-256-GCM", () => {
  const previous = process.env.ODDBEAN_ENCRYPTION_KEY;
  process.env.ODDBEAN_ENCRYPTION_KEY = "a".repeat(64);
  try {
    const payload = { access_token:"access-example", refresh_token:"refresh-example", expires_at:1900000000 };
    const encrypted = encryptSecret(payload);
    assert.notEqual(encrypted, JSON.stringify(payload));
    assert.deepEqual(decryptSecret(encrypted), payload);
    const parts = encrypted.split(".");
    parts[2] = Buffer.from("tampered").toString("base64url");
    assert.throws(() => decryptSecret(parts.join(".")));
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ENCRYPTION_KEY;
    else process.env.ODDBEAN_ENCRYPTION_KEY = previous;
  }
});

test("rejects missing or malformed encryption keys", () => {
  const previous = process.env.ODDBEAN_ENCRYPTION_KEY;
  try {
    delete process.env.ODDBEAN_ENCRYPTION_KEY;
    assert.throws(() => encryptSecret({ token:"secret" }), /ODDBEAN_ENCRYPTION_KEY/);
    process.env.ODDBEAN_ENCRYPTION_KEY = "not-a-key";
    assert.throws(() => encryptSecret({ token:"secret" }), /64 karakter hexadecimal/);
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ENCRYPTION_KEY;
    else process.env.ODDBEAN_ENCRYPTION_KEY = previous;
  }
});

test("enforces atomic server-side rate limit decisions", async () => {
  const previous = {
    url:process.env.SUPABASE_URL,
    service:process.env.SUPABASE_SERVICE_ROLE_KEY,
    anon:process.env.SUPABASE_ANON_KEY
  };
  const originalFetch = globalThis.fetch;
  process.env.SUPABASE_URL = "https://project.supabase.co";
  process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-key";
  process.env.SUPABASE_ANON_KEY = "public-anon-key";
  let decision = true;
  globalThis.fetch = async (url, options) => {
    assert.match(String(url), /\/rest\/v1\/rpc\/consume_extension_rate_limit$/);
    assert.equal(options.headers.Authorization, "Bearer service-role-key");
    assert.match(String(options.body), /"p_limit":30/);
    return new Response(JSON.stringify(decision), { status:200 });
  };
  try {
    const { enforceExtensionRateLimit } = await import("../lib/supabase.js");
    await enforceExtensionRateLimit("user-1", "mcp-call", 30, 60);
    decision = false;
    await assert.rejects(() => enforceExtensionRateLimit("user-1", "mcp-call", 30, 60), error => error.status === 429);
  } finally {
    globalThis.fetch = originalFetch;
    if (previous.url === undefined) delete process.env.SUPABASE_URL; else process.env.SUPABASE_URL = previous.url;
    if (previous.service === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = previous.service;
    if (previous.anon === undefined) delete process.env.SUPABASE_ANON_KEY; else process.env.SUPABASE_ANON_KEY = previous.anon;
  }
});
