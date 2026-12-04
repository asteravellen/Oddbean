import test from "node:test";
import assert from "node:assert/strict";
import { readProvider, assertSameOrigin, validateMessages } from "../api/chat.js";

const originalAllowlist = process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS;
test.after(() => {
  if (originalAllowlist === undefined) delete process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS;
  else process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS = originalAllowlist;
});

test("accepts official provider hosts", () => {
  for (const [baseUrl, protocol] of [
    ["https://api.openai.com/v1", "auto"],
    ["https://generativelanguage.googleapis.com/v1beta", "auto"],
    ["https://api.anthropic.com", "auto"],
    ["https://openrouter.ai/api/v1", "openai"]
  ]) {
    assert.equal(readProvider({ apiKey: "test-key", baseUrl, protocol }).baseUrl, baseUrl);
  }
});

test("rejects deceptive, local, insecure, and unapproved provider URLs", () => {
  for (const baseUrl of [
    "https://api.openai.com.attacker.example/v1",
    "https://localhost/v1",
    "https://127.0.0.1/v1",
    "https://[::1]/v1",
    "http://api.openai.com/v1",
    "https://api.example.invalid/v1",
    "https://api.openai.com/v1?redirect=https://attacker.example"
  ]) {
    assert.throws(() => readProvider({ apiKey: "test-key", baseUrl, protocol: "openai" }));
  }
});

test("custom provider hosts require an exact operator allowlist entry", () => {
  process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS = "api.custom.example";
  assert.equal(
    readProvider({ apiKey: "test-key", baseUrl: "https://api.custom.example/v1", protocol: "openai" }).protocol,
    "openai"
  );
  assert.throws(() => readProvider({ apiKey: "test-key", baseUrl: "https://sub.api.custom.example/v1", protocol: "openai" }));
  process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS = "*.custom.example";
  assert.throws(() => readProvider({ apiKey: "test-key", baseUrl: "https://api.custom.example/v1", protocol: "openai" }));
});

test("rejects protocol mismatch for official hosts", () => {
  assert.throws(() => readProvider({
    apiKey: "test-key",
    baseUrl: "https://api.anthropic.com",
    protocol: "openai"
  }));
});

test("same-origin browser requests pass and cross-origin requests fail", () => {
  assert.doesNotThrow(() => assertSameOrigin({
    headers: { origin: "https://oddbean.example", host: "oddbean.example" }
  }));
  assert.doesNotThrow(() => assertSameOrigin({ headers: { host: "oddbean.example" } }));
  assert.throws(
    () => assertSameOrigin({ headers: { origin: "https://attacker.example", host: "oddbean.example" } }),
    error => error.status === 403
  );
});

test("validates message roles and message count", () => {
  assert.doesNotThrow(() => validateMessages([{ role: "user", content: "hello" }], "openai"));
  assert.throws(() => validateMessages([{ role: "admin", content: "hello" }], "openai"));
  assert.throws(() => validateMessages(Array.from({ length: 61 }, () => ({ role: "user", content: "x" })), "openai"));
});
