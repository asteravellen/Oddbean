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
  async function getAccessToken() {
    if (!session) session = read();
    if (!session?.access_token) return "";
    const expiresAt = Number(session.expires_at || 0);
    if (expiresAt && expiresAt * 1000 < Date.now() + 60000) {
      if (!session.refresh_token) { write(null); return ""; }
      try {
        const next = await authRequest("token?grant_type=refresh_token", { refresh_token:session.refresh_token });
        write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
      } catch { write(null); return ""; }
    }
    return session?.access_token || "";
  }
  async function signIn(email, password) {
    const next = await authRequest("token?grant_type=password", { email, password });
    write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
    return next.user || null;
  }
  async function signUp(email, password) {
    const next = await authRequest("signup", { email, password });
    if (next.access_token) write({ ...next, expires_at:Math.floor(Date.now()/1000) + Number(next.expires_in || 3600) });
    return next;
  }
  async function signOut() {
    const token = await getAccessToken();
    if (token) { try { await authRequest("logout", {}, token); } catch {} }
    write(null);
  }
  async function getUser() {
    const token = await getAccessToken();
    if (!token) return null;
    const cfg = await config();
    const response = await fetch(cfg.url + "/auth/v1/user", { headers:{ apikey:cfg.anonKey, Authorization:"Bearer " + token }, cache:"no-store" });
    if (!response.ok) { write(null); return null; }
    return response.json();
  }
  function onChange(listener) { listeners.add(listener); return () => listeners.delete(listener); }
  window.OddbeanAuth = { config, getAccessToken, getUser, signIn, signUp, signOut, onChange, isSignedIn:() => Boolean(session || read()) };
})();
