import test from "node:test";
import assert from "node:assert/strict";
import { EventEmitter } from "node:events";
import { readProvider, assertSameOrigin, validateMessages, bindStreamAbort } from "../api/chat.js";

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

test("aborts upstream stream when the client disconnects", () => {
  const response = new EventEmitter();
  response.writableEnded = false;
  response.destroyed = false;
  const binding = bindStreamAbort(response);
  response.emit("close");
  assert.equal(binding.signal.aborted, true);
  assert.equal(binding.isClientAborted(), true);
  binding.dispose();
  assert.equal(response.listenerCount("close"), 0);
});

test("does not abort an already completed response on close", () => {
  const response = new EventEmitter();
  response.writableEnded = true;
  response.destroyed = false;
  const binding = bindStreamAbort(response);
  response.emit("close");
  assert.equal(binding.signal.aborted, false);
  binding.dispose();
});

test("rejects malformed and unsupported attachments", () => {
  assert.throws(() => validateMessages([{ role: "user", content: [
    { type: "image", mimeType: "image/svg+xml", data: "PHN2Zz4=" }
  ] }], "openai"));
  assert.throws(() => validateMessages([{ role: "user", content: [
    { type: "image", mimeType: "image/png", data: "not base64!" }
  ] }], "openai"));
  assert.throws(() => validateMessages([{ role: "user", content: [
    { type: "file", mimeType: "application/pdf", data: "JVBERi0xLjQ=" }
  ] }], "openai"));
});


test("rejects malformed base64 and MIME type spoofing", () => {
  for (const part of [
    { type: "image", mimeType: "application/pdf", data: "JVBERi0xLjQ=" },
    { type: "file", mimeType: "image/png", data: "iVBORw0KGgo=" },
    { type: "image", mimeType: "image/png", data: "a===" },
    { type: "image", mimeType: "image/png", data: "" },
    { type: "image", mimeType: "image/png", data: "abc" }
  ]) {
    assert.throws(() => validateMessages([{ role: "user", content: [part] }], "gemini"));
  }
});

test("limits attachments per message and validates supported PDF providers", () => {
  const image = { type: "image", mimeType: "image/png", data: "iVBORw0KGgo=" };
  assert.throws(() => validateMessages([{ role: "user", content: [image, image, image, image, image, image] }], "gemini"));
  assert.doesNotThrow(() => validateMessages([{ role: "user", content: [
    { type: "file", mimeType: "application/pdf", data: "JVBERi0xLjQ=" }
  ] }], "gemini"));
  assert.doesNotThrow(() => validateMessages([{ role: "user", content: [
    { type: "file", mimeType: "application/pdf", data: "JVBERi0xLjQ=" }
  ] }], "anthropic"));
});


test("checks actual file signatures instead of trusting declared MIME types", () => {
  const cases = [
    { type: "image", mimeType: "image/png", data: "JVBERi0xLjQ=" },
    { type: "image", mimeType: "image/jpeg", data: "iVBORw0KGgo=" },
    { type: "file", mimeType: "application/pdf", data: "iVBORw0KGgo=" }
  ];
  for (const part of cases) {
    assert.throws(() => validateMessages([{ role: "user", content: [part] }], "gemini"));
  }
  assert.doesNotThrow(() => validateMessages([{ role: "user", content: [
    { type: "image", mimeType: "image/png", data: "iVBORw0KGgo=" }
  ] }], "gemini"));
  assert.doesNotThrow(() => validateMessages([{ role: "user", content: [
    { type: "file", mimeType: "application/pdf", data: "JVBERi0xLjQ=" }
  ] }], "anthropic"));
});

test("limits aggregate text and content parts", () => {
  assert.throws(() => validateMessages([{ role: "user", content: "x".repeat(1500001) }], "openai"));
  const manyParts = Array.from({ length: 241 }, () => ({ type: "text", text: "x" }));
  assert.throws(() => validateMessages([{ role: "user", content: manyParts }], "openai"));
});
