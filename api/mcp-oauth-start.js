import { createHash, randomBytes } from "node:crypto";
import { isIP } from "node:net";
import { requireSupabaseUser, supabaseTable, encryptSecret, enforceExtensionRateLimit, writeExtensionAudit } from "../lib/supabase.js";
import { validateMcpUrl } from "./extensions.js";
import { readBoundedResponseText } from "../lib/http.js";

function assertOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return;
  let parsed;
  try { parsed = new URL(origin); } catch { const error = new Error("Origin tidak valid."); error.status = 403; throw error; }
  if (parsed.origin === "null" || parsed.host.toLowerCase() !== String(req.headers?.host || "").toLowerCase()) { const error = new Error("Request lintas-origin ditolak."); error.status = 403; throw error; }
}
function safeHttps(value, allowMcpHost = false) {
  let url;
  try { url = new URL(value); } catch { throw new Error("OAuth metadata URL tidak valid."); }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  const allowlist = (process.env[allowMcpHost ? "ODDBEAN_ALLOWED_MCP_HOSTS" : "ODDBEAN_ALLOWED_OAUTH_HOSTS"] || "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);
  if (url.protocol !== "https:" || url.username || url.password || url.hash || url.search || (url.port && url.port !== "443") || !host || isIP(host) || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !allowlist.includes(host)) throw new Error(allowMcpHost ? "MCP metadata host tidak diizinkan." : "OAuth hostname belum diizinkan operator. Tambahkan hostname tepat ke ODDBEAN_ALLOWED_OAUTH_HOSTS.");
  return url.toString();
}
async function jsonGet(url, allowMcpHost = false) {
  const response = await fetch(safeHttps(url, allowMcpHost), { headers:{ Accept:"application/json" }, redirect:"error", signal:AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("OAuth metadata tidak dapat dibaca.");
  const text = await readBoundedResponseText(response, 128 * 1024, "OAuth metadata terlalu besar.");
  const value = JSON.parse(text);
  if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error("OAuth metadata tidak valid.");
  return value;
}
async function formPost(url, fields) {
  const response = await fetch(safeHttps(url), { method:"POST", headers:{ "Content-Type":"application/x-www-form-urlencoded", Accept:"application/json" }, body:new URLSearchParams(fields), redirect:"error", signal:AbortSignal.timeout(10000) });
  const text = await readBoundedResponseText(response, 64 * 1024, "Respons OAuth terlalu besar.");
  const data = JSON.parse(text || "{}");
  if (!response.ok) throw new Error("OAuth provider menolak permintaan token.");
  return data;
}
function wellKnown(issuer, name) {
  const url = new URL(issuer);
  const path = url.pathname.replace(/\/$/, "");
  return url.origin + "/.well-known/" + name + path;
}
async function protectedResourceMetadata(serverUrl) {
  const resource = new URL(serverUrl);
  const candidates = [
    resource.origin + "/.well-known/oauth-protected-resource" + resource.pathname.replace(/\/$/, ""),
    resource.origin + "/.well-known/oauth-protected-resource"
  ];
  for (const candidate of [...new Set(candidates)]) {
    try { return await jsonGet(candidate, true); } catch {}
  }
  throw new Error("MCP server tidak menyediakan Protected Resource Metadata OAuth.");
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error:"Method not allowed" });
  try {
    assertOrigin(req);
    const user = await requireSupabaseUser(req);
    await enforceExtensionRateLimit(user.id, "mcp-oauth-start", 5, 60);
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const extensionId = body.extensionId;
    if (typeof extensionId !== "string" || !/^[a-z0-9][a-z0-9._-]{1,79}$/.test(extensionId)) return res.status(400).json({ error:"Extension ID tidak valid." });
    const serverUrl = validateMcpUrl(body.url);
    const installed = await supabaseTable("extension_installs", "select=extension_id,manifest,source&user_id=eq." + encodeURIComponent(user.id) + "&extension_id=eq." + encodeURIComponent(extensionId));
    if (!installed?.length || installed[0].manifest?.type !== "mcp") return res.status(404).json({ error:"Pasang extension MCP ini terlebih dahulu." });
    if (validateMcpUrl(installed[0].source?.url) !== serverUrl) return res.status(403).json({ error:"URL MCP tidak cocok dengan source extension yang terpasang." });
    const grants = await supabaseTable("extension_installs","select=enabled,granted_permissions&user_id=eq."+encodeURIComponent(user.id)+"&extension_id=eq."+encodeURIComponent(extensionId));
    if (grants?.[0]?.enabled !== true || !(grants[0].granted_permissions || []).includes("mcp-tools")) return res.status(403).json({ error:"Aktifkan extension dan setujui izin mcp-tools sebelum menghubungkan akun." });
    const appUrl = process.env.ODDBEAN_APP_URL;
    if (!appUrl) return res.status(503).json({ error:"ODDBEAN_APP_URL belum dikonfigurasi." });
    const app = new URL(appUrl);
    if (app.protocol !== "https:" || app.pathname !== "/" || app.search || app.hash) return res.status(503).json({ error:"ODDBEAN_APP_URL harus berupa origin HTTPS." });
    const redirectUri = app.origin + "/api/mcp-oauth-callback";
    const resourceMetadata = await protectedResourceMetadata(serverUrl);
    const issuer = Array.isArray(resourceMetadata.authorization_servers) ? resourceMetadata.authorization_servers[0] : "";
    if (typeof issuer !== "string" || !issuer) throw new Error("OAuth authorization server tidak diumumkan oleh MCP server.");
    const metadata = await jsonGet(wellKnown(safeHttps(issuer), "oauth-authorization-server"));
    const authorizationEndpoint = safeHttps(metadata.authorization_endpoint);
    const tokenEndpoint = safeHttps(metadata.token_endpoint);
    const registrationEndpoint = safeHttps(metadata.registration_endpoint);
    if (!metadata.code_challenge_methods_supported?.includes("S256")) throw new Error("OAuth provider tidak mendukung PKCE S256.");
    // Least privilege: request no optional scopes until the user explicitly selects them.
    const scopes = [];
    const registration = await fetch(registrationEndpoint, {
      method:"POST", headers:{ "Content-Type":"application/json", Accept:"application/json" },
      body:JSON.stringify({ client_name:"Oddbean", redirect_uris:[redirectUri], grant_types:["authorization_code","refresh_token"], response_types:["code"], token_endpoint_auth_method:"none" }),
      redirect:"error", signal:AbortSignal.timeout(10000)
    });
    const registrationText = await readBoundedResponseText(registration, 32 * 1024, "Respons registrasi OAuth terlalu besar.");
    const client = JSON.parse(registrationText || "{}");
    if (!registration.ok || typeof client.client_id !== "string" || !client.client_id) throw new Error("OAuth Dynamic Client Registration gagal atau tidak didukung.");
    const connectionRows = await supabaseTable("mcp_connections", "on_conflict=user_id,extension_id", {
      method:"POST", returning:true,
      body:{ user_id:user.id, extension_id:extensionId, server_url:serverUrl, server_name:installed[0].manifest.name || "MCP server", status:"pending", oauth_issuer:safeHttps(issuer), oauth_client_id:client.client_id, encrypted_tokens:null, token_expires_at:null }
    });
    const connection = connectionRows?.[0];
    if (!connection?.id) throw new Error("Koneksi MCP tidak dapat disimpan.");
    await supabaseTable("extension_oauth_transactions", "user_id=eq."+encodeURIComponent(user.id)+"&connection_id=eq."+encodeURIComponent(connection.id), { method:"DELETE" });
    const state = randomBytes(32).toString("base64url");
    const verifier = randomBytes(32).toString("base64url");
    const challenge = createHash("sha256").update(verifier).digest("base64url");
    const stateHash = createHash("sha256").update(state).digest("hex");
    await supabaseTable("extension_oauth_transactions", "", {
      method:"POST",
      body:{ user_id:user.id, connection_id:connection.id, state_hash:stateHash, encrypted_code_verifier:encryptSecret({ verifier }), redirect_uri:redirectUri, authorization_endpoint:authorizationEndpoint, token_endpoint:tokenEndpoint, client_id:client.client_id, resource_url:serverUrl, scopes, expires_at:new Date(Date.now()+10*60*1000).toISOString() }
    });
    const authUrl = new URL(authorizationEndpoint);
    authUrl.searchParams.set("response_type","code");
    authUrl.searchParams.set("client_id",client.client_id);
    authUrl.searchParams.set("redirect_uri",redirectUri);
    authUrl.searchParams.set("code_challenge",challenge);
    authUrl.searchParams.set("code_challenge_method","S256");
    authUrl.searchParams.set("state",state);
    authUrl.searchParams.set("resource",serverUrl);
    if (scopes.length) authUrl.searchParams.set("scope",scopes.join(" "));
    await writeExtensionAudit(user.id,"mcp.oauth_started",extensionId,{ host:new URL(serverUrl).hostname });
    return res.status(200).json({ authorizationUrl:authUrl.toString() });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 400;
    return res.status(status).json({ error:status >= 500 ? error.message : String(error.message || "OAuth connection gagal.").slice(0,300) });
  }
}
