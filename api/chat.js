export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { messages = [], provider = {}, testConnection = false } = req.body || {};
  const key = typeof provider.apiKey === "string" ? provider.apiKey.trim() : "";
  const baseInput = typeof provider.baseUrl === "string" ? provider.baseUrl.trim() : "";
  const model = typeof provider.model === "string" ? provider.model.trim() : "";
  if (!key || !baseInput || !model) return res.status(400).json({ error: "Lengkapi API Key, Base URL, dan Model ID di Settings." });
  let parsed;
  try { parsed = new URL(baseInput); } catch { return res.status(400).json({ error: "Base URL tidak valid." }); }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.hostname === "localhost" || parsed.hostname.endsWith(".local")) {
    return res.status(400).json({ error: "Base URL harus HTTPS publik yang valid." });
  }
  const base = baseInput.replace(/\/+$/, "");
  try {
    const upstream = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model, messages: testConnection ? [{ role: "user", content: "Reply with OK" }] : messages, temperature: 0.7, stream: false })
    });
    const data = await upstream.json().catch(() => ({}));
    if (!upstream.ok) return res.status(upstream.status).json({ error: data?.error?.message || data?.message || `Provider API error (${upstream.status})` });
    return res.status(200).json({ reply: testConnection ? "Connection successful" : (data.choices?.[0]?.message?.content || "Tidak ada respons dari model."), usage: data.usage });
  } catch (e) {
    return res.status(502).json({ error: "Gagal menghubungi provider: " + e.message });
  }
}
