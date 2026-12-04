(() => {
  const $ = (s) => document.querySelector(s);
  const getStoreKey = () => { const project = window.OddbeanWorkspace?.getActiveProject?.(); return "oddbean_codelab_v1:" + (project?.id || "personal"); };
  let currentStoreKey = getStoreKey();
  const fields = { html: $("#labHtml"), css: $("#labCss"), js: $("#labJs") };
  const tabs = [...document.querySelectorAll("[data-lab-tab]")];
  const status = $("#labStatus");
  const frame = $("#labPreview");
  let active = "html";
  const defaults = {
    html: '<main class="card"><span class="eyebrow">MADE IN ODDBEAN</span><h1>Your next idea starts here.</h1><p>Edit the code, then run your preview.</p><button id="action">Try it</button></main>',
    css: 'body{margin:0;min-height:100vh;display:grid;place-items:center;background:#f4f1e8;color:#292b22;font-family:system-ui,sans-serif}.card{max-width:560px;margin:24px;padding:42px;border:1px solid #dcd9cc;border-radius:24px;background:#fbfaf5;box-shadow:0 18px 60px #34351c12}.eyebrow{color:#718c32;font-size:11px;font-weight:800;letter-spacing:2px}h1{font-size:clamp(32px,7vw,56px);line-height:1.02;letter-spacing:-2px}p{color:#777}button{border:0;border-radius:12px;background:#a5cc3c;padding:12px 18px;font-weight:700;cursor:pointer}',
    js: 'document.querySelector("#action")?.addEventListener("click",()=>{document.querySelector("p").textContent="Nice. You just made something."});'
  };
  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(currentStoreKey) || "null");
      Object.keys(fields).forEach(key => fields[key].value = saved?.[key] ?? defaults[key]);
    } catch {
      Object.keys(fields).forEach(key => fields[key].value = defaults[key]);
    }
  }
  function setTab(tab) {
    active = tab;
    tabs.forEach(button => button.classList.toggle("active", button.dataset.labTab === tab));
    Object.entries(fields).forEach(([key, field]) => field.hidden = key !== tab);
    fields[tab].focus();
  }
  function run() {
    const html = fields.html.value;
    const css = fields.css.value.replace(/<\/style/gi, "<\\/style");
    const js = fields.js.value.replace(/<\/script/gi, "<\\/script");
    frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css + '</style></head><body>' + html + '<script>' + js + '<\\/script></body></html>';
    status.textContent = "Preview updated · runs in an isolated sandbox";
  }
  function save() {
    const data = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value]));
    try {
      localStorage.setItem(currentStoreKey, JSON.stringify(data));
      status.textContent = "Draft saved on this device";
    } catch {
      status.textContent = "Could not save draft in this browser";
    }
  }
  $("#labAskAI").addEventListener("click", () => { const project = window.OddbeanWorkspace?.getActiveProject?.(); const request = "Help me improve this Code Lab project. Return complete updated HTML, CSS, and JavaScript in separate fenced code blocks. Explain any important changes.\n\n" + (project ? "Project: " + project.name + "\n" : "") + "HTML:\n```html\n" + fields.html.value + "\n```\nCSS:\n```css\n" + fields.css.value + "\n```\nJavaScript:\n```javascript\n" + fields.js.value + "\n```"; const composer = document.querySelector("#prompt"); if (composer) { composer.value = request; composer.dispatchEvent(new Event("input", { bubbles: true })); document.querySelector("#overlay")?.classList.remove("show"); document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("show")); composer.focus(); } });
  window.addEventListener("oddbean:project-change", () => { const data = Object.fromEntries(Object.entries(fields).map(([key, field]) => [key, field.value])); try { localStorage.setItem(currentStoreKey, JSON.stringify(data)); } catch {} currentStoreKey = getStoreKey(); load(); run(); });
  $("#labRun").addEventListener("click", run);
  $("#labSave").addEventListener("click", save);
  $("#labReset").addEventListener("click", () => {
    if (!window.confirm("Reset this Code Lab draft to the starter example?")) return;
    Object.keys(fields).forEach(key => fields[key].value = defaults[key]);
    run();
    save();
  });
  tabs.forEach(button => button.addEventListener("click", () => setTab(button.dataset.labTab)));
  Object.values(fields).forEach(field => field.addEventListener("keydown", event => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") run();
  }));
  window.OddbeanCodeLab = {
    openWithFile(file) {
      const name = String(file?.name || "").toLowerCase();
      const target = name.endsWith(".html") || name.endsWith(".htm") ? "html" : name.endsWith(".css") ? "css" : name.endsWith(".js") ? "js" : "";
      if (!target) return false;
      fields[target].value = String(file.content || "");
      currentStoreKey = getStoreKey();
      save();
      setTab(target);
      run();
      return true;
    }
  };
  load();
  setTab("html");
  run();
})();