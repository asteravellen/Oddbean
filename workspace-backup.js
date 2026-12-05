(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const FORMAT = "oddbean-workspace-backup";
  const VERSION = 2;
  const MAX_BYTES = 20 * 1024 * 1024;
  const MAX_CHATS = 5000;
  const MAX_PROJECTS = 500;
  const MAX_FILE_GROUPS = 1001;
  const MAX_FILES_PER_GROUP = 500;
  const MAX_FILE_CHARS = 250000;
  let busy = false;

  function setStatus(message, error = false) {
    const node = $("#workspaceBackupStatus");
    if (node) { node.textContent = message; node.dataset.state = error ? "error" : "normal"; }
  }
  function storesReady() {
    return !!(window.OddbeanChatStore?.getAll && window.OddbeanChatStore?.replaceAll &&
      window.OddbeanWorkspace?.getProjects && window.OddbeanWorkspace?.replaceAll &&
      window.OddbeanProjectFiles?.getAll && window.OddbeanProjectFiles?.replaceAll);
  }
  function collect() {
    if (!storesReady()) throw new Error("Penyimpanan workspace belum siap.");
    const payload = {
      format:FORMAT,
      schemaVersion:VERSION,
      appVersion:"1.0.0",
      exportedAt:new Date().toISOString(),
      data:{
        chats:window.OddbeanChatStore.getAll(),
        projects:window.OddbeanWorkspace.getProjects(),
        activeProjectId:window.OddbeanWorkspace.getActiveProject()?.id || "",
        projectFiles:window.OddbeanProjectFiles.getAll()
      }
    };
    validate(payload);
    return payload;
  }
  const migrations = {
    1(payload) {
      return { ...payload, schemaVersion:2, appVersion:payload.appVersion || "1.0.0", migratedFromSchemaVersion:1 };
    }
  };
  function migratePayload(payload) {
    if (!payload || payload.format !== FORMAT || !Number.isInteger(payload.schemaVersion))
      throw new Error("Format backup Oddbean tidak dikenali atau versi skemanya tidak didukung.");
    if (payload.schemaVersion < 1 || payload.schemaVersion > VERSION)
      throw new Error("Versi backup lebih baru atau tidak didukung oleh Oddbean ini.");
    let migrated = payload;
    while (migrated.schemaVersion < VERSION) {
      const migration = migrations[migrated.schemaVersion];
      if (!migration) throw new Error("Jalur migrasi backup versi " + migrated.schemaVersion + " belum tersedia.");
      migrated = migration(migrated);
    }
    return migrated;
  }
  function validate(payload) {
    payload = migratePayload(payload);
    if (!payload.data || typeof payload.data !== "object")
      throw new Error("Isi backup Oddbean tidak valid.");
    if (payload.appVersion != null && (typeof payload.appVersion !== "string" || !/^\d+\.\d+\.\d+(?:[-+][0-9A-Za-z.-]+)?$/.test(payload.appVersion)))
      throw new Error("Metadata versi aplikasi dalam backup tidak valid.");
    if (payload.exportedAt != null && (typeof payload.exportedAt !== "string" || !Number.isFinite(Date.parse(payload.exportedAt))))
      throw new Error("Tanggal pembuatan backup tidak valid.");
    const { chats, projects, activeProjectId, projectFiles } = payload.data;
    if (!Array.isArray(chats) || chats.length > MAX_CHATS) throw new Error("Daftar chat dalam backup tidak valid.");
    if (!Array.isArray(projects) || projects.length > MAX_PROJECTS) throw new Error("Daftar Projects dalam backup tidak valid.");
    if (!projectFiles || typeof projectFiles !== "object" || Array.isArray(projectFiles) ||
        Object.keys(projectFiles).length > MAX_FILE_GROUPS) throw new Error("Daftar Project Files dalam backup tidak valid.");
    const projectIds = new Set();
    for (const project of projects) {
      if (!project || typeof project.id !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(project.id) ||
          projectIds.has(project.id) || typeof project.name !== "string" || !project.name.trim() || project.name.length > 60 ||
          (project.description != null && (typeof project.description !== "string" || project.description.length > 180)) ||
          (project.instructions != null && (typeof project.instructions !== "string" || project.instructions.length > 5000)))
        throw new Error("Ada data project yang tidak valid atau ID duplikat.");
      projectIds.add(project.id);
    }
    if (typeof activeProjectId !== "string" || (activeProjectId && !projectIds.has(activeProjectId))) throw new Error("Project aktif di backup tidak valid atau tidak ditemukan.");
    const chatIds = new Set();
    for (const chat of chats) {
      if (!chat || typeof chat.id !== "string" || !chat.id || chatIds.has(chat.id) ||
          !Array.isArray(chat.messages) || chat.messages.length > 20000 ||
          (chat.title != null && (typeof chat.title !== "string" || chat.title.length > 160)))
        throw new Error("Ada percakapan yang tidak valid atau ID duplikat.");
      chatIds.add(chat.id);
      for (const message of chat.messages) {
        if (!message || !["user","assistant","system"].includes(message.role) ||
            !(typeof message.content === "string" || Array.isArray(message.content)))
          throw new Error("Isi pesan dalam backup tidak valid.");
      }
    }
    let totalFiles = 0;
    for (const [projectId, files] of Object.entries(projectFiles)) {
      if (!/^(personal|[A-Za-z0-9_-]{1,100})$/.test(projectId) || !Array.isArray(files) || files.length > MAX_FILES_PER_GROUP)
        throw new Error("Grup Project Files dalam backup tidak valid.");
      const fileIds = new Set();
      for (const file of files) {
        if (!file || typeof file.id !== "string" || !file.id || fileIds.has(file.id) ||
            typeof file.name !== "string" || !file.name.trim() || file.name.length > 100 ||
            typeof file.content !== "string" || file.content.length > MAX_FILE_CHARS ||
            /[\\\\/:*?"<>|]/.test(file.name) || file.name !== file.name.trim())
          throw new Error("Ada file project yang tidak valid.");
        fileIds.add(file.id); totalFiles++;
      }
    }
    if (totalFiles > 10000) throw new Error("Jumlah file dalam backup terlalu banyak.");
    const bytes = new TextEncoder().encode(JSON.stringify(payload)).length;
    if (bytes > MAX_BYTES) throw new Error("Ukuran backup melebihi batas 20 MiB.");
    return true;
  }
  function download(payload) {
    const blob = new Blob([JSON.stringify(payload, null, 2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = "oddbean-workspace-" + new Date().toISOString().slice(0,10) + ".json";
    document.body.append(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function apply(data) {
    const before = {
      chats:window.OddbeanChatStore.getAll(),
      projects:window.OddbeanWorkspace.getProjects(),
      activeProjectId:window.OddbeanWorkspace.getActiveProject()?.id || "",
      projectFiles:window.OddbeanProjectFiles.getAll()
    };
    try {
      if (!window.OddbeanChatStore.replaceAll(data.chats)) throw new Error("Chat gagal dipulihkan.");
      if (!window.OddbeanWorkspace.replaceAll(data.projects, data.activeProjectId || "")) throw new Error("Projects gagal dipulihkan.");
      if (!window.OddbeanProjectFiles.replaceAll(data.projectFiles)) throw new Error("Project Files gagal dipulihkan.");
      return true;
    } catch (error) {
      const rollback = [];
      try { if (!window.OddbeanChatStore.replaceAll(before.chats)) rollback.push("chat"); } catch { rollback.push("chat"); }
      try { if (!window.OddbeanWorkspace.replaceAll(before.projects, before.activeProjectId)) rollback.push("Projects"); } catch { rollback.push("Projects"); }
      try { if (!window.OddbeanProjectFiles.replaceAll(before.projectFiles)) rollback.push("Project Files"); } catch { rollback.push("Project Files"); }
      if (rollback.length) throw new Error(error.message + " Pemulihan otomatis data sebelumnya juga gagal untuk: " + rollback.join(", ") + ". Jangan tutup halaman; periksa penyimpanan browser.");
      throw error;
    }
  }
  $("#workspaceBackupExport")?.addEventListener("click", () => {
    if (busy) return;
    try {
      const payload = collect();
      if (!window.confirm("File backup berisi seluruh chat, Projects, dan isi Project Files. File JSON tidak dienkripsi dan siapa pun yang mendapatkannya dapat membacanya. Periksa dulu apakah ada password, API key, token, data pribadi, atau rahasia lain yang pernah kamu tulis di chat/file. Lanjutkan export?")) return;
      download(payload);
      setStatus("Backup lengkap berhasil dibuat. File tidak dienkripsi; simpan di tempat aman dan jangan bagikan sembarangan.");
    } catch (error) { setStatus(error.message, true); }
  });
  $("#workspaceBackupImportBtn")?.addEventListener("click", () => $("#workspaceBackupImport")?.click());
  $("#workspaceBackupImport")?.addEventListener("change", async event => {
    const file = event.target.files?.[0];
    if (!file || busy) return;
    busy = true;
    const button = $("#workspaceBackupImportBtn");
    if (button) button.disabled = true;
    try {
      if (file.size > MAX_BYTES) throw new Error("File backup melebihi batas 20 MiB.");
      const payload = migratePayload(JSON.parse(await file.text()));
      validate(payload);
      if (!window.confirm("Restore backup akan mengganti semua chat, Projects, project aktif, dan Project Files di perangkat ini. Buat backup kondisi saat ini terlebih dahulu jika ingin menyimpannya. Lanjutkan?")) return;
      apply(payload.data);
      setStatus("Full workspace berhasil dipulihkan dari backup.");
      const toast = $("#toast");
      if (toast) { toast.textContent = "Workspace berhasil dipulihkan."; toast.classList.add("show"); }
    } catch (error) { setStatus(error.message || "Impor backup gagal.", true); }
    finally {
      busy = false;
      if (button) button.disabled = false;
      event.target.value = "";
    }
  });
  if (!storesReady()) setStatus("Modul workspace backup belum siap.", true);
  window.OddbeanWorkspaceBackup = { export:() => download(collect()), createBackup:collect, validate, migrate:migratePayload };
})();