import { enforceExtensionRateLimit, requireSupabaseUser, supabaseTable, writeExtensionAudit } from "../lib/supabase.js";
import { validateMcpUrl } from "./extensions.js";

const MAX_BODY_BYTES = 128 * 1024;
const MAX_EXTENSION_BYTES = 96 * 1024;
const ALLOWED_TYPES = new Set(["skill", "mcp", "integration"]);
const ALLOWED_PERMISSIONS = new Set(["read-chat-context", "read-project-files", "write-project-files", "network", "mcp-tools"]);

function sameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return;
  let parsed;
  try { parsed = new URL(origin); } catch { const error = new Error("Origin tidak valid."); error.status = 403; throw error; }
  const host = String(req.headers?.host || "").toLowerCase();
  if (parsed.origin === "null" || !host || parsed.host.toLowerCase() !== host) {
    const error = new Error("Request lintas-origin ditolak."); error.status = 403; throw error;
  }
}

function validId(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9._-]{1,79}$/.test(value);
}

function boundedString(value, max, label, required = false) {
  if (typeof value !== "string" || value.length > max || (required && !value.trim())) {
    throw new Error(label + " tidak valid.");
  }
  return value;
}

function validateStoredExtension(item) {
  if (!item || typeof item !== "object" || Array.isArray(item) ||
      !item.manifest || typeof item.manifest !== "object" || Array.isArray(item.manifest)) {
    throw new Error("Extension tidak valid.");
  }
  if (Buffer.byteLength(JSON.stringify(item)) > MAX_EXTENSION_BYTES) throw new Error("Extension melebihi batas ukuran.");
  const m = item.manifest;
  if (!validId(m.id) || (m.schemaVersion !== undefined && m.schemaVersion !== 1) || !ALLOWED_TYPES.has(m.type)) throw new Error("Manifest extension tidak valid.");
  boundedString(m.name, 80, "Nama extension", true);
  boundedString(m.version, 40, "Versi extension", true);
  boundedString(m.description, 500, "Deskripsi extension", true);
  boundedString(m.developer ?? "Unknown developer", 80, "Developer");
  boundedString(m.category ?? "Other", 32, "Kategori");
  if (!/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/.test(m.version)) {
    throw new Error("Versi extension harus mengikuti format semver.");
  }
  if (!Array.isArray(m.permissions) || m.permissions.length > 8 ||
      m.permissions.some(permission => typeof permission !== "string" || !ALLOWED_PERMISSIONS.has(permission))) {
    throw new Error("Daftar permission extension tidak valid.");
  }
  if (!Array.isArray(m.skills) || m.skills.length > 10 ||
      m.skills.some(path => typeof path !== "string" || path.length > 180 || path.startsWith("/") ||
        path.includes("..") || path.includes("\\") || !/^[A-Za-z0-9._/-]+$/.test(path))) {
    throw new Error("Daftar skill extension tidak valid.");
  }
  if (!Array.isArray(m.commands) || m.commands.length > 12 ||
      m.commands.some(command => !command || typeof command !== "object" ||
        !/^[a-z0-9](?:[a-z0-9-]{0,62}[a-z0-9])?$/.test(String(command.id || "")) ||
        typeof command.description !== "string" || !command.description.trim() || command.description.length > 160 ||
        typeof command.prompt !== "string" || !command.prompt.trim() || command.prompt.length > 4000)) {
    throw new Error("Custom commands extension tidak valid.");
  }
  if (!Array.isArray(item.skills) || item.skills.length > 10 ||
      item.skills.some(skill => !skill || typeof skill !== "object" ||
        boundedString(skill.name, 64, "Nama skill", true) === "" ||
        boundedString(skill.description, 1024, "Deskripsi skill", true) === "" ||
        boundedString(skill.instructions, 42000, "Instruksi skill", true) === "")) {
    throw new Error("Isi skill extension tidak valid.");
  }
  if (m.type === "mcp") {
    if (item.source?.type !== "mcp" || typeof item.source.url !== "string") throw new Error("MCP extension harus memiliki sumber server yang valid.");
    validateMcpUrl(item.source.url);
    if (!Array.isArray(item.mcpTools) || item.mcpTools.length > 50) throw new Error("Daftar MCP tools tidak valid.");
    for (const tool of item.mcpTools) {
      if (!tool || typeof tool !== "object" || !/^[A-Za-z0-9_.-]{1,100}$/.test(String(tool.name || "")) ||
          (tool.description !== undefined && (typeof tool.description !== "string" || tool.description.length > 500)) ||
          Buffer.byteLength(JSON.stringify(tool.inputSchema || {})) > 12000) {
        throw new Error("Metadata MCP tool tidak valid.");
      }
    }
  }
  return m.id;
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    sameOrigin(req);
    const declared = Number(req.headers?.["content-length"] || 0);
    if (declared > MAX_BODY_BYTES) return res.status(413).json({ error: "Request terlalu besar." });
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    if (Buffer.byteLength(JSON.stringify(body)) > MAX_BODY_BYTES) return res.status(413).json({ error: "Request terlalu besar." });
    const user = await requireSupabaseUser(req);
    await enforceExtensionRateLimit(user.id, "extensions-data", 120, 60);
    const action = body.action;
    if (action === "list") {
      const rows = await supabaseTable("extension_installs", "select=id,extension_id,manifest,source,mcp_tools,enabled,granted_permissions,created_at,updated_at&user_id=eq." + encodeURIComponent(user.id) + "&order=created_at.desc");
      return res.status(200).json({ extensions: rows || [] });
    }
    if (action === "save") {
      const item = body.extension;
      let id;
      try { id = validateStoredExtension(item); }
      catch (error) { return res.status(400).json({ error: error.message }); }
      const requested = item.manifest.permissions;
      const granted = Array.isArray(item.grantedPermissions)
        ? [...new Set(item.grantedPermissions)].filter(value => typeof value === "string" && requested.includes(value))
        : [];
      const row = {
        user_id: user.id,
        extension_id: id,
        manifest: item.manifest,
        source: item.source && typeof item.source === "object" && !Array.isArray(item.source) ? item.source : {},
        mcp_tools: Array.isArray(item.mcpTools) ? item.mcpTools.slice(0, 50) : [],
        enabled: item.manifest.type === "mcp" ? item.enabled === true : item.enabled !== false,
        granted_permissions: granted
      };
      const result = await supabaseTable("extension_installs", "on_conflict=user_id,extension_id", { method: "POST", body: row, returning: true });
      await writeExtensionAudit(user.id, "extension.saved", id, { enabled: row.enabled, granted_permissions: granted });
      return res.status(200).json({ extension: result?.[0] || row });
    }
    if (action === "connections") {
      const rows = await supabaseTable("mcp_connections", "select=id,extension_id,server_url,server_name,status,granted_scopes,updated_at&user_id=eq." + encodeURIComponent(user.id) + "&order=updated_at.desc");
      return res.status(200).json({ connections: rows || [] });
    }
    if (action === "disconnect") {
      if (!validId(body.extensionId)) return res.status(400).json({ error:"Extension ID tidak valid." });
      const ownerFilter = "user_id=eq." + encodeURIComponent(user.id) + "&extension_id=eq." + encodeURIComponent(body.extensionId);
      await supabaseTable("mcp_connections", ownerFilter, { method:"PATCH", body:{ status:"disconnected", encrypted_tokens:null, token_expires_at:null, granted_scopes:[] } });
      await supabaseTable("extension_oauth_transactions", ownerFilter, { method:"DELETE" });
      await supabaseTable("mcp_tool_approvals", ownerFilter, { method:"DELETE" });
      await writeExtensionAudit(user.id, "mcp.oauth_disconnected", body.extensionId);
      return res.status(200).json({ success:true });
    }
    if (action === "remove") {
      if (!validId(body.extensionId)) return res.status(400).json({ error: "Extension ID tidak valid." });
      const ownerFilter = "user_id=eq." + encodeURIComponent(user.id) + "&extension_id=eq." + encodeURIComponent(body.extensionId);
      await supabaseTable("mcp_connections", ownerFilter, { method:"DELETE" });
      await supabaseTable("extension_oauth_transactions", ownerFilter, { method:"DELETE" });
      await supabaseTable("mcp_tool_approvals", ownerFilter, { method:"DELETE" });
      await supabaseTable("extension_installs", ownerFilter, { method:"DELETE" });
      await writeExtensionAudit(user.id, "extension.removed", body.extensionId);
      return res.status(200).json({ success: true });
    }
    return res.status(400).json({ error: "Action Extensions tidak dikenal." });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    return res.status(status).json({ error: status >= 500 ? "Extensions backend belum siap atau sedang bermasalah." : error.message });
  }
}

export { validateStoredExtension };
