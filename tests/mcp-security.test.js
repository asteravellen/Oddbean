import test from "node:test";
import assert from "node:assert/strict";
import { validateMcpUrl } from "../api/extensions.js";
import { validateOAuthEndpoint } from "../lib/supabase.js";
import extensionsHandler from "../api/extensions.js";

test("MCP URL validation requires an exact HTTPS operator allowlist", () => {
  const previous = process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
  process.env.ODDBEAN_ALLOWED_MCP_HOSTS = "mcp.example.com,other.example.org";
  try {
    assert.equal(validateMcpUrl("https://mcp.example.com/mcp"), "https://mcp.example.com/mcp");
    assert.throws(() => validateMcpUrl("https://sub.mcp.example.com/mcp"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("http://mcp.example.com/mcp"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("https://mcp.example.com/private"), /belum diizinkan/);
    assert.throws(() => validateMcpUrl("https://mcp.example.com./mcp"), /trailing dot/);
    assert.throws(() => validateMcpUrl("https://127.0.0.1/mcp"), /belum diizinkan/);
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ALLOWED_MCP_HOSTS;
    else process.env.ODDBEAN_ALLOWED_MCP_HOSTS = previous;
  }
});

test("OAuth endpoints require exact operator-approved public HTTPS hosts", () => {
  const previous = process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS;
  process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS = "auth.example.com";
  try {
    assert.equal(validateOAuthEndpoint("https://auth.example.com/token"), "https://auth.example.com/token");
    assert.throws(() => validateOAuthEndpoint("https://evil.example.com/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("http://auth.example.com/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("https://127.0.0.1/token"), /belum diizinkan/);
    assert.throws(() => validateOAuthEndpoint("https://auth.example.com:8443/token"), /belum diizinkan/);
  } finally {
    if (previous === undefined) delete process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS;
    else process.env.ODDBEAN_ALLOWED_OAUTH_HOSTS = previous;
  }
});

test("MCP invocation is denied server-side without the explicit mcp-tools grant", async () => {
  const names = ["SUPABASE_URL","SUPABASE_ANON_KEY","SUPABASE_SERVICE_ROLE_KEY","ODDBEAN_ALLOWED_MCP_HOSTS"];
  const previous = Object.fromEntries(names.map(name => [name,process.env[name]]));
  const originalFetch = globalThis.fetch;
  Object.assign(process.env, {
    SUPABASE_URL:"https://project.supabase.co",
    SUPABASE_ANON_KEY:"public-anon-key",
    SUPABASE_SERVICE_ROLE_KEY:"service-role-key",
    ODDBEAN_ALLOWED_MCP_HOSTS:"mcp.example.com"
  });
  globalThis.fetch = async (input) => {
    const url = new URL(input);
    if (url.pathname === "/auth/v1/user") return new Response(JSON.stringify({id:"user-1"}),{status:200});
    if (url.pathname === "/rest/v1/rpc/consume_extension_rate_limit") return new Response("true",{status:200});
    if (url.pathname === "/rest/v1/extension_installs") return new Response(JSON.stringify([{
      manifest:{type:"mcp"},source:{url:"https://mcp.example.com/mcp"},enabled:true,granted_permissions:[]
    }]),{status:200});
    throw new Error("Unexpected outbound request: " + url.pathname);
  };
  const res = {
    code:200,body:null,
    setHeader(){return this;},
    status(code){this.code=code;return this;},
    json(body){this.body=body;return this;}
  };
  try {
    await extensionsHandler({
      method:"POST",
      headers:{origin:"https://oddbean.example",host:"oddbean.example",authorization:"Bearer user-token"},
      body:{action:"mcp-call",extensionId:"my-mcp",url:"https://mcp.example.com/mcp",toolName:"read",arguments:{}}
    },res);
    assert.equal(res.code,403);
    assert.match(res.body.error,/mcp-tools/);
  } finally {
    globalThis.fetch=originalFetch;
    names.forEach(name=>previous[name]===undefined?delete process.env[name]:process.env[name]=previous[name]);
  }
});
