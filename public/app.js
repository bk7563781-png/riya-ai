const $ = s => document.querySelector(s);
const read = (key, fallback=[]) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
let lessons = read("riya_lessons");
let tasks = read("riya_tasks");
let settings = read("riya_settings", {mode:"both", name:"Riya"});

function showTab(tab) {
  document.querySelectorAll(".panel").forEach(p => p.classList.toggle("shown", p.id === tab));
  document.querySelectorAll(".nav").forEach(b => b.classList.toggle("active", b.dataset.tab === tab));
  const titles = {chat:"Hello! I'm Riya.",learn:"Teach me how you work",memory:"Riya's memory",tasks:"Let's organise your work",settings:"Assistant settings"};
  $("#page-title").textContent = titles[tab];
}
document.querySelectorAll(".nav").forEach(b => b.addEventListener("click", () => showTab(b.dataset.tab)));
document.querySelectorAll(".suggestion").forEach(b => b.addEventListener("click", () => { $("#message-input").value=b.textContent; $("#message-input").focus(); }));

function renderLessons() {
  $("#lessons").innerHTML = "";
  if (!lessons.length) $("#lessons").innerHTML = '<p class="hint">No lessons yet. Add your first instruction above.</p>';
  lessons.forEach((lesson,i) => {
    const el=document.createElement("div"); el.className="item";
    const body=document.createElement("div"); const title=document.createElement("b"); title.textContent=lesson.title;
    const p=document.createElement("p"); p.textContent=lesson.body; body.append(title,p);
    const del=document.createElement("button"); del.textContent="Delete"; del.onclick=()=>{lessons.splice(i,1);write("riya_lessons",lessons);renderLessons();};
    el.append(body,del); $("#lessons").append(el);
  });
}
function renderTasks() {
  $("#tasks-list").innerHTML="";
  if (!tasks.length) $("#tasks-list").innerHTML='<p class="hint">No tasks yet. Add one above.</p>';
  tasks.forEach((task,i)=>{
    const el=document.createElement("div");el.className="item";
    const label=document.createElement("label");label.style.display="flex";label.style.gap="10px";label.style.alignItems="center";
    const check=document.createElement("input");check.type="checkbox";check.checked=task.done;check.style.width="auto";
    check.onchange=()=>{tasks[i].done=check.checked;write("riya_tasks",tasks);renderTasks();};
    const span=document.createElement("span");span.textContent=task.text;if(task.done)span.style.textDecoration="line-through";
    label.append(check,span);const del=document.createElement("button");del.textContent="Delete";del.onclick=()=>{tasks.splice(i,1);write("riya_tasks",tasks);renderTasks();};
    el.append(label,del);$("#tasks-list").append(el);
  });
}
$("#learn-form").addEventListener("submit",e=>{e.preventDefault();lessons.unshift({title:$("#lesson-title").value.trim(),body:$("#lesson-body").value.trim()});write("riya_lessons",lessons);e.target.reset();renderLessons();});
$("#task-form").addEventListener("submit",e=>{e.preventDefault();tasks.unshift({text:$("#task-input").value.trim(),done:false});write("riya_tasks",tasks);e.target.reset();renderTasks();});
$("#work-mode").value=settings.mode;
$("#assistant-name").value=settings.name;
function updateMode(){ $("#mode-label").textContent=settings.mode==="manual"?"Manual mode":"Manual + automatic"; }
updateMode();
$("#save-settings").onclick=()=>{settings={mode:$("#work-mode").value,name:$("#assistant-name").value.trim()||"Riya"};write("riya_settings",settings);updateMode();$("#page-title").textContent=`Hello! I'm ${settings.name}.`;alert("Preferences saved.");};

function addBubble(text,kind){const el=document.createElement("div");el.className=`bubble ${kind}`;el.textContent=text;$("#messages").append(el);el.scrollIntoView({behavior:"smooth",block:"end"});}
let chatHistory = read("riya_chat_history");
async function sendChatMessage(message) {
  addBubble(message, "user");
  const waiting = document.createElement("div");
  waiting.className = "bubble riya";
  waiting.textContent = "Riya is thinking…";
  $("#messages").append(waiting);
  const settingsNow = read("riya_settings", {mode:"both", name:"Riya"});
  try {
    const response = await fetch("/api/chat", {
      method: "POST",
      headers: {"Content-Type":"application/json"},
      body: JSON.stringify({
        message,
        lessons: read("riya_lessons"),
        memories: read("riya_memories"),
        history: chatHistory,
        mode: settingsNow.mode || "both"
      })
    });
    const data = await response.json();
    waiting.remove();
    if (!response.ok) throw new Error(data.error || "Something went wrong.");
    addBubble(data.reply, "riya");
    chatHistory.push({role:"user",content:message},{role:"assistant",content:data.reply});
    chatHistory = chatHistory.slice(-20);
    write("riya_chat_history", chatHistory);
  } catch (error) {
    waiting.remove();
    addBubble(error.message || "Riya couldn't answer right now.", "riya");
  }
}
$("#chat-form").addEventListener("submit", async e => {
  e.preventDefault();
  const message = $("#message-input").value.trim();
  if (!message) return;
  $("#message-input").value = "";
  await sendChatMessage(message);
});

renderLessons();renderTasks();
if("serviceWorker" in navigator) window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));


// File selection prototype: records metadata only; it does not upload files to a server.
let selectedFiles = read("riya_file_manifest");
function renderFiles() {
  const list = $("#file-list");
  if (!list) return;
  list.innerHTML = "";
  if (!selectedFiles.length) {
    list.innerHTML = '<p class="hint">No learning files selected yet.</p>';
    return;
  }
  selectedFiles.forEach((file, i) => {
    const el = document.createElement("div"); el.className = "item";
    const info = document.createElement("div");
    const name = document.createElement("b"); name.textContent = file.name;
    const meta = document.createElement("p"); meta.textContent = `${file.type || "Unknown type"} · ${(file.size / 1024 / 1024).toFixed(2)} MB · Awaiting AI processing`;
    info.append(name, meta);
    const del = document.createElement("button"); del.textContent = "Remove";
    del.onclick = () => { selectedFiles.splice(i, 1); write("riya_file_manifest", selectedFiles); renderFiles(); };
    el.append(info, del); list.append(el);
  });
}
const fileInput = $("#file-input");
if (fileInput) {
  fileInput.addEventListener("change", () => {
    const allowed = /\.(pdf|png|jpe?g|webp|mp4|mov|webm|docx?|txt|md|mp3|wav|m4a|ogg)$/i;
    for (const file of fileInput.files) {
      if (!allowed.test(file.name)) continue;
      if (!selectedFiles.some(x => x.name === file.name && x.size === file.size)) {
        selectedFiles.push({name:file.name,type:file.type,size:file.size});
      }
    }
    write("riya_file_manifest", selectedFiles);
    renderFiles();
    fileInput.value = "";
  });
}
renderFiles();


// Local personal-memory prototype. Cross-device sync requires a secure authenticated backend.
let memories = read("riya_memories");
function renderMemories() {
  const list = $("#memories-list");
  if (!list) return;
  list.innerHTML = "";
  if (!memories.length) {
    list.innerHTML = '<p class="hint">No memories saved yet.</p>';
    return;
  }
  memories.forEach((memory, i) => {
    const el = document.createElement("div"); el.className = "item";
    const content = document.createElement("div");
    const title = document.createElement("b"); title.textContent = memory.title;
    const body = document.createElement("p"); body.textContent = memory.body;
    content.append(title, body);
    const remove = document.createElement("button"); remove.textContent = "Delete";
    remove.onclick = () => { memories.splice(i, 1); write("riya_memories", memories); renderMemories(); };
    el.append(content, remove); list.append(el);
  });
}
const memoryForm = $("#memory-form");
if (memoryForm) memoryForm.addEventListener("submit", e => {
  e.preventDefault();
  memories.unshift({title:$("#memory-title").value.trim(), body:$("#memory-body").value.trim()});
  write("riya_memories", memories);
  memoryForm.reset();
  renderMemories();
});
renderMemories();

for (const item of chatHistory.slice(-10)) {
  addBubble(item.content, item.role === "user" ? "user" : "riya");
}
