// Практика 3: форма тесті + метрика + JSON export
// Дерек localStorage-та сақталады және .json болып download болады.

const LS_P3 = "en_practice3_db_v1";

function $(id){ return document.getElementById(id); }

function isLetterAZ(ch){ return /^[A-Za-z]$/.test(ch); }
function validPass(pw){
  const s = String(pw || "").trim();
  return s.length >= 8 && isLetterAZ(s[0]);
}
function validEmail(email){
  const s = String(email || "").trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function loadDB(){
  try { return JSON.parse(localStorage.getItem(LS_P3)) || []; }
  catch { return []; }
}
function saveDB(arr){
  localStorage.setItem(LS_P3, JSON.stringify(arr));
}

let db = loadDB();

// timer
let t0 = Date.now();
let timer = null;

function startTimer(){
  stopTimer();
  t0 = Date.now();
  timer = setInterval(()=>{
    const sec = Math.floor((Date.now() - t0)/1000);
    $("tSec").textContent = String(sec);
  }, 250);
}
function stopTimer(){
  if (timer) clearInterval(timer);
  timer = null;
}

function secondsSpent(){
  return Math.max(0, Math.floor((Date.now() - t0)/1000));
}

function computeMetrics(){
  const n = db.length;
  const avg = n ? Math.round(db.reduce((a,x)=>a + (x.timeSec||0), 0)/n) : 0;

  const totalErrors = n ? db.reduce((a,x)=>a + (x.errors||0), 0) : 0;
  // error rate: қанша сессияда кемі 1 қате болды (процент)
  const sessionsWithErrors = n ? db.filter(x => (x.errors||0) > 0).length : 0;
  const errRate = n ? Math.round((sessionsWithErrors / n) * 100) : 0;

  const successCount = n ? db.filter(x => x.success === true).length : 0;
  const success = n ? Math.round((successCount / n) * 100) : 0;

  $("p3N").textContent = String(n);
  $("p3Avg").textContent = String(avg);
  $("p3ErrRate").textContent = String(errRate);
  $("p3Success").textContent = String(success);
}

function setMsg(text, ok){
  const el = $("p3Msg");
  el.textContent = text;
  el.style.borderColor = ok ? "rgba(34,197,94,.35)" : "rgba(255,80,80,.35)";
}

function exportJson(){
  const data = JSON.stringify(db, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "practice3_users.json";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
}

function clearAll(){
  db = [];
  saveDB(db);
  computeMetrics();
  setMsg("Тазаланды ✅ Енді қайта тест жаса.", true);
}

document.addEventListener("DOMContentLoaded", ()=>{
  const form = $("p3Form");
  const resetBtn = $("p3Reset");
  const exportBtn = $("exportJson");
  const clearBtn = $("clearData");

  computeMetrics();
  startTimer();

  resetBtn.addEventListener("click", ()=>{
    $("p3Name").value = "";
    $("p3Email").value = "";
    $("p3Pass").value = "";
    $("tSec").textContent = "0";
    setMsg("Қайта басталды. Енді толтыр да Submit бас.", true);
    startTimer();
  });

  exportBtn.addEventListener("click", ()=>{
    if (db.length === 0) return setMsg("❌ Әлі дерек жоқ. Кемі 1 рет Submit жаса.", false);
    exportJson();
    setMsg("JSON жүктелді ✅ (practice3_users.json)", true);
  });

  clearBtn.addEventListener("click", clearAll);

  form.addEventListener("submit", (e)=>{
    e.preventDefault();

    const name = $("p3Name").value.trim();
    const email = $("p3Email").value.trim();
    const pass = $("p3Pass").value.trim();

    let errors = 0;
    const problems = [];

    if (name.length < 2){ errors++; problems.push("Аты-жөні қысқа"); }
    if (!validEmail(email)){ errors++; problems.push("Email қате"); }
    if (!validPass(pass)){ errors++; problems.push("Пароль ережеге сай емес"); }

    const timeSec = secondsSpent();
    const success = (errors === 0);

    // базаға жазу
    const row = {
      at: new Date().toISOString(),
      name,
      email,
      // практика үшін парольді сақтамаған дұрыс, бірақ мұнда demo:
      // pass,
      timeSec,
      errors,
      success
    };
    db.push(row);
    saveDB(db);
    computeMetrics();

    stopTimer();

    if (!success){
      setMsg(`❌ Қате бар (${errors}): ${problems.join(", ")}. Қайта түзетіп Submit жаса.`, false);
      // келесі әрекетке таймерді қайта бастаймыз
      startTimer();
      return;
    }

    setMsg(`✅ Сәтті! Уақыт: ${timeSec}s. Дерек базаға жазылды.`, true);
    // келесі тест үшін таймерді қайта бастаймыз
    startTimer();
  });
});