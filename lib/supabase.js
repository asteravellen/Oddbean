import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { isIP } from "node:net";

function env(name) {
  const value = process.env[name];
  if (!value) { const error = new Error("Server belum dikonfigurasi: " + name); error.status = 503; throw error; }
  return value.replace(/\/$/, "");
}

export function supabaseConfig() {
  const rawUrl = env("SUPABASE_URL");
  let parsed;
  try { parsed = new URL(rawUrl); } catch { const error = new Error("SUPABASE_URL tidak valid."); error.status = 503; throw error; }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.search || parsed.hash || parsed.pathname !== "/") {
    const error = new Error("SUPABASE_URL harus berupa origin HTTPS."); error.status = 503; throw error;
  }
  return { url: parsed.origin, anonKey: env("SUPABASE_ANON_KEY"), serviceKey: env("SUPABASE_SERVICE_ROLE_KEY") };
}

export async function requireSupabaseUser(req) {
  const authorization = String(req.headers?.authorization || "");
  const match = authorization.match(/^Bearer\s+([A-Za-z0-9._~-]+)$/i);
  if (!match) { const error = new Error("Login diperlukan untuk menggunakan Extensions."); error.status = 401; throw error; }
  const { url, anonKey } = supabaseConfig();
  const response = await fetch(url + "/auth/v1/user", {
    headers: { apikey: anonKey, Authorization: "Bearer " + match[1] },
    signal: AbortSignal.timeout(8000)
  });
  if (!response.ok) { const error = new Error("Sesi login tidak valid atau sudah kedaluwarsa."); error.status = 401; throw error; }
  const user = await response.json();
  if (!user?.id || typeof user.id !== "string") { const error = new Error("Identitas pengguna tidak valid."); error.status = 401; throw error; }
  return { id: user.id, email: typeof user.email === "string" ? user.email : "" };
}

export async function supabaseTable(table, query = "", options = {}) {
  const { url, serviceKey } = supabaseConfig();
  const method = options.method || "GET";
  const response = await fetch(url + "/rest/v1/" + table + (query ? "?" + query : ""), {
    method,
    headers: {
      apikey: serviceKey,
      Authorization: "Bearer " + serviceKey,
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.returning ? { Prefer: (method === "POST" && query.includes("on_conflict=") ? "resolution=merge-duplicates,return=representation" : "return=representation") } : {})
    },
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
    signal: AbortSignal.timeout(10000)
  });
  const text = await response.text();
  if (!response.ok) {
    const error = new Error("Database Extensions gagal memproses request.");
    error.status = response.status >= 500 ? 503 : 400;
    throw error;
  }
  if (!text) return null;
  try { return JSON.parse(text); } catch { return null; }
}

function encryptionKey() {
  const raw = process.env.ODDBEAN_ENCRYPTION_KEY || "";
  if (!/^[a-f0-9]{64}$/i.test(raw)) { const error = new Error("ODDBEAN_ENCRYPTION_KEY harus berisi 64 karakter hexadecimal."); error.status = 503; throw error; }
  return Buffer.from(raw, "hex");
}

export function validateOAuthEndpoint(value) {
  let url;
  try { url = new URL(String(value || "")); } catch { const error = new Error("OAuth endpoint tidak valid."); error.status = 400; throw error; }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const allowed = (process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS || "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);
  if (url.protocol !== "https:" || url.username || url.password || url.hash || url.search || (url.port && url.port !== "443") || !host || isIP(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !allowed.includes(host)) {
    const error = new Error("OAuth endpoint host belum diizinkan operator."); error.status = 403; throw error;
  }
  return url.toString();
}

export function encryptSecret(value) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", encryptionKey(), iv);
  const encrypted = Buffer.concat([cipher.update(JSON.stringify(value), "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), encrypted].map(part => part.toString("base64url")).join(".");
}

export function decryptSecret(value) {
  const parts = String(value || "").split(".");
  if (parts.length !== 3) throw new Error("Encrypted credential tidak valid.");
  const [iv, tag, data] = parts.map(part => Buffer.from(part, "base64url"));
  const decipher = createDecipheriv("aes-256-gcm", encryptionKey(), iv);
  decipher.setAuthTag(tag);
  return JSON.parse(Buffer.concat([decipher.update(data), decipher.final()]).toString("utf8"));
}

export async function enforceExtensionRateLimit(userId, action, limit, windowSeconds) {
  const { url, serviceKey } = supabaseConfig();
  const response = await fetch(url + "/rest/v1/rpc/consume_extension_rate_limit", {
    method:"POST",
    headers:{ apikey:serviceKey, Authorization:"Bearer " + serviceKey, "Content-Type":"application/json" },
    body:JSON.stringify({ p_user_id:userId, p_action:action, p_limit:limit, p_window_seconds:windowSeconds }),
    signal:AbortSignal.timeout(8000)
  });
  if (!response.ok) { const error = new Error("Extension rate limiter belum tersedia."); error.status = 503; throw error; }
  const allowed = await response.json().catch(() => false);
  if (allowed !== true) { const error = new Error("Terlalu banyak request Extensions. Coba lagi sebentar."); error.status = 429; throw error; }
}

export async function writeExtensionAudit(userId, action, extensionId = null, metadata = {}) {
  return supabaseTable("extension_audit_logs", "", {
    method: "POST",
    body: { user_id: userId, action, extension_id: extensionId, metadata },
  });
}
