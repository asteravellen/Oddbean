export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });
  const url = process.env.SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY;
  if (!url || !anonKey) return res.status(503).json({ error: "Supabase Auth belum dikonfigurasi." });
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" || parsed.username || parsed.password) throw new Error("Invalid Supabase URL");
    return res.status(200).json({ url: parsed.origin, anonKey });
  } catch {
    return res.status(503).json({ error: "Konfigurasi Supabase URL tidak valid." });
  }
}
