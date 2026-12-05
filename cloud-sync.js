(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const SETTINGS_KEY = "oddbean_cloud_sync_v1";
  const MAX_BYTES = 3.5 * 1024 * 1024;
  const DEFAULT = { enabled:false, ready:false, userId:"", revision:0, updatedAt:"" };
  let state = readState();
  let currentUser = null;
  let applyingRemote = false;
  let saveTimer = null;
  let saving = false;
  let pendingSave = false;
  let checkingRemote = false;
  let identityCheck = 0;

  function readState() {
    try {
      const value = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
      return value && typeof value === "object" ? { ...DEFAULT, ...value } : { ...DEFAULT };
    } catch { return { ...DEFAULT }; }
  }
  function writeState() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(state)); } catch {}
    render();
  }
  function status(message, error = false) {
    const node = $("#cloudSyncStatus");
    if (node) {
      node.textContent = message;
      node.dataset.state = error ? "error" : "normal";
    }
  }
  function notify(message) {
    const node = $("#toast");
    if (!node) return;
    node.textContent = message;
    node.classList.add("show");
    clearTimeout(notify.timer);
    notify.timer = setTimeout(() => node.classList.remove("show"), 2600);
  }
  async function authContext() {
    const auth = window.OddbeanAuth;
    if (!auth) throw new Error("Modul akun belum siap.");
    await auth.ready?.();
    const user = await auth.getUser();
    if (!user?.id) throw new Error("Masuk ke akun Oddbean terlebih dahulu.");
    const token = await auth.getAccessToken();
    if (!token) throw new Error("Sesi akun berakhir. Masuk kembali.");
    const cfg = await auth.config();
    return { user, token, cfg };
  }
  async function request(path, context, options = {}) {
    const response = await fetch(context.cfg.url + path, {
      ...options,
      headers: {
        apikey:context.cfg.anonKey,
        Authorization:"Bearer " + context.token,
        "Content-Type":"application/json",
        ...(options.headers || {})
      },
      cache:"no-store"
    });
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      const message = data?.message || data?.hint || data?.details || data?.error || "Permintaan Cloud Sync gagal.";
      const error = new Error(String(message).slice(0, 240));
      error.status = response.status;
      throw error;
    }
    return data;
  }
  function collectLocal(checkSize = true) {
    const chats = window.OddbeanChatStore?.getAll?.();
    const projects = window.OddbeanWorkspace?.getProjects?.();
    const projectFiles = window.OddbeanProjectFiles?.getAll?.();
    if (!Array.isArray(chats) || !Array.isArray(projects) || !projectFiles || typeof projectFiles !== "object") {
      throw new Error("Penyimpanan lokal belum siap.");
    }
    const payload = {
      schemaVersion:1,
      chats,
      projects,
      activeProjectId:window.OddbeanWorkspace?.getActiveProject?.()?.id || "",
      projectFiles
    };
    const bytes = new TextEncoder().encode(JSON.stringify(payload)).length;
    if (checkSize && bytes > MAX_BYTES) throw new Error("Data workspace melebihi batas Cloud Sync 3,5 MiB. Ekspor file besar terlebih dahulu.");
    return payload;
  }
  async function fetchRemote(context) {
    const query = "/rest/v1/workspace_sync?select=revision,payload,updated_at&user_id=eq." +
      encodeURIComponent(context.user.id) + "&limit=1";
    const rows = await request(query, context, { method:"GET" });
    return Array.isArray(rows) ? rows[0] || null : null;
  }
  async function saveRemote(context, payload, revision) {
    return request("/rest/v1/rpc/save_my_workspace_sync", context, {
      method:"POST",
      body:JSON.stringify({ p_payload:payload, p_expected_revision:revision })
    });
  }
  function render() {
    const toggle = $("#cloudSyncEnabled");
    const upload = $("#cloudSyncUpload");
    const restore = $("#cloudSyncRestore");
    const remove = $("#cloudSyncDelete");
    if (toggle) toggle.checked = !!state.enabled;
    if (upload) upload.disabled = !state.enabled || !currentUser || !state.userId || state.userId !== currentUser.id || saving;
    if (restore) restore.disabled = !state.enabled || !currentUser || !state.userId || state.userId !== currentUser.id || saving;
    if (remove) remove.disabled = !currentUser || saving;
  }
  function requireMatchingUser() {
    if (!currentUser?.id) throw new Error("Masuk ke akun terlebih dahulu.");
    if (!state.enabled) throw new Error("Aktifkan Cloud Sync terlebih dahulu.");
    if (state.userId !== currentUser.id) throw new Error("Akun berubah. Aktifkan ulang Cloud Sync untuk akun ini.");
  }
  function assertContextUser(context) {
    if (!context?.user?.id || context.user.id !== currentUser?.id || context.user.id !== state.userId) {
      throw new Error("Akun berubah selama operasi. Sinkronisasi dibatalkan demi keamanan data.");
    }
  }
  async function uploadLocal(initial = false) {
    requireMatchingUser();
    if (saving) return;
    saving = true; render();
    try {
      const context = await authContext();
      assertContextUser(context);
      const payload = collectLocal();
      const remote = await fetchRemote(context);
      const revision = Number(remote?.revision || 0);
      if (initial && remote && !confirm("Cloud workspace sudah berisi data. Upload akan mengganti salinan cloud dengan data lokal perangkat ini. Lanjutkan?")) return;
      status("Mengunggah workspace dengan aman…");
      const result = await saveRemote(context, payload, revision);
      assertContextUser(context);
      state.revision = Number(result?.revision || revision + 1);
      state.updatedAt = result?.updated_at || new Date().toISOString();
      state.ready = true;
      writeState();
      status("Sinkronisasi aktif · terakhir diperbarui " + new Date(state.updatedAt).toLocaleString());
      notify("Workspace berhasil disinkronkan.");
    } catch (error) {
      if (String(error.message).toLowerCase().includes("conflict") || error.status === 409) {
        state.ready = false; writeState();
        status("Data cloud berubah dari perangkat lain. Pilih Restore atau Upload setelah memeriksa data.", true);
      } else status(error.message, true);
      throw error;
    } finally {
      saving = false; render();
      if (pendingSave) { pendingSave = false; queueSave(); }
    }
  }
  function applyPayload(payload) {
    if (!payload || payload.schemaVersion !== 1 || !Array.isArray(payload.chats) ||
        !Array.isArray(payload.projects) || !payload.projectFiles || typeof payload.projectFiles !== "object" ||
        Array.isArray(payload.projectFiles)) throw new Error("Format data cloud tidak dikenali.");
    const before = collectLocal(false);
    applyingRemote = true;
    try {
      if (!window.OddbeanChatStore.replaceAll(payload.chats)) throw new Error("Gagal memulihkan chat.");
      if (!window.OddbeanWorkspace.replaceAll(payload.projects, payload.activeProjectId || "")) throw new Error("Gagal memulihkan Projects.");
      if (!window.OddbeanProjectFiles.replaceAll(payload.projectFiles)) throw new Error("Gagal memulihkan project files.");
      return true;
    } catch (error) {
      try {
        window.OddbeanChatStore.replaceAll(before.chats);
        window.OddbeanWorkspace.replaceAll(before.projects, before.activeProjectId);
        window.OddbeanProjectFiles.replaceAll(before.projectFiles);
      } catch {}
      throw error;
    } finally { applyingRemote = false; }
  }
  async function restoreRemote() {
    requireMatchingUser();
    if (saving) return;
    saving = true; render();
    try {
      const context = await authContext();
      assertContextUser(context);
      const remote = await fetchRemote(context);
      if (!remote?.payload) {
        status("Belum ada salinan workspace di cloud. Upload data lokal terlebih dahulu.");
        return;
      }
      if (!confirm("Restore akan mengganti chat, Projects, dan project files lokal pada perangkat ini dengan salinan cloud. Data lokal yang belum diunggah akan tertimpa. Lanjutkan?")) return;
      assertContextUser(context);
      status("Memulihkan workspace dari cloud…");
      applyPayload(remote.payload);
      state.revision = Number(remote.revision || 0);
      state.updatedAt = remote.updated_at || "";
      state.ready = true;
      writeState();
      status("Workspace berhasil dipulihkan · " + new Date(state.updatedAt).toLocaleString());
      notify("Workspace cloud berhasil dipulihkan.");
    } catch (error) { status(error.message, true); throw error; }
    finally { saving = false; render(); }
  }
  async function autoUpload() {
    if (saving) { pendingSave = true; return; }
    if (!state.enabled || !state.ready || !currentUser?.id || state.userId !== currentUser.id || applyingRemote) return;
    saving = true; render();
    try {
      const context = await authContext();
      assertContextUser(context);
      const payload = collectLocal();
      const result = await saveRemote(context, payload, Number(state.revision || 0));
      assertContextUser(context);
      state.revision = Number(result?.revision || state.revision + 1);
      state.updatedAt = result?.updated_at || new Date().toISOString();
      writeState();
      status("Sinkronisasi aktif · " + new Date(state.updatedAt).toLocaleTimeString());
    } catch (error) {
      state.ready = false; writeState();
      status(String(error.message).toLowerCase().includes("conflict")
        ? "Ada perubahan dari perangkat lain. Sinkronisasi dijeda agar data tidak tertimpa."
        : "Sinkronisasi dijeda: " + error.message, true);
    } finally {
      saving = false; render();
      if (pendingSave) { pendingSave = false; queueSave(); }
    }
  }
  function queueSave() {
    if (applyingRemote || !state.enabled || !state.ready) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(autoUpload, 1100);
  }
  async function checkRemoteRevision() {
    if (checkingRemote || !state.enabled || !state.ready || !currentUser?.id || state.userId !== currentUser.id) return;
    checkingRemote = true;
    try {
      const context = await authContext();
      assertContextUser(context);
      const remote = await fetchRemote(context);
      assertContextUser(context);
      if (!remote || Number(remote.revision) !== Number(state.revision)) {
        state.ready = false; writeState();
        status("Salinan cloud berubah atau tidak ditemukan. Sync dijeda agar data lokal tidak tertimpa. Pilih Restore atau Upload setelah memeriksa data.", true);
      } else status("Sinkronisasi aktif · " + new Date(remote.updated_at).toLocaleString());
    } catch (error) { status("Cloud Sync belum dapat memeriksa data: " + error.message, true); }
    finally { checkingRemote = false; }
  }
  async function handleIdentity() {
    const check = ++identityCheck;
    const previousUserId = currentUser?.id || "";
    try {
      const nextUser = await window.OddbeanAuth?.getUser?.() || null;
      if (check !== identityCheck) return;
      currentUser = nextUser;
      if (currentUser?.id && state.userId && state.userId !== currentUser.id) {
        clearTimeout(saveTimer);
        pendingSave = false;
        state = { ...DEFAULT };
        writeState();
      } else if (!currentUser && previousUserId) {
        clearTimeout(saveTimer);
        pendingSave = false;
        if (state.enabled && state.ready) {
          state.ready = false;
          writeState();
        }
      }
      render();
      if (!currentUser) status("Masuk untuk menggunakan Cloud Sync. Data lokal tetap aman; sinkronisasi dijeda.");
      else if (state.enabled && state.ready) await checkRemoteRevision();
      else if (state.enabled && state.userId === currentUser.id) status("Cloud Sync dijeda. Pilih Restore atau Upload untuk melanjutkan dengan aman.");
      else status("Cloud Sync nonaktif. Data hanya tersimpan di perangkat ini.");
    } catch (error) {
      if (check !== identityCheck) return;
      currentUser = null; render(); status(error.message, true);
    }
  }
  function handleAuthSession(session) {
    const previousUserId = currentUser?.id || "";
    const nextUser = session?.user || null;
    currentUser = nextUser;
    if (nextUser?.id && state.userId && state.userId !== nextUser.id) {
      clearTimeout(saveTimer);
      pendingSave = false;
      state = { ...DEFAULT };
      writeState();
    } else if (!nextUser && previousUserId) {
      clearTimeout(saveTimer);
      pendingSave = false;
      if (state.enabled && state.ready) {
        state.ready = false;
        writeState();
      }
    }
    render();
    handleIdentity();
  }
  $("#cloudSyncEnabled")?.addEventListener("change", async event => {
    if (event.target.checked) {
      try {
        const context = await authContext();
        currentUser = context.user;
        state = { ...DEFAULT, enabled:true, userId:context.user.id };
        writeState();
        status("Cloud Sync diaktifkan untuk akun ini. Pilih Upload lokal atau Restore dari cloud untuk menentukan data awal.");
      } catch (error) {
        event.target.checked = false;
        status(error.message, true);
      }
    } else {
      state.enabled = false; state.ready = false; writeState();
      status("Cloud Sync dijeda. Salinan cloud tidak dihapus; data lokal tetap tersedia.");
    }
  });
  $("#cloudSyncUpload")?.addEventListener("click", async () => {
    try { await uploadLocal(true); } catch {}
  });
  $("#cloudSyncRestore")?.addEventListener("click", async () => {
    try { await restoreRemote(); } catch {}
  });
  $("#cloudSyncDelete")?.addEventListener("click", async () => {
    if (!currentUser?.id || !confirm("Hapus salinan workspace cloud untuk akun ini? Data lokal tidak akan dihapus.")) return;
    saving = true; render();
    try {
      const context = await authContext();
      if (context.user.id !== currentUser?.id) throw new Error("Akun berubah. Penghapusan dibatalkan.");
      await request("/rest/v1/workspace_sync?user_id=eq." + encodeURIComponent(context.user.id), context, { method:"DELETE" });
      if (context.user.id !== currentUser?.id) throw new Error("Akun berubah. Status lokal tidak diubah.");
      state = { ...DEFAULT };
      writeState();
      status("Salinan cloud dihapus. Data lokal tetap tersimpan.");
      notify("Salinan cloud dihapus.");
    } catch (error) { status(error.message, true); }
    finally { saving = false; render(); }
  });
  window.addEventListener("oddbean:local-data-changed", queueSave);
  window.addEventListener("focus", checkRemoteRevision);
  window.addEventListener("online", checkRemoteRevision);
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") checkRemoteRevision();
  });
  window.OddbeanCloudSync = { refresh:handleIdentity, upload:() => uploadLocal(false), restore:restoreRemote };
  window.OddbeanAuth?.onChange?.(handleAuthSession);
  handleIdentity();
})();
