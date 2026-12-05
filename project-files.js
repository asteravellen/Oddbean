(() => {
  "use strict";
  const $ = selector => document.querySelector(selector);
  const MAX_FILE_CHARS = 250000;
  const keyFor = id => "oddbean_project_files_v1:" + (id || "personal");
  let files = [];
  let activeFileId = "";
  const editor = $("#projectFileEditor");
  const list = $("#projectFileList");
  const status = $("#projectFileStatus");
  const projectLabel = $("#projectFileProject");
  const importInput = $("#projectFileImport");
  const activeProject = () => window.OddbeanWorkspace?.getActiveProject?.() || null;
  const read = () => {
    try {
      const value = JSON.parse(localStorage.getItem(keyFor(activeProject()?.id)) || "[]");
      if (!Array.isArray(value)) return [];
      return value.filter(file => file && typeof file.id === "string" && typeof file.name === "string" && typeof file.content === "string")
        .map(file => ({ ...file, name: safeName(file.name), content: file.content.slice(0, MAX_FILE_CHARS) }));
    } catch { return []; }
  };
  const write = () => {
    try { localStorage.setItem(keyFor(activeProject()?.id), JSON.stringify(files)); window.dispatchEvent(new Event("oddbean:local-data-changed")); return true; }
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
  }
  function saveCurrent(showMessage = true) {
    const file = current(); if (!file || !editor) return true;
    if (editor.value.length > MAX_FILE_CHARS) { setStatus("Batas file 250.000 karakter."); return false; }
    const previous = { content: file.content, updatedAt: file.updatedAt };
    file.content = editor.value; file.updatedAt = Date.now();
    if (!write()) { Object.assign(file, previous); return false; }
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
    const previous = { name: file.name, updatedAt: file.updatedAt };
    file.name = name; file.updatedAt = Date.now();
    if (write()) { render(); setStatus("Nama file diperbarui."); }
    else { Object.assign(file, previous); render(); }
  }
  function deleteFile() {
    const file = current(); if (!file || !window.confirm("Hapus " + file.name + "?")) return;
    const previous = files, previousActive = activeFileId;
    files = files.filter(item => item.id !== file.id); activeFileId = files[0]?.id || "";
    if (!write()) { files = previous; activeFileId = previousActive; render(); return; }
    render(); setStatus("File dihapus.");
  }
  function download(name, content, type = "text/plain;charset=utf-8") {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const anchor = document.createElement("a"); anchor.href = url; anchor.download = name;
    document.body.append(anchor); anchor.click(); anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  function exportFile() { const file = current(); if (!file || !saveCurrent(false)) return; download(file.name, file.content); setStatus("File diekspor."); }
  function exportProject() {
    if (!saveCurrent(false)) return;
    const project = activeProject();
    download((project?.name || "oddbean-project").replace(/[^a-z0-9-_]/gi, "-") + "-files.json", JSON.stringify({ format: "oddbean-project-files-v1", project: project?.name || "Personal workspace", files }, null, 2), "application/json;charset=utf-8");
    setStatus("Project diekspor sebagai JSON.");
  }
  async function importFiles(event) {
    const incoming = [...(event.target.files || [])];
    if (incoming.length === 1 && /\\.json$/i.test(incoming[0].name)) {
      try {
        const raw = await incoming[0].text();
        const payload = JSON.parse(raw);
        if (payload?.format === "oddbean-project-files-v1") {
          if (!Array.isArray(payload.files) || payload.files.length > 500) throw new Error("Daftar file backup tidak valid.");
          const seen = new Set();
          const imported = payload.files.map(item => {
            const name = safeName(item?.name);
            if (!name || name !== String(item?.name || "").trim() || name.includes("..") ||
                typeof item?.content !== "string" || item.content.length > MAX_FILE_CHARS)
              throw new Error("Ada file backup dengan nama atau konten tidak valid.");
            const key = name.toLowerCase();
            if (seen.has(key)) throw new Error("Backup berisi nama file duplikat: " + name);
            seen.add(key);
            return { id:typeof item.id === "string" ? item.id : crypto.randomUUID(), name,
              content:item.content, createdAt:Number(item.createdAt)||Date.now(), updatedAt:Number(item.updatedAt)||Date.now() };
          });
          const previous = files.map(file => ({...file}));
          const previousActive = activeFileId;
          const next = previous.map(file => ({...file}));
          for (const item of imported) {
            const existing = next.find(file => file.name.toLowerCase() === item.name.toLowerCase());
            if (existing) {
              if (!window.confirm("Timpa " + item.name + " dari backup?")) continue;
              existing.content = item.content; existing.updatedAt = item.updatedAt;
            } else {
              if (next.some(file => file.id === item.id)) item.id = crypto.randomUUID();
              next.push(item);
            }
          }
          files = next;
          activeFileId = next.find(file => file.name.toLowerCase() === imported[0]?.name.toLowerCase())?.id || activeFileId;
          if (write()) { render(); setStatus("Backup project berhasil diimpor."); }
          else { files = previous; activeFileId = previousActive; render(); setStatus("Impor dibatalkan karena penyimpanan browser penuh."); }
          event.target.value = "";
          return;
        }
      } catch (error) {
        setStatus("Backup JSON tidak valid: " + error.message);
        event.target.value = "";
        return;
      }
    }
    const previous = files.map(file => ({ ...file }));
    const previousActive = activeFileId;
    for (const file of incoming) {
      if (file.size > MAX_FILE_CHARS * 4) { setStatus(file.name + " terlalu besar."); continue; }
      const content = await file.text();
      if (content.length > MAX_FILE_CHARS) { setStatus(file.name + " melewati batas 250.000 karakter."); continue; }
      const name = safeName(file.name); const existing = files.find(item => item.name.toLowerCase() === name.toLowerCase());
      if (existing) { if (!window.confirm("Timpa " + name + "?")) continue; existing.content = content; existing.updatedAt = Date.now(); activeFileId = existing.id; }
      else { const item = { id: crypto.randomUUID(), name, content, createdAt: Date.now(), updatedAt: Date.now() }; files.push(item); activeFileId = item.id; }
    }
    if (write()) { render(); setStatus("Impor selesai."); }
    else { files = previous; activeFileId = previousActive; render(); setStatus("Impor dibatalkan karena penyimpanan browser penuh."); }
    event.target.value = "";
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
  $("#projectFilesBtn")?.addEventListener("click", () => { loadProject(); const sidebar = $("#sidebar"); sidebar?.classList.remove("open"); sidebar?.setAttribute("aria-hidden", String(window.matchMedia("(max-width: 760px)").matches)); $("#openSide")?.setAttribute("aria-expanded", "false"); $("#overlay")?.classList.add("show"); $("#projectFilesModal")?.classList.add("show"); $("#projectFileNew")?.focus(); });
  $("#projectFileNew")?.addEventListener("click", createFile);
  $("#projectFileRename")?.addEventListener("click", renameFile);
  $("#projectFileDelete")?.addEventListener("click", deleteFile);
  $("#projectFileExport")?.addEventListener("click", exportFile);
  $("#projectExportAll")?.addEventListener("click", exportProject);
  $("#projectFileAskAI")?.addEventListener("click", askAI);
  $("#projectFileImportBtn")?.addEventListener("click", () => importInput?.click());
  importInput?.addEventListener("change", importFiles);
  editor?.addEventListener("input", () => saveCurrent(false));
  window.addEventListener("oddbean:project-change", loadProject);

  let pendingChanges = [];
  let validationPassed = false;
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
  function scanDelimiters(source, label) {
    const stack = [];
    let quote = "", escaped = false, lineComment = false, blockComment = false;
    const templateQuote = String.fromCharCode(96);
    for (let i = 0; i < source.length; i++) {
      const ch = source[i], next = source[i + 1];
      if (lineComment) { if (ch === "\n") lineComment = false; continue; }
      if (blockComment) { if (ch === "*" && next === "/") { blockComment = false; i++; } continue; }
      if (quote) {
        if (escaped) { escaped = false; continue; }
        if (ch === "\\") { escaped = true; continue; }
        if (ch === quote) quote = "";
        continue;
      }
      if (ch === "'" || ch === '"' || ch === templateQuote) { quote = ch; continue; }
      if (label === "JavaScript" && ch === "/" && next === "/") { lineComment = true; i++; continue; }
      if (ch === "/" && next === "*") { blockComment = true; i++; continue; }
      if ("({[".includes(ch)) stack.push({ch, at:i});
      else if (")}]".includes(ch)) {
        const expected = ch === ")" ? "(" : ch === "}" ? "{" : "[";
        const open = stack.pop();
        if (!open || open.ch !== expected) return label + ": penutup " + ch + " tidak cocok (karakter " + (i + 1) + ").";
      }
    }
    if (quote) return label + ": string belum ditutup.";
    if (blockComment) return label + ": komentar belum ditutup.";
    if (stack.length) return label + ": " + stack[stack.length - 1].ch + " belum ditutup.";
    return "";
  }
  function validateHtml(source) {
    const doc = new DOMParser().parseFromString(source, "text/html");
    const ids = [...doc.querySelectorAll("[id]")].map(node => node.id);
    const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
    const missingTargets = [...doc.querySelectorAll("[for], [aria-labelledby], [aria-describedby]")].flatMap(node => {
      const values = [node.getAttribute("for"), node.getAttribute("aria-labelledby"), node.getAttribute("aria-describedby")].filter(Boolean).flatMap(value => value.split(/\s+/));
      return values.filter(id => !doc.getElementById(id));
    });
    const warnings = [];
    if (duplicates.length) warnings.push("ID duplikat: " + [...new Set(duplicates)].slice(0, 5).join(", "));
    if (missingTargets.length) warnings.push("Referensi elemen tidak ditemukan: " + [...new Set(missingTargets)].slice(0, 5).join(", "));
    return {errors: [], warnings, detail: "HTML berhasil dibaca oleh parser browser."};
  }
  function validateChange(change) {
    const ext = change.name.split(".").pop().toLowerCase();
    if (["js","mjs","cjs","jsx","ts","tsx"].includes(ext)) {
      const error = scanDelimiters(change.content, "JavaScript");
      return {errors: error ? [error] : [], warnings: ["Pemeriksaan JavaScript hanya memeriksa pasangan tanda kurung, string, dan komentar; bukan pemeriksaan sintaks penuh atau runtime."], detail: error ? "Struktur JavaScript bermasalah." : "Struktur dasar JavaScript terlihat seimbang."};
    }
    if (["css","scss","sass","less"].includes(ext)) {
      const error = scanDelimiters(change.content, "CSS");
      const warnings = [];
      if (!error && typeof CSSStyleSheet !== "undefined") {
        try { const sheet = new CSSStyleSheet(); sheet.replaceSync(change.content); }
        catch (issue) { return {errors:["CSS: " + issue.message], warnings, detail:"Browser menolak stylesheet."}; }
      } else if (typeof CSSStyleSheet === "undefined") warnings.push("Parser CSS browser tidak tersedia; hanya pemeriksaan struktur dasar.");
      return {errors:error ? [error] : [], warnings, detail:error ? "Struktur CSS bermasalah." : "Struktur dasar CSS lolos."};
    }
    if (["html","htm"].includes(ext)) return validateHtml(change.content);
    return {errors:[], warnings:["Belum ada validator khusus untuk ." + ext + "; file ini tetap perlu ditinjau manual."], detail:"Pemeriksaan otomatis khusus tidak tersedia."};
  }
  function validatePatch() {
    const output = $("#projectPatchValidation"), apply = $("#projectPatchApply");
    if (!pendingChanges.length) { setStatus("Preview patch dulu sebelum validasi."); return; }
    validationPassed = false; apply.disabled = true;
    const results = pendingChanges.map(change => ({name:change.name, ...validateChange(change)}));
    const errors = results.flatMap(result => result.errors.map(message => "ERROR · " + result.name + " — " + message));
    const warnings = results.flatMap(result => result.warnings.map(message => "WARN · " + result.name + " — " + message));
    const lines = results.map(result => (result.errors.length ? "✕ " : "✓ ") + result.name + " — " + result.detail);
    output.textContent = [...lines, ...errors, ...warnings].join("\n") || "Tidak ada file untuk diperiksa.";
    validationPassed = errors.length === 0;
    apply.disabled = !validationPassed;
    setStatus(validationPassed ? "Validasi struktur selesai. Tinjau patch sebelum Apply." : "Validasi menemukan error. Perbaiki patch lalu preview dan validasi ulang.");
  }
  function previewPatch() {
    const diff = $("#projectPatchDiff"), apply = $("#projectPatchApply");
    validationPassed = false;
    apply.disabled = true;
    $("#projectPatchValidation").textContent = "Belum divalidasi. Jalankan Validate patch setelah preview.";
    try {
      pendingChanges = parsePatch();
      const summary = pendingChanges.map(change => {
        const old = files.find(file => file.name.toLowerCase() === change.name.toLowerCase());
        return (old ? "UPDATE " : "CREATE ") + change.name + "\n  current: " + (old ? old.content.length : 0) + " chars\n  proposed: " + change.content.length + " chars\n\n" + change.content.slice(0, 1600) + (change.content.length > 1600 ? "\n… preview truncated …" : "");
      }).join("\n\n────────────────────────\n\n");
      diff.textContent = summary;
      apply.disabled = true;
      setStatus(pendingChanges.length + " perubahan siap ditinjau. Jalankan Validate patch sebelum Apply.");
    } catch (error) {
      pendingChanges = []; validationPassed = false; apply.disabled = true; diff.textContent = error.message; $("#projectPatchValidation").textContent = "Patch belum valid."; setStatus("Patch tidak valid.");
    }
  }
  function applyPatch() {
    if (!pendingChanges.length || !validationPassed) { setStatus("Jalankan Validate patch dan perbaiki error sebelum Apply."); return; }
    if (!window.confirm("Terapkan " + pendingChanges.length + " perubahan ke project ini?")) return;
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
    pendingChanges = []; validationPassed = false; $("#projectPatchApply").disabled = true; $("#projectPatchValidation").textContent = "Patch sudah diterapkan."; render();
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
  $("#projectPatchValidate")?.addEventListener("click", validatePatch);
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
      return saved.slice(0, 40).map(file => "- " + String(file.name || "unnamed") + " (" + String(file.content || "").length + " chars)").join("\n");
    },
    getContext(projectId) {
      if (!projectId) return "";
      let saved = [];
      try { saved = JSON.parse(localStorage.getItem(keyFor(projectId)) || "[]"); } catch {}
      if (!Array.isArray(saved) || !saved.length) return "";
      const selected = saved.filter(file => file && file.inAiContext !== false).slice(0, 12);
      return selected.map(file => "\n\n[Project file: " + file.name + "]\n" + String(file.content || "").slice(0, 12000)).join("");
    },
    getFiles(projectId) { try { const saved = JSON.parse(localStorage.getItem(keyFor(projectId)) || "[]"); return Array.isArray(saved) ? saved : []; } catch { return []; } },
    getAll() {
      const result = {};
      const prefix = "oddbean_project_files_v1:";
      for (let index=0; index<localStorage.length; index++) {
        const key = localStorage.key(index);
        if (!key || !key.startsWith(prefix)) continue;
        const id = key.slice(prefix.length);
        try {
          const value = JSON.parse(localStorage.getItem(key) || "[]");
          if (Array.isArray(value)) result[id] = value.filter(file => file && typeof file.id === "string" && typeof file.name === "string" && typeof file.content === "string");
        } catch {}
      }
      if (!Object.prototype.hasOwnProperty.call(result, "personal")) result.personal = [];
      return result;
    },
    replaceAll(next) {
      if (!next || typeof next !== "object" || Array.isArray(next) || Object.keys(next).length > 1001) return false;
      const prefix = "oddbean_project_files_v1:";
      const cleaned = {};
      for (const [id, value] of Object.entries(next)) {
        if (!/^(personal|[A-Za-z0-9_-]{1,100})$/.test(id) || !Array.isArray(value) || value.length > 500) return false;
        cleaned[id] = value.filter(file => file && typeof file.id === "string" && typeof file.name === "string" && typeof file.content === "string")
          .map(file => ({...file, name:safeName(file.name), content:file.content.slice(0,MAX_FILE_CHARS)}));
      }
      const previous = {};
      const oldKeys = [];
      for (let index=0; index<localStorage.length; index++) {
        const key=localStorage.key(index);
        if (key?.startsWith(prefix)) { oldKeys.push(key); previous[key]=localStorage.getItem(key); }
      }
      try {
        oldKeys.forEach(key => localStorage.removeItem(key));
        for (const [id,value] of Object.entries(cleaned)) localStorage.setItem(prefix+id,JSON.stringify(value));
        loadProject();
        window.dispatchEvent(new Event("oddbean:local-data-changed"));
        return true;
      } catch {
        try {
          for (let index=localStorage.length-1; index>=0; index--) {
            const key=localStorage.key(index);
            if (key?.startsWith(prefix)) localStorage.removeItem(key);
          }
          for (const [key,value] of Object.entries(previous)) localStorage.setItem(key,value);
        } catch {}
        loadProject();
        return false;
      }
    }
  };
  loadProject();
})();
