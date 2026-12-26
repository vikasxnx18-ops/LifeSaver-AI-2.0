
const $ = id => document.getElementById(id);
let tasks = JSON.parse(localStorage.getItem("lifesaver_tasks") || "[]");
let filter = "all";

function save(){localStorage.setItem("lifesaver_tasks",JSON.stringify(tasks));render()}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}

function render(){
 const done=tasks.filter(t=>t.done).length;
 $("totalCount").textContent=tasks.length;
 $("doneCount").textContent=done;
 $("pendingCount").textContent=tasks.length-done;
 const pct=tasks.length?Math.round(done/tasks.length*100):0;
 $("progressCount").textContent=pct+"%";
 $("progressBar").style.width=pct+"%";
 $("analyticsPercent").textContent=pct+"%";
 $("analyticsText").textContent=`You have completed ${done} out of ${tasks.length} tasks.`;
 const today=new Date().toISOString().slice(0,10);
 const item=t=>`<div class="task-item ${t.done?'completed':''}">
 <input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${t.id})">
 <div class="task-info"><b>${escapeHTML(t.name)}</b><small>${t.date||"No deadline"} · ${t.priority} priority</small></div>
 <span class="priority">${escapeHTML(t.priority)}</span><button class="delete" onclick="deleteTask(${t.id})">×</button></div>`;
 $("dashboardTasks").innerHTML=tasks.filter(t=>!t.done).slice(0,5).map(item).join("")||'<p class="muted">No pending tasks. Add your first task!</p>';
 const searchText = $("searchTask").value.toLowerCase();
const priority = $("priorityFilter").value;

const filteredTasks = tasks.filter(t =>
 (filter==="all" || (filter==="done"?t.done:!t.done)) &&
 t.name.toLowerCase().includes(searchText) &&
 (priority==="all" || t.priority===priority)
);

$("allTasks").innerHTML =
 filteredTasks.map(item).join("") ||
 '<p class="muted">No matching tasks found.</p>';
 $("reminderTasks").innerHTML=tasks.filter(t=>t.date&&!t.done).map(item).join("")||'<p class="muted">No upcoming reminders.</p>';
 const selected=$("calendarDate").value||today;
 $("calendarTasks").innerHTML=tasks.filter(t=>t.date===selected).map(item).join("")||'<p class="muted">No tasks on this date.</p>';
}
function addTask(name,date="",priority="Medium"){
 if(!name.trim())return;
 tasks.unshift({id:Date.now(),name:name.trim(),date,priority,done:false});
 save();
}
function toggleTask(id){tasks=tasks.map(t=>t.id===id?{...t,done:!t.done}:t);save()}
function deleteTask(id){tasks=tasks.filter(t=>t.id!==id);save()}

function showPage(page){
 document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id===page));
 document.querySelectorAll(".nav").forEach(n=>n.classList.toggle("active",n.dataset.page===page));
 const names={dashboard:"Dashboard",tasks:"My Tasks",planner:"AI Planner",calendar:"Calendar",reminders:"Reminders",analytics:"Analytics",chatbot:"AI Assistant"};
 $("pageTitle").textContent=names[page]||"Dashboard";
 render();
}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.page)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showPage(b.dataset.go)));
$("taskForm").addEventListener("submit",e=>{
 e.preventDefault();
 addTask($("taskName").value,$("taskDate").value,$("taskPriority").value);
 $("taskName").value="";
});
$("quickAdd").addEventListener("click",()=>showPage("tasks"));
document.querySelectorAll(".filter").forEach(b=>b.addEventListener("click",()=>{
 filter=b.dataset.filter;
 document.querySelectorAll(".filter").forEach(x=>x.classList.toggle("active",x===b));
 render();
}));
$("calendarDate").value=new Date().toISOString().slice(0,10);
$("calendarDate").addEventListener("change",render);

function createPlan(goal){
 if(!goal.trim())return "Please enter a goal first.";
 return `YOUR DAILY PLAN\n\n1. Start with: ${goal}\n2. Break this goal into 3 small tasks.\n3. Work on the most important task first.\n4. Take short breaks between work sessions.\n5. Review your progress at the end of the day.\n\nTip: Stay consistent. One step at a time!`;
}
$("generatePlan").addEventListener("click",()=>{$("planOutput").textContent=createPlan($("planInput").value)});
$("makePlan").addEventListener("click",()=>{$("plannerOutput").textContent=createPlan($("plannerGoal").value)});
$("themeBtn").addEventListener("click",()=>document.body.classList.toggle("dark"));


async function sendChat(message) {
  const box = document.getElementById("chatMessages");

  const user = document.createElement("div");
  user.className = "message user";
  user.textContent = message;
  box.appendChild(user);

  const bot = document.createElement("div");
  bot.className = "message bot";
  bot.textContent = "Thinking...";
  box.appendChild(bot);

  box.scrollTop = box.scrollHeight;

  const text = message.toLowerCase();
let reply = "";

if (text.includes("hello") || text.includes("hi")) {
    reply = "Hello! Welcome to LifeSaver AI. How can I help you?";
}
else if (text.includes("task")) {
    reply = "You can add, manage and complete your tasks from the Dashboard.";
}
else if (text.includes("plan")) {
    reply = "Open the Planner to organize your daily activities.";
}
else if (text.includes("reminder")) {
    reply = "You can set reminders to remember important tasks.";
}
else if (text.includes("calendar")) {
    reply = "Open Calendar to check your scheduled activities.";
}
else if (text.includes("thank")) {
    reply = "You're welcome! Keep going!";
}
else if (text.includes("help")) {
    reply = "I can help with tasks, planning, reminders and calendar.";
}
else {
    reply = "I'm LifeSaver AI. Try asking about tasks, planning, reminders or calendar.";
}

bot.textContent = reply;

  box.scrollTop = box.scrollHeight;
}

document.getElementById("chatForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const input = document.getElementById("chatInput");
  const message = input.value.trim();

  if (!message) return;

  input.value = "";
  await sendChat(message);
});
$("voiceBtn").addEventListener("click",()=>{
 const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!Speech){alert("Voice input is not supported in this browser. Try Chrome.");return}
 const rec=new Speech();rec.lang="en-US";
 rec.onresult=e=>{const words=e.results[0][0].transcript;$("chatInput").value=words;sendChat(words);$("chatInput").value=""};
 rec.onerror=()=>alert("Voice input could not start. Check microphone permission.");
 rec.start();
});
render();
// EXPORT TASK BACKUP
$("exportBtn").addEventListener("click", () => {
  const backup = {
    app: "LifeSaver AI 2.0",
    date: new Date().toISOString(),
    tasks: tasks
  };

  const blob = new Blob(
    [JSON.stringify(backup, null, 2)],
    { type: "application/json" }
  );

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "LifeSaver-AI-Backup.json";
  link.click();

  URL.revokeObjectURL(url);
});

// IMPORT TASK BACKUP
$("importBtn").addEventListener("click", () => {
  $("importFile").click();
});

$("importFile").addEventListener("change", async (e) => {
  const file = e.target.files[0];
  if (!file) return;

  try {
    const backup = JSON.parse(await file.text());

    if (
      backup.app !== "LifeSaver AI 2.0" ||
      !Array.isArray(backup.tasks) ||
      !backup.tasks.every(t =>
        t &&
        Number.isFinite(t.id) &&
        typeof t.name === "string" &&
        typeof t.done === "boolean" &&
        ["Low", "Medium", "High"].includes(t.priority) &&
        (typeof t.date === "string" || t.date === "")
      )
    ) {
      throw new Error("Invalid backup file");
    }

    if (!confirm("Import backup? This will replace your current tasks.")) return;

    tasks = backup.tasks;
    save();
    alert("Backup imported successfully!");
  } catch {
    alert("Invalid backup file. Please select a valid LifeSaver backup.");
  }

  e.target.value = "";
});

function updateAdvancedAnalytics(){
 const done = tasks.filter(t=>t.done);
 const pending = tasks.filter(t=>!t.done);

 $("analyticsScore").textContent =
   (tasks.length ? Math.round(done.length/tasks.length*100) : 0)+"%";

 $("analyticsDone").textContent = done.length;
 $("analyticsPending").textContent = pending.length;

 const now = new Date();
 const monthTasks = tasks.filter(t=>{
   const d = new Date(t.id);
   return d.getMonth()===now.getMonth() &&
          d.getFullYear()===now.getFullYear();
 });

 $("monthlyTasks").textContent = monthTasks.length;

 const monthDone = monthTasks.filter(t=>t.done).length;
 const monthPercent = monthTasks.length ?
   Math.round(monthDone/monthTasks.length*100) : 0;

 $("monthlyBar").style.width = monthPercent+"%";
 $("monthlyPercent").textContent = monthPercent+"%";
 $("monthlyMessage").textContent =
   `${monthDone} of ${monthTasks.length} monthly tasks completed.`;

 const chart = $("weeklyChart");
 const days = [];

 for(let i=6;i>=0;i--){
   const date = new Date();
   date.setDate(date.getDate()-i);

   const count = done.filter(t=>{
     const d = new Date(t.id);
     return d.toDateString()===date.toDateString();
   }).length;

   days.push({
     label:date.toLocaleDateString("en-US",{weekday:"short"}),
     count
   });
 }

 const max = Math.max(1,...days.map(d=>d.count));

 chart.innerHTML = days.map(d=>`
   <div class="chart-day">
     <b>${d.count}</b>
     <div class="chart-bar"
       style="height:${Math.max(4,d.count/max*125)}px">
     </div>
     <span>${d.label}</span>
   </div>
 `).join("");
}

const originalRender = render;
render = function(){
 originalRender();
 updateAdvancedAnalytics();
};
render();

// SMART TASK NOTIFICATIONS
if ("Notification" in window) {
  $("notificationBtn").addEventListener("click", async () => {
    const permission = await Notification.requestPermission();

    if (permission === "granted") {
      alert("Notifications enabled successfully!");
      checkTaskReminders();
    } else {
      alert("Please allow notifications in your browser.");
    }
  });
}

function checkTaskReminders() {
  if (!("Notification" in window) ||
      Notification.permission !== "granted") return;

  const today = new Date().toISOString().slice(0, 10);

  tasks.filter(t => t.date === today && !t.done).forEach(t => {
    const key = "reminded_" + t.id;

    if (!localStorage.getItem(key)) {
      new Notification("LifeSaver AI Reminder", {
        body: "Task due today: " + t.name
      });

      localStorage.setItem(key, "yes");
    }
  });
}

checkTaskReminders();

let calendarView = new Date();
let selectedCalendarDate = new Date().toISOString().slice(0,10);

function drawCalendar(){
 const year=calendarView.getFullYear();
 const month=calendarView.getMonth();

 $("calendarMonth").textContent =
   calendarView.toLocaleDateString("en-US",{month:"long",year:"numeric"});

 const grid=$("calendarGrid");
 const names=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];

 let html=names.map(n=>`<div class="calendar-cell heading">${n}</div>`).join("");

 const first=new Date(year,month,1).getDay();
 const total=new Date(year,month+1,0).getDate();

 for(let i=0;i<first;i++) html+=`<div></div>`;

 for(let day=1;day<=total;day++){
   const date=new Date(year,month,day).toISOString().slice(0,10);
   const count=tasks.filter(t=>t.date===date).length;
   const today=date===new Date().toISOString().slice(0,10);
   const selected=date===selectedCalendarDate;

   html+=`
    <button class="calendar-cell ${today?'today':''} ${selected?'selected':''}"
      onclick="selectCalendarDate('${date}')">
      ${day}
      ${count?`<small>${count} task${count>1?'s':''}</small>`:""}
    </button>`;
 }

 grid.innerHTML=html;
 showCalendarTasks();
}

function selectCalendarDate(date){
 selectedCalendarDate=date;
 drawCalendar();
}

function showCalendarTasks(){
 const d=new Date(selectedCalendarDate+"T12:00:00");
 $("selectedDateTitle").textContent=
   d.toLocaleDateString("en-US",{day:"numeric",month:"long",year:"numeric"});

 const found=tasks.filter(t=>t.date===selectedCalendarDate);
 $("selectedDateTasks").innerHTML=found.length?
   found.map(t=>`
   <div class="task-item ${t.done?'completed':''}">
     <input type="checkbox" ${t.done?'checked':''} onchange="toggleTask(${t.id})">
     <div class="task-info"><b>${escapeHTML(t.name)}</b>
     <small>${t.priority} priority</small></div>
     <button class="delete" onclick="deleteTask(${t.id})">×</button>
   </div>`).join("")
   :'<p class="muted">No tasks scheduled for this date.</p>';
}

$("prevMonth").addEventListener("click",()=>{
 calendarView.setMonth(calendarView.getMonth()-1);
 drawCalendar();
});

$("nextMonth").addEventListener("click",()=>{
 calendarView.setMonth(calendarView.getMonth()+1);
 drawCalendar();
});

$("todayBtn").addEventListener("click",()=>{
 calendarView=new Date();
 selectedCalendarDate=new Date().toISOString().slice(0,10);
 drawCalendar();
});

const oldShowPage=showPage;
showPage=function(page){
 oldShowPage(page);
 if(page==="calendar")drawCalendar();
};

const oldSave=save;
save=function(){
 oldSave();
 if($("calendarGrid"))drawCalendar();
};

drawCalendar();
function updateAdvancedAnalytics(){
 const done = tasks.filter(t=>t.done);
 const pending = tasks.filter(t=>!t.done);

 $("analyticsScore").textContent =
 (tasks.length ? Math.round(done.length/tasks.length*100):0)+"%";

 $("analyticsDone").textContent=done.length;
 $("analyticsPending").textContent=pending.length;

 const now=new Date();
 const monthTasks=tasks.filter(t=>{
   const d=new Date(t.id);
   return d.getMonth()===now.getMonth() &&
   d.getFullYear()===now.getFullYear();
 });

 $("monthlyTasks").textContent=monthTasks.length;

 const monthDone=monthTasks.filter(t=>t.done).length;
 const percent=monthTasks.length?
 Math.round(monthDone/monthTasks.length*100):0;

 $("monthlyBar").style.width=percent+"%";
 $("monthlyPercent").textContent=percent+"%";
 $("monthlyMessage").textContent=
 `${monthDone} of ${monthTasks.length} tasks completed.`;

 const days=[];
 for(let i=6;i>=0;i--){
   const d=new Date();
   d.setDate(d.getDate()-i);
   const count=done.filter(t=>
     new Date(t.id).toDateString()===d.toDateString()
   ).length;

   days.push({
     label:d.toLocaleDateString("en-US",{weekday:"short"}),
     count
   });
 }

 const max=Math.max(1,...days.map(d=>d.count));

 $("weeklyChart").innerHTML=days.map(d=>`
 <div class="chart-day">
 <b>${d.count}</b>
 <div class="chart-bar" style="height:${Math.max(4,d.count/max*125)}px"></div>
 <span>${d.label}</span>
 </div>`).join("");
}

const previousRender=render;
render=function(){
 previousRender();
 updateAdvancedAnalytics();
};
render();
$("searchTask").addEventListener("input",render);
$("priorityFilter").addEventListener("change",render);