import { isIP } from "node:net";
import { createHash, randomBytes } from "node:crypto";
import { parseAgentSkill, parseGitHubRepositoryUrl, safeRelativePath, validateManifest } from "../lib/extensions.js";
import { decryptSecret, encryptSecret, enforceExtensionRateLimit, requireSupabaseUser, supabaseTable, validateOAuthEndpoint, writeExtensionAudit } from "../lib/supabase.js";
import { readBoundedResponseText } from "../lib/http.js";

const mcpRefreshPromises = new Map();

const HEADERS = { "Accept": "application/vnd.github+json" };
const MAX_BODY = 64 * 1024;
const MAX_GITHUB_FILE = 64 * 1024;
const MAX_GITHUB_RESPONSE = 128 * 1024;
const MAX_MCP_RESPONSE = 256 * 1024;

function mcpArgumentsHash(args) { return createHash("sha256").update(JSON.stringify(args)).digest("hex"); }
function approvalTokenHash(token) { return createHash("sha256").update(token).digest("hex"); }

async function readBoundedText(response, maxBytes) {
  if (!response.body) return "";
  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) {
        await reader.cancel();
        throw new Error("Respons eksternal melebihi batas ukuran.");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks, size).toString("utf8");
}

function assertSameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return;
  let parsed;
  try { parsed = new URL(origin); } catch { const error = new Error("Origin tidak valid."); error.status = 403; throw error; }
  const host = String(req.headers?.host || "").toLowerCase();
  if (parsed.origin === "null" || !host || parsed.host.toLowerCase() !== host) { const error = new Error("Request lintas-origin ditolak."); error.status = 403; throw error; }
}

async function githubGet(url) {
  const response = await fetch(url, { headers: { ...HEADERS, "User-Agent": "Oddbean-Extensions/1.0" }, redirect: "error", signal: AbortSignal.timeout(12000) });
  if (response.status === 404) return null;
  if (!response.ok) {
    const error = new Error(response.status === 403 || response.status === 429 ? "GitHub membatasi request. Coba lagi nanti." : "Repository GitHub tidak dapat dibaca.");
    error.status = response.status === 403 || response.status === 429 ? 429 : 400;
    throw error;
  }
  const length = Number(response.headers.get("content-length") || 0);
  if (length > MAX_GITHUB_RESPONSE) throw new Error("Respons GitHub melebihi batas ukuran.");
  const text = await readBoundedText(response, MAX_GITHUB_RESPONSE);
  try { return JSON.parse(text); }
  catch { throw new Error("GitHub mengembalikan JSON yang tidak valid."); }
}

async function githubFile(owner, repo, path, ref) {
  if (!safeRelativePath(path)) throw new Error("Path file GitHub tidak aman.");
  const url = new URL("https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo) + "/contents/" + path.split("/").map(encodeURIComponent).join("/"));
  url.searchParams.set("ref", ref);
  const data = await githubGet(url);
  if (!data) return null;
  if (data.type !== "file" || typeof data.content !== "string" || data.encoding !== "base64") throw new Error("Path manifest atau skill bukan file biasa.");
  const buffer = Buffer.from(data.content.replace(/[ \t\r\n]/g, ""), "base64");
  if (!buffer.length || buffer.length > MAX_GITHUB_FILE) throw new Error("File extension kosong atau melebihi batas 64 KB.");
  return buffer.toString("utf8");
}

async function importGitHub(repositoryUrl, selectedRef = "") {
  const { owner, repo, ref } = parseGitHubRepositoryUrl(repositoryUrl, selectedRef);
  const base = "https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo);
  const [repository, manifestText] = await Promise.all([
    githubGet(base),
    (async () => await githubFile(owner, repo, ".oddbean/extension.json", ref) || await githubFile(owner, repo, "oddbean.extension.json", ref) || await githubFile(owner, repo, "extension.json", ref))()
  ]);
  if (!repository || !manifestText) throw new Error("Repository atau manifest tidak ditemukan. Tambahkan .oddbean/extension.json.");
  let parsed;
  try { parsed = JSON.parse(manifestText); } catch { throw new Error("Manifest extension bukan JSON yang valid."); }
  const manifest = validateManifest(parsed);
  const skills = [];
  for (const path of manifest.skills) {
    const markdown = await githubFile(owner, repo, path, ref);
    if (!markdown) throw new Error("File skill tidak ditemukan: " + path);
    const expected = path.split("/").at(-2) || "";
    skills.push({ ...parseAgentSkill(markdown, expected), path });
  }
  const mcp = manifest.type === "mcp" ? await discoverMcp(manifest.mcp.url) : null;
  return {
    manifest, skills, mcpTools: mcp?.tools || [], mcpServer: mcp?.server || null,
    source: { type: "github", owner, repo, ref, url: "https://github.com/" + owner + "/" + repo },
    repository: { fullName: String(repository.full_name || owner + "/" + repo), description: String(repository.description || "").slice(0, 240), htmlUrl: String(repository.html_url || "") }
  };
}

function validateMcpUrl(value) {
  let url;
  try { url = new URL(String(value || "")); } catch { throw new Error("MCP server URL tidak valid."); }
  const host = url.hostname.toLowerCase().replace(/\.$/, "");
  if (url.hostname.endsWith(".")) throw new Error("MCP hostname tidak boleh memakai trailing dot.");
  const allowed = (process.env.ODDBEAN_ALLOWED_MCP_HOSTS || "").split(",").map(item => item.trim().toLowerCase()).filter(Boolean);
  if (url.protocol !== "https:" || url.username || url.password || url.search || url.hash || (url.port && url.port !== "443") || !host || isIP(host) || (url.pathname !== "/" && url.pathname !== "/mcp") || host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host.endsWith(".internal") || !allowed.includes(host)) {
    throw new Error("MCP host belum diizinkan operator. Gunakan HTTPS pada path /mcp dan tambahkan hostname tepat ke ODDBEAN_ALLOWED_MCP_HOSTS.");
  }
  return url.toString();
}

async function readMcpResult(response) {
  const text = await readBoundedText(response, MAX_MCP_RESPONSE);
  if (!text.trim()) return null;
  if (response.headers.get("content-type")?.includes("text/event-stream")) {
    const messages = [];
    for (const event of text.split(/\r?\n\r?\n/)) {
      const data = event.split(/\r?\n/).filter(line => line.startsWith("data:")).map(line => line.slice(5).replace(/^ /, "")).join("\n");
      if (!data.trim()) continue;
      try { messages.push(JSON.parse(data)); } catch { throw new Error("MCP mengirim event JSON yang tidak valid."); }
    }
    return messages.at(-1) || null;
  }
  try { return JSON.parse(text); }
  catch { throw new Error("MCP mengembalikan JSON yang tidak valid."); }
}

async function mcpPost(url, body, sessionId = "", accessToken = "") {
  const headers = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2025-11-25" };
  if (sessionId) headers["MCP-Session-Id"] = sessionId;
  if (accessToken) headers.Authorization = "Bearer " + accessToken;
  const response = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), redirect: "error", signal: AbortSignal.timeout(10000) });
  if (response.status === 401 || response.status === 403) { const error = new Error("MCP OAuth token ditolak. Hubungkan ulang akun MCP."); error.status = 424; throw error; }
  if (response.status === 202) return { result: null, sessionId: response.headers.get("MCP-Session-Id") || sessionId };
  if (!response.ok) throw new Error("MCP server menolak request (" + response.status + ").");
  return { result: await readMcpResult(response), sessionId: response.headers.get("MCP-Session-Id") || sessionId };
}

async function discoverMcp(rawUrl, accessToken = "") {
  const url = validateMcpUrl(rawUrl);
  let init;
  try {
    init = await mcpPost(url, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "Oddbean", version: "1.0.0" } } }, "", accessToken);
  } catch (error) {
    if (error.status === 424) return { server:{ url, name:new URL(url).hostname, version:"", protocolVersion:"" }, tools:[], requiresOAuth:true };
    throw error;
  }
  if (init.result?.error || init.result?.jsonrpc !== "2.0" || init.result?.id !== 1 || !init.result?.result?.protocolVersion) {
    throw new Error("MCP initialize mengembalikan respons yang tidak valid.");
  }
  const sessionId = init.sessionId;
  await mcpPost(url, { jsonrpc: "2.0", method: "notifications/initialized" }, sessionId, accessToken);
  const listed = await mcpPost(url, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, sessionId, accessToken);
  const tools = listed.result?.result?.tools;
  if (listed.result?.jsonrpc !== "2.0" || listed.result?.id !== 2 || !Array.isArray(tools)) {
    throw new Error("MCP server tidak mengembalikan daftar tools yang valid.");
  }
  return {
    server: { url, name: String(init.result?.result?.serverInfo?.name || "MCP server").slice(0, 100), version: String(init.result?.result?.serverInfo?.version || "").slice(0, 40), protocolVersion: String(init.result?.result?.protocolVersion || "") },
    tools: tools.slice(0, 50).map(tool => ({ name: String(tool.name || "").slice(0, 100), description: String(tool.description || "").slice(0, 500), inputSchema: tool.inputSchema && typeof tool.inputSchema === "object" ? tool.inputSchema : {} })),
    requiresOAuth:false
  };
}


async function invokeMcp(rawUrl, toolName, args, accessToken = "") {
  const url = validateMcpUrl(rawUrl);
  if (typeof toolName !== "string" || !/^[A-Za-z0-9_.-]{1,100}$/.test(toolName)) throw new Error("Nama MCP tool tidak valid.");
  if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("Arguments harus berupa object JSON.");
  if (Buffer.byteLength(JSON.stringify(args)) > 32 * 1024) throw new Error("Arguments melebihi batas 32 KB.");

  const init = await mcpPost(url, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "Oddbean", version: "1.0.0" } } }, "", accessToken);
  if (init.result?.error || init.result?.jsonrpc !== "2.0" || init.result?.id !== 1 || !init.result?.result?.protocolVersion) throw new Error("MCP initialize mengembalikan respons yang tidak valid.");
  const sessionId = init.sessionId;
  await mcpPost(url, { jsonrpc: "2.0", method: "notifications/initialized" }, sessionId, accessToken);
  const listed = await mcpPost(url, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, sessionId, accessToken);
  const tools = listed.result?.result?.tools;
  if (listed.result?.jsonrpc !== "2.0" || listed.result?.id !== 2 || !Array.isArray(tools)) throw new Error("MCP server tidak mengembalikan daftar tools yang valid.");
  if (!tools.some(tool => tool && tool.name === toolName)) throw new Error("Tool tidak ditemukan pada MCP server. Muat ulang daftar tools.");

  const called = await mcpPost(url, { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: toolName, arguments: args } }, sessionId, accessToken);
  if (called.result?.jsonrpc !== "2.0" || called.result?.id !== 3 || !called.result?.result || typeof called.result.result !== "object") throw new Error("MCP server mengembalikan hasil tool yang tidak valid.");
  const result = called.result.result;
  return {
    isError: Boolean(result.isError),
    content: Array.isArray(result.content) ? result.content.slice(0, 30).map(item => ({
      type: String(item?.type || "text").slice(0, 20),
      text: typeof item?.text === "string" ? item.text.slice(0, 12000) : undefined,
      mimeType: typeof item?.mimeType === "string" ? item.mimeType.slice(0, 100) : undefined,
      data: typeof item?.data === "string" ? "[binary content omitted]" : undefined
    })) : [],
    structuredContent: result.structuredContent && typeof result.structuredContent === "object" ? result.structuredContent : undefined
  };
}

async function markMcpReauthRequired(userId, extensionId) {
  await supabaseTable("mcp_connections",
    "user_id=eq."+encodeURIComponent(userId)+"&extension_id=eq."+encodeURIComponent(extensionId)+"&status=eq.connected",
    { method:"PATCH", body:{status:"reauth_required",encrypted_tokens:null,token_expires_at:null,granted_scopes:[]} }
  );
  await writeExtensionAudit(userId,"mcp.oauth_reauth_required",extensionId);
}

async function getMcpAccessToken(userId, extensionId, expectedUrl) {
  if (typeof extensionId !== "string" || !/^[a-z0-9][a-z0-9._-]{1,79}$/.test(extensionId)) return "";
  const rows = await supabaseTable("mcp_connections","select=id,server_url,encrypted_tokens,token_expires_at,status&user_id=eq."+encodeURIComponent(userId)+"&extension_id=eq."+encodeURIComponent(extensionId)+"&limit=1");
  const connection = rows?.[0];
  if (!connection || connection.status !== "connected" || !connection.encrypted_tokens) return "";
  if (connection.server_url !== expectedUrl) throw Object.assign(new Error("URL MCP berubah. Hubungkan ulang OAuth untuk server yang benar."), { status:424 });
  const tokens = decryptSecret(connection.encrypted_tokens);
  if (Number(tokens.expires_at || 0) > Date.now() + 60000) return tokens.access_token;
  if (!tokens.refresh_token || !tokens.token_endpoint || !tokens.client_id) throw Object.assign(new Error("MCP OAuth token kedaluwarsa. Hubungkan ulang akun MCP."), { status:424 });

  const existing = mcpRefreshPromises.get(connection.id);
  if (existing) return existing;
  const refreshPromise = (async () => {
    const response = await fetch(validateOAuthEndpoint(tokens.token_endpoint),{
      method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},
      body:new URLSearchParams({grant_type:"refresh_token",refresh_token:tokens.refresh_token,client_id:tokens.client_id,resource:tokens.resource_url || ""}),
      redirect:"error",signal:AbortSignal.timeout(10000)
    });
    const refreshedText = await readBoundedResponseText(response, 64 * 1024, "MCP OAuth refresh response too large.");
    const refreshed = JSON.parse(refreshedText || "{}");
    const ownerAndVersion = "id=eq."+encodeURIComponent(connection.id)+"&user_id=eq."+encodeURIComponent(userId)+"&encrypted_tokens=eq."+encodeURIComponent(connection.encrypted_tokens);
    if (!response.ok || typeof refreshed.access_token !== "string" || !refreshed.access_token) {
      await supabaseTable("mcp_connections",ownerAndVersion,{method:"PATCH",body:{status:"reauth_required",encrypted_tokens:null,token_expires_at:null,granted_scopes:[]}});
      await writeExtensionAudit(userId,"mcp.oauth_reauth_required",extensionId,{ reason:"refresh_rejected" });
      throw Object.assign(new Error("MCP OAuth refresh gagal. Hubungkan ulang akun MCP."),{status:424});
    }
    const next = { ...tokens, access_token:refreshed.access_token, refresh_token:typeof refreshed.refresh_token==="string" && refreshed.refresh_token ? refreshed.refresh_token : tokens.refresh_token, token_type:refreshed.token_type || tokens.token_type, expires_at:Date.now()+Math.max(0,Number(refreshed.expires_in || 3600))*1000, scope:refreshed.scope || tokens.scope };
    const saved = await supabaseTable("mcp_connections",ownerAndVersion,{
      method:"PATCH",returning:true,
      body:{encrypted_tokens:encryptSecret(next),token_expires_at:new Date(next.expires_at).toISOString(),status:"connected"}
    });
    if (saved?.length) return next.access_token;
    const latest = await supabaseTable("mcp_connections","select=encrypted_tokens,status&user_id=eq."+encodeURIComponent(userId)+"&id=eq."+encodeURIComponent(connection.id)+"&limit=1");
    const current = latest?.[0];
    if (current?.status === "connected" && current.encrypted_tokens) {
      const currentTokens = decryptSecret(current.encrypted_tokens);
      if (Number(currentTokens.expires_at || 0) > Date.now()) return currentTokens.access_token;
    }
    throw Object.assign(new Error("MCP OAuth token berubah saat refresh. Coba lagi."),{status:409});
  })();
  mcpRefreshPromises.set(connection.id, refreshPromise);
  try {
    return await refreshPromise;
  } finally {
    if (mcpRefreshPromises.get(connection.id) === refreshPromise) mcpRefreshPromises.delete(connection.id);
  }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    assertSameOrigin(req);
    const declared = Number(req.headers?.["content-length"] || 0);
    if (declared > MAX_BODY) return res.status(413).json({ error: "Request terlalu besar." });
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    if (Buffer.byteLength(JSON.stringify(body)) > MAX_BODY) return res.status(413).json({ error: "Request terlalu besar." });
    if (body.action === "github-import") return res.status(200).json(await importGitHub(body.repositoryUrl, body.ref));
    if (body.action === "mcp-discover" || body.action === "mcp-approve" || body.action === "mcp-call") {
      const user = await requireSupabaseUser(req);
      await enforceExtensionRateLimit(user.id, body.action === "mcp-call" ? "mcp-call" : body.action === "mcp-approve" ? "mcp-approve" : "mcp-discover", body.action === "mcp-call" ? 30 : 60, 60);
      const installs = await supabaseTable("extension_installs","select=manifest,source,mcp_tools,enabled,granted_permissions&user_id=eq."+encodeURIComponent(user.id)+"&extension_id=eq."+encodeURIComponent(body.extensionId || ""));
      const install = installs?.[0];
      if (!install || install.manifest?.type !== "mcp") return res.status(404).json({ error:"Extension MCP tidak ditemukan pada akun ini." });
      if (body.action !== "mcp-discover" && (install.enabled !== true || !(install.granted_permissions || []).includes("mcp-tools"))) {
        return res.status(403).json({ error:"Extension harus aktif dan izin mcp-tools harus disetujui sebelum menjalankan tool." });
      }
      const serverUrl = validateMcpUrl(install.source?.url);
      if (validateMcpUrl(body.url) !== serverUrl) return res.status(403).json({ error:"URL server tidak cocok dengan source extension yang terpasang." });
      const accessToken = await getMcpAccessToken(user.id, body.extensionId, serverUrl);
      if (body.action === "mcp-approve") {
        if (typeof body.toolName !== "string" || !/^[A-Za-z0-9_.-]{1,100}$/.test(body.toolName) ||
            !Array.isArray(install.mcp_tools) || !install.mcp_tools.some(tool => tool?.name === body.toolName) ||
            !body.arguments || typeof body.arguments !== "object" || Array.isArray(body.arguments) ||
            Buffer.byteLength(JSON.stringify(body.arguments)) > 32 * 1024) {
          return res.status(400).json({ error:"Persetujuan MCP tidak valid atau tool tidak terdaftar." });
        }
        const token = randomBytes(32).toString("base64url");
        const expiresAt = new Date(Date.now() + 90_000).toISOString();
        await supabaseTable("mcp_tool_approvals", "", { method:"POST", body:{
          token_hash:approvalTokenHash(token), user_id:user.id, extension_id:body.extensionId,
          server_url:serverUrl, tool_name:body.toolName, arguments_hash:mcpArgumentsHash(body.arguments), expires_at:expiresAt
        }});
        await writeExtensionAudit(user.id, "mcp.tool_approval_issued", body.extensionId, { tool:body.toolName, expires_at:expiresAt });
        return res.status(200).json({ approvalToken:token, expiresAt });
      }
      if (body.action === "mcp-discover") {
        try {
          const result = await discoverMcp(serverUrl, accessToken);
          if (accessToken && result.requiresOAuth) {
            await markMcpReauthRequired(user.id, body.extensionId);
          }
          await writeExtensionAudit(user.id, "mcp.discovered", body.extensionId || null, { server: result.server.name, host: new URL(result.server.url).hostname, requiresOAuth:result.requiresOAuth });
          return res.status(200).json(result);
        } catch (error) {
          if (accessToken && error.status === 424) {
            await markMcpReauthRequired(user.id, body.extensionId);
            error.message = "Akses MCP ditolak. Koneksi ditandai perlu autentikasi ulang; hubungkan kembali OAuth.";
          }
          throw error;
        }
      }
      if (typeof body.approvalToken !== "string" || body.approvalToken.length < 40 || body.approvalToken.length > 100) {
        return res.status(403).json({ error:"Persetujuan sekali pakai diperlukan sebelum menjalankan MCP tool." });
      }
      const consumed = await supabaseTable("mcp_tool_approvals",
        "token_hash=eq."+encodeURIComponent(approvalTokenHash(body.approvalToken))+
        "&user_id=eq."+encodeURIComponent(user.id)+
        "&extension_id=eq."+encodeURIComponent(body.extensionId)+
        "&server_url=eq."+encodeURIComponent(serverUrl)+
        "&tool_name=eq."+encodeURIComponent(body.toolName)+
        "&arguments_hash=eq."+encodeURIComponent(mcpArgumentsHash(body.arguments))+
        "&expires_at=gt."+encodeURIComponent(new Date().toISOString()),
        { method:"DELETE", returning:true });
      if (!Array.isArray(consumed) || consumed.length !== 1) {
        return res.status(403).json({ error:"Persetujuan MCP tidak valid, kedaluwarsa, atau sudah digunakan." });
      }
      let result;
      try {
        result = await invokeMcp(serverUrl, body.toolName, body.arguments, accessToken);
      } catch (error) {
        if (accessToken && error.status === 424) {
          await markMcpReauthRequired(user.id, body.extensionId);
          error.message = "Akses MCP ditolak. Koneksi ditandai perlu autentikasi ulang; hubungkan kembali OAuth.";
        }
        throw error;
      }
      await writeExtensionAudit(user.id, "mcp.tool_called", body.extensionId, { tool: String(body.toolName).slice(0, 100), host: new URL(serverUrl).hostname, isError: result.isError });
      return res.status(200).json(result);
    }
    return res.status(400).json({ error: "Action extension tidak dikenal." });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 400;
    return res.status(status).json({ error: String(error.message || "Extension request gagal.").replace(/Bearer[ \t]+[^ \t]+/gi, "Bearer [REDACTED]").slice(0, 300) });
  }
}

export { importGitHub, validateMcpUrl, discoverMcp, invokeMcp, assertSameOrigin };
