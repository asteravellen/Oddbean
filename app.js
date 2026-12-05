function attachCodeLabResponse(body,content){
 if(!window.OddbeanCodeLab?.stageAiResponse)return;
 const actions=body?.parentElement?.querySelector(".message-actions");
 if(!actions||actions.querySelector(".codelab-response-action"))return;
 const button=document.createElement("button");button.type="button";button.className="codelab-response-action";button.textContent="Open in Code Lab";
 button.onclick=()=>{
  if(!window.OddbeanCodeLab?.stageAiResponse(content)){notify("Belum menemukan minimal dua code block HTML/CSS/JS berlabel.");return}
  $("#overlay")?.classList.add("show");$("#codeLabModal")?.classList.add("show");
 };
 actions.prepend(button);
}
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const prompt=$("#prompt"),conversation=$("#conversation"),welcome=$("#welcome"),toast=$("#toast");
const STORE="oddbean_chats_v2",PROJECTS="oddbean_projects_v1",PROFILE_STORE="oddbean_provider_profiles_v1",USAGE_STORE="oddbean_usage_logs_v1";
let providerConfig={apiKey:"",baseUrl:"",model:"",protocol:"auto"},providerProfiles=[],activeProfileId="",usageLogs=[],chats=[],activeChat=null,attachments=[],busy=false,codeMode=false,showArchived=false;
try{sessionStorage.removeItem("oddbean_provider")}catch{}
try{const savedProfiles=JSON.parse(sessionStorage.getItem(PROFILE_STORE)||"[]");providerProfiles=Array.isArray(savedProfiles)?savedProfiles.filter(p=>p&&typeof p.id==="string").map(p=>({...p,name:String(p.name||"Provider profile"),config:{baseUrl:typeof p.config?.baseUrl==="string"?p.config.baseUrl:"",model:typeof p.config?.model==="string"?p.config.model:"",protocol:["auto","openai","gemini","anthropic"].includes(p.config?.protocol)?p.config.protocol:"auto"}})):[]}catch{providerProfiles=[]}try{sessionStorage.setItem(PROFILE_STORE,JSON.stringify(providerProfiles))}catch{}
try{const savedUsage=JSON.parse(localStorage.getItem(USAGE_STORE)||"[]");usageLogs=Array.isArray(savedUsage)?savedUsage.filter(item=>item&&typeof item==="object"):[]}catch{usageLogs=[]}
try{const savedChats=JSON.parse(localStorage.getItem(STORE)||"[]");chats=Array.isArray(savedChats)?savedChats.filter(chat=>chat&&typeof chat.id==="string"&&Array.isArray(chat.messages)).map(chat=>({...chat,title:String(chat.title||"New chat"),updated:Number(chat.updated)||0,messages:chat.messages.filter(message=>message&&["user","assistant","system"].includes(message.role)&&(typeof message.content==="string"||Array.isArray(message.content)))})):[]}catch{chats=[]}
function notify(message){toast.textContent=message;toast.classList.add("show");clearTimeout(notify.timer);notify.timer=setTimeout(()=>toast.classList.remove("show"),2600)}
function persistChats(){try{localStorage.setItem(STORE,JSON.stringify(chats));return true}catch(error){notify("Penyimpanan chat browser penuh atau tidak tersedia. Ekspor chat untuk membuat cadangan.");return false}}
function persistProvider(){/* API keys remain in memory only; never persist secrets in browser storage. */}
function setSidebarOpen(open){
 const sidebar=$("#sidebar"),overlay=$("#overlay"),trigger=$("#openSide");
 if(!sidebar||!overlay)return;
 sidebar.classList.toggle("open",open);
 overlay.classList.toggle("show",open||$$(".modal").some(m=>m.classList.contains("show")));
 trigger?.setAttribute("aria-expanded",String(open));
 sidebar.setAttribute("aria-hidden",String(!open&&window.matchMedia("(max-width: 760px)").matches));
 if(open)$("#closeSide")?.focus();
 else trigger?.focus({preventScroll:true});
}
function openModal(id){setSidebarOpen(false);$("#overlay").classList.add("show");$(id).classList.add("show")}
function closeModals(){
 $$(".modal").forEach(m=>m.classList.remove("show"));
 setSidebarOpen(false);
 $("#overlay").classList.remove("show");
}
function renderProviderProfiles(){const select=$("#providerProfileSelect");select.innerHTML="";const current=document.createElement("option");current.value="";current.textContent="Current settings";select.append(current);providerProfiles.forEach(p=>{const option=document.createElement("option");option.value=p.id;option.textContent=p.name;select.append(option)});select.value=activeProfileId}
function fillProviderFields(){$("#apiKeyInput").value=providerConfig.apiKey;$("#baseUrlInput").value=providerConfig.baseUrl;$("#modelIdInput").value=providerConfig.model;$("#protocolInput").value=providerConfig.protocol||"auto"}
function openSettings(){renderProviderProfiles();fillProviderFields();openModal("#settingsModal")}
function updateModelLabel(){const configured=!!providerConfig.apiKey;$("#modelName").textContent=providerConfig.model||"Set up a model";let host="ADD YOUR PROVIDER";if(configured){try{host=new URL(providerConfig.baseUrl).host.toUpperCase()}catch{host="CHECK BASE URL"}}$("#providerLabel").textContent=host}
function getWorkModeInstruction(){
 const mode=$("#aiModeSelect")?.value||"chat";
 const instructions={
  chat:"Respond as a helpful general-purpose assistant. Match the user's language and level of detail.",
  coding:"Act as a software engineering partner. Inspect supplied code and constraints, propose robust maintainable changes, explain files affected, and include tests or validation steps when relevant. Never claim execution that did not happen.",
  planning:"Act as a project planner. Break the goal into ordered, realistic steps, identify dependencies and risks, and distinguish confirmed facts from assumptions.",
  debug:"Act as a debugging specialist. Identify likely root causes from the supplied evidence, ask for missing logs only when necessary, and give minimal reproducible fixes plus verification steps.",
  research:"Act as a careful research assistant. Separate established facts from uncertainty, compare credible evidence, and cite sources when available. Do not invent sources or current facts."
 };
 return instructions[mode]||instructions.chat;
}
function updateWorkModeLabel(){
 const mode=$("#aiModeSelect")?.value||"chat";
 const labels={chat:"Chat mode",coding:"Build mode",planning:"Plan mode",debug:"Debug mode",research:"Research mode"};
 const note=$("#toolNote");
 if(note)note.textContent=[labels[mode],codeMode?"Code mode on":""].filter(Boolean).join(" · ");
}
$("#aiModeSelect")?.addEventListener("change",updateWorkModeLabel);
function getCurrent(){return chats.find(c=>c.id===activeChat)}
function manageChat(id,action){const chat=chats.find(c=>c.id===id);if(!chat)return;if(action==="rename"){const name=window.prompt("Nama chat:",chat.title);if(!name||!name.trim())return;chat.title=name.trim()}else if(action==="pin"){chat.pinned=!chat.pinned}else if(action==="archive"){chat.archived=!chat.archived;if(chat.archived&&activeChat===id)newChat()}else if(action==="delete"){if(!window.confirm("Hapus chat ini secara permanen?"))return;chats=chats.filter(c=>c.id!==id);if(activeChat===id)newChat()}persistChats();renderRecents($("#searchChats").value);notify("Chat diperbarui.")}
function renderRecents(filter=""){const root=$("#recents");root.innerHTML="";const filtered=[...chats].filter(c=>!!c.archived===showArchived&&String(c.title||"").toLowerCase().includes(filter.toLowerCase())).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.updated||0)-(a.updated||0));if(!filtered.length){root.innerHTML='<p class="empty-history">'+(showArchived?"No archived chats.":"No saved chats yet.")+'</p>';return}filtered.forEach(c=>{const item=document.createElement("div");item.className="recent-item";const open=document.createElement("button");open.className="recent-chat"+(c.id===activeChat?" active":"");open.textContent=(c.pinned?"◆ ":"")+c.title;open.title=c.title;open.onclick=()=>loadChat(c.id);const actions=document.createElement("div");actions.className="recent-actions";[["rename","Rename"],["pin",c.pinned?"Unpin":"Pin"],["archive",c.archived?"Restore":"Archive"],["delete","Delete"]].forEach(([action,label])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.title=label+" chat";b.onclick=()=>manageChat(c.id,action);actions.append(b)});item.append(open,actions);root.append(item)})}
function renderMessages(){conversation.innerHTML="";const chat=getCurrent();if(!chat||!chat.messages.length){welcome.style.display="block";return}welcome.style.display="none";chat.messages.forEach(m=>addMessage(m.role,m.content,false))}
function escapeHtml(value){return String(value).replace(/[&<>"]/g,ch=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[ch]))}
function renderSafeMarkdown(target,source){
 const input=String(source??"").replace(/\r\n?/g,"\n");
 const blocks=[];let html=escapeHtml(input).replace(/```([\w+-]*)\n([\s\S]*?)```/g,(_,lang,code)=>{const token="@@CODE"+blocks.length+"@@";blocks.push('<pre><code'+(lang?' class="language-'+escapeHtml(lang)+'"':'')+'>'+code.replace(/\n$/,"")+'</code></pre>');return "\n"+token+"\n"});
 const inline=value=>{let t=value.replace(/`([^`\n]+)`/g,(_,code)=>'<code>'+code+'</code>');t=t.replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,(_,label,url)=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+'</a>');t=t.replace(/\*\*([^*\n]+)\*\*/g,"<strong>$1</strong>").replace(/\*([^*\n]+)\*/g,"<em>$1</em>");return t};
 const lines=html.split("\n"),out=[];let list=null;
 const closeList=()=>{if(list){out.push(list==="ul"?"</ul>":"</ol>");list=null}};
 for(const line of lines){const token=line.match(/^@@CODE(\d+)@@$/);if(token){closeList();out.push(blocks[Number(token[1])]);continue}
 const h=line.match(/^(#{1,3})\s+(.+)$/);const ul=line.match(/^\s*[-*]\s+(.+)$/);const ol=line.match(/^\s*\d+[.)]\s+(.+)$/);
 if(h){closeList();const n=h[1].length;out.push("<h"+n+">"+inline(h[2])+"</h"+n+">")}
 else if(ul||ol){const type=ul?"ul":"ol";if(list!==type){closeList();out.push("<"+type+">");list=type}out.push("<li>"+inline((ul||ol)[1])+"</li>")}
 else if(!line.trim()){closeList();out.push("")}
 else{closeList();out.push("<p>"+inline(line)+"</p>")}
 }
 closeList();target.innerHTML=out.join(""); 
}
function addMessage(role,text,scroll=true){const d=document.createElement("article");d.className="message "+role;const who=document.createElement("div");who.className="who";who.textContent=role==="user"?"You":"Oddbean";const body=document.createElement("div");body.className="message-body";const content=typeof text==="string"?text:JSON.stringify(text);if(role==="assistant")renderSafeMarkdown(body,content);else body.textContent=content;d.append(who,body);if(role==="assistant"){const actions=document.createElement("div");actions.className="message-actions";const copy=document.createElement("button");copy.type="button";copy.textContent="Copy";copy.onclick=async()=>{try{await navigator.clipboard.writeText(body.textContent);notify("Jawaban disalin.")}catch{notify("Clipboard tidak tersedia.")}};const retry=document.createElement("button");retry.type="button";retry.textContent="Regenerate";retry.onclick=regenerateLast;actions.append(copy,retry);d.append(actions);attachPatchReview(body,content,getCurrent()?.projectId||"");attachCodeLabResponse(body,content)}conversation.append(d);if(scroll)d.scrollIntoView({block:"end",behavior:"smooth"});return body}
function newChat(){if(activeRequestController)activeRequestController.abort();activeChat=null;conversation.innerHTML="";welcome.style.display="block";prompt.value="";attachments=[];renderAttachments();renderRecents($("#searchChats").value);setSidebarOpen(false);prompt.focus()}
function loadChat(id){activeChat=id;renderMessages();renderRecents($("#searchChats").value);setSidebarOpen(false)}
function ensureChat(){if(getCurrent())return getCurrent();const project=window.OddbeanWorkspace?.getActiveProject?.();const chat={id:crypto.randomUUID(),title:"New chat",messages:[],updated:Date.now(),projectId:project?.id||""};chats.push(chat);activeChat=chat.id;return chat}
function renderAttachments(){const root=$("#attachmentList");root.innerHTML="";attachments.forEach((f,i)=>{const b=document.createElement("button");b.className="attachment-chip";b.textContent="📎 "+f.name+(f.dataUrl?" · "+(f.kind==="image"?"image":"PDF"):"")+" ×";b.title="Remove "+f.name;b.onclick=()=>{attachments.splice(i,1);renderAttachments()};root.append(b)})}
function showFiles(){const root=$("#filesList");root.innerHTML="";if(!attachments.length){root.innerHTML='<p class="empty-history">No files attached to this draft.</p>';return}attachments.forEach(f=>{const p=document.createElement("p");p.className="file-row";p.textContent=f.name+" · "+(f.text?f.text.length+" characters":f.kind==="image"?"Image · vision input":f.kind==="file"?"PDF · document input":"no extracted text");root.append(p)})}
async function requestApi(body,config=providerConfig){const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,provider:config})});const data=await response.json().catch(()=>({}));if(!response.ok)throw new Error(data.error||"Request gagal ("+response.status+")");return data}
async function streamApi(body,onText,signal,config=providerConfig){const response=await fetch("/api/chat",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,action:"stream",provider:config}),signal});if(!response.ok){const data=await response.json().catch(()=>({}));throw new Error(data.error||"Request gagal ("+response.status+")")}if(!response.body)throw new Error("Browser tidak mendukung streaming.");const reader=response.body.getReader(),decoder=new TextDecoder();let buffer="",full="";const processEvent=event=>{const raw=event.split(/\r?\n/).filter(line=>line.startsWith("data:")).map(line=>line.slice(5).replace(/^ /,"")).join("\n").trim();if(!raw||raw==="[DONE]")return;let item;try{item=JSON.parse(raw)}catch{return}if(item.error)throw new Error(item.error);if(typeof item.text==="string"){full+=item.text;onText(full)}};while(true){const {value,done}=await reader.read();if(done)break;buffer+=decoder.decode(value,{stream:true});const events=buffer.split(/\r?\n\r?\n/);buffer=events.pop()||"";events.forEach(processEvent)}buffer+=decoder.decode();if(buffer.trim())processEvent(buffer);return full}

let compareController=null;
let compareAvailableModels=[];
function compareProviderOptions(){
 const options=[{id:"current",name:"Current settings",config:providerConfig}];
 providerProfiles.forEach(profile=>options.push({id:profile.id,name:profile.name,config:profile.config}));
 return options;
}
function createCompareTarget(initial={},modelValue=""){
 const row=document.createElement("section");row.className="compare-target";
 const top=document.createElement("div");top.className="compare-target-top";
 const source=document.createElement("select");source.className="compare-target-source";source.setAttribute("aria-label","Provider profile");
 compareProviderOptions().forEach(item=>{const option=document.createElement("option");option.value=item.id;option.textContent=item.name;source.append(option)});
 source.value=initial.profileId||"current";
 const remove=document.createElement("button");remove.type="button";remove.className="secondary compare-remove";remove.textContent="Remove";remove.onclick=()=>{if($("#compareTargets").children.length<=2){$("#compareStatus").textContent="Minimal dua target diperlukan.";return}row.remove()};
 top.append(source,remove);
 const fields=document.createElement("div");fields.className="compare-target-fields";
 const key=document.createElement("input");key.type="password";key.autocomplete="off";key.spellcheck=false;key.placeholder="API key (tidak disimpan)";key.setAttribute("aria-label","Provider API key");key.value=initial.apiKey||"";
 const model=document.createElement("input");model.type="text";model.autocomplete="off";model.placeholder="Model ID";model.setAttribute("aria-label","Model ID");model.value=modelValue||initial.model||"";
 const load=document.createElement("button");load.type="button";load.className="secondary compare-load-models";load.textContent="Load models";
 const models=document.createElement("select");models.className="compare-target-models";models.setAttribute("aria-label","Choose a model");models.hidden=true;
 load.onclick=async()=>{
  const cfg=getTargetConfig(row,false);
  if(!cfg.apiKey||!cfg.baseUrl){$("#compareStatus").textContent="Isi API key dan pilih profile yang valid dulu.";return}
  load.disabled=true;load.textContent="Loading...";
  try{const data=await requestApi({action:"models"},cfg);models.replaceChildren();(data.models||[]).forEach(item=>{const option=document.createElement("option");option.value=item.id;option.textContent=(item.name||item.id)+" · "+item.id;models.append(option)});models.hidden=!models.options.length;if(models.options.length){models.value=model.value&&[...models.options].some(o=>o.value===model.value)?model.value:models.options[0].value;model.value=models.value;$("#compareStatus").textContent=models.options.length+" model ditemukan untuk "+source.selectedOptions[0].textContent+"."}else $("#compareStatus").textContent="Provider tidak menyediakan daftar model. Isi Model ID manual."}
  catch(error){$("#compareStatus").textContent="Gagal memuat model: "+error.message}
  finally{load.disabled=false;load.textContent="Load models"}
 };
 models.onchange=()=>{model.value=models.value};
 source.onchange=()=>{
  const selected=compareProviderOptions().find(item=>item.id===source.value);
  const current=source.value==="current";
  key.value=current?providerConfig.apiKey:"";
  model.value=selected?.config?.model||"";
  models.replaceChildren();models.hidden=true;
  $("#compareStatus").textContent=current?"Provider aktif dipilih.":"Masukkan API key untuk profile ini; key tidak disimpan.";
 };
 fields.append(key,model,load,models);row.append(top,fields);
 $("#compareTargets").append(row);
 return row;
}
function getTargetConfig(row,validate=true){
 const source=row.querySelector(".compare-target-source").value;
 const selected=compareProviderOptions().find(item=>item.id===source);
 const config={...(selected?.config||{}),apiKey:row.querySelector('input[type="password"]').value.trim(),model:row.querySelector('input[aria-label="Model ID"]').value.trim()};
 if(validate){
  if(!config.apiKey||!config.baseUrl||!config.model)throw new Error("Setiap target perlu API key, Base URL, dan Model ID.");
  let url;try{url=new URL(config.baseUrl)}catch{throw new Error("Base URL provider tidak valid.")};
  if(url.protocol!=="https:"||url.username||url.password)throw new Error("Base URL harus HTTPS publik yang valid.");
 }
 return config;
}
function resetCompareTargets(){
 const root=$("#compareTargets");root.replaceChildren();
 createCompareTarget({profileId:"current",apiKey:providerConfig.apiKey,model:providerConfig.model},providerConfig.model);
 createCompareTarget({profileId:"current",apiKey:"",model:""},"");
}
$("#compareAddTarget").onclick=()=>{
 if($("#compareTargets").children.length>=3){$("#compareStatus").textContent="Maksimal tiga target per perbandingan.";return}
 createCompareTarget({profileId:"current",apiKey:"",model:""},"");
};
$("#compareOpenBtn").onclick=()=>{
 const configuredProfiles=providerProfiles.length+(providerConfig.apiKey&&providerConfig.baseUrl?1:0);
 if(configuredProfiles<2){notify("Siapkan minimal dua provider profile atau satu profile dan provider aktif.");openSettings();return}
 resetCompareTargets();$("#comparePromptInput").value="";$("#compareResults").replaceChildren();$("#compareStatus").textContent="Pilih provider dan model untuk minimal dua target.";openModal("#compareModal");$("#comparePromptInput").focus()
};
$("#compareStopBtn").onclick=()=>{if(compareController)compareController.abort()};
$("#compareRunBtn").onclick=compareModels;
async function compareModels(){
 if(busy)return;
 const promptText=$("#comparePromptInput").value.trim(),rows=[...$("#compareTargets").querySelectorAll(".compare-target")];
 if(!promptText){$("#compareStatus").textContent="Tulis prompt terlebih dahulu.";return}
 if(rows.length<2||rows.length>3){$("#compareStatus").textContent="Gunakan dua atau tiga target.";return}
 let configs;try{configs=rows.map(row=>getTargetConfig(row,true))}catch(error){$("#compareStatus").textContent=error.message;return}
 const root=$("#compareResults");root.replaceChildren();busy=true;compareController=new AbortController();
 $("#compareRunBtn").disabled=true;$("#compareStopBtn").disabled=false;$("#compareStatus").textContent="Menjalankan "+configs.length+" provider/model secara paralel...";
 const cards=configs.map(config=>{const card=document.createElement("section");card.className="compare-card";const head=document.createElement("header");head.className="compare-card-head";const name=document.createElement("b");let host="Provider";try{host=new URL(config.baseUrl).hostname}catch{}name.textContent=host+" · "+config.model;const state=document.createElement("span");state.textContent="Waiting";head.append(name,state);const body=document.createElement("div");body.className="compare-card-body";body.textContent="Menunggu respons...";card.append(head,body);root.append(card);return {config,state,body}});
 const messages=[...(getCurrent()?.messages||[]).filter(m=>["user","assistant"].includes(m.role)),{role:"user",content:promptText}];
 try{
  const results=await Promise.all(cards.map(async item=>{
   item.state.textContent="Generating";item.body.textContent="";
   try{const reply=await streamApi({messages},text=>{item.body.textContent=text},compareController.signal,item.config);renderSafeMarkdown(item.body,reply||"Model tidak mengembalikan teks.");item.state.textContent=reply?"Complete":"Empty";return {ok:!!reply}}
   catch(error){item.body.textContent=error.name==="AbortError"?"Dihentikan.":"Error: "+error.message;item.state.textContent=error.name==="AbortError"?"Stopped":"Failed";return {ok:false}}
  }));
  const complete=results.filter(result=>result.ok).length;$("#compareStatus").textContent=compareController.signal.aborted?"Perbandingan dihentikan.":complete+" dari "+cards.length+" target berhasil.";
 }finally{busy=false;compareController=null;$("#compareRunBtn").disabled=false;$("#compareStopBtn").disabled=true}
}
async function loadModels(){const status=$("#configStatus");status.textContent="Memeriksa koneksi dan memuat model...";try{const data=await requestApi({action:"models"});renderModels(data.models||[]);status.textContent=(data.models||[]).length+" model ditemukan. Pilih model dari Model hub.";notify("Provider terhubung.")}catch(e){status.textContent="Gagal: "+e.message}}
function renderModels(models){compareAvailableModels=Array.isArray(models)?models:[];const root=$("#modelList");root.innerHTML="";if(!models.length){root.innerHTML='<p class="empty-history">Provider tidak mengembalikan daftar model. Isi Model ID secara manual di Settings.</p>';return}models.forEach(m=>{const b=document.createElement("button");b.className="model-option";b.innerHTML="";const strong=document.createElement("b");strong.textContent=m.name||m.id;if(m.free===true){const tag=document.createElement("span");tag.className="free-model-tag";tag.textContent="FREE";b.append(strong,tag)}const small=document.createElement("small");small.textContent=m.id;b.append(small);b.onclick=()=>{providerConfig.model=m.id;$("#modelIdInput").value=m.id;persistProvider();updateModelLabel();closeModals();notify("Model aktif: "+m.id)};root.append(b)})}
$("#modelSearch").oninput=e=>{$$("#modelList .model-option").forEach(b=>b.style.display=(b.textContent||"").toLowerCase().includes(e.target.value.toLowerCase())?"":"none")};
$("#providerProfileSelect").onchange=e=>{compareAvailableModels=[];const found=providerProfiles.find(p=>p.id===e.target.value);activeProfileId=found?found.id:"";if(found){providerConfig={...found.config,apiKey:""};persistProvider();updateModelLabel();fillProviderFields();$("#modelList").replaceChildren();$("#modelSearch").value="";$("#configStatus").textContent="Profile dipilih. Masukkan API Key untuk mengaktifkan provider ini." ;notify("Profile aktif: "+found.name+". Masukkan API Key untuk profile ini.")}else{providerConfig={apiKey:"",baseUrl:"",model:"",protocol:"auto"};persistProvider();updateModelLabel();fillProviderFields();$("#modelList").replaceChildren();$("#modelSearch").value="";$("#configStatus").textContent="Current settings dipilih. Masukkan konfigurasi provider."}};
$("#saveProfileBtn").onclick=()=>{const next={apiKey:$("#apiKeyInput").value.trim(),baseUrl:$("#baseUrlInput").value.trim().replace(/\/+$/,""),model:$("#modelIdInput").value.trim(),protocol:$("#protocolInput").value};if(!next.apiKey||!next.baseUrl){$("#configStatus").textContent="Isi API Key dan Base URL sebelum menyimpan profile.";return}try{const url=new URL(next.baseUrl);if(url.protocol!=="https:"||url.username||url.password)throw Error()}catch{$("#configStatus").textContent="Gunakan Base URL HTTPS yang valid tanpa username/password.";return}const name=window.prompt("Nama provider profile:");if(!name||!name.trim())return;const id=crypto.randomUUID();providerProfiles.push({id,name:name.trim().slice(0,60),config:{baseUrl:next.baseUrl,model:next.model,protocol:next.protocol}});try{sessionStorage.setItem(PROFILE_STORE,JSON.stringify(providerProfiles))}catch{providerProfiles.pop();$("#configStatus").textContent="Profile gagal disimpan. Penyimpanan sesi browser tidak tersedia.";return}providerConfig=next;activeProfileId=id;persistProvider();updateModelLabel();renderProviderProfiles();$("#configStatus").textContent="Profile tersimpan untuk sesi browser ini. API Key tetap hanya ada di memori halaman.";notify("Provider profile disimpan.")};
$("#deleteProfileBtn").onclick=()=>{if(!activeProfileId){notify("Pilih profile yang ingin dihapus.");return}providerProfiles=providerProfiles.filter(p=>p.id!==activeProfileId);try{sessionStorage.setItem(PROFILE_STORE,JSON.stringify(providerProfiles))}catch{$("#configStatus").textContent="Profile gagal diperbarui di penyimpanan sesi.";return}activeProfileId="";providerConfig={apiKey:"",baseUrl:"",model:"",protocol:"auto"};renderProviderProfiles();fillProviderFields();$("#modelList").replaceChildren();$("#modelSearch").value="";updateModelLabel();notify("Profile dihapus. Atur provider aktif kembali jika diperlukan.")};
$("#saveConfigBtn").onclick=()=>{const c={apiKey:$("#apiKeyInput").value.trim(),baseUrl:$("#baseUrlInput").value.trim().replace(/\/+$/,""),model:$("#modelIdInput").value.trim(),protocol:$("#protocolInput").value};if(!c.apiKey||!c.baseUrl){$("#configStatus").textContent="API Key dan Base URL wajib diisi.";return}try{const u=new URL(c.baseUrl);if(u.protocol!=="https:"||u.username||u.password)throw Error();}catch{$("#configStatus").textContent="Gunakan Base URL HTTPS yang valid tanpa username/password.";return}const providerChanged=c.baseUrl!==providerConfig.baseUrl||c.protocol!==providerConfig.protocol;providerConfig=c;if(providerChanged){$("#modelList").replaceChildren();$("#modelSearch").value=""}if(activeProfileId){const profile=providerProfiles.find(p=>p.id===activeProfileId);if(profile){profile.config={baseUrl:c.baseUrl,model:c.model,protocol:c.protocol};sessionStorage.setItem(PROFILE_STORE,JSON.stringify(providerProfiles))}}persistProvider();updateModelLabel();$("#configStatus").textContent="Pengaturan aktif di memori halaman. API Key tidak disimpan setelah reload.";notify("Provider settings aktif.")};
$("#testConfigBtn").onclick=async()=>{const c={apiKey:$("#apiKeyInput").value.trim(),baseUrl:$("#baseUrlInput").value.trim().replace(/\/+$/,""),model:$("#modelIdInput").value.trim(),protocol:$("#protocolInput").value};if(!c.apiKey||!c.baseUrl){$("#configStatus").textContent="Isi API Key dan Base URL dulu.";return}try{const u=new URL(c.baseUrl);if(u.protocol!=="https:"||u.username||u.password)throw Error("Base URL harus HTTPS publik tanpa username/password.");}catch(e){$("#configStatus").textContent=e.message||"Base URL tidak valid.";return}providerConfig=c;persistProvider();$("#modelList").replaceChildren();$("#modelSearch").value="";await loadModels();updateModelLabel()};
$("#settingsBtn").onclick=$("#settingsTop").onclick=openSettings;$("#modelBtn").onclick=()=>{openModal("#modelModal");if(providerConfig.apiKey&& !$("#modelList").children.length)loadModels()};
$("#overlay").onclick=closeModals;$$("[data-close]").forEach(b=>b.onclick=closeModals);
$("#newChatBtn").onclick=newChat;$("#openSide").onclick=()=>setSidebarOpen(true);$("#closeSide").onclick=()=>setSidebarOpen(false);const syncSidebarAccessibility=()=>{const sidebar=$("#sidebar");if(sidebar&&!sidebar.classList.contains("open"))sidebar.setAttribute("aria-hidden",String(window.matchMedia("(max-width: 760px)").matches))};syncSidebarAccessibility();window.addEventListener("resize",syncSidebarAccessibility);document.addEventListener("keydown",event=>{if(event.key==="Escape"&&($("#sidebar")?.classList.contains("open")||$$(".modal").some(modal=>modal.classList.contains("show"))))closeModals()});
$("#searchChats").oninput=e=>renderRecents(e.target.value);
function getShareText(){
 const chat=getCurrent();
 if(!chat||!chat.messages.length)return "";
 const lines=chat.messages.map(message=>{
  const role=message.role==="user"?"You":message.role==="assistant"?"Oddbean":"System";
  const content=typeof message.content==="string"?message.content:JSON.stringify(message.content);
  return role+":\n"+content;
 });
 return "Oddbean — "+(chat.title||"Chat") + "\n\n" + lines.join("\n\n---\n\n");
}
$("#shareBtn").onclick=async()=>{
 const text=getShareText();
 if(!text){notify("Belum ada percakapan untuk dibagikan.");return}
 try{
  if(navigator.share)await navigator.share({title:"Oddbean — "+(getCurrent()?.title||"Chat"),text});
  else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);notify("Isi percakapan disalin. Bagikan hanya jika kamu nyaman.");}
  else notify("Fitur berbagi tidak tersedia di browser ini.");
 }catch(error){if(error?.name!=="AbortError")notify("Gagal membagikan percakapan.");}
};
$("#modelHubBtn").onclick=()=>{$("#modelBtn").click();setSidebarOpen(false)};
$("#projectsBtn").onclick=()=>{window.OddbeanWorkspace?.renderProjects?.();openModal("#projectsModal")};
$("#codeLabBtn").onclick=()=>{openModal("#codeLabModal");$("#sidebar").classList.remove("open")};

$("#usageBtn").onclick=()=>{renderUsage();openModal("#usageModal")};
$("#archivedChatsBtn").onclick=()=>{showArchived=!showArchived;$("#archivedChatsBtn").classList.toggle("active",showArchived);$("#newChatBtn").classList.toggle("active",!showArchived);renderRecents($("#searchChats").value);setSidebarOpen(false)};
$("#exportChatsBtn").onclick=()=>{const blob=new Blob([JSON.stringify(chats,null,2)],{type:"application/json"});const url=URL.createObjectURL(blob);const a=document.createElement("a");a.href=url;a.download="oddbean-chats.json";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify("Chat history diekspor.");setSidebarOpen(false)};

function recordUsage(status,startedAt,promptChars,responseChars,error=""){let host="Unknown provider";try{host=new URL(providerConfig.baseUrl).host}catch{}usageLogs.unshift({time:Date.now(),provider:host,model:providerConfig.model||"Unknown model",status,promptChars,responseChars,duration:Date.now()-startedAt,error:String(error||"").slice(0,240)});usageLogs=usageLogs.slice(0,100);try{localStorage.setItem(USAGE_STORE,JSON.stringify(usageLogs))}catch{notify("Usage log tidak dapat disimpan: penyimpanan browser penuh.")}}
function renderUsage(){const summary=$("#usageSummary"),logs=$("#usageLogs");const total=usageLogs.length,success=usageLogs.filter(x=>x.status==="success").length,failed=usageLogs.filter(x=>x.status==="error").length,chars=usageLogs.reduce((n,x)=>n+(x.promptChars||0)+(x.responseChars||0),0);summary.innerHTML="";[["Requests",total],["Success",success],["Errors",failed],["Estimated tokens",Math.ceil(chars/4)]].forEach(([label,value])=>{const card=document.createElement("div");card.className="usage-stat";const strong=document.createElement("b");strong.textContent=String(value);const small=document.createElement("small");small.textContent=label;card.append(strong,small);summary.append(card)});logs.innerHTML="";const status=document.createElement("p");status.className="usage-provider-status";status.textContent=providerConfig.apiKey&&providerConfig.baseUrl?"Provider configured · "+providerConfig.model:"Provider not configured";logs.append(status);if(!usageLogs.length){const empty=document.createElement("p");empty.className="empty-history";empty.textContent="Belum ada request tercatat.";logs.append(empty);return}usageLogs.slice(0,20).forEach(item=>{const row=document.createElement("div");row.className="usage-log";const main=document.createElement("div");const title=document.createElement("b");title.textContent=item.model+" · "+item.provider;const detail=document.createElement("small");detail.textContent=new Date(item.time).toLocaleString()+" · "+item.status+" · "+Math.round(item.duration/1000)+"s · ~"+Math.ceil(((item.promptChars||0)+(item.responseChars||0))/4)+" tokens";main.append(title,detail);row.append(main);if(item.error){const error=document.createElement("small");error.className="usage-error";error.textContent=item.error;row.append(error)}logs.append(row)})}

$$("[data-preset]").forEach(b=>b.onclick=()=>{prompt.value=b.dataset.preset+"\n\n";closeModals();prompt.focus();autoSize()});
$("#attachBtn").onclick=$("#welcomeFiles").onclick=()=>$("#fileInput").click();$("#filesChooseBtn").onclick=()=>{$("#fileInput").click();closeModals()};
$("#fileInput").onchange=async e=>{for(const file of [...e.target.files]){if(file.size>2*1024*1024){notify(file.name+" terlalu besar (maks 2 MB per file).");continue}if(attachments.reduce((n,f)=>n+(f.size||0),0)+file.size>2.5*1024*1024){notify("Total lampiran maksimal 2,5 MB per pesan.");continue}let text="",dataUrl="",kind="";if(file.type.startsWith("text/")||/\.(txt|md|csv|json|html|css|js|py|log|xml|ya?ml)$/i.test(file.name)){text=await file.text()}else if(file.type==="application/pdf"||["image/jpeg","image/png","image/webp","image/gif"].includes(file.type)){if(file.type==="application/pdf"||file.type.startsWith("image/")){dataUrl=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(new Error("Gagal membaca "+file.name));reader.readAsDataURL(file)});kind=file.type==="application/pdf"?"file":"image"}else{notify("Tipe file tidak didukung: "+file.name);continue}}else{notify("Format belum didukung: "+file.name);continue}attachments.push({name:file.name,text,dataUrl,mimeType:file.type,kind,size:file.size});}renderAttachments();e.target.value=""};
$("#codeToggle").onclick=()=>{$("#codeToggle").classList.toggle("selected");codeMode=$("#codeToggle").classList.contains("selected");updateWorkModeLabel()};
$$("[data-prompt]").forEach(b=>b.onclick=()=>{prompt.value=b.dataset.prompt;prompt.focus();autoSize()});
function autoSize(){prompt.style.height="auto";prompt.style.height=Math.min(prompt.scrollHeight,150)+"px"}prompt.addEventListener("input",autoSize);prompt.addEventListener("keydown",e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send()}});
let activeRequestController=null;
async function send(){const raw=prompt.value.trim();if((!raw&&!attachments.length)||busy)return;if(!providerConfig.apiKey||!providerConfig.baseUrl||!providerConfig.model){notify("Atur provider dan pilih model dulu.");openSettings();return}const draftFiles=[...attachments];const fileContext=draftFiles.filter(f=>f.text).map(f=>"\n\n[File: "+f.name+"]\n"+f.text).join("");const fileLabels=draftFiles.map(f=>"[Attachment: "+f.name+"]").join("\n");const userText=(raw||"Please inspect the attached file(s).")+(fileContext?"\n\nFile context:"+fileContext:"")+(fileLabels?"\n\n"+fileLabels:"");const chat=ensureChat();if(!chat.projectId){const selectedProject=window.OddbeanWorkspace?.getActiveProject?.();if(selectedProject)chat.projectId=selectedProject.id}if(!chat.messages.length)chat.title=(raw||draftFiles[0]?.name||"New chat").slice(0,54);chat.messages.push({role:"user",content:userText});chat.updated=Date.now();persistChats();renderRecents($("#searchChats").value);welcome.style.display="none";prompt.value="";autoSize();attachments=[];renderAttachments();addMessage("user",(raw||"Please inspect the attached file(s).")+(draftFiles.length?"\n📎 "+draftFiles.length+" file(s) attached":""));const out=addMessage("assistant","");busy=true;activeRequestController=new AbortController();$("#sendBtn").disabled=false;$("#sendBtn").textContent="■";const requestStarted=Date.now();const requestPromptChars=raw.length+fileContext.length;const messages=[...chat.messages];const activeProject=window.OddbeanWorkspace?.getProjectById?.(chat.projectId);const systemInstructions=[getWorkModeInstruction()];if(activeProject?.instructions)systemInstructions.push("Project: "+activeProject.name+"\nProject description: "+(activeProject.description||"") +"\nProject instructions:\n"+activeProject.instructions);const projectStructure=window.OddbeanProjectFiles?.getStructure?.(chat.projectId);if(projectStructure)systemInstructions.push("Project file structure:\\n"+projectStructure);const projectFileContext=window.OddbeanProjectFiles?.getContext?.(chat.projectId);if(projectFileContext)systemInstructions.push("Relevant project files:"+projectFileContext);if(codeMode)systemInstructions.push("You are a precise senior coding assistant. Prefer complete, maintainable code and explain changed files and risks. When project structure or file contents are provided, inspect likely dependencies across files (imports, exports, selectors, routes, shared types, configuration, and references); keep interfaces consistent and include every necessary impacted file in one coordinated change. If the user explicitly asks you to implement or modify project files, return ONLY a valid JSON object in this shape: {\"changes\":[{\"name\":\"relative/path.ext\",\"content\":\"complete file content\"}]}. Include complete contents for each changed file, not diffs or snippets; do not invent unseen file contents. If required context is missing, ask for it instead of guessing. Never claim to have edited files, run tests, or executed code unless tools actually did so.");if(systemInstructions.length)messages.unshift({role:"system",content:systemInstructions.join("\n\n")});const multimodalParts=[{type:"text",text:userText},...draftFiles.filter(f=>f.dataUrl).map(f=>({type:f.kind,mimeType:f.mimeType,data:f.dataUrl.split(",")[1]}))];if(draftFiles.some(f=>f.dataUrl))messages[messages.length-1]={...messages[messages.length-1],content:multimodalParts};try{const reply=await streamApi({messages},text=>{out.textContent=text;out.parentElement.scrollIntoView({block:"end",behavior:"auto"})},activeRequestController.signal);if(!reply)out.textContent="Provider mengakhiri stream tanpa teks jawaban.";renderSafeMarkdown(out,reply||"Provider mengakhiri stream tanpa teks jawaban.");attachPatchReview(out,reply,chat.projectId);attachCodeLabResponse(out,reply);chat.messages.push({role:"assistant",content:reply});chat.updated=Date.now();persistChats();recordUsage("success",requestStarted,requestPromptChars,reply.length)}catch(e){recordUsage(e.name==="AbortError"?"stopped":"error",requestStarted,requestPromptChars,out.textContent.length,e.message);if(e.name==="AbortError"){const partial=out.textContent;if(partial)chat.messages.push({role:"assistant",content:partial+"\n\n[Response stopped]"});notify("Generasi dihentikan.")}else{out.textContent="Request gagal: "+e.message;notify("Request gagal. Pesan kamu tetap tersimpan di riwayat.")}persistChats()}finally{busy=false;activeRequestController=null;$("#sendBtn").disabled=false;$("#sendBtn").textContent="↑";renderRecents($("#searchChats").value)}}
async function regenerateLast(){const chat=getCurrent();if(!chat||busy)return;const lastAssistant=chat.messages[chat.messages.length-1];if(!lastAssistant||lastAssistant.role!=="assistant")return;chat.messages.pop();renderMessages();const out=addMessage("assistant","");busy=true;activeRequestController=new AbortController();$("#sendBtn").textContent="■";const requestStarted=Date.now();const requestPromptChars=chat.messages.reduce((n,m)=>n+String(m.content||"").length,0);const messages=[...chat.messages];const project=window.OddbeanWorkspace?.getProjectById?.(chat.projectId);const systemInstructions=[getWorkModeInstruction()];if(project?.instructions)systemInstructions.push("Project: "+project.name+"\nProject description: "+(project.description||"")+"\nProject instructions:\n"+project.instructions);const projectStructure=window.OddbeanProjectFiles?.getStructure?.(chat.projectId);if(projectStructure)systemInstructions.push("Project file structure:\n"+projectStructure);const projectFileContext=window.OddbeanProjectFiles?.getContext?.(chat.projectId);if(projectFileContext)systemInstructions.push("Relevant project files:"+projectFileContext);if(codeMode)systemInstructions.push("You are a precise senior coding assistant. Prefer complete, maintainable, tested code; explain changed files and risks. Never claim to have edited files or run tests unless tools actually did so.");if(systemInstructions.length)messages.unshift({role:"system",content:systemInstructions.join("\n\n")});try{const reply=await streamApi({messages},text=>{out.textContent=text;out.parentElement.scrollIntoView({block:"end",behavior:"auto"})},activeRequestController.signal);renderSafeMarkdown(out,reply||"Provider mengakhiri stream tanpa teks jawaban.");attachPatchReview(out,reply,chat.projectId);attachCodeLabResponse(out,reply);chat.messages.push({role:"assistant",content:reply});chat.updated=Date.now();persistChats();recordUsage("success",requestStarted,requestPromptChars,reply.length)}catch(e){recordUsage(e.name==="AbortError"?"stopped":"error",requestStarted,requestPromptChars,out.textContent.length,e.message);if(e.name==="AbortError"){if(out.textContent)chat.messages.push({role:"assistant",content:out.textContent+"\n\n[Response stopped]"});else chat.messages.push(lastAssistant);notify("Regenerate dihentikan.")}else{chat.messages.push(lastAssistant);notify("Regenerate gagal. Jawaban sebelumnya dipulihkan.")}persistChats()}finally{busy=false;activeRequestController=null;$("#sendBtn").textContent="↑";renderMessages();renderRecents($("#searchChats").value)}}
function stopGeneration(){if(activeRequestController)activeRequestController.abort()}
$("#sendBtn").onclick=()=>busy?stopGeneration():send();
updateModelLabel();updateWorkModeLabel();renderRecents();
if(chats.length){const last=[...chats].sort((a,b)=>b.updated-a.updated)[0];loadChat(last.id)}
