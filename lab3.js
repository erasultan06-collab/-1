// LAB3: Download (checkbox) + Quiz (10 questions)
// Works with your existing app.js (theme/accent/bg/cart badges)

document.addEventListener("DOMContentLoaded", () => {
  initDownload();
  initQuiz();
});

// --------- 1) DOWNLOAD ----------
function initDownload(){
  const form = document.getElementById("dlForm");
  if (!form) return;

  const countEl = document.getElementById("dlCount");
  const msgEl = document.getElementById("dlMsg");
  const clearBtn = document.getElementById("dlClear");

  const checks = () => Array.from(form.querySelectorAll('input[type="checkbox"][name="file"]'));

  function updateCount(){
    const c = checks().filter(x => x.checked).length;
    if (countEl) countEl.textContent = String(c);
    if (msgEl) msgEl.textContent = c ? `Дайын ✅ ${c} файл таңдалды.` : "Файл таңда да кнопканы бас.";
  }

  updateCount();
  checks().forEach(ch => ch.addEventListener("change", updateCount));

  if (clearBtn){
    clearBtn.addEventListener("click", ()=>{
      checks().forEach(ch => ch.checked = false);
      updateCount();
    });
  }

  form.addEventListener("submit", (e)=>{
    e.preventDefault();

    const selected = checks().filter(x => x.checked).map(x => x.value);
    if (selected.length === 0){
      msgEl && (msgEl.textContent = "❌ Ештеңе таңдалмады. Кемі 1 файл таңда.");
      return;
    }

    msgEl && (msgEl.textContent = "⏳ Жүктеу басталды… (бірнешеу болса — кезекпен)");
    // бір-бірден жүктету (браузер блоктамасын деп сәл delay)
    selected.forEach((url, i) => {
      setTimeout(() => downloadByLink(url), 250 * i);
    });

    setTimeout(()=> {
      msgEl && (msgEl.textContent = `✅ Бітті! ${selected.length} файл жүктеуге жіберілді.`);
    }, 300 * selected.length);
  });
}

function downloadByLink(url){
  // жаңа вкладкада жүктеу басталады
  const a = document.createElement("a");
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener";
  // download кейбір домендерде жұмыс істемеуі мүмкін, бірақ target арқылы ашылады
  a.download = "";
  document.body.appendChild(a);
  a.click();
  a.remove();
}

// --------- 2) QUIZ ----------
const QUIZ = [
  { q:"CPU деген не?", a:[
    "Оперативті жад", "Процессор (есептейтін ми)", "Бейне карта", "Қатқыл диск", "Қуат көзі"
  ], correct:1 },

  { q:"RAM не үшін керек?", a:[
    "Файлдарды ұзақ сақтайды", "Уақытша жылдам жад", "Интернет береді", "Температура өлшейді", "Экран көрсетеді"
  ], correct:1 },

  { q:"SSD мен HDD айырмашылығы негізгі неде?", a:[
    "SSD баяу", "HDD электрсіз жұмыс істейді", "SSD жылдам, механика жоқ", "SSD тек серверге", "HDD әрқашан қымбат"
  ], correct:2 },

  { q:"GPU қай жерде керек көбірек?", a:[
    "Офис Word-та", "Графика/ойын/рендер", "Тек текст сақтау", "Қуат тарату", "Жүйелік блок түсі"
  ], correct:1 },

  { q:"Motherboard (ана плата) не істейді?", a:[
    "Барлық құрылғыны байланыстырады", "Интернет жылдамдатады", "Тек дыбыс береді", "Тек температураны түсіреді", "Файлдарды архивтейді"
  ], correct:0 },

  { q:"PSU (Power Supply) міндеті?", a:[
    "Сурет салады", "Электрді бөліп береді", "Файл сақтайды", "Процессорды ауыстырады", "Желіні басқарады"
  ], correct:1 },

  { q:"BIOS/UEFI не?", a:[
    "Ойынның аты", "Платформалық микробағдарлама (жүктеу жүйесі)", "Тінтуір драйвері", "Жай файл", "Антивирус"
  ], correct:1 },

  { q:"CPU-дың 'ядросы' (core) нені білдіреді?", a:[
    "Жад көлемі", "Параллель есептеу бөлігі", "Экран пикселі", "Диск жылдамдығы", "Wi-Fi қуаты"
  ], correct:1 },

  { q:"Кулер/салқындату не үшін?", a:[
    "Интернет көтеру", "Температураны түсіру", "Экранды үлкейту", "Файлды қысу", "Ойын орнату"
  ], correct:1 },

  { q:"PCIe слоты көбіне не үшін қолданылады?", a:[
    "Пернетақта қосу", "Бейне карта/қосымша карталар қосу", "Дыбыс қатайту", "Тек флешка", "Монитор қуаты"
  ], correct:1 },
];

function initQuiz(){
  const form = document.getElementById("quizForm");
  if (!form) return;

  const list = document.getElementById("quizList");
  const scoreEl = document.getElementById("quizScore");
  const msgEl = document.getElementById("quizMsg");
  const resetBtn = document.getElementById("quizReset");

  // render questions
  list.innerHTML = "";
  QUIZ.forEach((item, idx) => {
    const block = document.createElement("div");
    block.className = "qcard";
    block.innerHTML = `
      <div class="qtitle">${idx+1}) ${item.q}</div>
      <div class="qopts">
        ${item.a.map((txt, j)=>`
          <label class="opt">
            <input type="radio" name="q${idx}" value="${j}">
            <span>${txt}</span>
          </label>
        `).join("")}
      </div>
      <div class="tiny muted qhint" id="hint${idx}"></div>
    `;
    list.appendChild(block);
  });

  function clearMarks(){
    document.querySelectorAll(".qcard").forEach(c=>{
      c.classList.remove("ok","bad");
    });
    QUIZ.forEach((_, i)=>{
      const h = document.getElementById(`hint${i}`);
      if (h) h.textContent = "";
    });
    scoreEl.textContent = `0/${QUIZ.length}`;
    msgEl.textContent = "Барлық сұраққа жауап беріп көр.";
  }

  clearMarks();

  form.addEventListener("submit", (e)=>{
    e.preventDefault();

    let correct = 0;
    let answered = 0;

    QUIZ.forEach((item, idx)=>{
      const picked = form.querySelector(`input[name="q${idx}"]:checked`);
      const card = list.children[idx];
      const hint = document.getElementById(`hint${idx}`);

      card.classList.remove("ok","bad");

      if (!picked){
        hint && (hint.textContent = "⚠️ Жауап таңдалмаған");
        return;
      }

      answered++;
      const val = parseInt(picked.value, 10);

      if (val === item.correct){
        correct++;
        card.classList.add("ok");
        hint && (hint.textContent = "✅ Дұрыс");
      } else {
        card.classList.add("bad");
        hint && (hint.textContent = `❌ Қате. Дұрысы: ${item.a[item.correct]}`);
      }
    });

    scoreEl.textContent = `${correct}/${QUIZ.length}`;

    if (answered < QUIZ.length){
      msgEl.textContent = `⚠️ ${QUIZ.length-answered} сұрақ жауапсыз қалды. Қалғанын таңда.`;
    } else {
      msgEl.textContent = `🎉 Дайын! Нәтиже: ${correct}/${QUIZ.length}`;
    }
  });

  resetBtn.addEventListener("click", ()=>{
    // radios clear
    form.querySelectorAll('input[type="radio"]').forEach(r=> r.checked = false);
    clearMarks();
  });
}