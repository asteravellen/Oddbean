import { enforceExtensionRateLimit, requireSupabaseUser, supabaseTable, writeExtensionAudit } from "../lib/supabase.js";

function sameOrigin(req) {
  const origin = req.headers?.origin;
  if (!origin) return;
  let parsed;
  try { parsed = new URL(origin); } catch { const error = new Error("Origin tidak valid."); error.status = 403; throw error; }
  if (parsed.origin === "null" || parsed.host.toLowerCase() !== String(req.headers?.host || "").toLowerCase()) {
    const error = new Error("Request lintas-origin ditolak."); error.status = 403; throw error;
  }
}

function validId(value) {
  return typeof value === "string" && /^[a-z0-9][a-z0-9._-]{1,79}$/.test(value);
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Content-Type-Options", "nosniff");
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
  try {
    sameOrigin(req);
    const user = await requireSupabaseUser(req);
    await enforceExtensionRateLimit(user.id, "extensions-data", 120, 60);
    const body = req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};
    const action = body.action;
    if (action === "list") {
      const rows = await supabaseTable("extension_installs", "select=id,extension_id,manifest,source,mcp_tools,enabled,granted_permissions,created_at,updated_at&user_id=eq." + encodeURIComponent(user.id) + "&order=created_at.desc");
      return res.status(200).json({ extensions: rows || [] });
    }
    if (action === "save") {
      const item = body.extension;
      const id = item?.manifest?.id;
      if (!validId(id) || !item.manifest || typeof item.manifest !== "object") return res.status(400).json({ error: "Manifest extension tidak valid." });
      const requested = Array.isArray(item.manifest.permissions) ? item.manifest.permissions.filter(value => typeof value === "string") : [];
      const granted = Array.isArray(item.grantedPermissions) ? [...new Set(item.grantedPermissions)].filter(value => requested.includes(value)) : [];
      const row = {
        user_id: user.id,
        extension_id: id,
        manifest: item.manifest,
        source: item.source && typeof item.source === "object" ? item.source : {},
        mcp_tools: Array.isArray(item.mcpTools) ? item.mcpTools.slice(0,50) : [],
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
      await supabaseTable("mcp_connections", "user_id=eq." + encodeURIComponent(user.id) + "&extension_id=eq." + encodeURIComponent(body.extensionId), { method:"PATCH", body:{ status:"revoked", encrypted_tokens:null, token_expires_at:null, granted_scopes:[] } });
      await writeExtensionAudit(user.id, "mcp.oauth_disconnected", body.extensionId);
      return res.status(200).json({ success:true });
    }
    if (action === "remove") {
      if (!validId(body.extensionId)) return res.status(400).json({ error: "Extension ID tidak valid." });
      await supabaseTable("extension_installs", "user_id=eq." + encodeURIComponent(user.id) + "&extension_id=eq." + encodeURIComponent(body.extensionId), { method: "DELETE" });
      await writeExtensionAudit(user.id, "extension.removed", body.extensionId);
      return res.status(200).json({ success: true });
    }
    return res.status(400).json({ error: "Action Extensions tidak dikenal." });
  } catch (error) {
    const status = Number.isInteger(error.status) ? error.status : 500;
    return res.status(status).json({ error: status >= 500 ? "Extensions backend belum siap atau sedang bermasalah." : error.message });
  }
}
