(() => {
  "use strict";
  const STORE = "oddbean_extensions_v1";
  const OWNER_STORE = "oddbean_extensions_owner_v1";
  const $ = selector => document.querySelector(selector);
  const root = $("#extensionsContent");
  if (!root) return;
  const safeRead = () => {
    try {
      const value = JSON.parse(localStorage.getItem(STORE) || "[]");
      return Array.isArray(value) ? value.filter(item => item && item.manifest && typeof item.manifest.id === "string") : [];
    } catch { return []; }
  };
  let installed = safeRead();
  let mcpConnections = [];
  let activeTab = "directory";
  let selectedCategory = "All";
  let searchText = "";
  let updateNotice = "";
  const directory = [
    { manifest: { id:"clear-writing",name:"Clear Writing",version:"1.0.0",description:"A calm writing companion for clearer drafts and thoughtful edits.",type:"skill",developer:"Oddbean Garden",category:"Writing",permissions:[],skills:[],commands:[{id:"polish-draft",description:"Polish a draft",prompt:"Help me improve the clarity, structure, and tone of this draft while preserving my meaning:"}] }, skills:[{name:"clear-writing",description:"Writing guidance",instructions:"Help the user write clearly and naturally. Preserve their intent and voice. Prefer concise sentences, concrete wording, and useful structure. Ask before changing important meaning."}] },
    { manifest: { id:"research-map",name:"Research Map",version:"1.0.0",description:"Turn a broad topic into a structured research plan and source checklist.",type:"skill",developer:"Oddbean Garden",category:"Research",permissions:[],skills:[],commands:[{id:"research-plan",description:"Build a research plan",prompt:"Create a balanced research plan for this topic. Separate known facts, open questions, and sources to verify:"}] }, skills:[{name:"research-map",description:"Research planning",instructions:"Help organize research into clear questions, evidence needs, source quality checks, and a concise synthesis. Do not invent sources or claim that unverified information is confirmed."}] },
    { manifest: { id:"code-review-notes",name:"Code Review Notes",version:"1.0.0",description:"A review checklist for maintainability, edge cases, and regressions.",type:"skill",developer:"Oddbean Garden",category:"Development",permissions:[],skills:[],commands:[{id:"review-checklist",description:"Review code changes",prompt:"Review these code changes for correctness, maintainability, accessibility, security, and likely regressions. Prioritize concrete findings:"}] }, skills:[{name:"code-review-notes",description:"Code review guidance",instructions:"Review code systematically. Prioritize correctness, security boundaries, accessibility, error handling, and regressions. Distinguish confirmed defects from hypotheses. Never claim tests ran unless they did."}] }
  ];
  function saveLocal() {
    try { localStorage.setItem(STORE, JSON.stringify(installed)); return true; }
    catch { notify("Penyimpanan browser penuh. Hapus extension yang tidak dipakai lalu coba lagi."); return false; }
  }
  async function syncInstalled() {
    const auth = window.OddbeanAuth;
    if (!auth?.isSignedIn()) return;
    const user = await auth.getUser();
    if (!user?.id) return;
    let owner = "";
    try { owner = localStorage.getItem(OWNER_STORE) || ""; } catch {}
    if (owner && owner !== user.id) return;
    if (!owner) { try { localStorage.setItem(OWNER_STORE, user.id); } catch {} }
    const token = await auth.getAccessToken();
    if (!token) return;
    for (const item of installed) {
      const response = await fetch("/api/extensions-data", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ action:"save", extension:item }) });
      if (!response.ok) { notify("Sinkronisasi cloud gagal. Periksa koneksi akun Supabase."); break; }
    }
  }
  function persist() {
    if (!saveLocal()) return false;
    syncInstalled().catch(() => notify("Sinkronisasi cloud belum tersedia."));
    return true;
  }
  async function loadCloud() {
    const auth = window.OddbeanAuth;
    const user = await auth?.getUser?.();
    if (!user?.id) return;
    let owner = "";
    try { owner = localStorage.getItem(OWNER_STORE) || ""; } catch {}
    if (owner && owner !== user.id) { installed = []; saveLocal(); }
    try { localStorage.setItem(OWNER_STORE, user.id); } catch {}
    const token = await auth?.getAccessToken?.();
    if (!token) return;
    const response = await fetch("/api/extensions-data", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ action:"list" }) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Gagal memuat Extensions dari cloud.");
    const rows = Array.isArray(data.extensions) ? data.extensions : [];
    if (rows.length) {
      installed = rows.map(row => ({ manifest:row.manifest, source:row.source || {}, mcpTools:Array.isArray(row.mcp_tools) ? row.mcp_tools : [], enabled:row.enabled, grantedPermissions:row.granted_permissions || [], installedAt:new Date(row.created_at).getTime(), updatedAt:new Date(row.updated_at).getTime() }));
      saveLocal();
    } else if (installed.length) {
      await syncInstalled();
    }
    const connectionResponse = await fetch("/api/extensions-data", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ action:"connections" }) });
    const connectionData = await connectionResponse.json().catch(() => ({}));
    if (connectionResponse.ok) mcpConnections = Array.isArray(connectionData.connections) ? connectionData.connections : [];
  }
  function renderAuthGate() {
    root.replaceChildren();
    const panel = document.createElement("section"); panel.className = "extension-import extension-auth-gate";
    const brand = document.createElement("div"); brand.className = "auth-brand-mark"; brand.innerHTML = '<span aria-hidden="true">✿</span><span>ODDBEAN GARDEN</span>';
    const heading = document.createElement("h3"); heading.textContent = "Your workspace, connected.";
    const copy = document.createElement("p"); copy.textContent = "Sign in to sync your Extensions, permissions, and MCP connections across your Oddbean workspace.";
    const social = document.createElement("div"); social.className = "auth-social-list";
    const providers = [
      { id:"google", label:"Continue with Google", logo:'<svg viewBox="0 0 48 48" aria-hidden="true"><path fill="#4285F4" d="M43.6 24.5c0-1.4-.1-2.8-.4-4.1H24v7.8h11a9.4 9.4 0 0 1-4.1 6.2v5.1h6.6c3.9-3.6 6.1-8.9 6.1-15z"/><path fill="#34A853" d="M24 44c5.5 0 10.1-1.8 13.5-4.9l-6.6-5.1c-1.8 1.2-4.1 2-6.9 2-5.3 0-9.8-3.6-11.4-8.4H5.8v5.3A20 20 0 0 0 24 44z"/><path fill="#FBBC05" d="M12.6 27.6a12 12 0 0 1 0-7.2v-5.3H5.8a20 20 0 0 0 0 17.8z"/><path fill="#EA4335" d="M24 12c3 0 5.7 1 7.8 3.1l5.8-5.8C34.1 5.9 29.5 4 24 4A20 20 0 0 0 5.8 15.1l6.8 5.3C14.2 15.6 18.7 12 24 12z"/></svg>' },
      { id:"discord", label:"Continue with Discord", logo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#5865F2" d="M19.7 5.1A18.8 18.8 0 0 0 15 3.7l-.6 1.2a17.4 17.4 0 0 0-4.8 0L9 3.7a18.8 18.8 0 0 0-4.7 1.4C1.3 9.5.5 13.8.9 18a19 19 0 0 0 5.8 2.9l1.3-2.1-2-1 .5-.4c3.9 1.8 8.1 1.8 12 0l.5.4-2 1 1.3 2.1a19 19 0 0 0 5.8-2.9c.5-4.9-.8-9.1-4.4-12.9ZM8.8 15.1c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Zm6.4 0c-1.1 0-2-1-2-2.2s.9-2.2 2-2.2 2 1 2 2.2-.9 2.2-2 2.2Z"/></svg>' },
      { id:"github", label:"Continue with GitHub", logo:'<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 .9a11.1 11.1 0 0 0-3.5 21.6c.6.1.8-.3.8-.6v-2.1c-3.1.7-3.8-1.3-3.8-1.3-.5-1.3-1.2-1.6-1.2-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.1 1.7 1.1 1 1.7 2.5 1.2 3.1.9.1-.7.4-1.2.7-1.5-2.5-.3-5.1-1.2-5.1-5.5 0-1.2.4-2.1 1.1-2.9-.1-.3-.5-1.4.1-2.9 0 0 .9-.3 3 1.1a10.4 10.4 0 0 1 5.5 0c2.1-1.4 3-1.1 3-1.1.6 1.5.2 2.6.1 2.9.7.8 1.1 1.7 1.1 2.9 0 4.3-2.6 5.2-5.1 5.5.4.3.8 1 .8 2v3c0 .3.2.7.8.6A11.1 11.1 0 0 0 12 .9Z"/></svg>' }
    ];
    providers.forEach(provider => {
      const button = document.createElement("button"); button.type = "button"; button.className = "auth-social-button auth-social-" + provider.id;
      button.innerHTML = provider.logo + "<span>" + provider.label + "</span>";
      button.addEventListener("click", async () => {
        social.querySelectorAll("button").forEach(item => item.disabled = true);
        status.textContent = "Connecting to " + provider.id + "…";
        try { await window.OddbeanAuth.signInWithOAuth(provider.id); }
        catch (error) { status.textContent = error.message; social.querySelectorAll("button").forEach(item => item.disabled = false); }
      });
      social.append(button);
    });
    const divider = document.createElement("div"); divider.className = "auth-divider"; divider.innerHTML = "<span></span><b>OR EMAIL</b><span></span>";
    const email = document.createElement("input"); email.type = "email"; email.autocomplete = "email"; email.placeholder = "Email";
    const password = document.createElement("input"); password.type = "password"; password.autocomplete = "current-password"; password.placeholder = "Password";
    const status = document.createElement("p"); status.className = "extension-note"; status.setAttribute("role","status");
    const oauthError = new URLSearchParams(window.location.search).get("oauth_error");
    if (oauthError) { status.textContent = oauthError; const clean = new URL(window.location.href); clean.searchParams.delete("oauth_error"); history.replaceState({}, "", clean.pathname + clean.search); }
    const signIn = document.createElement("button"); signIn.type = "button"; signIn.className = "primary"; signIn.textContent = "Sign in";
    const signUp = document.createElement("button"); signUp.type = "button"; signUp.className = "secondary"; signUp.textContent = "Create account";
    async function submit(mode) {
      if (!email.value.trim() || password.value.length < 8) { status.textContent = "Masukkan email dan password minimal 8 karakter."; return; }
      signIn.disabled = signUp.disabled = true; status.textContent = "Connecting…";
      try {
        if (mode === "signup") {
          const result = await window.OddbeanAuth.signUp(email.value.trim(), password.value);
          if (!window.OddbeanAuth.isSignedIn()) { status.textContent = result.user?.identities?.length === 0 ? "Akun sudah terdaftar. Coba sign in." : "Cek email untuk konfirmasi akun, lalu sign in."; return; }
        } else await window.OddbeanAuth.signIn(email.value.trim(), password.value);
        await loadCloud(); activeTab = "installed"; render();
        notify("Akun Oddbean berhasil terhubung.");
      } catch (error) { status.textContent = error.message; }
      finally { signIn.disabled = signUp.disabled = false; }
    }
    signIn.addEventListener("click", () => submit("signin"));
    signUp.addEventListener("click", () => submit("signup"));
    panel.append(brand, heading, copy, social, divider, email, password, signIn, signUp, status);
    root.append(panel);
  }
  function renderAccountBar() {
    const bar = document.createElement("div"); bar.className = "extension-account-bar";
    const label = document.createElement("span"); label.textContent = "Cloud sync enabled";
    const signOut = document.createElement("button"); signOut.type = "button"; signOut.className = "secondary"; signOut.textContent = "Sign out";
    signOut.addEventListener("click", async () => { await window.OddbeanAuth.signOut(); renderAuthGate(); notify("Kamu sudah sign out."); });
    bar.append(label, signOut); root.append(bar);
  }
  function notify(message) {
    const toast = $("#toast");
    if (toast) { toast.textContent = message; toast.classList.add("show"); clearTimeout(notify.timer); notify.timer = setTimeout(() => toast.classList.remove("show"), 2800); }
  }
  function escapeText(value) { return String(value || "").slice(0, 12000); }
  function slug(value) { return String(value || "").toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 63); }
  function install(item, grantedPermissions = []) {
    const existing = installed.findIndex(entry => entry.manifest.id === item.manifest.id);
    const previous = existing >= 0 ? installed[existing] : null;
    const requested = Array.isArray(item.manifest.permissions) ? item.manifest.permissions : [];
    const grants = [...new Set(grantedPermissions)].filter(permission => requested.includes(permission));
    const record = { ...item, enabled: item.manifest.type === "mcp" ? false : item.enabled !== false, grantedPermissions: grants, installedAt: previous?.installedAt || Date.now(), updatedAt: Date.now() };
    if (existing >= 0) installed[existing] = record; else installed.push(record);
    if (!persist()) { if (existing >= 0) installed[existing] = previous; else installed.pop(); return false; }
    render();
    return true;
  }
  function requestInstall(item, successMessage) {
    const requested = Array.isArray(item.manifest.permissions) ? item.manifest.permissions : [];
    const explanation = requested.length
      ? "Extension: " + item.manifest.name + "\\n\\nIzin yang diminta:\\n• " + requested.join("\\n• ") + "\\n\\nPilih OK untuk menyetujui seluruh izin yang diminta, atau Cancel untuk memasang tanpa izin tersebut. Izin dapat diubah lagi dari Details."
      : "Extension ini tidak meminta izin tambahan. Lanjutkan pemasangan?";
    const approved = confirm(explanation);
    if (install(item, approved ? requested : [])) {
      notify(successMessage || (approved ? "Extension dipasang dan izin disetujui." : "Extension dipasang tanpa izin tambahan."));
      activeTab = "installed";
      render();
    }
  }
  function card(item, isInstalled, updateAvailable = false) {
    const article = document.createElement("article");
    article.className = "extension-card";
    const head = document.createElement("div"); head.className = "extension-card-head";
    const titleWrap = document.createElement("div");
    const title = document.createElement("h3"); title.textContent = item.manifest.name;
    const meta = document.createElement("small"); meta.textContent = item.manifest.developer + " · v" + item.manifest.version + " · " + item.manifest.type.toUpperCase();
    titleWrap.append(title, meta);
    const status = document.createElement("span"); status.className = "extension-status" + (isInstalled && item.enabled && item.manifest.type !== "mcp" ? " is-enabled" : ""); status.textContent = isInstalled ? (item.manifest.type === "mcp" ? "Discovered" : (item.enabled ? "Enabled" : "Disabled")) : "Directory";
    head.append(titleWrap, status);
    const desc = document.createElement("p"); desc.textContent = item.manifest.description;
    const tags = document.createElement("div"); tags.className = "extension-tags";
    [item.manifest.category, ...(item.manifest.permissions || []).map(value => "Permission: " + value)].forEach(label => { const tag = document.createElement("span"); tag.textContent = label; tags.append(tag); });
    const actions = document.createElement("div"); actions.className = "extension-actions";
    const button = (label, className, handler) => { const b = document.createElement("button"); b.type = "button"; b.className = className; b.textContent = label; b.addEventListener("click", handler); actions.append(b); return b; };
    if (!isInstalled) button("Install", "primary", () => requestInstall(item, item.manifest.name + " berhasil diinstal."));
    else {
      button(item.enabled ? "Disable" : "Enable", "secondary", () => { item.enabled = !item.enabled; persist(); render(); notify(item.enabled ? "Extension diaktifkan." : "Extension dinonaktifkan."); });
      button("Details", "secondary", () => showDetails(item));
      if (item.source?.type === "github") button(item.updateAvailable ? "Update available · Update" : "Check updates", item.updateAvailable ? "primary" : "secondary", () => checkOneUpdate(item, true));
      if (item.manifest.type === "mcp") { const note = document.createElement("small"); note.className = "extension-note"; note.textContent = item.enabled ? "Tools require manual arguments and confirmation for every call." : "Disabled · tools cannot be called."; actions.append(note); }
      button("Uninstall", "danger-quiet", async () => {
        if (!confirm("Uninstall " + item.manifest.name + "?")) return;
        const uninstallButton = actions.querySelector(".danger-quiet");
        if (uninstallButton) uninstallButton.disabled = true;
        try {
          const token = await window.OddbeanAuth?.getAccessToken?.();
          if (token) {
            const response = await fetch("/api/extensions-data", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ action:"remove", extensionId:item.manifest.id }) });
            if (!response.ok) throw new Error("Gagal menghapus data extension dari cloud. Coba lagi.");
            mcpConnections = mcpConnections.filter(entry => entry.extension_id !== item.manifest.id);
          }
          installed = installed.filter(entry => entry.manifest.id !== item.manifest.id);
          if (!persist()) throw new Error("Extension tidak dapat dihapus dari penyimpanan lokal.");
          render(); notify("Extension dan data koneksi terkait dihapus.");
        } catch (error) {
          if (uninstallButton) uninstallButton.disabled = false;
          notify(error.message || "Gagal menghapus extension.");
        }
      });
    }
    article.append(head, desc, tags, actions);
    if (isInstalled && item.enabled && item.manifest.type !== "mcp" && item.manifest.commands?.length) {
      const commands = document.createElement("div"); commands.className = "extension-commands";
      item.manifest.commands.forEach(command => {
        const b = document.createElement("button"); b.type = "button"; b.textContent = "＋ " + command.description;
        b.addEventListener("click", () => { const prompt = $("#prompt"); if (!prompt) return; prompt.value = command.prompt; prompt.dispatchEvent(new Event("input", { bubbles: true })); prompt.focus(); close(); });
        commands.append(b);
      });
      article.append(commands);
    }
    return article;
  }
  function showDetails(item) {
    const details = $("#extensionDetails");
    details.replaceChildren();
    const title = document.createElement("h3"); title.textContent = item.manifest.name + " · " + item.manifest.version;
    const desc = document.createElement("p"); desc.textContent = item.manifest.description;
    const permissions = document.createElement("p"); permissions.textContent = "Requested permissions: " + ((item.manifest.permissions || []).join(", ") || "None");
    const grants = document.createElement("div"); grants.className = "extension-permission-manager";
    const grantTitle = document.createElement("b"); grantTitle.textContent = "Permission manager";
    const grantHint = document.createElement("p"); grantHint.textContent = "Persetujuan pemasangan terpisah dari izin akun OAuth. Izin MCP tools hanya mengizinkan permintaan tool; setiap tindakan tetap meminta konfirmasi.";
    grants.append(grantTitle, grantHint);
    const requested = Array.isArray(item.manifest.permissions) ? item.manifest.permissions : [];
    const currentGrants = new Set(Array.isArray(item.grantedPermissions) ? item.grantedPermissions : []);
    if (!requested.length) { const none = document.createElement("p"); none.textContent = "Extension ini tidak meminta permission tambahan."; grants.append(none); }
    requested.forEach(permission => {
      const label = document.createElement("label"); label.className = "extension-permission-row";
      const checkbox = document.createElement("input"); checkbox.type = "checkbox"; checkbox.checked = currentGrants.has(permission);
      checkbox.addEventListener("change", () => {
        const next = new Set(Array.isArray(item.grantedPermissions) ? item.grantedPermissions : []);
        if (checkbox.checked) next.add(permission); else next.delete(permission);
        item.grantedPermissions = [...next];
      });
      const text = document.createElement("span"); text.textContent = permission;
      label.append(checkbox, text); grants.append(label);
    });
    const saveGrants = document.createElement("button"); saveGrants.type = "button"; saveGrants.className = "secondary"; saveGrants.textContent = "Save permissions";
    saveGrants.addEventListener("click", () => {
      item.grantedPermissions = [...grants.querySelectorAll("input[type=checkbox]")].filter(input => input.checked).map(input => input.parentElement.querySelector("span").textContent);
      if (persist()) { notify("Permission berhasil diperbarui."); showDetails(item); }
    });
    grants.append(saveGrants);
    const source = document.createElement("p"); source.textContent = item.source?.url ? "Source: " + item.source.url + " · ref " + item.source.ref : "Source: Custom / local directory";
    details.append(title, desc, permissions, grants, source);
    if (item.manifest.type === "mcp" && item.source?.url) {
      const connection = mcpConnections.find(entry => entry.extension_id === item.manifest.id);
      const status = document.createElement("p"); status.className = "extension-note";
      status.textContent = "OAuth connection: " + (["reauth_required","error"].includes(connection?.status) ? "reauthentication required — reconnect to continue" : connection?.status || "not connected");
      const connect = document.createElement("button"); connect.type = "button"; connect.className = "primary"; connect.textContent = connection?.status === "connected" || ["reauth_required","error"].includes(connection?.status) ? "Reconnect OAuth" : "Connect with OAuth";
      connect.addEventListener("click", async () => {
        connect.disabled = true; connect.textContent = "Preparing secure connection…";
        try {
          const token = await window.OddbeanAuth.getAccessToken();
          const response = await fetch("/api/mcp-oauth-start", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ extensionId:item.manifest.id, url:item.source.url }) });
          const data = await response.json().catch(() => ({}));
          if (!response.ok || !data.authorizationUrl) throw new Error(data.error || "OAuth could not be started.");
          window.location.assign(data.authorizationUrl);
        } catch (error) { notify(error.message); connect.disabled = false; connect.textContent = "Connect with OAuth"; }
      });
      const refresh = document.createElement("button"); refresh.type = "button"; refresh.className = "secondary"; refresh.textContent = "Refresh MCP tools";
      refresh.addEventListener("click", async () => {
        refresh.disabled = true;
        try {
          const result = await post({ action:"mcp-discover", url:item.source.url, extensionId:item.manifest.id });
          item.mcpTools = result.tools || []; item.mcpOAuthRequired = Boolean(result.requiresOAuth); persist(); showDetails(item);
          notify("MCP tools diperbarui.");
        } catch (error) { notify(error.message); }
        finally { refresh.disabled = false; }
      });
      details.append(status, connect, refresh);
      if (connection?.status === "connected" || connection?.status === "reauth_required") {
        const disconnect = document.createElement("button"); disconnect.type = "button"; disconnect.className = "danger-quiet"; disconnect.textContent = "Remove saved token";
        disconnect.addEventListener("click", async () => {
          if (!confirm("Remove the saved OAuth token from Oddbean for " + item.manifest.name + "? The provider may keep it active until it expires or is revoked there.")) return;
          const token = await window.OddbeanAuth.getAccessToken();
          const response = await fetch("/api/extensions-data", { method:"POST", headers:{ "Content-Type":"application/json", Authorization:"Bearer " + token }, body:JSON.stringify({ action:"disconnect", extensionId:item.manifest.id }) });
          if (!response.ok) { notify("Gagal mencabut koneksi OAuth."); return; }
          mcpConnections = mcpConnections.map(entry => entry.extension_id === item.manifest.id ? { ...entry, status:"disconnected" } : entry);
          showDetails(item); notify("Koneksi OAuth dicabut.");
        });
        details.append(disconnect);
      }
    }
    (item.skills || []).forEach(skill => { const label = document.createElement("b"); label.textContent = "Skill · " + skill.name; const body = document.createElement("pre"); body.textContent = escapeText(skill.instructions); details.append(label, body); });
    (item.mcpTools || []).forEach(tool => {
      const section = document.createElement("section"); section.className = "extension-tool";
      const label = document.createElement("b"); label.textContent = "MCP tool · " + tool.name;
      const body = document.createElement("p"); body.textContent = tool.description || "No description";
      const schema = document.createElement("pre"); schema.textContent = "Input schema: " + JSON.stringify(tool.inputSchema || {}, null, 2).slice(0, 5000);
      section.append(label, body, schema);
      if (item.enabled && item.source?.type === "mcp" && (item.grantedPermissions || []).includes("mcp-tools")) {
        const run = document.createElement("button"); run.type = "button"; run.className = "secondary"; run.textContent = "Run tool";
        const output = document.createElement("pre"); output.hidden = true;
        run.addEventListener("click", async () => {
          const raw = window.prompt("Arguments JSON untuk " + tool.name + ":", "{}");
          if (raw === null) return;
          let args;
          try { args = JSON.parse(raw); } catch { notify("Arguments harus JSON yang valid."); return; }
          if (!args || typeof args !== "object" || Array.isArray(args)) { notify("Arguments harus berupa object JSON."); return; }
          const preview = JSON.stringify(args);
          if (!confirm("Jalankan MCP tool " + tool.name + " pada " + item.manifest.name + "?\n\nArguments: " + preview.slice(0, 1200) + "\n\nPersetujuan ini berlaku sekali, untuk argumen persis ini, dan kedaluwarsa dalam 90 detik.")) return;
          run.disabled = true; run.textContent = "Approving…";
          try {
            const approval = await post({ action:"mcp-approve", url:item.source.url, extensionId:item.manifest.id, toolName:tool.name, arguments:args });
            run.textContent = "Running…";
            const result = await post({ action:"mcp-call", url:item.source.url, extensionId:item.manifest.id, toolName:tool.name, arguments:args, approvalToken:approval.approvalToken });
            output.hidden = false; output.textContent = JSON.stringify(result, null, 2).slice(0, 12000);
            notify(result.isError ? "MCP tool mengembalikan error." : "MCP tool selesai.");
          } catch (error) { output.hidden = false; output.textContent = error.message; notify("MCP tool gagal."); }
          finally { run.disabled = false; run.textContent = "Run tool"; }
        });
        section.append(run, output);
      } else if (!item.enabled) {
        const note = document.createElement("small"); note.textContent = "Aktifkan extension untuk menjalankan tool."; section.append(note);
      } else if (item.source?.type === "mcp") {
        const note = document.createElement("small"); note.textContent = "Izin mcp-tools belum diberikan. Buka Permission manager untuk menyetujuinya."; section.append(note);
      }
      details.append(section);
    });
    details.hidden = false;
    details.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }
  function render() {
    root.replaceChildren();
    if (!window.OddbeanAuth?.isSignedIn()) { renderAuthGate(); return; }
    renderAccountBar();
    const detailPanel = $("#extensionDetails");
    if (detailPanel) { detailPanel.hidden = true; detailPanel.replaceChildren(); }
    const tabs = document.createElement("div"); tabs.className = "extension-tabs";
    [["directory","Discover"],["installed","Installed"],["create","Create"]].forEach(([id,label]) => { const b = document.createElement("button"); b.type = "button"; b.className = activeTab === id ? "active" : ""; b.textContent = label; b.addEventListener("click", () => { activeTab = id; render(); }); tabs.append(b); });
    root.append(tabs);
    if (activeTab === "create") { renderCreate(); return; }
    if (activeTab === "installed") {
      const intro = document.createElement("p"); intro.className = "extension-intro"; intro.textContent = installed.length + " installed · Skills are prompt guidance only; imported code is never executed."; root.append(intro);
      installed.forEach(item => root.append(card(item, true, Boolean(item.updateAvailable))));
      if (!installed.length) { const empty = document.createElement("p"); empty.className = "empty-history"; empty.textContent = "Belum ada extension. Jelajahi directory atau import dari GitHub."; root.append(empty); }
    } else {
      const tools = document.createElement("div"); tools.className = "extension-directory-tools";
      const search = document.createElement("input"); search.type = "search"; search.placeholder = "Search extensions"; search.value = searchText; search.addEventListener("input", () => { searchText = search.value; renderDirectoryList(); });
      const category = document.createElement("select"); ["All","Writing","Research","Development"].forEach(value => { const option = document.createElement("option"); option.value = value; option.textContent = value; category.append(option); }); category.value = selectedCategory; category.addEventListener("change", () => { selectedCategory = category.value; renderDirectoryList(); });
      tools.append(search, category); root.append(tools);
      const list = document.createElement("div"); list.id = "extensionDirectoryList"; list.className = "extension-list"; root.append(list);
      renderDirectoryList();
      const importBox = document.createElement("section"); importBox.className = "extension-import";
      const heading = document.createElement("h3"); heading.textContent = "Import from GitHub";
      const url = document.createElement("input"); url.id = "extensionGithubUrl"; url.type = "url"; url.placeholder = "https://github.com/owner/repository";
      const ref = document.createElement("input"); ref.id = "extensionGithubRef"; ref.placeholder = "Branch or release tag (default: main)";
      const importButton = document.createElement("button"); importButton.className = "primary"; importButton.textContent = "Inspect & import";
      importButton.addEventListener("click", () => importGithub(url.value, ref.value, importButton));
      const help = document.createElement("p"); help.textContent = "Oddbean reads .oddbean/extension.json and the SKILL.md files it references. Repository code is never executed.";
      importBox.append(heading, url, ref, importButton, help); root.append(importBox);
      const mcpBox = document.createElement("section"); mcpBox.className = "extension-import";
      const mcpHeading = document.createElement("h3"); mcpHeading.textContent = "Connect an MCP server";
      const mcpUrl = document.createElement("input"); mcpUrl.id = "extensionMcpUrl"; mcpUrl.type = "url"; mcpUrl.placeholder = "https://mcp.example.com/mcp";
      const mcpButton = document.createElement("button"); mcpButton.className = "secondary"; mcpButton.textContent = "Discover tools";
      mcpButton.addEventListener("click", () => discoverMcp(mcpUrl.value, mcpButton));
      const mcpHelp = document.createElement("p"); mcpHelp.textContent = "MCP and OAuth hosts must be explicitly approved by the instance operator. Account access is connected separately from install permissions.";
      mcpBox.append(mcpHeading, mcpUrl, mcpButton, mcpHelp); root.append(mcpBox);
    }
  }
  function renderDirectoryList() {
    const list = $("#extensionDirectoryList"); if (!list) return;
    list.replaceChildren();
    const matches = directory.filter(item => (selectedCategory === "All" || item.manifest.category === selectedCategory) && (item.manifest.name + " " + item.manifest.description + " " + item.manifest.category).toLowerCase().includes(searchText.toLowerCase()));
    matches.forEach(item => list.append(card(item, installed.some(entry => entry.manifest.id === item.manifest.id))));
    if (!matches.length) { const empty = document.createElement("p"); empty.className = "empty-history"; empty.textContent = "Tidak ada extension yang cocok."; list.append(empty); }
  }
  function renderCreate() {
    const box = document.createElement("section"); box.className = "extension-import";
    const heading = document.createElement("h3"); heading.textContent = "Create a custom skill";
    const name = document.createElement("input"); name.placeholder = "Extension name";
    const description = document.createElement("input"); description.placeholder = "What does it help with?";
    const instructions = document.createElement("textarea"); instructions.rows = 7; instructions.placeholder = "Write the instructions Oddbean should use when this skill is enabled.";
    const commandName = document.createElement("input"); commandName.placeholder = "Optional command name (e.g. outline)";
    const commandPrompt = document.createElement("textarea"); commandPrompt.rows = 3; commandPrompt.placeholder = "Optional command prompt template";
    const save = document.createElement("button"); save.className = "primary"; save.textContent = "Create & install";
    save.addEventListener("click", () => {
      const title = name.value.trim(), summary = description.value.trim(), body = instructions.value.trim();
      const id = slug(title);
      if (!id || !summary || !body || body.length > 12000) { notify("Isi nama, deskripsi, dan instruksi (maks. 12.000 karakter)."); return; }
      const commandId = slug(commandName.value);
      const commands = commandName.value.trim() && commandPrompt.value.trim() ? [{ id: commandId, description: commandName.value.trim().slice(0, 100), prompt: commandPrompt.value.trim().slice(0, 4000) }] : [];
      if (commandName.value.trim() && (!commandId || !commandPrompt.value.trim())) { notify("Lengkapi nama dan template command."); return; }
      const item = { manifest: { schemaVersion:1,id,name:title.slice(0,80),version:"1.0.0",description:summary.slice(0,500),type:"skill",developer:"You",category:"Custom",permissions:[],skills:[],commands }, skills:[{ name:id,description:summary,instructions:body }], source:{type:"custom"} };
      requestInstall(item, "Custom skill berhasil dibuat.");
    });
    box.append(heading, name, description, instructions, commandName, commandPrompt, save);
    root.append(box);
  }
  async function post(payload) {
    const token = await window.OddbeanAuth?.getAccessToken?.();
    const response = await fetch("/api/extensions", { method:"POST", headers:{ "Content-Type":"application/json", ...(token ? { Authorization:"Bearer " + token } : {}) }, body:JSON.stringify(payload) });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.error || "Extension request gagal.");
    return data;
  }
  async function importGithub(repositoryUrl, selectedRef, button) {
    if (!repositoryUrl.trim()) { notify("Masukkan URL repository GitHub."); return; }
    button.disabled = true; button.textContent = "Inspecting…";
    try {
      const item = await post({ action:"github-import", repositoryUrl:repositoryUrl.trim(), ref:selectedRef.trim() });
      requestInstall(item, item.manifest.name + " berhasil diimpor dan diinstal.");
    } catch (error) { notify(error.message); }
    finally { button.disabled = false; button.textContent = "Inspect & import"; }
  }
  async function discoverMcp(url, button) {
    if (!url.trim()) { notify("Masukkan URL MCP server."); return; }
    button.disabled = true; button.textContent = "Connecting…";
    try {
      const result = await post({ action:"mcp-discover", url:url.trim() });
      const id = slug(result.server.name) || "mcp-server";
      const existing = installed.find(item => item.manifest.id === id);
      if (existing && !confirm("MCP server sudah ada. Perbarui metadata tools?")) return;
      const item = { manifest:{ schemaVersion:1,id,name:result.server.name,version:result.server.version || "0.0.0",description:"MCP server · " + result.server.url,type:"mcp",developer:"Remote MCP server",category:"Integrations",permissions:["mcp-tools"],skills:[],commands:[] },skills:[],mcpTools:result.tools,mcpOAuthRequired:Boolean(result.requiresOAuth),source:{type:"mcp",url:result.server.url,protocolVersion:result.server.protocolVersion} };
      requestInstall(item, result.tools.length + " MCP tools ditemukan. Server dipasang dalam keadaan nonaktif.");
    } catch (error) { notify(error.message); }
    finally { button.disabled = false; button.textContent = "Discover tools"; }
  }
  async function checkOneUpdate(item, force = false) {
    if (!item.source?.url || item.source.type !== "github") return;
    try {
      const latest = await post({ action:"github-import", repositoryUrl:item.source.url, ref:item.source.ref || "main" });
      if (latest.manifest.version !== item.manifest.version) {
        if (force && confirm("Update " + item.manifest.name + " dari " + item.manifest.version + " ke " + latest.manifest.version + "?")) {
          latest.enabled = item.enabled; install(latest); notify("Extension berhasil diperbarui.");
        } else { item.updateAvailable = latest.manifest.version; persist(); render(); }
      } else { delete item.updateAvailable; persist(); render(); if (force) notify("Extension sudah versi terbaru."); }
    } catch (error) { if (force) notify("Update check gagal: " + error.message); }
  }
  async function checkUpdates() {
    const remote = installed.filter(item => item.source?.type === "github");
    for (const item of remote.slice(0, 5)) await checkOneUpdate(item, false);
  }
  function close() {
    $("#overlay")?.classList.remove("show");
    $("#extensionManager")?.classList.remove("show");
  }
  async function open() {
    activeTab = "directory";
    $("#overlay")?.classList.add("show");
    $("#extensionManager")?.classList.add("show");
    if (window.OddbeanAuth?.isSignedIn()) {
      try { await loadCloud(); } catch (error) { notify(error.message); }
    }
    render();
    const query = new URLSearchParams(window.location.search);
    if (query.get("mcp_oauth") === "connected") notify("MCP OAuth connected. Refresh tools to load available actions.");
    if (query.has("mcp_oauth")) { query.delete("mcp_oauth"); query.delete("reason"); history.replaceState({}, "", window.location.pathname + (query.toString() ? "?" + query : "")); }
    checkUpdates();
  }
  function getInstructions() {
    return installed.filter(item => item.enabled && item.manifest.type === "skill")
      .flatMap(item => (item.skills || []).map(skill => "Extension skill: " + skill.name + "\\n" + skill.instructions))
      .join("\\n\\n").slice(0, 12000);
  }
  $("#extensionsBtn")?.addEventListener("click", open);
  $("#extensionClose")?.addEventListener("click", close);
  async function callTool(extensionId, toolName, args) {
    const item = installed.find(entry => entry.manifest.id === extensionId && entry.enabled && entry.manifest.type === "mcp" && (entry.grantedPermissions || []).includes("mcp-tools"));
    if (!item || !item.source?.url || !item.mcpTools?.some(tool => tool.name === toolName)) throw new Error("MCP tool tidak tersedia atau izinnya belum diberikan.");
    if (!args || typeof args !== "object" || Array.isArray(args)) throw new Error("Arguments MCP harus berupa object JSON.");
    const preview = JSON.stringify(args);
    if (!confirm("Izinkan MCP tool " + toolName + " pada " + item.manifest.name + "?\\n\\nArguments: " + preview.slice(0, 1200) + "\\n\\nPersetujuan hanya berlaku sekali untuk argumen persis ini dan kedaluwarsa dalam 90 detik.")) throw new Error("Pemanggilan MCP dibatalkan.");
    const approval = await post({ action:"mcp-approve", url:item.source.url, extensionId, toolName, arguments:args });
    return post({ action:"mcp-call", url:item.source.url, extensionId, toolName, arguments:args, approvalToken:approval.approvalToken });
  }
  window.OddbeanExtensions = { getInstructions, open, getInstalled:() => installed.map(item => ({ ...item })), getMcpTools:() => installed.filter(item => item.enabled && item.manifest.type === "mcp" && (item.grantedPermissions || []).includes("mcp-tools")).map(item => ({ extensionId:item.manifest.id, name:item.manifest.name, url:item.source?.url, tools:item.mcpTools || [] })), callTool };
  persist();
})();