(() => {
  "use strict";
  const KEY = "oddbean.supabase.session.v1";
  let configPromise;
  let session = null;
  const listeners = new Set();
  const read = () => {
    try { const value = JSON.parse(localStorage.getItem(KEY) || "null"); return value && typeof value.access_token === "string" ? value : null; }
    catch { return null; }
  };
  const write = value => {
    sessionVersion++;
    session = value;
    try { if (value) localStorage.setItem(KEY, JSON.stringify(value)); else localStorage.removeItem(KEY); } catch {}
    listeners.forEach(listener => { try { listener(value); } catch {} });
  };
  async function config() {
    if (!configPromise) configPromise = fetch("/api/auth-config", { cache:"no-store" }).then(async response => {
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Supabase Auth belum dikonfigurasi.");
      if (!/^https:\/\//.test(data.url || "") || typeof data.anonKey !== "string") throw new Error("Konfigurasi Supabase tidak valid.");
      return data;
    });
    return configPromise;
  }
  async function authRequest(path, body, token = "") {
    const cfg = await config();
    const response = await fetch(cfg.url + "/auth/v1/" + path, {
      method:"POST",
      headers:{ apikey:cfg.anonKey, "Content-Type":"application/json", ...(token ? { Authorization:"Bearer " + token } : {}) },
      body:JSON.stringify(body),
      cache:"no-store"
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.msg || data.message || data.error_description || data.error || "Supabase Auth request gagal.");
    return data;
  }
  let refreshPromise = null;
  let sessionVersion = 0;
  let identityVersion = 0;
  async function getAccessToken() {
    if (!session) session = read();
    if (!session?.access_token) return "";
    const expiresAt = Number(session.expires_at || 0);
    if (expiresAt && expiresAt * 1000 < Date.now() + 60000) {
      if (!session.refresh_token) { write(null); return ""; }
      if (!refreshPromise) {
        const refreshToken = session.refresh_token;
        refreshPromise = (async () => {
          try {
            const data = await authRequest("token?grant_type=refresh_token", { refresh_token:refreshToken });
            if (session?.refresh_token !== refreshToken) return session?.access_token || "";
            write({ ...data, expires_at:Math.floor(Date.now()/1000) + Number(data.expires_in || 3600) });
          } catch {
            if (session?.refresh_token === refreshToken) write(null);
          }
          return session?.access_token || "";
        })().finally(() => { refreshPromise = null; });
      }
      return refreshPromise;
    }
    return session?.access_token || "";
  }
  async function signIn(email, password) {
    const operation = ++identityVersion;
    const next = await authRequest("token?grant_type=password", { email, password });
    if (operation !== identityVersion) return null;
    write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
    return next.user || null;
  }
  async function signUp(email, password) {
    const operation = ++identityVersion;
    const next = await authRequest("signup", { email, password });
    if (operation !== identityVersion) return null;
    if (next.access_token) write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
    return next;
  }
  async function signInWithOAuth(provider) {
    identityVersion++;
    if (!["google", "discord", "github"].includes(provider)) throw new Error("Provider login tidak didukung.");
    const cfg = await config();
    if (!window.crypto?.subtle || !window.crypto?.getRandomValues) throw new Error("Browser ini belum mendukung login OAuth yang aman.");
    const bytes = new Uint8Array(48); crypto.getRandomValues(bytes);
    const verifier = Array.from(bytes, value => value.toString(16).padStart(2, "0")).join("");
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
    const challenge = btoa(String.fromCharCode(...new Uint8Array(digest))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
    const redirect = new URL(window.location.pathname, window.location.origin);
    redirect.searchParams.set("oddbean_auth", "callback");
    redirect.searchParams.set("open_extensions", "1");
    sessionStorage.setItem("oddbean.oauth.verifier", verifier);
    const url = new URL(cfg.url + "/auth/v1/authorize");
    url.searchParams.set("provider", provider);
    url.searchParams.set("redirect_to", redirect.toString());
    url.searchParams.set("code_challenge", challenge);
    url.searchParams.set("code_challenge_method", "s256");
    window.location.assign(url.toString());
  }
  async function handleOAuthCallback() {
    const params = new URLSearchParams(window.location.search);
    if (params.get("oddbean_auth") !== "callback") return false;
    const operation = ++identityVersion;
    const code = params.get("code");
    const verifier = sessionStorage.getItem("oddbean.oauth.verifier") || "";
    sessionStorage.removeItem("oddbean.oauth.verifier");
    try {
      if (!code || !verifier) throw new Error(params.get("error_description") || params.get("error") || "OAuth callback tidak lengkap. Coba login lagi.");
      const next = await authRequest("token?grant_type=pkce", { auth_code:code, code_verifier:verifier });
      if (operation !== identityVersion) throw new Error("Login dibatalkan karena sesi berubah.");
      if (!next.access_token) throw new Error("Provider tidak mengembalikan sesi login.");
      write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
      const clean = new URL(window.location.href);
      clean.searchParams.delete("oddbean_auth");
      clean.searchParams.delete("code");
      clean.searchParams.delete("error");
      clean.searchParams.delete("error_description");
      clean.searchParams.set("open_extensions", "1");
      window.location.replace(clean.pathname + clean.search + clean.hash);
    } catch (error) {
      const clean = new URL(window.location.href);
      ["oddbean_auth","code","error","error_description"].forEach(key => clean.searchParams.delete(key));
      clean.searchParams.set("oauth_error", error.message.slice(0, 180));
      window.location.replace(clean.pathname + clean.search + clean.hash);
    }
    return true;
  }
  async function signOut() {
    const operation = ++identityVersion;
    const token = await getAccessToken();
    if (operation !== identityVersion) return;
    const version = sessionVersion;
    if (token) { try { await authRequest("logout", {}, token); } catch {} }
    if (operation === identityVersion && sessionVersion === version && session?.access_token === token) write(null);
  }
  async function getUser() {
    const token = await getAccessToken();
    if (!token) return null;
    const version = sessionVersion;
    const cfg = await config();
    const response = await fetch(cfg.url + "/auth/v1/user", { headers:{ apikey:cfg.anonKey, Authorization:"Bearer " + token }, cache:"no-store" });
    if (sessionVersion !== version || session?.access_token !== token) return null;
    if (!response.ok) { write(null); return null; }
    return response.json();
  }
  window.addEventListener("storage", event => {
    if (event.key !== KEY) return;
    identityVersion++;
    sessionVersion++;
    session = read();
    listeners.forEach(listener => { try { listener(session); } catch {} });
  });
  function onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  window.addEventListener?.("storage", event => {
    if (event.key !== KEY) return;
    sessionVersion++;
    identityVersion++;
    session = read();
    listeners.forEach(listener => { try { listener(session); } catch {} });
  });
  const callbackPromise = handleOAuthCallback().catch(() => false);
  window.OddbeanAuth = { config, getAccessToken, getUser, signIn, signUp, signInWithOAuth, signOut, onChange, ready:() => callbackPromise, isSignedIn:() => Boolean(session || read()) };
})();
