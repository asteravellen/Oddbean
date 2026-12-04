import { isIP } from "node:net";

const JSON_HEADERS = { "Content-Type": "application/json" };
const MAX_BODY_BYTES = 4 * 1024 * 1024;
const OFFICIAL_HOSTS = new Set(["api.openai.com", "generativelanguage.googleapis.com", "api.anthropic.com", "openrouter.ai"]);

function readProvider(provider = {}) {
  const apiKey = typeof provider.apiKey === "string" ? provider.apiKey.trim() : "";
  const rawBaseUrl = typeof provider.baseUrl === "string" ? provider.baseUrl.trim() : "";
  const model = typeof provider.model === "string" ? provider.model.trim() : "";
  if (!apiKey || !rawBaseUrl) throw new Error("Isi API Key dan API Base URL di Settings.");
  if (apiKey.length > 4096 || model.length > 256 || rawBaseUrl.length > 2048) throw new Error("Konfigurasi provider terlalu panjang.");
  let url;
  try { url = new URL(rawBaseUrl); } catch { throw new Error("API Base URL tidak valid."); }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (url.hostname.endsWith(".")) throw new Error("Base URL tidak boleh memakai trailing dot.");
  if (url.protocol !== "https:" || url.username || url.password || !host || url.search || url.hash ||
      (url.port && url.port !== "443") || isIP(host) || host === "localhost" || host.endsWith(".localhost") ||
      host.endsWith(".local") || host.endsWith(".internal") || host === "metadata.google.internal" ||
      host.endsWith(".metadata.google.internal")) {
    throw new Error("Base URL harus HTTPS dengan hostname publik yang valid, tanpa kredensial, query, atau port khusus.");
  }
  const customHosts = (process.env.ODDBEAN_ALLOWED_PROVIDER_HOSTS || "").split(",").map(value => value.trim().toLowerCase()).filter(Boolean);
  const isOfficial = OFFICIAL_HOSTS.has(host);
  if (!isOfficial && !customHosts.includes(host)) {
    throw new Error("Host provider ini belum diizinkan operator. Tambahkan hostname tepat ke ODDBEAN_ALLOWED_PROVIDER_HOSTS setelah memverifikasinya.");
  }
  const detected = host === "generativelanguage.googleapis.com" ? "gemini" : host === "api.anthropic.com" ? "anthropic" : "openai";
  const requested = typeof provider.protocol === "string" ? provider.protocol : "auto";
  if (!["auto", "openai", "gemini", "anthropic"].includes(requested)) throw new Error("API protocol tidak didukung.");
  const protocol = requested === "auto" ? detected : requested;
  if (isOfficial && protocol !== detected) throw new Error("Protocol tidak cocok dengan hostname provider resmi.");
  if (!isOfficial && protocol !== "openai") throw new Error("Custom endpoint hanya didukung melalui adapter OpenAI-compatible.");
  return { apiKey, baseUrl: url.origin + url.pathname.replace(/\/+$/, ""), model, protocol };
}

function safeProviderError(message) {
  const value = typeof message === "string" ? message : "Provider API request gagal.";
  return value.replace(/Bearer\s+\S+/gi, "Bearer [REDACTED]").slice(0, 500);
}

function assertSameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return;
  let parsed;
  try { parsed = new URL(origin); } catch { throw new Error("Origin request tidak valid."); }
  const requestHost = String(req.headers?.host || "").toLowerCase();
  if (parsed.origin === "null" || !requestHost || parsed.host.toLowerCase() !== requestHost) {
    const error = new Error("Request lintas-origin ditolak."); error.status = 403; throw error;
  }
}

async function request(url, options = {}) {
  const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(120000), ...options, headers: { ...JSON_HEADERS, ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = response.status === 401 || response.status === 403
      ? "Autentikasi ditolak. Periksa API Key, provider, dan izin model."
      : `Provider API error (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

function endpoint(baseUrl, suffix) {
  return baseUrl.replace(/\/+$/, "") + suffix;
}

async function listModels(config) {
  const { protocol, baseUrl, apiKey } = config;
  let data;
  if (protocol === "gemini") {
    data = await request(endpoint(baseUrl, "/models"), { headers: { "x-goog-api-key": apiKey } });
    return (data.models || [])
      .filter(m => (m.supportedGenerationMethods || []).includes("generateContent"))
      .map(m => ({ id: String(m.name || "").replace(/^models\//, ""), name: m.displayName || m.name }));
  }
  if (protocol === "anthropic") {
    data = await request(endpoint(baseUrl, "/v1/models"), {
      headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" }
    });
    return (data.data || []).map(m => ({ id: String(m.id || ""), name: m.display_name || m.id })).filter(m => m.id);
  }
  try {
    data = await request(endpoint(baseUrl, "/models"), {
      headers: { Authorization: "Bearer " + apiKey }
    });
  } catch (error) {
    if (error.status === 404 || error.status === 405) return [];
    throw error;
  }
  return (data.data || []).map(m => ({ id: String(m.id || ""), name: String(m.name || m.id || ""), free: m.free === true || m.is_free === true || /:free$/i.test(String(m.id || "")) || (m.pricing && Number(m.pricing.prompt) === 0 && Number(m.pricing.completion) === 0) })).filter(m => m.id);
}

function contentText(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return String(content ?? "");
  return content.filter(part => part && part.type === "text").map(part => String(part.text || "")).join("\n");
}
function geminiParts(content) {
  if (typeof content === "string") return [{ text: content }];
  if (!Array.isArray(content)) return [{ text: String(content ?? "") }];
  return content.map(part => {
    if (part.type === "image" || part.type === "file") return { inlineData: { mimeType: part.mimeType, data: part.data } };
    return { text: String(part.text || "") };
  }).filter(part => part.text || part.inlineData);
}
function anthropicBlocks(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return String(content ?? "");
  return content.map(part => {
    if (part.type === "image") return { type: "image", source: { type: "base64", media_type: part.mimeType, data: part.data } };
    if (part.type === "file" && part.mimeType === "application/pdf") return { type: "document", source: { type: "base64", media_type: "application/pdf", data: part.data } };
    return { type: "text", text: String(part.text || "") };
  });
}
function openAIContent(content) {
  if (typeof content === "string") return content;
  if (!Array.isArray(content)) return String(content ?? "");
  return content.map(part => {
    if (part.type === "image") return { type: "image_url", image_url: { url: "data:" + part.mimeType + ";base64," + part.data } };
    if (part.type === "file") throw new Error("PDF belum didukung secara universal oleh provider OpenAI-compatible. Gunakan Gemini/Anthropic atau lampirkan teks hasil ekstraksi.");
    return { type: "text", text: String(part.text || "") };
  });
}
async function chatGemini(config, messages) {
  const { baseUrl, apiKey, model } = config;
  const system = messages.filter(m => m.role === "system").map(m => contentText(m.content)).join("\n\n");
  const contents = messages.filter(m => m.role !== "system").map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: geminiParts(m.content)
  }));
  const body = { contents, generationConfig: { temperature: 0.7 } };
  if (system) body.systemInstruction = { parts: [{ text: system }] };
  const data = await request(endpoint(baseUrl, "/models/" + encodeURIComponent(model) +
    ":generateContent"), {
    method: "POST", headers: { "x-goog-api-key": apiKey }, body: JSON.stringify(body)
  });
  const reply = (data.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
  if (!reply) throw new Error(data.promptFeedback?.blockReason || "Gemini tidak mengembalikan teks jawaban.");
  return { reply, usage: data.usageMetadata || null, model };
}

async function chatAnthropic(config, messages) {
  const { baseUrl, apiKey, model } = config;
  const system = messages.filter(m => m.role === "system").map(m => String(m.content || "")).join("\n\n");
  const conversation = messages.filter(m => m.role !== "system").map(m => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: anthropicBlocks(m.content)
  }));
  const data = await request(endpoint(baseUrl, "/v1/messages"), {
    method: "POST",
    headers: { "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 2048, temperature: 0.7, ...(system ? { system } : {}), messages: conversation })
  });
  const reply = (data.content || []).filter(p => p.type === "text").map(p => p.text).join("");
  if (!reply) throw new Error("Anthropic tidak mengembalikan teks jawaban.");
  return { reply, usage: data.usage || null, model };
}

function attachmentMatchesMime(mimeType, data) {
  const bytes = Buffer.from(data, "base64");
  if (mimeType === "application/pdf") return bytes.subarray(0, 5).toString("ascii") === "%PDF-";
  if (mimeType === "image/png") return bytes.length >= 8 && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  if (mimeType === "image/jpeg") return bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (mimeType === "image/gif") return ["GIF87a", "GIF89a"].includes(bytes.subarray(0, 6).toString("ascii"));
  if (mimeType === "image/webp") return bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP";
  return false;
}

function validateMessages(messages, protocol) {
  if (!Array.isArray(messages) || messages.length === 0) throw new Error("Pesan tidak boleh kosong.");
  if (messages.length > 60) throw new Error("Percakapan terlalu panjang. Mulai chat baru.");
  let totalBase64 = 0;
  let totalTextChars = 0;
  let totalParts = 0;
  const allowedImages = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);
  const validBase64 = /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/;
  for (const message of messages) {
    if (!message || !["system", "user", "assistant"].includes(message.role)) throw new Error("Format pesan tidak valid.");
    if (typeof message.content === "string") {
      totalTextChars += message.content.length;
    } else {
      if (!Array.isArray(message.content) || message.content.length === 0) throw new Error("Isi pesan tidak valid.");
      let messageAttachmentCount = 0;
      for (const part of message.content) {
        totalParts++;
        if (totalParts > 240) throw new Error("Terlalu banyak bagian pesan. Ringkas percakapan terlebih dahulu.");
        if (!part || !["text", "image", "file"].includes(part.type)) throw new Error("Format lampiran tidak valid.");
        if (part.type === "text") {
          if (typeof part.text !== "string") throw new Error("Isi teks lampiran tidak valid.");
          totalTextChars += part.text.length;
          continue;
        }
        messageAttachmentCount++;
        if (messageAttachmentCount > 5) throw new Error("Maksimal 5 lampiran per pesan.");
        if (typeof part.mimeType !== "string" || typeof part.data !== "string" ||
            !part.data || part.data.length % 4 !== 0 || !validBase64.test(part.data)) {
          throw new Error("Data lampiran tidak valid.");
        }
        totalBase64 += part.data.length;
        if (totalBase64 > 3600000) throw new Error("Total data lampiran terlalu besar.");
        if (part.type === "image" && !allowedImages.has(part.mimeType)) throw new Error("Format gambar tidak didukung.");
        if (part.type === "file" && part.mimeType !== "application/pdf") throw new Error("Format dokumen tidak didukung.");
        if (part.type === "file" && protocol === "openai") throw new Error("PDF belum didukung secara universal oleh provider OpenAI-compatible. Gunakan Gemini/Anthropic atau lampirkan teks hasil ekstraksi.");
        if (!attachmentMatchesMime(part.mimeType, part.data)) throw new Error("Isi lampiran tidak cocok dengan tipe file yang dinyatakan.");
      }
    }
    if (totalTextChars > 1500000) throw new Error("Teks percakapan terlalu besar. Mulai chat baru atau ringkas konteks.");
  }
}

function bindStreamAbort(res) {
  const controller = new AbortController();
  const onClose = () => {
    if (!res.writableEnded) controller.abort(new Error("Client disconnected."));
  };
  res.on("close", onClose);
  return {
    signal: AbortSignal.any([AbortSignal.timeout(120000), controller.signal]),
    isClientAborted: () => controller.signal.aborted,
    dispose: () => res.off("close", onClose)
  };
}

async function streamProvider(config, messages, res) {
  const { protocol, baseUrl, apiKey, model } = config;
  let url, headers = {}, body;
  if (protocol === "gemini") {
    url = endpoint(baseUrl, "/models/" + encodeURIComponent(model) + ":streamGenerateContent?alt=sse");
    headers = { "x-goog-api-key": apiKey };
    const system = messages.filter(m => m.role === "system").map(m => String(m.content || "")).join("\n\n");
    body = { contents: messages.filter(m => m.role !== "system").map(m => ({ role: m.role === "assistant" ? "model" : "user", parts: geminiParts(m.content) })) };
    if (system) body.systemInstruction = { parts: [{ text: system }] };
  } else if (protocol === "anthropic") {
    url = endpoint(baseUrl, "/v1/messages");
    headers = { "x-api-key": apiKey, "anthropic-version": "2023-06-01" };
    const system = messages.filter(m => m.role === "system").map(m => String(m.content || "")).join("\n\n");
    body = { model, max_tokens: 2048, stream: true, ...(system ? { system } : {}), messages: messages.filter(m => m.role !== "system").map(m => ({ role: m.role === "assistant" ? "assistant" : "user", content: anthropicBlocks(m.content) })) };
  } else {
    url = endpoint(baseUrl, "/chat/completions");
    headers = { Authorization: "Bearer " + apiKey };
    body = { model, messages: messages.map(m => ({ ...m, content: openAIContent(m.content) })), temperature: 0.7, stream: true };
  }
  const abortBinding = bindStreamAbort(res);
  try {
    const upstream = await fetch(url, { method: "POST", redirect: "error", signal: abortBinding.signal, headers: { "Content-Type": "application/json", ...headers }, body: JSON.stringify(body) });
    if (!upstream.ok) {
      throw new Error("Provider API error (" + upstream.status + "). Periksa konfigurasi dan status provider.");
    }
    if (!upstream.body) throw new Error("Provider tidak menyediakan streaming response.");
    res.status(200);
    res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
    res.setHeader("Cache-Control", "no-cache, no-transform");
    res.setHeader("Connection", "keep-alive");
    res.setHeader("X-Accel-Buffering", "no");
    const reader = upstream.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
  const emit = value => { if (value) res.write("data: " + JSON.stringify({ text: value }) + "\n\n"); };
  const processEvent = block => {
    const raw = block.split(/\r?\n/).filter(line => line.startsWith("data:"))
      .map(line => line.slice(5).replace(/^ /, "")).join("\n").trim();
    if (!raw || raw === "[DONE]") return;
    let item;
    try { item = JSON.parse(raw); } catch { return; }
    let piece = "";
    if (protocol === "gemini") piece = (item.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("");
    else if (protocol === "anthropic") piece = item.type === "content_block_delta" && item.delta?.type === "text_delta" ? item.delta.text : "";
    else piece = item.choices?.[0]?.delta?.content || "";
    emit(typeof piece === "string" ? piece : "");
  };
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const events = buffer.split(/\r?\n\r?\n/);
      buffer = events.pop() || "";
      events.forEach(processEvent);
    }
    buffer += decoder.decode();
    if (buffer.trim()) processEvent(buffer);
    if (!abortBinding.isClientAborted()) res.write("data: [DONE]\n\n");
  } catch (error) {
    if (abortBinding.isClientAborted()) return;
    if (!res.headersSent) throw error;
    if (!res.destroyed && !res.writableEnded) {
      res.write("data: " + JSON.stringify({ error: "Streaming terputus. Periksa koneksi dan status provider." }) + "\n\n");
    }
  } finally {
    abortBinding.dispose();
    if (!res.destroyed && !res.writableEnded) res.end();
  }
}

async function chatOpenAI(config, messages) {
  const { baseUrl, apiKey, model } = config;
  const data = await request(endpoint(baseUrl, "/chat/completions"), {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey },
    body: JSON.stringify({ model, messages: messages.map(m => ({ ...m, content: openAIContent(m.content) })), temperature: 0.7, stream: false })
  });
  const reply = data.choices?.[0]?.message?.content;
  if (typeof reply !== "string" && !Array.isArray(reply)) throw new Error("Provider tidak mengembalikan isi jawaban yang dikenali.");
  return { reply, usage: data.usage || null, model };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    assertSameOrigin(req);
    const declaredLength = Number(req.headers?.["content-length"] || 0);
    if (declaredLength > MAX_BODY_BYTES) return res.status(413).json({ error: "Request terlalu besar. Kurangi ukuran pesan atau lampiran." });
    const serialized = JSON.stringify(req.body || {});
    if (new TextEncoder().encode(serialized).length > MAX_BODY_BYTES) return res.status(413).json({ error: "Request terlalu besar. Kurangi ukuran pesan atau lampiran." });
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const action = body.action || "chat";
    if (!["chat", "stream", "models"].includes(action)) return res.status(400).json({ error: "Action tidak didukung." });
    const messages = body.messages || [];
    const config = readProvider(body.provider || {});
    if (action === "models") {
      const models = await listModels(config);
      return res.status(200).json({ models, protocol: config.protocol });
    }
    if (!config.model) return res.status(400).json({ error: "Pilih Model ID terlebih dahulu." });
    if (action === "stream") { validateMessages(messages, config.protocol); await streamProvider(config, messages, res); return; }
    validateMessages(messages, config.protocol);
    const result = config.protocol === "gemini" ? await chatGemini(config, messages)
      : config.protocol === "anthropic" ? await chatAnthropic(config, messages)
      : await chatOpenAI(config, messages);
    return res.status(200).json(result);
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 400;
    return res.status(status).json({ error: safeProviderError(error.message) || "Request gagal." });
  }
}

export { readProvider, assertSameOrigin, validateMessages, bindStreamAbort };
