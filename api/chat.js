export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  const { messages = [], model } = req.body || {};
  const key = process.env.OPENAI_API_KEY;
  const base = (process.env.OPENAI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
  const selectedModel = model || process.env.OPENAI_MODEL || "gpt-4o-mini";
  if (!key) return res.status(500).json({ error: "API belum dikonfigurasi. Tambahkan OPENAI_API_KEY di Environment Variables Vercel." });
  try {
    const upstream = await fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Authorization": `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ model: selectedModel, messages, temperature: 0.7, stream: false })
    });
    const data = await upstream.json();
    if (!upstream.ok) return res.status(upstream.status).json({ error: data?.error?.message || "Provider API error", details: data });
    return res.status(200).json({ reply: data.choices?.[0]?.message?.content || "Tidak ada respons dari model.", usage: data.usage });
  } catch (e) {
    return res.status(500).json({ error: "Gagal menghubungi provider: " + e.message });
  }
}
