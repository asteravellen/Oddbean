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
  const window = { location:{ search:"", href:"https://oddbean.example/" }, addEventListener:()=>{} };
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


test("a late refresh response cannot overwrite a newer sign-in", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({
    access_token:"expired-access", refresh_token:"old-refresh",
    expires_at:Math.floor(Date.now()/1000)-10
  })]]);
  const localStorage = {
    getItem:key => store.get(key) ?? null,
    setItem:(key,value) => store.set(key,String(value)),
    removeItem:key => store.delete(key)
  };
  let resolveRefresh;
  const refreshResponse = new Promise(resolve => { resolveRefresh = resolve; });
  const fetch = async (url, options = {}) => {
    const target = String(url);
    if (target === "/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    if (target.includes("grant_type=refresh_token")) return refreshResponse;
    if (target.includes("grant_type=password")) return {
      ok:true,
      json:async()=>({access_token:"signed-in-access",refresh_token:"new-refresh",expires_in:3600,user:{id:"user-1"}})
    };
    throw new Error("Unexpected fetch: " + target);
  };
  const window = {location:{search:"",href:"https://oddbean.example/"},addEventListener:()=>{}};
  vm.runInNewContext(source, {
    window, localStorage, sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},
    fetch, URL, URLSearchParams, Date, JSON, Math, Promise, Uint8Array, TextEncoder,
    btoa:value=>Buffer.from(value,"binary").toString("base64")
  });
  const refresh = window.OddbeanAuth.getAccessToken();
  await new Promise(resolve=>setImmediate(resolve));
  await window.OddbeanAuth.signIn("user@example.com","password-123");
  resolveRefresh({ok:true,json:async()=>({access_token:"stale-refresh-access",refresh_token:"stale-refresh",expires_in:3600})});
  assert.equal(await refresh,"signed-in-access");
  const saved=JSON.parse(store.get("oddbean.supabase.session.v1"));
  assert.equal(saved.access_token,"signed-in-access");
  assert.equal(saved.refresh_token,"new-refresh");
});


test("a late sign-out response cannot clear a newer signed-in session", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({access_token:"old-access",refresh_token:"old-refresh",expires_at:Math.floor(Date.now()/1000)+3600})]]);
  const localStorage = {getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
  let resolveLogout;
  const logoutResponse = new Promise(resolve=>{resolveLogout=resolve;});
  const fetch = async (url) => {
    const target=String(url);
    if (target==="/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    if (target.includes("/auth/v1/logout")) return logoutResponse;
    if (target.includes("grant_type=password")) return {ok:true,json:async()=>({access_token:"new-access",refresh_token:"new-refresh",expires_in:3600,user:{id:"user-2"}})};
    throw new Error("Unexpected fetch: "+target);
  };
  const window={location:{search:"",href:"https://oddbean.example/"},addEventListener:()=>{}};
  vm.runInNewContext(source,{window,localStorage,sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},fetch,URL,URLSearchParams,Date,JSON,Math,Promise,Uint8Array,TextEncoder,btoa:value=>Buffer.from(value,"binary").toString("base64")});
  const signingOut=window.OddbeanAuth.signOut();
  await new Promise(resolve=>setImmediate(resolve));
  await window.OddbeanAuth.signIn("new@example.com","password-123");
  resolveLogout({ok:true,json:async()=>({})});
  await signingOut;
  const saved=JSON.parse(store.get("oddbean.supabase.session.v1"));
  assert.equal(saved.access_token,"new-access");
  assert.equal(saved.refresh_token,"new-refresh");
});

test("a stale user lookup cannot clear a newer signed-in session", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({access_token:"old-access",refresh_token:"old-refresh",expires_at:Math.floor(Date.now()/1000)+3600})]]);
  const localStorage = {getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
  let resolveUser;
  const userResponse = new Promise(resolve=>{resolveUser=resolve;});
  const fetch = async (url) => {
    const target=String(url);
    if (target==="/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    if (target.endsWith("/auth/v1/user")) return userResponse;
    if (target.includes("grant_type=password")) return {ok:true,json:async()=>({access_token:"new-access",refresh_token:"new-refresh",expires_in:3600,user:{id:"user-2"}})};
    throw new Error("Unexpected fetch: "+target);
  };
  const window={location:{search:"",href:"https://oddbean.example/"},addEventListener:()=>{}};
  vm.runInNewContext(source,{window,localStorage,sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},fetch,URL,URLSearchParams,Date,JSON,Math,Promise,Uint8Array,TextEncoder,btoa:value=>Buffer.from(value,"binary").toString("base64")});
  const lookup=window.OddbeanAuth.getUser();
  await new Promise(resolve=>setImmediate(resolve));
  await window.OddbeanAuth.signIn("new@example.com","password-123");
  resolveUser({ok:false,json:async()=>({})});
  assert.equal(await lookup,null);
  const saved=JSON.parse(store.get("oddbean.supabase.session.v1"));
  assert.equal(saved.access_token,"new-access");
  assert.equal(saved.refresh_token,"new-refresh");
});


test("a sign-in response started before a later sign-out cannot restore the session", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({access_token:"old-access",refresh_token:"old-refresh",expires_at:Math.floor(Date.now()/1000)+3600})]]);
  const localStorage = {getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
  let resolveSignIn;
  const signInResponse = new Promise(resolve=>{resolveSignIn=resolve;});
  const fetch = async (url) => {
    const target=String(url);
    if (target==="/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    if (target.includes("grant_type=password")) return signInResponse;
    if (target.includes("/auth/v1/logout")) return {ok:true,json:async()=>({})};
    throw new Error("Unexpected fetch: "+target);
  };
  const window={location:{search:"",href:"https://oddbean.example/"},addEventListener:()=>{}};
  vm.runInNewContext(source,{window,localStorage,sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},fetch,URL,URLSearchParams,Date,JSON,Math,Promise,Uint8Array,TextEncoder,btoa:value=>Buffer.from(value,"binary").toString("base64")});
  const pendingSignIn=window.OddbeanAuth.signIn("new@example.com","password-123");
  await new Promise(resolve=>setImmediate(resolve));
  await window.OddbeanAuth.signOut();
  resolveSignIn({ok:true,json:async()=>({access_token:"late-access",refresh_token:"late-refresh",expires_in:3600,user:{id:"user-2"}})});
  assert.equal(await pendingSignIn,null);
  assert.equal(store.has("oddbean.supabase.session.v1"),false);
});


test("auth session changes in another browser tab update the active session", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({access_token:"first-access",refresh_token:"first-refresh",expires_at:Math.floor(Date.now()/1000)+3600})]]);
  const localStorage = {getItem:key=>store.get(key)??null,setItem:(key,value)=>store.set(key,String(value)),removeItem:key=>store.delete(key)};
  let storageListener;
  const window={location:{search:"",href:"https://oddbean.example/"},addEventListener:(name,listener)=>{if(name==="storage")storageListener=listener;}};
  const fetch=async url=>{
    if(String(url)==="/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    throw new Error("Unexpected fetch: "+url);
  };
  vm.runInNewContext(source,{window,localStorage,sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},fetch,URL,URLSearchParams,Date,JSON,Math,Promise,Uint8Array,TextEncoder,btoa:value=>Buffer.from(value,"binary").toString("base64")});
  store.set("oddbean.supabase.session.v1",JSON.stringify({access_token:"second-access",refresh_token:"second-refresh",expires_at:Math.floor(Date.now()/1000)+3600,user:{id:"user-2"}}));
  storageListener({key:"oddbean.supabase.session.v1"});
  assert.equal(await window.OddbeanAuth.getAccessToken(),"second-access");
});


test("auth session changes in another tab update listeners and invalidate stale identity work", async () => {
  const source = fs.readFileSync(new URL("../auth.js", import.meta.url), "utf8");
  const store = new Map([["oddbean.supabase.session.v1", JSON.stringify({
    access_token:"tab-one-access", refresh_token:"tab-one-refresh", expires_at:Math.floor(Date.now()/1000)+3600
  })]]);
  const localStorage = {
    getItem:key => store.get(key) ?? null,
    setItem:(key,value) => store.set(key,String(value)),
    removeItem:key => store.delete(key)
  };
  let storageListener;
  const listeners = [];
  const window = {
    location:{search:"",href:"https://oddbean.example/"},
    addEventListener:(name,callback)=>{ if(name==="storage") storageListener=callback; }
  };
  const fetch = async url => {
    if (String(url)==="/api/auth-config") return {ok:true,json:async()=>({url:"https://project.supabase.co",anonKey:"public-test-key"})};
    if (String(url).includes("/auth/v1/user")) return {ok:true,json:async()=>({id:"old-user"})};
    throw new Error("Unexpected fetch: "+url);
  };
  vm.runInNewContext(source,{window,localStorage,sessionStorage:{getItem:()=>null,setItem:()=>{},removeItem:()=>{}},fetch,URL,URLSearchParams,Date,JSON,Math,Promise,Uint8Array,TextEncoder});
  window.OddbeanAuth.onChange(value=>listeners.push(value));
  const pendingUser = window.OddbeanAuth.getUser();
  store.set("oddbean.supabase.session.v1",JSON.stringify({access_token:"tab-two-access",refresh_token:"tab-two-refresh",expires_at:Math.floor(Date.now()/1000)+3600}));
  storageListener({key:"oddbean.supabase.session.v1"});
  assert.equal(listeners.length,1);
  assert.equal(listeners[0].access_token,"tab-two-access");
  assert.equal(await pendingUser,null);
  assert.equal(await window.OddbeanAuth.getAccessToken(),"tab-two-access");
});
