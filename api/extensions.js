import { isIP } from "node:net";
import { parseAgentSkill, parseGitHubRepositoryUrl, safeRelativePath, validateManifest } from "../lib/extensions.js";
import { requireSupabaseUser, writeExtensionAudit } from "../lib/supabase.js";

const HEADERS = { "Accept": "application/vnd.github+json" };
const MAX_BODY = 64 * 1024;
const MAX_GITHUB_FILE = 64 * 1024;
const MAX_GITHUB_RESPONSE = 128 * 1024;
const MAX_MCP_RESPONSE = 256 * 1024;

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

async function mcpPost(url, body, sessionId = "") {
  const headers = { "Content-Type": "application/json", "Accept": "application/json, text/event-stream", "MCP-Protocol-Version": "2025-11-25" };
  if (sessionId) headers["MCP-Session-Id"] = sessionId;
  const response = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), redirect: "error", signal: AbortSignal.timeout(10000) });
  if (response.status === 401 || response.status === 403) { const error = new Error("Server ini memerlukan OAuth/login. Koneksi berautentikasi belum diaktifkan pada build ini."); error.status = 424; throw error; }
  if (response.status === 202) return { result: null, sessionId: response.headers.get("MCP-Session-Id") || sessionId };
  if (!response.ok) throw new Error("MCP server menolak request (" + response.status + ").");
  return { result: await readMcpResult(response), sessionId: response.headers.get("MCP-Session-Id") || sessionId };
}

async function discoverMcp(rawUrl) {
  const url = validateMcpUrl(rawUrl);
  const init = await mcpPost(url, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "Oddbean", version: "1.0.0" } } });
  if (init.result?.error || init.result?.jsonrpc !== "2.0" || init.result?.id !== 1 || !init.result?.result?.protocolVersion) {
    throw new Error("MCP initialize mengembalikan respons yang tidak valid.");
  }
  const sessionId = init.sessionId;
  await mcpPost(url, { jsonrpc: "2.0", method: "notifications/initialized" }, sessionId);
  const listed = await mcpPost(url, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, sessionId);
  const tools = listed.result?.result?.tools;
  if (listed.result?.jsonrpc !== "2.0" || listed.result?.id !== 2 || !Array.isArray(tools)) {
    throw new Error("MCP server tidak mengembalikan daftar tools yang valid.");
  }
  return {
    server: { url, name: String(init.result?.result?.serverInfo?.name || "MCP server").slice(0, 100), version: String(init.result?.result?.serverInfo?.version || "").slice(0, 40), protocolVersion: String(init.result?.result?.protocolVersion || "") },
    tools: tools.slice(0, 50).map(tool => ({ name: String(tool.name || "").slice(0, 100), description: String(tool.description || "").slice(0, 500), inputSchema: tool.inputSchema && typeof tool.inputSchema === "object" ? tool.inputSchema : {} }))
  };
}


async function invokeMcp(rawUrl, toolName, args) {
  const url = validateMcpUrl(rawUrl);
  if (typeof toolName !== "string" || !/^[A-Za-z0-9_.-]{1,100}$/.test(toolName)) throw new Error("Nama MCP tool tidak valid.");
  if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("Arguments harus berupa object JSON.");
  if (Buffer.byteLength(JSON.stringify(args)) > 32 * 1024) throw new Error("Arguments melebihi batas 32 KB.");

  const init = await mcpPost(url, { jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-11-25", capabilities: {}, clientInfo: { name: "Oddbean", version: "1.0.0" } } });
  if (init.result?.error || init.result?.jsonrpc !== "2.0" || init.result?.id !== 1 || !init.result?.result?.protocolVersion) throw new Error("MCP initialize mengembalikan respons yang tidak valid.");
  const sessionId = init.sessionId;
  await mcpPost(url, { jsonrpc: "2.0", method: "notifications/initialized" }, sessionId);
  const listed = await mcpPost(url, { jsonrpc: "2.0", id: 2, method: "tools/list", params: {} }, sessionId);
  const tools = listed.result?.result?.tools;
  if (listed.result?.jsonrpc !== "2.0" || listed.result?.id !== 2 || !Array.isArray(tools)) throw new Error("MCP server tidak mengembalikan daftar tools yang valid.");
  if (!tools.some(tool => tool && tool.name === toolName)) throw new Error("Tool tidak ditemukan pada MCP server. Muat ulang daftar tools.");

  const called = await mcpPost(url, { jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: toolName, arguments: args } }, sessionId);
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
    if (body.action === "mcp-discover" || body.action === "mcp-call") {
      const user = await requireSupabaseUser(req);
      if (body.action === "mcp-discover") {
        const result = await discoverMcp(body.url);
        await writeExtensionAudit(user.id, "mcp.discovered", null, { server: result.server.name, host: new URL(result.server.url).hostname });
        return res.status(200).json(result);
      }
      const result = await invokeMcp(body.url, body.toolName, body.arguments);
      await writeExtensionAudit(user.id, "mcp.tool_called", null, { tool: String(body.toolName).slice(0, 100), host: new URL(body.url).hostname, isError: result.isError });
      return res.status(200).json(result);
    }
    return res.status(400).json({ error: "Action extension tidak dikenal." });
  } catch (error) {
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status <= 599 ? error.status : 400;
    return res.status(status).json({ error: String(error.message || "Extension request gagal.").replace(/Bearer[ \t]+[^ \t]+/gi, "Bearer [REDACTED]").slice(0, 300) });
  }
}

export { importGitHub, validateMcpUrl, discoverMcp, invokeMcp, assertSameOrigin };
