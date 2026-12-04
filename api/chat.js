function readProvider(provider = {}) {
  const apiKey = typeof provider.apiKey === "string" ? provider.apiKey.trim() : "";
  const baseUrl = typeof provider.baseUrl === "string" ? provider.baseUrl.trim().replace(/\/+$/, "") : "";
  const model = typeof provider.model === "string" ? provider.model.trim() : "";
  if (!apiKey || !baseUrl) throw new Error("Isi API Key dan API Base URL di Settings.");
  let url;
  try { url = new URL(baseUrl); } catch { throw new Error("API Base URL tidak valid."); }
  if (url.protocol !== "https:" || url.username || url.password || !url.hostname || url.hostname === "localhost" || url.hostname.endsWith(".local")) {
    throw new Error("Base URL harus HTTPS publik yang valid.");
  }
  return { apiKey, baseUrl, model };
}

async function providerFetch(url, apiKey, options = {}) {
  const response = await fetch(url, {
    ...options,
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json", ...options.headers }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data?.error?.message || data?.message || `Provider API error (${response.status})`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return data;
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    const { action = "chat", messages = [], provider = {}, testConnection = false } = req.body || {};
    const { apiKey, baseUrl, model } = readProvider(provider);

    if (action === "models") {
      const data = await providerFetch(`${baseUrl}/models`, apiKey);
      const models = Array.isArray(data.data) ? data.data.map(item => ({
        id: String(item.id || ""),
        name: String(item.name || item.id || "")
      })).filter(item => item.id) : [];
      return res.status(200).json({ models });
    }

    if (!model) return res.status(400).json({ error: "Pilih Model ID terlebih dahulu." });
    if (!Array.isArray(messages) || messages.length === 0) return res.status(400).json({ error: "Pesan tidak boleh kosong." });
    if (messages.length > 60) return res.status(400).json({ error: "Percakapan terlalu panjang. Mulai chat baru." });

    const data = await providerFetch(`${baseUrl}/chat/completions`, apiKey, {
      method: "POST",
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.7,
        stream: false
      })
    });
    const reply = data?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" && !Array.isArray(reply)) {
      return res.status(502).json({ error: "Provider tidak mengembalikan isi jawaban yang dikenali." });
    }
    return res.status(200).json({ reply, usage: data.usage || null, model });
  } catch (error) {
    return res.status(error.status || 400).json({ error: error.message || "Request gagal." });
  }
}
