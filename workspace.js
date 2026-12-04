(() => {
  "use strict";
  const $ = (selector) => document.querySelector(selector);
  const PROJECTS_KEY = "oddbean_projects_v1";
  const PROMPTS_KEY = "oddbean_prompt_presets_v1";
  const ACTIVE_KEY = "oddbean_active_project_v1";
  const safeRead = (key, fallback) => {
    try { const value = JSON.parse(localStorage.getItem(key) || "null"); return value ?? fallback; }
    catch { return fallback; }
  };
  const safeWrite = (key, value) => {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  };
  let projects = safeRead(PROJECTS_KEY, []);
  if (!Array.isArray(projects)) projects = [];
  projects = projects.filter(project => project && typeof project.id === "string").map(project => ({
    id: project.id,
    name: String(project.name || "Untitled project").slice(0, 60),
    description: String(project.description || "").slice(0, 180),
    instructions: String(project.instructions || "").slice(0, 5000),
    createdAt: Number(project.createdAt) || Date.now()
  }));
  let prompts = safeRead(PROMPTS_KEY, []);
  if (!Array.isArray(prompts)) prompts = [];
  prompts = prompts.filter(item => item && typeof item.id === "string" && typeof item.body === "string")
    .map(item => ({ id: item.id, name: String(item.name || "Untitled prompt").slice(0, 50), body: item.body.slice(0, 12000), createdAt: Number(item.createdAt) || Date.now() }));
  let activeId = "";
  try { activeId = localStorage.getItem(ACTIVE_KEY) || ""; } catch {}
  const getActiveProject = () => projects.find(project => project.id === activeId) || null;
  const setActive = (id) => {
    activeId = projects.some(project => project.id === id) ? id : "";
    try { localStorage.setItem(ACTIVE_KEY, activeId); } catch {}
    renderProjectSelect();
    renderProjects();
    window.dispatchEvent(new CustomEvent("oddbean:project-change", { detail: getActiveProject() }));
  };
  function renderProjectSelect() {
    const select = $("#activeProjectSelect");
    if (!select) return;
    select.replaceChildren();
    const personal = document.createElement("option");
    personal.value = "";
    personal.textContent = "Personal workspace";
    select.append(personal);
    projects.forEach(project => {
      const option = document.createElement("option");
      option.value = project.id;
      option.textContent = project.name;
      select.append(option);
    });
    select.value = activeId;
  }
  function renderProjects() {
    const root = $("#projectList");
    if (!root) return;
    root.replaceChildren();
    if (!projects.length) {
      const empty = document.createElement("p");
      empty.className = "empty-history";
      empty.textContent = "Belum ada project. Buat project pertama dari form di atas.";
      root.append(empty);
      return;
    }
    projects.forEach(project => {
      const row = document.createElement("div");
      row.className = "project-row" + (project.id === activeId ? " active" : "");
      const details = document.createElement("div");
      details.className = "project-details";
      const name = document.createElement("b");
      name.textContent = project.name;
      const description = document.createElement("small");
      description.textContent = project.description || "No description";
      details.append(name, description);
      const actions = document.createElement("div");
      actions.className = "project-actions";
      const use = document.createElement("button");
      use.type = "button";
      use.textContent = project.id === activeId ? "Active" : "Open";
      use.disabled = project.id === activeId;
      use.addEventListener("click", () => setActive(project.id));
      const edit = document.createElement("button");
      edit.type = "button";
      edit.textContent = "Edit";
      edit.addEventListener("click", () => {
        const nextName = window.prompt("Nama project:", project.name);
        if (nextName === null || !nextName.trim()) return;
        const nextDescription = window.prompt("Deskripsi project:", project.description || "") ;
        if (nextDescription === null) return;
        const previous = { name: project.name, description: project.description };
        project.name = nextName.trim().slice(0, 60);
        project.description = nextDescription.trim().slice(0, 180);
        if (!safeWrite(PROJECTS_KEY, projects)) {
          Object.assign(project, previous);
          alert("Penyimpanan browser penuh. Perubahan project belum tersimpan.");
        }
        renderProjectSelect(); renderProjects();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.textContent = "Delete";
      remove.addEventListener("click", () => {
        if (!window.confirm("Hapus project ini? Chat yang sudah ada tidak ikut dihapus.")) return;
        const previousProjects = projects;
        projects = projects.filter(item => item.id !== project.id);
        if (!safeWrite(PROJECTS_KEY, projects)) {
          projects = previousProjects;
          alert("Penyimpanan browser penuh. Project belum dihapus.");
          renderProjectSelect(); renderProjects();
          return;
        }
        if (activeId === project.id) setActive("");
        else { renderProjectSelect(); renderProjects(); }
      });
      actions.append(use, edit, remove);
      row.append(details, actions);
      root.append(row);
    });
  }
  function renderPrompts() {
    const root = $("#promptPresetList");
    if (!root) return;
    root.querySelectorAll("[data-saved-prompt]").forEach(node => node.remove());
    prompts.forEach(item => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.savedPrompt = item.id;
      button.textContent = item.name;
      button.addEventListener("click", () => {
        const composer = $("#prompt");
        if (!composer) return;
        composer.value = item.body;
        composer.focus();
        composer.dispatchEvent(new Event("input", { bubbles: true }));
        $("#overlay")?.classList.remove("show");
        document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("show"));
      });
      root.append(button);
    });
  }
  $("#activeProjectSelect")?.addEventListener("change", event => setActive(event.target.value));
  $("#projectsBtn")?.addEventListener("click", () => { renderProjects(); });
  $("#addProjectBtn")?.addEventListener("click", () => {
    const name = $("#projectName")?.value.trim();
    if (!name) { $("#projectName")?.focus(); return; }
    const project = {
      id: crypto.randomUUID(),
      name: name.slice(0, 60),
      description: ($("#projectDescription")?.value || "").trim().slice(0, 180),
      instructions: ($("#projectInstructions")?.value || "").trim().slice(0, 5000),
      createdAt: Date.now()
    };
    projects.push(project);
    if (!safeWrite(PROJECTS_KEY, projects)) { projects.pop(); alert("Penyimpanan browser penuh. Project tidak dapat disimpan."); return; }
    $("#projectName").value = "";
    $("#projectDescription").value = "";
    $("#projectInstructions").value = "";
    setActive(project.id);
  });
  const openPromptLibrary = () => { renderPrompts(); $("#overlay")?.classList.add("show"); $("#agentsModal")?.classList.add("show"); };
  $("#promptLibraryBtn")?.addEventListener("click", openPromptLibrary);
  $("#promptLibraryComposerBtn")?.addEventListener("click", openPromptLibrary);
  $("#savePromptPresetBtn")?.addEventListener("click", () => {
    const name = ($("#promptPresetName")?.value || "").trim();
    const body = ($("#promptPresetBody")?.value || "").trim();
    if (!name || !body) { alert("Isi nama dan instruksi prompt terlebih dahulu."); return; }
    prompts.push({ id: crypto.randomUUID(), name: name.slice(0, 50), body: body.slice(0, 12000), createdAt: Date.now() });
    if (!safeWrite(PROMPTS_KEY, prompts)) { prompts.pop(); alert("Penyimpanan browser penuh. Prompt tidak dapat disimpan."); return; }
    $("#promptPresetName").value = "";
    $("#promptPresetBody").value = "";
    renderPrompts();
  });
  window.OddbeanWorkspace = { getActiveProject, getProjectById: id => projects.find(project => project.id === id) || null, getProjects: () => [...projects], setActiveProject: setActive, renderProjects };
  renderProjectSelect();
  renderProjects();
  renderPrompts();
})();