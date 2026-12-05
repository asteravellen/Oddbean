import { createHash } from "node:crypto";
import { decryptSecret, encryptSecret, supabaseTable, validateOAuthEndpoint, writeExtensionAudit } from "../lib/supabase.js";
import { readBoundedResponseText } from "../lib/http.js";

export default async function handler(req, res) {
  res.setHeader("Cache-Control","no-store");
  res.setHeader("Referrer-Policy","no-referrer");
  if (req.method !== "GET") return res.status(405).send("Method not allowed");
  const appUrl = process.env.ODDBEAN_APP_URL || "";
  const fail = message => res.redirect(302, appUrl + "/?mcp_oauth=error&reason=" + encodeURIComponent(message));
  try {
    const code = typeof req.query?.code === "string" ? req.query.code : "";
    const state = typeof req.query?.state === "string" ? req.query.state : "";
    if (!code || !state || code.length > 4096 || state.length > 256) return fail("invalid_response");
    const stateHash = createHash("sha256").update(state).digest("hex");
    const rows = await supabaseTable("extension_oauth_transactions","select=*&state_hash=eq."+encodeURIComponent(stateHash)+"&limit=1");
    const tx = rows?.[0];
    if (!tx || tx.consumed_at || new Date(tx.expires_at).getTime() < Date.now()) return fail("expired_or_replayed_state");
    const consumed = await supabaseTable("extension_oauth_transactions","id=eq."+encodeURIComponent(tx.id)+"&consumed_at=is.null",{method:"PATCH",returning:true,body:{consumed_at:new Date().toISOString()}});
    if (!consumed?.length) return fail("state_already_used");
    const { verifier } = decryptSecret(tx.encrypted_code_verifier);
    const form = new URLSearchParams({
      grant_type:"authorization_code", code, redirect_uri:tx.redirect_uri,
      client_id:tx.client_id, code_verifier:verifier, resource:tx.resource_url
    });
    const tokenResponse = await fetch(validateOAuthEndpoint(tx.token_endpoint),{
      method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded",Accept:"application/json"},
      body:form,redirect:"error",signal:AbortSignal.timeout(10000)
    });
    const tokenText = await readBoundedResponseText(tokenResponse, 64 * 1024, "Token response too large.");
    const tokens = JSON.parse(tokenText || "{}");
    if (!tokenResponse.ok || typeof tokens.access_token!=="string" || (tokens.token_type && String(tokens.token_type).toLowerCase() !== "bearer")) return fail("token_exchange_failed");
    const expiresAt = Date.now() + Math.max(0,Number(tokens.expires_in || 3600))*1000;
    const stored = {
      access_token:tokens.access_token,
      refresh_token:typeof tokens.refresh_token==="string" ? tokens.refresh_token : null,
      token_type:typeof tokens.token_type==="string" ? tokens.token_type : "Bearer",
      scope:typeof tokens.scope==="string" ? tokens.scope : (tx.scopes || []).join(" "),
      expires_at:expiresAt,
      token_endpoint:tx.token_endpoint,
      client_id:tx.client_id,
      resource_url:tx.resource_url
    };
    const saved = await supabaseTable("mcp_connections","id=eq."+encodeURIComponent(tx.connection_id)+"&user_id=eq."+encodeURIComponent(tx.user_id)+"&status=eq.pending",{
      method:"PATCH",
      returning:true,
      body:{status:"connected",encrypted_tokens:encryptSecret(stored),token_expires_at:new Date(expiresAt).toISOString(),granted_scopes:stored.scope.split(/\s+/).filter(Boolean)}
    });
    if (!saved?.length) throw new Error("MCP connection owner mismatch.");
    await writeExtensionAudit(tx.user_id,"mcp.oauth_connected",null,{ connection_id:tx.connection_id });
    await supabaseTable("extension_oauth_transactions","id=eq."+encodeURIComponent(tx.id),{method:"DELETE"});
    return res.redirect(302,appUrl+"/?mcp_oauth=connected");
  } catch {
    return fail("oauth_callback_failed");
  }
}
