import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

test("concurrent requests share one refresh-token rotation", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({
    access_token:"expired-access",
    refresh_token:"single-use-refresh",
    expires_at:Math.floor(Date.now()/1000)-10
  })]]);
  const localStorage = {
    getItem:key => store.get(key) ?? null,
    setItem:(key,value) => store.set(key,String(value)),
    removeItem:key => store.delete(key)
  };
  const sessionStorage = { getItem:() => null, setItem:() => {}, removeItem:() => {} };
  let refreshCalls = 0;
  let resolveRefresh;
  const refreshResponse = new Promise(resolve => { resolveRefresh = resolve; });
  const fetch = async url => {
    if (String(url) === "/api/auth-config") {
      return { ok:true, json:async()=>({ url:"https://project.supabase.co", anonKey:"public-test-key" }) };
    }
    if (String(url).includes("/auth/v1/token?grant_type=refresh_token")) {
      refreshCalls++;
      return refreshResponse;
    }
    throw new Error("Unexpected fetch: " + url);
  };
  const window = { location:{ search:"", href:"https://oddbean.example/" } };
  vm.runInNewContext(source, {
    window, localStorage, sessionStorage, fetch, URL, URLSearchParams,
    Date, JSON, Math, Promise, Uint8Array, TextEncoder,
    btoa:value=>Buffer.from(value,"binary").toString("base64")
  });

  const auth = window.OddbeanAuth;
  const first = auth.getAccessToken();
  const second = auth.getAccessToken();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(refreshCalls, 1);

  resolveRefresh({
    ok:true,
    json:async()=>({ access_token:"fresh-access", refresh_token:"rotated-refresh", expires_in:3600 })
  });
  assert.deepEqual(await Promise.all([first,second]), ["fresh-access","fresh-access"]);
  const saved = JSON.parse(store.get("oddbean.supabase.session.v1"));
  assert.equal(saved.refresh_token, "rotated-refresh");
});
