const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const prompt=$("#prompt"), conversation=$("#conversation"), welcome=$("#welcome"), toast=$("#toast");
let history=[],busy=false,providerConfig={apiKey:"",baseUrl:"https://openrouter.ai/api/v1",model:""};
function notify(s){toast.textContent=s;toast.classList.add("show");setTimeout(()=>toast.classList.remove("show"),2600)}
function openModal(el){$("#overlay").classList.add("show");el.classList.add("show")}
function closeModals(){$("#overlay").classList.remove("show");$$(".model-modal,.settings-modal").forEach(x=>x.classList.remove("show"))}
function openSettings(){ $("#apiKeyInput").value=providerConfig.apiKey; $("#baseUrlInput").value=providerConfig.baseUrl; $("#modelIdInput").value=providerConfig.model; openModal($("#settingsModal")); }
$("#modelBtn").onclick=()=>openModal($("#modelModal"));
$("#settingsBtn").onclick=$("#settingsTop").onclick=openSettings;
$("#overlay").onclick=closeModals;$$("[data-close]").forEach(x=>x.onclick=closeModals);
$$(".model-option").forEach(b=>b.onclick=()=>{const name=b.dataset.model;$("#modelName").textContent=name;$("#modelIdInput").value=name;providerConfig.model=name;closeModals();notify("Model dipilih: "+name)});
$("#saveConfigBtn").onclick=()=>{providerConfig={apiKey:$("#apiKeyInput").value.trim(),baseUrl:$("#baseUrlInput").value.trim(),model:$("#modelIdInput").value.trim()};if(!providerConfig.apiKey||!providerConfig.baseUrl||!providerConfig.model){$("#configStatus").textContent="Isi ketiga kolom terlebih dahulu.";return}$("#modelName").textContent=providerConfig.model;$("#configStatus").textContent="Konfigurasi tersimpan sementara di tab ini.";};
$("#testConfigBtn").onclick=async()=>{const c={apiKey:$("#apiKeyInput").value.trim(),baseUrl:$("#baseUrlInput").value.trim(),model:$("#modelIdInput").value.trim()};const status=$("#configStatus");if(!c.apiKey||!c.baseUrl||!c.model){status.textContent="Isi API Key, Base URL, dan Model ID terlebih dahulu.";return}status.textContent="Menguji koneksi...";try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:[{role:"user",content:"Reply with OK"}],provider:c,testConnection:true})});const d=await r.json();if(!r.ok)throw new Error(d.error||"Koneksi gagal");providerConfig=c;$("#modelName").textContent=c.model;status.textContent="Koneksi berhasil. Provider mengirim respons."; }catch(e){status.textContent="Gagal: "+e.message}};
$("#openSide").onclick=()=>{$("#sidebar").classList.add("open");$("#overlay").classList.add("show")};
$("#closeSide").onclick=()=>{$("#sidebar").classList.remove("open");$("#overlay").classList.remove("show")};
$("#moreBtn").onclick=()=>notify("Menu tambahan segera tersedia.");
$$(".nav").forEach(b=>b.onclick=()=>{if(b.dataset.page==="chat"){resetChat();$("#sidebar").classList.remove("open");$("#overlay").classList.remove("show")}else notify(b.textContent.trim()+" — workspace ini siap dikembangkan.")});
$("#searchChats").oninput=e=>{$$("#recents button").forEach(b=>b.style.display=b.textContent.toLowerCase().includes(e.target.value.toLowerCase())?"":"none")};
$("#shareBtn").onclick=async()=>{try{await navigator.clipboard.writeText(location.href);notify("Link berhasil disalin.")}catch{notify("Salin URL dari address bar browser.")}};
$("#toolsBtn").onclick=()=>$("#toolsMenu").classList.toggle("show");
$$("[data-tool]").forEach(b=>b.onclick=()=>{notify(b.dataset.tool+" dipilih");$("#toolsMenu").classList.remove("show")});
$("#searchToggle").onclick=()=>{$("#searchToggle").classList.toggle("selected");notify("Web search "+($("#searchToggle").classList.contains("selected")?"aktif":"nonaktif"))};
$("#codeToggle").onclick=()=>{$("#codeToggle").classList.toggle("selected");notify("Mode code "+($("#codeToggle").classList.contains("selected")?"aktif":"nonaktif"))};
$("#thinkingBtn").onclick=()=>notify("Thinking mode: Balanced");
$("#attachBtn").onclick=()=>$("#fileInput").click();
$("#fileInput").onchange=e=>{const names=[...e.target.files].map(f=>f.name);if(names.length)notify("File dipilih: "+names.join(", "));};
$$("[data-prompt]").forEach(b=>b.onclick=()=>{prompt.value=b.dataset.prompt;prompt.focus();autoSize()});
function autoSize(){prompt.style.height="auto";prompt.style.height=Math.min(prompt.scrollHeight,150)+"px"}
prompt.addEventListener("input",autoSize);
prompt.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
function addMessage(role,text){const d=document.createElement("div");d.className="message "+role;const who=document.createElement("div");who.className="who";who.textContent=role==="user"?"You":"Oddbean";const body=document.createElement("div");body.textContent=text;d.append(who,body);conversation.append(d);conversation.scrollTop=conversation.scrollHeight;return body}
async function send(){const text=prompt.value.trim();if(!text||busy)return;if(!providerConfig.apiKey||!providerConfig.baseUrl||!providerConfig.model){notify("Atur API provider dulu lewat Settings.");openSettings();return}welcome.style.display="none";prompt.value="";autoSize();history.push({role:"user",content:text});addMessage("user",text);const out=addMessage("assistant","Thinking...");busy=true;$("#sendBtn").disabled=true;
try{const r=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({messages:history,provider:providerConfig})});const data=await r.json();if(!r.ok)throw new Error(data.error||"Request failed");out.textContent=data.reply;history.push({role:"assistant",content:data.reply})}catch(e){out.textContent="Belum bisa terhubung ke AI. "+e.message;history.pop()}finally{busy=false;$("#sendBtn").disabled=false;conversation.scrollTop=conversation.scrollHeight}}
$("#sendBtn").onclick=send;
function resetChat(){history=[];conversation.innerHTML="";welcome.style.display="block";prompt.value="";autoSize()}
$("#recents").addEventListener("click",e=>{if(e.target.tagName==="BUTTON"){prompt.value="Lanjutkan topik: "+e.target.textContent;prompt.focus();}});
