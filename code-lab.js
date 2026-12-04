(() => {
  const $ = (s) => document.querySelector(s);
  const getStoreKey = () => { const project = window.OddbeanWorkspace?.getActiveProject?.(); return "oddbean_codelab_v1:" + (project?.id || "personal"); };
  let currentStoreKey = getStoreKey();
  const fields = { html: $("#labHtml"), css: $("#labCss"), js: $("#labJs") };
  const tabs = [...document.querySelectorAll("[data-lab-tab]")];
  const status = $("#labStatus");
  const frame = $("#labPreview");
  let active = "html";
  let previewErrors = [];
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
  function showErrors() {
    const output = $("#labErrors"), button = $("#labFixAI");
    if (!output || !button) return;
    output.textContent = previewErrors.length ? previewErrors.map((item, index) => (index + 1) + ". " + item.message + (item.line ? " (line " + item.line + (item.column ? ", column " + item.column : "") + ")" : "")).join("\n") : "No preview errors captured.";
    output.hidden = previewErrors.length === 0;
    button.disabled = previewErrors.length === 0;
  }
  function run() {
    const html = fields.html.value;
    const css = fields.css.value.replace(/<\/style/gi, "<\\/style");
    const userJs = fields.js.value.replace(/<\/script/gi, "<\\/script");
    previewErrors = [];
    showErrors();
    const monitor = '<script>' +
      '(()=>{const send=(message,line,column)=>{try{parent.postMessage({type:"oddbean-lab-error",message:String(message||"Unknown preview error").slice(0,1200),line:line||0,column:column||0},"*")}catch(e){}};' +
      'window.addEventListener("error",e=>send(e.message||"Script error",e.lineno,e.colno));' +
      'window.addEventListener("unhandledrejection",e=>send(e.reason?.message||e.reason,e.reason?.lineNumber,e.reason?.columnNumber));' +
      'const original=console.error.bind(console);console.error=(...args)=>{send(args.map(x=>{try{return typeof x==="string"?x:JSON.stringify(x)}catch(e){return String(x)}}).join(" ").slice(0,1200));original(...args)};' +
      '})();' + '</scr' + 'ipt>';
    const previewPolicy = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; media-src data: blob:; connect-src 'none'; object-src 'none'; frame-src 'none'; form-action 'none'; base-uri 'none'";
    const policyMeta = '<meta http-equiv="Content-Security-Policy" content="' + previewPolicy + '">';
    frame.srcdoc = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' + policyMeta + '<style>' + css + '</style></head><body>' + html + monitor + '<script>' + userJs + '</scr' + 'ipt></body></html>';
    status.textContent = "Preview updated · waiting for runtime diagnostics";
  }
  window.addEventListener("message", event => {
    if (!frame || event.source !== frame.contentWindow || !event.data || event.data.type !== "oddbean-lab-error") return;
    const message = String(event.data.message || "Preview error").slice(0, 1200);
    if (previewErrors.some(item => item.message === message)) return;
    previewErrors.push({message, line:Number(event.data.line)||0, column:Number(event.data.column)||0});
    previewErrors = previewErrors.slice(-8);
    showErrors();
    status.textContent = previewErrors.length + " preview error(s) captured · ask AI to investigate";
  });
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
  $("#labFixAI")?.addEventListener("click", () => {
    if (!previewErrors.length) return;
    const project = window.OddbeanWorkspace?.getActiveProject?.();
    const errors = previewErrors.map((item, index) => (index + 1) + ". " + item.message + (item.line ? " (line " + item.line + ", column " + item.column + ")" : "")).join("\n");
    const request = "Help debug this Oddbean Code Lab preview. Diagnose the captured browser errors, then return complete corrected HTML, CSS, and JavaScript in three separate fenced code blocks labeled html, css, and javascript. Preserve existing design and behavior unless a change is needed. Explain the root cause briefly after the code. Do not claim you ran the code.\n\nCaptured preview errors:\n" + errors + "\n\n" + (project ? "Project: " + project.name + "\n" : "") + "HTML:\n```html\n" + fields.html.value + "\n```\nCSS:\n```css\n" + fields.css.value + "\n```\nJavaScript:\n```javascript\n" + fields.js.value + "\n```";
    const composer = $("#prompt");
    if (!composer) { status.textContent = "Composer tidak ditemukan."; return; }
    composer.value = request;
    composer.dispatchEvent(new Event("input", {bubbles:true}));
    $("#overlay")?.classList.remove("show");
    document.querySelectorAll(".modal").forEach(modal => modal.classList.remove("show"));
    composer.focus();
  });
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
  function parseAiCodeResponse(raw) {
    const source = String(raw || "");
    const pattern = /```([a-zA-Z0-9_+-]*)[ \t]*\n([\s\S]*?)```/g;
    const result = {};
    let match;
    while ((match = pattern.exec(source))) {
      const language = match[1].toLowerCase();
      const target = ["html","htm","markup"].includes(language) ? "html"
        : ["css","scss"].includes(language) ? "css"
        : ["js","javascript","jsx","typescript","ts"].includes(language) ? "js" : "";
      if (target && !Object.prototype.hasOwnProperty.call(result, target)) result[target] = match[2].replace(/\n$/, "");
    }
    return Object.keys(result).length >= 2 ? result : null;
  }
  function stageAiResponse(raw) {
    const parsed = parseAiCodeResponse(raw);
    if (!parsed) return false;
    Object.entries(parsed).forEach(([key, value]) => { fields[key].value = value; });
    const first = ["html","css","js"].find(key => Object.prototype.hasOwnProperty.call(parsed, key));
    setTab(first);
    previewErrors = [];
    showErrors();
    status.textContent = "AI code dimuat sebagai draft sementara. Periksa, lalu klik Run untuk preview atau Save draft untuk menyimpan.";
    return true;
  }
  window.OddbeanCodeLab = {
    stageAiResponse,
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