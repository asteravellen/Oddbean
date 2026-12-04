(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const MAX_FILE_CHARS = 250000;
  const keyFor = id => "oddbean_project_files_v1:" + (id || "personal");
  let files = [];
  let activeFileId = "";
  const nameInput = $("#projectFileName");
  const editor = $("#projectFileEditor");
  const list = $("#projectFileList");
  const status = $("#projectFileStatus");
  const projectLabel = $("#projectFileProject");
  const importInput = $("#projectFileImport");
  const activeProject = () => window.OddbeanWorkspace?.getActiveProject?.() || null;
  const read = () => {
    try { const value = JSON.parse(localStorage.getItem(keyFor(activeProject()?.id)) || "[]"); return Array.isArray(value) ? value : []; }
    catch { return []; }
  };
  const write = () => {
    try { localStorage.setItem(keyFor(activeProject()?.id), JSON.stringify(files)); return true; }
    catch { status.textContent = "Penyimpanan browser penuh. Perubahan belum tersimpan."; return false; }
  };
  const current = () => files.find(file => file.id === activeFileId) || null;
  const safeName = value => String(value || "").trim().replace(/[\\/:*?"<>|]/g, "-").slice(0, 100);
  function setStatus(message) { if (status) status.textContent = message; }
  function loadProject() {
    files = read();
    activeFileId = files[0]?.id || "";
    if (projectLabel) projectLabel.textContent = activeProject()?.name || "Personal workspace";
    render();
    setStatus(files.length + " file tersimpan di perangkat ini.");
  }
  function render() {
    if (!list || !editor) return;
    list.replaceChildren();
    if (!files.length) {
      const empty = document.createElement("p"); empty.className = "empty-history";
      empty.textContent = "Belum ada file. Buat file pertama untuk project ini."; list.append(empty);
    }
    files.forEach(file => {
      const row = document.createElement("div"); row.className = "project-file-row";
      const button = document.createElement("button"); button.type = "button";
      button.className = "project-file-item" + (file.id === activeFileId ? " active" : "");
      const name = document.createElement("b"); name.textContent = file.name;
      const meta = document.createElement("small"); meta.textContent = file.content.length.toLocaleString() + " karakter";
      button.append(name, meta); button.addEventListener("click", () => { saveCurrent(false); activeFileId = file.id; render(); });
      const contextLabel = document.createElement("label"); contextLabel.className = "project-file-context";
      const context = document.createElement("input"); context.type = "checkbox"; context.checked = file.inAiContext !== false;
      context.setAttribute("aria-label", "Include " + file.name + " in AI context");
      context.addEventListener("change", () => { file.inAiContext = context.checked; write(); setStatus(file.name + (context.checked ? " ditambahkan ke konteks AI." : " dikecualikan dari konteks AI.")); });
      contextLabel.append(context, document.createTextNode("AI"));
      row.append(button, contextLabel); list.append(row);
    });
    const file = current();
    editor.disabled = !file;
    editor.value = file?.content || "";
    if (nameInput) nameInput.value = file?.name || "";
  }
  function saveCurrent(showMessage = true) {
    const file = current(); if (!file || !editor) return true;
    if (editor.value.length > MAX_FILE_CHARS) { setStatus("Batas file 250.000 karakter."); return false; }
    file.content = editor.value; file.updatedAt = Date.now();
    if (!write()) return false;
    if (showMessage) setStatus("Tersimpan otomatis di perangkat ini.");
    const meta = list?.querySelector(".project-file-item.active small");
    if (meta) meta.textContent = file.content.length.toLocaleString() + " karakter";
    return true;
  }
  function createFile() {
    const name = safeName(window.prompt("Nama file, contoh: index.html"));
    if (!name) return;
    if (files.some(file => file.name.toLowerCase() === name.toLowerCase())) { setStatus("Nama file sudah ada."); return; }
    const file = { id: crypto.randomUUID(), name, content: "", createdAt: Date.now(), updatedAt: Date.now() };
    files.push(file); activeFileId = file.id;
    if (write()) { render(); editor.focus(); setStatus("File dibuat."); }
    else { files.pop(); activeFileId = files[0]?.id || ""; render(); }
  }
  function renameFile() {
    const file = current(); if (!file) return;
    const name = safeName(window.prompt("Nama file:", file.name));
    if (!name) return;
    if (files.some(item => item.id !== file.id && item.name.toLowerCase() === name.toLowerCase())) { setStatus("Nama file sudah dipakai."); return; }
    file.name = name; file.updatedAt = Date.now(); if (write()) { render(); setStatus("Nama file diperbarui."); }
  }
  function deleteFile() {
    const file = current(); if (!file || !window.confirm("Hapus " + file.name + "?")) return;
    files = files.filter(item => item.id !== file.id); activeFileId = files[0]?.id || "";
    write(); render(); setStatus("File dihapus.");
  }
  function download(name, content, type = "text/plain;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = name;
    document.body.append(anchor); anchor.click(); anchor.remove(); URL.revokeObjectURL(url);
  }
  function exportFile() { const file = current(); if (!file) return; saveCurrent(false); download(file.name, file.content); setStatus("File diekspor."); }
  function exportProject() {
    saveCurrent(false);
    const project = activeProject();
    download((project?.name || "oddbean-project").replace(/[^a-z0-9-_]/gi, "-") + "-files.json", JSON.stringify({ format: "oddbean-project-files-v1", project: project?.name || "Personal workspace", files }, null, 2), "application/json;charset=utf-8");
    setStatus("Project diekspor sebagai JSON.");
  }
  async function importFiles(event) {
    const incoming = [...(event.target.files || [])];
    for (const file of incoming) {
      if (file.size > MAX_FILE_CHARS * 4) { setStatus(file.name + " terlalu besar."); continue; }
      const content = await file.text();
      if (content.length > MAX_FILE_CHARS) { setStatus(file.name + " melewati batas 250.000 karakter."); continue; }
      const name = safeName(file.name); const existing = files.find(item => item.name.toLowerCase() === name.toLowerCase());
      if (existing) { if (!window.confirm("Timpa " + name + "?")) continue; existing.content = content; existing.updatedAt = Date.now(); activeFileId = existing.id; }
      else { const item = { id: crypto.randomUUID(), name, content, createdAt: Date.now(), updatedAt: Date.now() }; files.push(item); activeFileId = item.id; }
    }
    if (write()) { render(); setStatus("Impor selesai."); }
    event.target.value = "";
  }
  function openInCodeLab() {
    const file = current(); if (!file) return;
    const opened = window.OddbeanCodeLab?.openWithFile?.(file);
    if (!opened) { setStatus("Code Lab hanya menerima file .html, .css, atau .js."); return; }
    $("#overlay")?.classList.remove("show");
    document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("show"));
    $("#overlay")?.classList.add("show"); $("#codeLabModal")?.classList.add("show");
    setStatus(file.name + " dibuka di Code Lab.");
  }
  function askAI() {
    const file = current(); if (!file) return;
    saveCurrent(false);
    const project = activeProject();
    const request = `Bantu kerjakan project ini. Balas HANYA JSON valid tanpa markdown dengan bentuk {"changes":[{"name":"${file.name}","content":"KONTEN FILE LENGKAP"}]}. Kamu boleh mengusulkan beberapa file bila diperlukan; setiap item wajib punya name dan content string lengkap. Jangan mengklaim telah mengubah file.\nProject: ${project?.name || "Personal workspace"}\nFile: ${file.name}\n\nIsi file saat ini:\n\u0060\u0060\u0060\n${file.content}\n\u0060\u0060\u0060`;
    const composer = $("#prompt");
    if (!composer) return;
    composer.value = request; composer.dispatchEvent(new Event("input", { bubbles: true }));
    $("#overlay")?.classList.remove("show"); document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("show"));
    composer.focus();
  }
  $("#projectFilesBtn")?.addEventListener("click", () => { loadProject(); $("#overlay")?.classList.add("show"); $("#projectFilesModal")?.classList.add("show"); });
  $("#projectFileNew")?.addEventListener("click", createFile);
  $("#projectFileRename")?.addEventListener("click", renameFile);
  $("#projectFileDelete")?.addEventListener("click", deleteFile);
  $("#projectFileExport")?.addEventListener("click", exportFile);
  $("#projectExportAll")?.addEventListener("click", exportProject);
  $("#projectFileAskAI")?.addEventListener("click", askAI);
  $("#projectFileOpenLab")?.addEventListener("click", openInCodeLab);
  $("#projectFileImportBtn")?.addEventListener("click", () => importInput?.click());
  importInput?.addEventListener("change", importFiles);
  editor?.addEventListener("input", () => saveCurrent(false));
  window.addEventListener("oddbean:project-change", loadProject);

  let pendingChanges = [];
  const snapshotKey = () => "oddbean_project_files_undo_v1:" + (activeProject()?.id || "personal");
  function parsePatch() {
    const raw = $("#projectPatchInput")?.value || "";
    let payload;
    try { payload = JSON.parse(raw); }
    catch {
      const match = raw.match(/\x60\x60\x60(?:json)?\s*([\s\S]*?)\x60\x60\x60/);
      if (!match) throw new Error("Format JSON tidak valid. Minta AI mengirim JSON changes.");
      payload = JSON.parse(match[1]);
    }
    if (!payload || !Array.isArray(payload.changes) || !payload.changes.length || payload.changes.length > 12) throw new Error("Patch harus berisi 1–12 item di changes.");
    const seen = new Set();
    return payload.changes.map(change => {
      const name = safeName(change?.name);
      if (!name || name !== String(change?.name || "").trim() || name.includes("..")) throw new Error("Nama file tidak valid: " + (change?.name || "(kosong)"));
      if (typeof change.content !== "string" || change.content.length > MAX_FILE_CHARS) throw new Error("Konten file tidak valid atau melebihi 250.000 karakter: " + name);
      const key = name.toLowerCase();
      if (seen.has(key)) throw new Error("Nama file duplikat dalam patch: " + name);
      seen.add(key);
      return {name, content: change.content};
    });
  }
  function previewPatch() {
    const diff = $("#projectPatchDiff"), apply = $("#projectPatchApply");
    try {
      pendingChanges = parsePatch();
      const summary = pendingChanges.map(change => {
        const old = files.find(file => file.name.toLowerCase() === change.name.toLowerCase());
        return (old ? "UPDATE " : "CREATE ") + change.name + "\n  current: " + (old ? old.content.length : 0) + " chars\n  proposed: " + change.content.length + " chars\n\n" + change.content.slice(0, 1600) + (change.content.length > 1600 ? "\n… preview truncated …" : "");
      }).join("\n\n────────────────────────\n\n");
      diff.textContent = summary;
      apply.disabled = false;
      setStatus(pendingChanges.length + " perubahan siap ditinjau. Belum ada file yang diubah.");
    } catch (error) {
      pendingChanges = []; apply.disabled = true; diff.textContent = error.message; setStatus("Patch tidak valid.");
    }
  }
  function applyPatch() {
    if (!pendingChanges.length || !window.confirm("Terapkan " + pendingChanges.length + " perubahan ke project ini?")) return;
    const backup = JSON.stringify(files);
    try { localStorage.setItem(snapshotKey(), backup); }
    catch { setStatus("Tidak cukup ruang untuk menyimpan undo. Patch dibatalkan."); return; }
    const next = files.map(file => ({...file}));
    for (const change of pendingChanges) {
      const existing = next.find(file => file.name.toLowerCase() === change.name.toLowerCase());
      if (existing) { existing.content = change.content; existing.updatedAt = Date.now(); }
      else next.push({id: crypto.randomUUID(), name: change.name, content: change.content, createdAt: Date.now(), updatedAt: Date.now(), inAiContext: true});
    }
    const previous = files; files = next;
    if (!write()) { files = previous; return; }
    activeFileId = files.find(file => file.name.toLowerCase() === pendingChanges[0].name.toLowerCase())?.id || activeFileId;
    pendingChanges = []; $("#projectPatchApply").disabled = true; render();
    $("#projectPatchDiff").textContent = "Patch diterapkan. Gunakan Undo last patch untuk mengembalikan versi sebelumnya.";
    setStatus("Patch diterapkan. " + files.length + " file tersedia.");
  }
  function undoPatch() {
    let backup;
    try { backup = localStorage.getItem(snapshotKey()); } catch {}
    if (!backup) { setStatus("Belum ada patch untuk di-undo."); return; }
    let restored;
    try { restored = JSON.parse(backup); if (!Array.isArray(restored)) throw new Error(); }
    catch { setStatus("Snapshot undo tidak valid."); return; }
    if (!window.confirm("Kembalikan semua file ke kondisi sebelum patch terakhir?")) return;
    const previous = files; files = restored;
    if (!write()) { files = previous; return; }
    try { localStorage.removeItem(snapshotKey()); } catch {}
    activeFileId = files[0]?.id || ""; render(); setStatus("Patch terakhir dibatalkan.");
  }
  $("#projectPatchToggle")?.addEventListener("click", () => {
    const panel = $("#projectPatchReview"); panel.hidden = !panel.hidden;
    if (!panel.hidden) $("#projectPatchInput")?.focus();
  });
  $("#projectPatchPreview")?.addEventListener("click", previewPatch);
  $("#projectPatchApply")?.addEventListener("click", applyPatch);
  $("#projectPatchUndo")?.addEventListener("click", undoPatch);

  function canStagePatch(raw) {
    try {
      let payload;
      const source = String(raw || "").trim();
      try { payload = JSON.parse(source); }
      catch {
        const fence = String.fromCharCode(96).repeat(3);
        const match = source.match(new RegExp(fence + "(?:json)?\\s*([\\s\\S]*?)" + fence));
        if (!match) return false;
        payload = JSON.parse(match[1]);
      }
      return !!payload && Array.isArray(payload.changes) && payload.changes.length > 0;
    } catch { return false; }
  }
  function stagePatch(raw, expectedProjectId) {
    const actualProjectId = activeProject()?.id || "";
    if ((expectedProjectId || "") !== actualProjectId) { setStatus("Chat ini terhubung ke project lain. Aktifkan project yang sesuai dulu."); return false; }
    loadProject();
    const panel = $("#projectPatchReview"), input = $("#projectPatchInput");
    if (!panel || !input || !canStagePatch(raw)) return false;
    panel.hidden = false; input.value = String(raw || ""); previewPatch();
    $("#overlay")?.classList.add("show"); $("#projectFilesModal")?.classList.add("show");
    return true;
  }
  window.OddbeanProjectFiles = {
    canStagePatch,
    stagePatch,
    getStructure(projectId) {
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(keyFor(projectId)) || "[]"); } catch {}
      if (!Array.isArray(saved) || !saved.length) return "No project files yet.";
      return saved.slice(0, 40).map(file => "- " + String(file.name || "unnamed") + " (" + String(file.content || "").length + " chars)").join("\\n");
    },
    getContext(projectId) {
      if (!projectId) return "";
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(keyFor(projectId)) || "[]"); } catch {}
      if (!Array.isArray(saved) || !saved.length) return "";
      const selected = saved.filter(file => file && file.inAiContext !== false).slice(0, 12);
      return selected.map(file => "\n\n[Project file: " + file.name + "]\n" + String(file.content || "").slice(0, 12000)).join("");
    },
    getFiles(projectId) { try { const saved = JSON.parse(localStorage.getItem(keyFor(projectId)) || "[]"); return Array.isArray(saved) ? saved : []; } catch { return []; } }
  };
  loadProject();
})();
