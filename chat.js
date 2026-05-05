// EN ChatBot (SHOW)
// - big UI + chips + intents + FAQ
// - stores JSON in localStorage: en_chat_history_v1
// - export as JSON file

const LS_CHAT = "en_chat_history_v1";

const chatBox = document.getElementById("chatBox");
const input = document.getElementById("userInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearChat");
const exportBtn = document.getElementById("exportChat");
const countEl = document.getElementById("msgCount");
const chipsRoot = document.getElementById("chips");

function nowStr(){
  const d = new Date();
  const pad = (n)=> String(n).padStart(2,"0");
  return `${pad(d.getDate())}.${pad(d.getMonth()+1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function safe(s){
  return String(s)
    .replaceAll("&","&amp;")
    .replaceAll("<","&lt;")
    .replaceAll(">","&gt;");
}

function loadHistory(){
  try { return JSON.parse(localStorage.getItem(LS_CHAT)) || []; }
  catch { return []; }
}
function saveHistory(items){
  localStorage.setItem(LS_CHAT, JSON.stringify(items));
}

let history = loadHistory();

function setCount(){
  if (countEl) countEl.textContent = String(history.length);
}

function addBubble(text, who, meta=""){
  const b = document.createElement("div");
  b.className = `bubble ${who}`;
  b.innerHTML = `<div>${safe(text)}</div>${meta ? `<div class="meta">${safe(meta)}</div>` : ""}`;
  chatBox.appendChild(b);
  chatBox.scrollTop = chatBox.scrollHeight;
}

function logPair(userText, botText){
  history.push({
    at: nowStr(),
    user: userText,
    bot: botText
  });
  saveHistory(history);
  setCount();
}

// ====== SHOW: quick chips ======
const CHIPS = [
  "Көмек",
  "Меню",
  "Магазин қалай жұмыс істейді?",
  "Корзина қалай есептейді?",
  "Скидка қалай жиналады?",
  "Монета не үшін керек?",
  "Download не?",
  "Quiz не?",
  "Snake басқаруы",
  "Coin Click ережесі",
  "CPU деген не?",
  "RAM не?",
  "SSD мен HDD айырмашылығы",
  "BIOS/UEFI деген не?",
  "PCIe не үшін?",
];

function renderChips(){
  if (!chipsRoot) return;
  chipsRoot.innerHTML = "";
  CHIPS.forEach(t=>{
    const c = document.createElement("div");
    c.className = "chip";
    c.textContent = t;
    c.addEventListener("click", ()=>{
      input.value = t;
      sendMessage();
    });
    chipsRoot.appendChild(c);
  });
}

// ====== knowledge base ======
const KB = [
  // general
  { keys:["көмек","help","команд"], answer:
`Мына командаларды байқап көр:
• Меню
• Магазин қалай жұмыс істейді?
• Корзина қалай есептейді?
• Скидка қалай жиналады? / Монета
• Download / Quiz
• Snake басқаруы / Coin Click ережесі
• CPU / RAM / SSD / BIOS / PCIe` },

  { keys:["сәлем","салам","ассалаума","hello","hi"], answer:"Сәлем! Мен EN Market чат-ботпын 🤖 Қай жерін түсіндірейін?" },
  { keys:["сау бол","кездескенше","bye"], answer:"Кездескенше! 👋" },

  // navigation
  { keys:["меню","навигация","қай бет"], answer:
`Менюда мыналар бар:
🏠 Басты (home) • 🛍️ Магазин • 🛒 Корзина • 🎯 Coin Click • 🐍 Snake • ℹ️ About • ⬇️ Download • 🧠 Quiz • 🤖 ChatBot` },

  // shop/cart
  { keys:["магазин","shop","тауар","товарлар"], answer:
`Магазин бетінде:
— Іздеу (search)
— Категория (gadgets/pc/auto/study)
— Сортировка (арзан/қымбат/атауы/популяр)
“Қосу” бассаң — корзинаға түседі.` },

  { keys:["корзина","cart","есеп","сумма","total"], answer:
`Корзинада:
— Тауар саны (+/−) өзгереді
— Жалпы сумма автомат есептеледі
— Скидка % қолданылып, “Скидкадан кейін” сумма шығады
Checkout — демо терезе.` },

  // discounts/coins
  { keys:["скидка","discount"], answer:
`Скидка Coin Click арқылы жиналады:
— Барлық монета саны /10 = скидка %
— Максимум: 25%` },

  { keys:["монета","coins"], answer:
`Монета Coin Click ойынында жиналады.
Әр 10 монета = +1% скидка (max 25%).
Монета мен скидка localStorage-та сақталады.` },

  { keys:["coin click","coin","ойын","game"], answer:
`Coin Click ережесі:
— Start басасың
— 30 секундта монетаны тез басасың
— Раунд монетасы жалпы монетаға қосылады
— Скидка автомат есептеледі.` },

  { keys:["snake","жылан","басқару"], answer:
`Snake басқару:
— WASD немесе стрелка
— Space = pause
— Қабырғаға/өзіңе тисең Game Over
— Best score localStorage-та сақталады.` },

  // lab3
  { keys:["download","жүктеу","файл"], answer:
`Download беті:
— Checkbox арқылы 1+ файл таңдайсың
— “Жүктеу” бассаң, әр файл кезекпен ашылады/жүктеледі.` },

  { keys:["quiz","викторина","тест"], answer:
`Quiz беті:
— 10 сұрақ, әрқайсысында 5 жауап (radio)
— Submit басқанда дұрыс/қате белгіленеді
— Score көрсетіледі.` },

  // hardware quiz topics
  { keys:["cpu","процессор"], answer:"CPU — процессор, компьютердің “миы”. Ол есептеулерді орындайды." },
  { keys:["ram","оператив"], answer:"RAM — уақытша жылдам жад. Бағдарлама жұмыс істегенде деректер сонда тұрады." },
  { keys:["ssd","hdd","қатқыл диск"], answer:"SSD — жылдам, механика жоқ. HDD — баяуырақ, ішінде механикалық диск бар." },
  { keys:["gpu","видеокарта"], answer:"GPU — графикаға жауап береді: ойын, рендер, видео өңдеу." },
  { keys:["bios","uefi"], answer:"BIOS/UEFI — компьютер жүктелгенде темірді іске қосатын микробағдарлама." },
  { keys:["pcie","pci-e"], answer:"PCIe — көбіне видеокарта және қосымша карталарды қосатын слот." },
];

// ====== matching ======
function norm(s){
  return String(s || "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, " ")
    .replace(/[?!.:,;]/g, "");
}

function includesAny(text, keys){
  return keys.some(k => text.includes(norm(k)));
}

function bestAnswer(userText){
  const t = norm(userText);

  // special: if user asks for time/date
  if (t.includes("сағат") || t.includes("уақыт")) {
    const d = new Date();
    return `Қазір уақыт: ${d.toLocaleTimeString("ru-RU", {hour:"2-digit", minute:"2-digit"})}`;
  }

  // try KB
  for (const item of KB){
    if (includesAny(t, item.keys)) return item.answer;
  }

  // small smart fallback for "не" questions
  if (t.endsWith("не") || t.includes("деген не")) {
    return "Түсіндім. Нақтырақ жазшы: қай термин? (мысалы: CPU, RAM, SSD, BIOS, PCIe)";
  }

  return "Мен бұл сұраққа жауап бере алмаймын 😅 Бірақ “көмек” деп жазсаң, қандай сұрақтар барын көрсетем.";
}

// ====== send ======
function sendMessage(){
  const text = (input.value || "").trim();
  if (!text) return;

  addBubble(text, "user", "user");
  const answer = bestAnswer(text);
  addBubble(answer, "bot", "bot");

  logPair(text, answer);
  input.value = "";
}

sendBtn?.addEventListener("click", sendMessage);
input?.addEventListener("keydown", (e)=>{
  if (e.key === "Enter") sendMessage();
});

clearBtn?.addEventListener("click", ()=>{
  history = [];
  saveHistory(history);
  setCount();
  chatBox.innerHTML = "";
  addBubble("Сәлем! “көмек” деп жаз — мүмкіндіктерді көрсетем 🙂", "bot", "bot");
});

exportBtn?.addEventListener("click", ()=>{
  const data = JSON.stringify(history, null, 2);
  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = "en_chat_history.json";
  document.body.appendChild(a);
  a.click();
  a.remove();

  URL.revokeObjectURL(url);
});

// ===== boot =====
function boot(){
  renderChips();

  // show history
  chatBox.innerHTML = "";
  if (history.length === 0){
    addBubble("Сәлем! Мен EN ChatBot 🤖 “көмек” деп жазсаң, командаларды көрсетем.", "bot", "bot");
  } else {
    // show last 20 pairs
    history.slice(-20).forEach(item=>{
      addBubble(item.user, "user", item.at);
      addBubble(item.bot, "bot", item.at);
    });
  }
  setCount();
}

boot();