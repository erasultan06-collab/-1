// ---------- helpers ----------
const LS_THEME = "en_theme";     // "dark" | "light"
const LS_ACCENT = "en_accent";   // "blue" | "green" | "purple" | "orange"

function setAccent(name) {
  // Акцент түстер картасы
  const map = {
    blue:   { a: "#2b7cff", a2: "#22c55e" },
    green:  { a: "#22c55e", a2: "#2b7cff" },
    purple: { a: "#a855f7", a2: "#22c55e" },
    orange: { a: "#f97316", a2: "#22c55e" },
  };

  const picked = map[name] || map.blue;
  document.documentElement.style.setProperty("--accent", picked.a);
  document.documentElement.style.setProperty("--accent2", picked.a2);
}

function setTheme(mode) {
  // light class болса — ашық, болмаса — dark
  if (mode === "light") document.body.classList.add("light");
  else document.body.classList.remove("light");
}

// ---------- init from memory ----------
(function init() {
  const savedTheme = localStorage.getItem(LS_THEME) || "dark";
  const savedAccent = localStorage.getItem(LS_ACCENT) || "blue";

  setTheme(savedTheme);
  setAccent(savedAccent);

  // select-ты дұрыс күйге келтіру
  const accentSelect = document.getElementById("accentSelect");
  if (accentSelect) accentSelect.value = savedAccent;
})();

// ---------- theme toggle ----------
const themeToggle = document.getElementById("themeToggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const isLight = document.body.classList.contains("light");
    const next = isLight ? "dark" : "light";
    setTheme(next);
    localStorage.setItem(LS_THEME, next);
  });
}

// ---------- accent select ----------
const accentSelect = document.getElementById("accentSelect");
if (accentSelect) {
  accentSelect.addEventListener("change", (e) => {
    const val = e.target.value;
    setAccent(val);
    localStorage.setItem(LS_ACCENT, val);
  });
}

// ---------- highlight zones ----------
const highlightBtn = document.getElementById("highlightBtn");
function toggleFocus() {
  document.querySelectorAll(".focus").forEach(el => el.classList.toggle("on"));
}
if (highlightBtn) highlightBtn.addEventListener("click", toggleFocus);

// ---------- save button (na pamyat) ----------
const saveBtn = document.getElementById("saveBtn");
if (saveBtn) {
  saveBtn.addEventListener("click", () => {
    // қосымша "есте сақтау" ретінде соңғы бет
    localStorage.setItem("en_last_page", location.pathname.split("/").pop() || "index.html");

    // кішкентай feedback
    const oldText = saveBtn.textContent;
    saveBtn.textContent = "Сақталды ✅";
    setTimeout(() => (saveBtn.textContent = oldText), 1200);
  });
}
