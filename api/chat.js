const JSON_HEADERS = { "Content-Type": "application/json" };

function readProvider(provider = {}) {
  const apiKey = typeof provider.apiKey === "string" ? provider.apiKey.trim() : "";
  const baseUrl = typeof provider.baseUrl === "string" ? provider.baseUrl.trim().replace(/\/+$/, "") : "";
  const model = typeof provider.model === "string" ? provider.model.trim() : "";
  if (!apiKey || !baseUrl) throw new Error("Isi API Key dan API Base URL di Settings.");
  let url;
  try { url = new URL(baseUrl); } catch { throw new Error("API Base URL tidak valid."); }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname ||
      url.hostname === "localhost" || url.hostname.endsWith(".local") ||
      /^(127\.|10\.|192\.168\.|169\.254\.)/.test(url.hostname)) {
    throw new Error("Base URL harus HTTPS publik yang valid.");
  }
  const host = url.hostname.toLowerCase();
  const detected = host === "generativelanguage.googleapis.com" ? "gemini"
    : host === "api.anthropic.com" ? "anthropic"
    : "openai";
  const allowed = ["auto", "openai", "gemini", "anthropic"];
  const requested = typeof provider.protocol === "string" ? provider.protocol : "auto";
  if (!allowed.includes(requested)) throw new Error("API protocol tidak didukung.");
  const protocol = requested === "auto" ? detected : requested;
  return { apiKey, baseUrl, model, protocol };
}

async function request(url, options = {}) {
  const response = await fetch(url, { ...options, headers: { ...JSON_HEADERS, ...(options.headers || {}) } });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || data?.error?.type || data?.message ||
      (response.status === 401 || response.status === 403
        ? "Autentikasi ditolak. Periksa API Key, provider, dan izin model."
        : `Provider API error (${response.status})`);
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

async function chatGemini(config, messages) {
  const { baseUrl, apiKey, model } = config;
  const system = messages.filter(m => m.role === "system").map(m => String(m.content || "")).join("\n\n");
  const contents = messages.filter(m => m.role !== "system").map(m => ({
    role: m.role === "assistant" ? "model" : "user",
    parts: [{ text: String(m.content ?? "") }]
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
    content: String(m.content ?? "")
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

async function chatOpenAI(config, messages) {
  const { baseUrl, apiKey, model } = config;
  const data = await request(endpoint(baseUrl, "/chat/completions"), {
    method: "POST",
    headers: { Authorization: "Bearer " + apiKey },
    body: JSON.stringify({ model, messages, temperature: 0.7, stream: false })
  });
  const reply = data.choices?.[0]?.message?.content;
  if (typeof reply !== "string" && !Array.isArray(reply)) throw new Error("Provider tidak mengembalikan isi jawaban yang dikenali.");
  return { reply, usage: data.usage || null, model };
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { action = "chat", messages = [], provider = {} } = req.body || {};
    const config = readProvider(provider);
    if (action === "models") {
      const models = await listModels(config);
      return res.status(200).json({ models, protocol: config.protocol });
    }
    if (!config.model) return res.status(400).json({ error: "Pilih Model ID terlebih dahulu." });
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: "Pesan tidak boleh kosong." });
    if (messages.length > 60) return res.status(400).json({ error: "Percakapan terlalu panjang. Mulai chat baru." });
    const result = config.protocol === "gemini" ? await chatGemini(config, messages)
      : config.protocol === "anthropic" ? await chatAnthropic(config, messages)
      : await chatOpenAI(config, messages);
    return res.status(200).json(result);
  } catch (error) {
    return res.status(error.status || 400).json({ error: error.message || "Request gagal." });
  }
}
