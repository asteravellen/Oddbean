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
