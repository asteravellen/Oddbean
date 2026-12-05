import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import startOAuth from "../api/mcp-oauth-start.js";
import callbackOAuth from "../api/mcp-oauth-callback.js";
import { encryptSecret } from "../lib/supabase.js";

function json(value, status=200) {
  return new Response(JSON.stringify(value), { status, headers:{ "content-type":"application/json" } });
}
function responseRecorder() {
  return {
    code:200, body:null, redirectUrl:"",
    setHeader(){ return this; },
    status(code){ this.code=code; return this; },
    json(value){ this.body=value; return this; },
    redirect(code,url){ this.code=code; this.redirectUrl=typeof url==="undefined"?code:url; return this; },
    send(value){ this.body=value; return this; }
  };
}
function setEnv() {
  const names=["SUPABASE_URL","SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY","ODDBEAN_ENCRYPTION_KEY","ODDBEAN_APP_URL","ODDBEAN_ALLOWED_MCP_HOSTS","ODDBEAN_ALLOWED_OAUTH_HOSTS"];
  const old=Object.fromEntries(names.map(name=>[name,process.env[name]]));
  Object.assign(process.env,{
    SUPABASE_URL:"https://project.supabase.co",
    SUPABASE_ANON_KEY:"public-anon-key",
    SUPABASE_SERVICE_ROLE_KEY:"service-role-key",
    ODDBEAN_ENCRYPTION_KEY:"b".repeat(64),
    ODDBEAN_APP_URL:"https://oddbean.example",
    ODDBEAN_ALLOWED_MCP_HOSTS:"mcp.example.com",
    ODDBEAN_ALLOWED_OAUTH_HOSTS:"auth.example.com"
  });
  return ()=>names.forEach(name=>old[name]===undefined?delete process.env[name]:process.env[name]=old[name]);
}

test("starts MCP OAuth with metadata discovery, DCR, state, and PKCE S256", async()=>{
  const restore=setEnv();
  const originalFetch=globalThis.fetch;
  const calls=[];
  globalThis.fetch=async(input,options={})=>{
    const url=new URL(input); calls.push({url:url.toString(),method:options.method||"GET",body:options.body});
    if(url.pathname==="/auth/v1/user") return json({id:"user-1",email:"user@example.com"});
    if(url.pathname==="/rest/v1/rpc/consume_extension_rate_limit") return json(true);
    if(url.pathname==="/rest/v1/extension_installs" && url.searchParams.get("select")==="extension_id,manifest,source") return json([{extension_id:"my-mcp",manifest:{type:"mcp",name:"My MCP"},source:{url:"https://mcp.example.com/mcp"}}]);
    if(url.pathname==="/rest/v1/extension_installs" && url.searchParams.get("select")==="enabled,granted_permissions") return json([{enabled:true,granted_permissions:["mcp-tools"]}]);
    if(url.pathname==="/.well-known/oauth-protected-resource/mcp") return json({},404);
    if(url.pathname==="/.well-known/oauth-protected-resource") return json({resource:"https://mcp.example.com/mcp",authorization_servers:["https://auth.example.com"]});
    if(url.pathname==="/.well-known/oauth-authorization-server") return json({issuer:"https://auth.example.com",authorization_endpoint:"https://auth.example.com/authorize",token_endpoint:"https://auth.example.com/token",registration_endpoint:"https://auth.example.com/register",code_challenge_methods_supported:["S256"]});
    if(url.pathname==="/register") return json({client_id:"oddbean-client"});
    if(url.pathname==="/rest/v1/mcp_connections") return json([{id:"connection-1"}],201);
    if(url.pathname==="/rest/v1/extension_oauth_transactions") return new Response(null,{status:201});
    if(url.pathname==="/rest/v1/extension_audit_logs") return new Response(null,{status:201});
    return json({error:"unexpected request"},404);
  };
  try {
    const res=responseRecorder();
    await startOAuth({method:"POST",headers:{origin:"https://oddbean.example",host:"oddbean.example",authorization:"Bearer user-access-token"},body:{extensionId:"my-mcp",url:"https://mcp.example.com/mcp"}},res);
    assert.equal(res.code,200);
    const authorization=new URL(res.body.authorizationUrl);
    assert.equal(authorization.origin,"https://auth.example.com");
    assert.equal(authorization.pathname,"/authorize");
    assert.equal(authorization.searchParams.get("client_id"),"oddbean-client");
    assert.equal(authorization.searchParams.get("code_challenge_method"),"S256");
    assert.ok(authorization.searchParams.get("state"));
    assert.ok(authorization.searchParams.get("code_challenge"));
    assert.equal(authorization.searchParams.has("scope"),false);
    const oldTransactions = calls.findIndex(call=>call.url.includes("/rest/v1/extension_oauth_transactions") && call.method==="DELETE");
    const newTransaction = calls.findIndex(call=>call.url.includes("/rest/v1/extension_oauth_transactions") && call.method==="POST");
    assert.ok(oldTransactions >= 0 && newTransaction > oldTransactions, "older pending OAuth states are invalidated before a new one is stored");
    assert.equal(calls.some(call=>call.url.includes("service-role-key")),false);
  } finally { globalThis.fetch=originalFetch; restore(); }
});

test("MCP OAuth callback consumes state once and stores encrypted bearer tokens", async()=>{
  const restore=setEnv();
  const originalFetch=globalThis.fetch;
  const state="random-oauth-state";
  const stateHash=createHash("sha256").update(state).digest("hex");
  const tx={
    id:"tx-1",user_id:"user-1",connection_id:"connection-1",state_hash:stateHash,
    encrypted_code_verifier:encryptSecret({verifier:"pkce-verifier"}),
    redirect_uri:"https://oddbean.example/api/mcp-oauth-callback",
    token_endpoint:"https://auth.example.com/token",client_id:"oddbean-client",
    resource_url:"https://mcp.example.com/mcp",scopes:[],
    expires_at:new Date(Date.now()+60000).toISOString(),consumed_at:null
  };
  const calls=[];
  globalThis.fetch=async(input,options={})=>{
    const url=new URL(input); calls.push({url:url.toString(),method:options.method||"GET",body:options.body});
    if(url.pathname==="/rest/v1/extension_oauth_transactions" && (!options.method || options.method==="GET")) return json([tx]);
    if(url.pathname==="/rest/v1/extension_oauth_transactions" && options.method==="PATCH") return json([{id:"tx-1"}]);
    if(url.pathname==="/token") return json({access_token:"access-secret",refresh_token:"refresh-secret",token_type:"Bearer",expires_in:3600});
    if(url.pathname==="/rest/v1/mcp_connections" && options.method==="PATCH") return json([{id:"connection-1",user_id:"user-1"}]);
    if(url.pathname==="/rest/v1/extension_audit_logs") return new Response(null,{status:201});
    if(url.pathname==="/rest/v1/extension_oauth_transactions" && options.method==="DELETE") return new Response(null,{status:204});
    return json({error:"unexpected request"},404);
  };
  try {
    const res=responseRecorder();
    await callbackOAuth({method:"GET",query:{code:"auth-code",state}},res);
    assert.equal(res.code,302);
    assert.equal(res.redirectUrl,"https://oddbean.example/?mcp_oauth=connected");
    const tokenCall=calls.find(call=>call.url.endsWith("/token"));
    assert.ok(tokenCall);
    assert.match(String(tokenCall.body),/code_verifier=pkce-verifier/);
    const connectionUpdate=calls.find(call=>call.url.includes("/rest/v1/mcp_connections"));
    assert.ok(connectionUpdate);
    assert.match(connectionUpdate.url,/user_id=eq\.user-1/);
    assert.match(String(connectionUpdate.body),/encrypted_tokens/);
    assert.doesNotMatch(String(connectionUpdate.body),/access-secret|refresh-secret/);
  } finally { globalThis.fetch=originalFetch; restore(); }
});
