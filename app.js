// =====================
// AUTH + SITE STORAGE
// =====================
const LS_USERS = "en_users";
const LS_SESSION = "en_session";

// previous keys (сенің проектіңдегі)
const LS_THEME = "en_theme";
const LS_ACCENT = "en_accent";
const LS_BG = "en_bg";
const LS_CART = "en_cart";
const LS_COINS = "en_coins";
const LS_DISCOUNT = "en_discount";
const LS_SNAKE_BEST = "en_snake_best";

// =====================
// HELPERS
// =====================
function $(id){ return document.getElementById(id); }
function isLetterAZ(ch){
  return /^[A-Za-z]$/.test(ch);
}
function validLogin(login){
  return typeof login === "string" && login.trim().length >= 8;
}
function validPassword(pw){
  if (typeof pw !== "string") return false;
  const s = pw.trim();
  if (s.length < 8) return false;
  if (!isLetterAZ(s[0])) return false;
  return true;
}
function showMsg(el, text, ok){
  if (!el) return;
  el.textContent = text;
  el.classList.remove("ok","bad");
  el.classList.add(ok ? "ok" : "bad");
  el.style.display = "block";
}
function hideMsg(el){
  if (!el) return;
  el.style.display = "none";
}

function loadUsers(){
  try { return JSON.parse(localStorage.getItem(LS_USERS)) || []; }
  catch { return []; }
}
function saveUsers(users){
  localStorage.setItem(LS_USERS, JSON.stringify(users));
}
function setSession(username){
  localStorage.setItem(LS_SESSION, JSON.stringify({ username, at: Date.now() }));
}
function getSession(){
  try { return JSON.parse(localStorage.getItem(LS_SESSION)) || null; }
  catch { return null; }
}
function clearSession(){
  localStorage.removeItem(LS_SESSION);
}

// =====================
// ROUTE GUARD (қорғау)
// =====================
function isAuthPage(){
  const name = location.pathname.split("/").pop() || "";
  return name === "index.html" || name === "register.html" || name === "";
}
function ensureAuth(){
  const session = getSession();
  if (!session && !isAuthPage()){
    // кірмесе — login-ға жібереді
    location.href = "index.html";
  }
  if (session && (location.pathname.endsWith("index.html") || location.pathname.endsWith("/") || location.pathname === "")){
    // уже кіріп тұрса — home-ға жібереді
    // (ескерту: егер сен тікелей index.html ашсаң)
  }
}

// =====================
// PASSWORD SUGGESTIONS
// =====================
function randInt(a,b){ return Math.floor(Math.random()*(b-a+1))+a; }
function pick(arr){ return arr[randInt(0,arr.length-1)]; }
function genPassword(){
  const letters = "abcdefghijklmnopqrstuvwxyz";
  const Letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const digits = "0123456789";
  const symbols = "!@#$%&*?_";
  // 1-ші міндетті әріп
  let pw = pick(Letters + letters);
  // қалғанын араластырып
  const all = letters + Letters + digits + symbols;
  const len = randInt(8, 12);
  for (let i=1;i<len;i++) pw += pick(all);
  return pw;
}
function renderSuggestions(){
  const root = $("passSuggestions");
  if (!root) return;
  root.innerHTML = "";
  const list = Array.from({length:6}, ()=>genPassword());
  list.forEach(pw=>{
    const d = document.createElement("div");
    d.className = "sugg";
    d.textContent = pw;
    d.title = "Бассаң пароль өрісіне түседі";
    d.addEventListener("click", ()=>{
      const inp = $("regPassword");
      if (inp) inp.value = pw;
      const inp2 = $("regPassword2");
      if (inp2) inp2.value = pw;
    });
    root.appendChild(d);
  });
}

// =====================
// LOGIN / REGISTER INIT
// =====================
function initLogin(){
  const u = $("loginUsername");
  const p = $("loginPassword");
  const btn = $("loginBtn");
  const msg = $("loginMsg");
  const toggle = $("toggleLoginPass");

  if (!u || !p || !btn) return;

  if (toggle){
    toggle.addEventListener("click", ()=>{
      p.type = (p.type === "password") ? "text" : "password";
    });
  }

  btn.addEventListener("click", ()=>{
    hideMsg(msg);

    const login = u.value.trim();
    const pw = p.value.trim();

    if (!validLogin(login)){
      return showMsg(msg, "❌ Логин кемі 8 символ болу керек.", false);
    }
    if (!validPassword(pw)){
      return showMsg(msg, "❌ Пароль кемі 8 және 1-ші символ ағылшынша әріп болу керек.", false);
    }

    const users = loadUsers();
    const found = users.find(x => x.username === login);

    if (!found){
      return showMsg(msg, "❌ Мұндай аккаунт жоқ. Тіркеліп ал.", false);
    }
    if (found.password !== pw){
      return showMsg(msg, "❌ Пароль қате.", false);
    }

    setSession(login);
    showMsg(msg, "✅ Сәтті кірдің! Қазір сайт ашылады…", true);
    setTimeout(()=> location.href = "home.html", 600);
  });
}

function initRegister(){
  const u = $("regUsername");
  const p1 = $("regPassword");
  const p2 = $("regPassword2");
  const btn = $("regBtn");
  const msg = $("regMsg");
  const regen = $("regenPass");
  const toggle = $("toggleRegPass");

  if (!u || !p1 || !p2 || !btn) return;

  renderSuggestions();
  if (regen) regen.addEventListener("click", renderSuggestions);

  if (toggle){
    toggle.addEventListener("click", ()=>{
      p1.type = (p1.type === "password") ? "text" : "password";
      p2.type = (p2.type === "password") ? "text" : "password";
    });
  }

  btn.addEventListener("click", ()=>{
    hideMsg(msg);

    const login = u.value.trim();
    const pw = p1.value.trim();
    const pw2 = p2.value.trim();

    if (!validLogin(login)){
      return showMsg(msg, "❌ Логин кемі 8 символ болу керек.", false);
    }
    if (!validPassword(pw)){
      return showMsg(msg, "❌ Пароль кемі 8 және 1-ші символ ағылшынша әріп болу керек.", false);
    }
    if (pw !== pw2){
      return showMsg(msg, "❌ Пароль растауы сәйкес емес.", false);
    }

    const users = loadUsers();
    if (users.some(x => x.username === login)){
      return showMsg(msg, "❌ Бұл логин бос емес. Басқасын таңда.", false);
    }

    users.push({ username: login, password: pw, createdAt: Date.now() });
    saveUsers(users);

    setSession(login);
    showMsg(msg, "✅ Тіркелу сәтті! Қазір сайт ашылады…", true);
    setTimeout(()=> location.href = "home.html", 700);
  });
}

// =====================
// LOGOUT
// =====================
function initLogout(){
  const btn = $("logoutBtn");
  if (!btn) return;
  btn.addEventListener("click", ()=>{
    clearSession();
    location.href = "index.html";
  });
}

// =====================
// ===== UI THEME / ACCENT / BG (сенікін сақтаймыз) =====
// =====================
function setTheme(mode){
  if (mode === "light") document.body.classList.add("light");
  else document.body.classList.remove("light");
  localStorage.setItem(LS_THEME, mode);
}
function setAccent(name){
  const map = {
    blue:   { a:"#2b7cff", a2:"#22c55e" },
    green:  { a:"#22c55e", a2:"#2b7cff" },
    purple: { a:"#a855f7", a2:"#22c55e" },
    orange: { a:"#f97316", a2:"#22c55e" }
  };
  const p = map[name] || map.blue;
  document.documentElement.style.setProperty("--accent", p.a);
  document.documentElement.style.setProperty("--accent2", p.a2);
  localStorage.setItem(LS_ACCENT, name);
}
function setBg(name){
  document.body.classList.remove("bg-grad","bg-dots","bg-grid","bg-plain");
  document.body.classList.add(`bg-${name}`);
  localStorage.setItem(LS_BG, name);
}
function initUI(){
  const theme = localStorage.getItem(LS_THEME) || "dark";
  const accent = localStorage.getItem(LS_ACCENT) || "blue";
  const bg = localStorage.getItem(LS_BG) || "grad";
  setTheme(theme);
  setAccent(accent);
  setBg(bg);

  const themeToggle = $("themeToggle");
  const accentSelect = $("accentSelect");
  const bgSelect = $("bgSelect");

  if (accentSelect) accentSelect.value = accent;
  if (bgSelect) bgSelect.value = bg;

  if (themeToggle){
    themeToggle.addEventListener("click", ()=>{
      const next = document.body.classList.contains("light") ? "dark" : "light";
      setTheme(next);
    });
  }
  if (accentSelect){
    accentSelect.addEventListener("change", e => setAccent(e.target.value));
  }
  if (bgSelect){
    bgSelect.addEventListener("change", e => setBg(e.target.value));
  }
}

// =====================
// ===== STORE PART (сенің магазин ойын кодың) =====
// =====================
function svgData(title, emoji){
  const safeTitle = title.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const svg =
`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="rgba(43,124,255,0.25)"/>
      <stop offset="1" stop-color="rgba(34,197,94,0.18)"/>
    </linearGradient>
  </defs>
  <rect width="600" height="360" rx="28" fill="url(#g)"/>
  <text x="40" y="90" font-size="64">${emoji}</text>
  <text x="40" y="170" font-family="Arial" font-size="36" font-weight="800" fill="rgba(255,255,255,0.92)">${safeTitle}</text>
  <text x="40" y="225" font-family="Arial" font-size="20" fill="rgba(255,255,255,0.70)">EN Market • demo image</text>
</svg>`;
  return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
}
const PRODUCTS = [
  { id:"p1",  name:"Құлаққап Pro",       price:15990, cat:"gadgets", emoji:"🎧", popular:9 },
  { id:"p2",  name:"Смарт сағат",        price:24990, cat:"gadgets", emoji:"⌚", popular:8 },
  { id:"p3",  name:"PowerBank 20k",      price:12990, cat:"gadgets", emoji:"🔋", popular:7 },
  { id:"p4",  name:"Пернетақта",         price:18990, cat:"pc",      emoji:"⌨️", popular:9 },
  { id:"p5",  name:"Тінтуір RGB",        price:10990, cat:"pc",      emoji:"🖱️", popular:6 },
  { id:"p6",  name:"USB флеш 64GB",      price:6990,  cat:"study",   emoji:"💾", popular:7 },
  { id:"p7",  name:"Оқу дәптері",        price:1490,  cat:"study",   emoji:"📒", popular:5 },
  { id:"p8",  name:"Рюкзак",             price:17990, cat:"study",   emoji:"🎒", popular:8 },
  { id:"p9",  name:"Авто holder",        price:5990,  cat:"auto",    emoji:"📱", popular:6 },
  { id:"p10", name:"Авто аромат",        price:2990,  cat:"auto",    emoji:"🌿", popular:4 },
  { id:"p11", name:"LED лента",          price:8990,  cat:"auto",    emoji:"💡", popular:6 },
  { id:"p12", name:"Bluetooth колонка",  price:21990, cat:"gadgets", emoji:"🔊", popular:8 },
].map(p => ({...p, img: svgData(p.name, p.emoji)}));

function money(n){ return (n|0).toLocaleString("ru-RU"); }

function getCoins(){ return Math.max(0, parseInt(localStorage.getItem(LS_COINS)||"0",10)); }
function setCoins(v){ localStorage.setItem(LS_COINS, String(Math.max(0, v|0))); }
function getDiscount(){ return Math.max(0, Math.min(25, parseInt(localStorage.getItem(LS_DISCOUNT)||"0",10))); }
function setDiscount(v){ localStorage.setItem(LS_DISCOUNT, String(Math.max(0, Math.min(25, v|0)))); }

function loadCart(){
  try { return JSON.parse(localStorage.getItem(LS_CART)) || {}; }
  catch { return {}; }
}
function saveCart(cart){
  localStorage.setItem(LS_CART, JSON.stringify(cart));
  updateBadges();
}
function cartCount(cart){ return Object.values(cart).reduce((a,b)=>a+b,0); }

function updateBadges(){
  const count = cartCount(loadCart());
  document.querySelectorAll("#cartCount").forEach(el => el.textContent = String(count));
  document.querySelectorAll("#coins").forEach(el => el.textContent = String(getCoins()));
  document.querySelectorAll("#discount").forEach(el => el.textContent = String(getDiscount()));

  const coins2 = $("coins2");
  const disc2 = $("discount2");
  if (coins2) coins2.textContent = String(getCoins());
  if (disc2) disc2.textContent = String(getDiscount());

  const snakeBest = $("snakeBest");
  if (snakeBest) snakeBest.textContent = String(getSnakeBest());
}

function applyFiltersSort(){
  const search = ($("searchInput")?.value || "").trim().toLowerCase();
  const cat = ($("categorySelect")?.value || "all");
  const sort = ($("sortSelect")?.value || "popular");

  let list = [...PRODUCTS];
  if (cat !== "all") list = list.filter(p => p.cat === cat);
  if (search) list = list.filter(p => p.name.toLowerCase().includes(search));

  if (sort === "cheap") list.sort((a,b)=>a.price-b.price);
  if (sort === "expensive") list.sort((a,b)=>b.price-a.price);
  if (sort === "name") list.sort((a,b)=>a.name.localeCompare(b.name));
  if (sort === "popular") list.sort((a,b)=>b.popular-a.popular);

  return list;
}
function renderProducts(){
  const root = $("products");
  if (!root) return;

  const cart = loadCart();
  const list = applyFiltersSort();
  root.innerHTML = "";

  list.forEach(p=>{
    const qty = cart[p.id] || 0;
    const el = document.createElement("div");
    el.className = "product";
    el.innerHTML = `
      <div class="pimg"><img src="${p.img}" alt="${p.name}"/></div>
      <div class="ptitle">${p.name}</div>
      <div class="pmeta">Категория: <b>${p.cat}</b></div>
      <div class="pprice">${money(p.price)} ₸</div>
      <div class="row">
        <button class="btn" data-add="${p.id}">Қосу</button>
        <button class="btn ghost" data-minus="${p.id}" ${qty<=0 ? "disabled":""}>−</button>
        <span class="muted tiny">Саны: <b>${qty}</b></span>
      </div>
    `;
    root.appendChild(el);
  });

  root.querySelectorAll("[data-add]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const id = btn.getAttribute("data-add");
      const cart = loadCart();
      cart[id] = (cart[id]||0)+1;
      saveCart(cart);
      renderProducts();
    });
  });
  root.querySelectorAll("[data-minus]").forEach(btn=>{
    btn.addEventListener("click", ()=>{
      const id = btn.getAttribute("data-minus");
      const cart = loadCart();
      cart[id] = Math.max(0, (cart[id]||0)-1);
      if (cart[id]===0) delete cart[id];
      saveCart(cart);
      renderProducts();
    });
  });
}
function initShop(){
  if (!$("products")) return;
  $("searchInput")?.addEventListener("input", renderProducts);
  $("categorySelect")?.addEventListener("change", renderProducts);
  $("sortSelect")?.addEventListener("change", renderProducts);
  renderProducts();
}

function calcTotals(cart){
  let sum = 0;
  for (const [id, qty] of Object.entries(cart)){
    const p = PRODUCTS.find(x=>x.id===id);
    if (!p) continue;
    sum += p.price * qty;
  }
  const disc = getDiscount();
  const total = Math.max(0, Math.round(sum * (1 - disc/100)));
  return { sum, total, disc };
}
function renderCartPage(){
  const root = $("cartList");
  if (!root) return;

  const cart = loadCart();
  root.innerHTML = "";

  if (cartCount(cart)===0){
    root.innerHTML = `<div class="muted">Корзина бос 😅 Магазиннен тауар қос.</div>`;
  } else {
    for (const [id, qty] of Object.entries(cart)){
      const p = PRODUCTS.find(x=>x.id===id);
      if (!p) continue;

      const row = document.createElement("div");
      row.className = "cartitem";
      row.innerHTML = `
        <div class="cleft">
          <div class="cimg"><img src="${p.img}" alt="${p.name}"></div>
          <div>
            <div class="cname">${p.name}</div>
            <div class="csub">${money(p.price)} ₸ • cat: ${p.cat}</div>
            <div class="qty">
              <button data-dec="${p.id}">−</button>
              <span class="muted">Саны: <b>${qty}</b></span>
              <button data-inc="${p.id}">+</button>
              <button data-del="${p.id}">🗑️</button>
            </div>
          </div>
        </div>
        <div class="price">${money(p.price*qty)} ₸</div>
      `;
      root.appendChild(row);
    }
  }

  const {sum,total,disc} = calcTotals(cart);
  $("sum") && ($("sum").textContent = money(sum));
  $("total") && ($("total").textContent = money(total));
  $("discount2") && ($("discount2").textContent = String(disc));

  root.querySelectorAll("[data-inc]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.getAttribute("data-inc");
      const cart = loadCart();
      cart[id] = (cart[id]||0)+1;
      saveCart(cart);
      renderCartPage();
    });
  });
  root.querySelectorAll("[data-dec]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.getAttribute("data-dec");
      const cart = loadCart();
      cart[id] = Math.max(0, (cart[id]||0)-1);
      if (cart[id]===0) delete cart[id];
      saveCart(cart);
      renderCartPage();
    });
  });
  root.querySelectorAll("[data-del]").forEach(b=>{
    b.addEventListener("click", ()=>{
      const id = b.getAttribute("data-del");
      const cart = loadCart();
      delete cart[id];
      saveCart(cart);
      renderCartPage();
    });
  });
}
function initCartPage(){
  if (!$("cartList")) return;

  $("clearCart")?.addEventListener("click", ()=>{
    saveCart({});
    renderCartPage();
  });

  const modal = $("checkoutModal");
  const show = ()=> modal?.classList.add("show");
  const hide = ()=> modal?.classList.remove("show");

  $("checkoutBtn")?.addEventListener("click", ()=>{
    if (cartCount(loadCart())===0) return toast("Корзина бос 😅");
    show();
  });
  $("closeModal")?.addEventListener("click", hide);
  $("cancelCheckout")?.addEventListener("click", hide);
  $("confirmCheckout")?.addEventListener("click", ()=>{
    saveCart({});
    renderCartPage();
    hide();
    toast("Тапсырыс сәтті ✅");
  });

  renderCartPage();
}

function initCoinGame(){
  const coinBtn = $("coin");
  const startBtn = $("startGame");
  const resetBtn = $("resetCoins");
  const timeEl = $("time");
  const roundEl = $("round");
  const msgEl = $("gameMsg");
  if (!coinBtn || !startBtn || !resetBtn || !timeEl || !roundEl || !msgEl) return;

  let running=false, t=30, round=0, timer=null;

  const update=()=>{
    timeEl.textContent = String(t);
    roundEl.textContent = String(round);
    updateBadges();
    $("coins2") && ($("coins2").textContent = String(getCoins()));
    $("discount2") && ($("discount2").textContent = String(getDiscount()));
  };

  const stop=()=>{
    running=false;
    coinBtn.disabled=true;
    clearInterval(timer); timer=null;

    const coins = getCoins() + round;
    setCoins(coins);
    const d = Math.min(25, Math.floor(coins/10));
    setDiscount(d);

    update();
    msgEl.textContent = `Бітті! +${round}🪙. Барлығы: ${coins}🪙. Скидка: ${d}% ✅`;
    toast("Бонус жаңартылды ✅");
  };

  startBtn.addEventListener("click", ()=>{
    if (running) return;
    running=true;
    t=30; round=0;
    coinBtn.disabled=false;
    msgEl.textContent="Тез бас! Әр басқан сайын +1🪙";
    update();

    timer=setInterval(()=>{
      t--;
      update();
      if (t<=0) stop();
    }, 1000);
  });

  coinBtn.addEventListener("click", ()=>{
    if (!running) return;
    round++;
    coinBtn.style.transform="scale(1.06)";
    setTimeout(()=> coinBtn.style.transform="scale(1)", 80);
    update();
  });

  resetBtn.addEventListener("click", ()=>{
    setCoins(0);
    setDiscount(0);
    running=false;
    t=30; round=0;
    coinBtn.disabled=true;
    clearInterval(timer); timer=null;
    msgEl.textContent="Нөлденді ✅ Start бас.";
    update();
    toast("Монета/скидка 0 болды");
  });

  update();
}

// ===== snake best =====
function getSnakeBest(){
  return Math.max(0, parseInt(localStorage.getItem(LS_SNAKE_BEST)||"0",10));
}
function setSnakeBest(v){
  localStorage.setItem(LS_SNAKE_BEST, String(Math.max(0, v|0)));
}
window.EN = { getSnakeBest, setSnakeBest };

// ===== Toast =====
let toastTimer=null;
function toast(text){
  let t = document.getElementById("toast");
  if (!t){
    t = document.createElement("div");
    t.id = "toast";
    t.style.position="fixed";
    t.style.left="50%";
    t.style.bottom="18px";
    t.style.transform="translateX(-50%)";
    t.style.padding="10px 14px";
    t.style.borderRadius="14px";
    t.style.border="1px solid rgba(255,255,255,.18)";
    t.style.background="rgba(0,0,0,.68)";
    t.style.color="white";
    t.style.fontWeight="900";
    t.style.zIndex="999";
    document.body.appendChild(t);
  }
  t.textContent=text;
  t.style.opacity="1";
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>{ t.style.opacity="0"; }, 1200);
}

// =====================
// BOOT
// =====================
ensureAuth();      // сайт беттерін қорғайды
initUI();
updateBadges();

initLogin();
initRegister();
initLogout();

initShop();
initCartPage();
initCoinGame();
// Тапсырысты сақтау функциясы
function checkout() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart.length === 0) return alert("Себет бос!");

    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Жаңа тапсырыс нысаны
    const newOrder = {
        id: Date.now(),
        date: new Date().toLocaleString(),
        items: cart,
        total: cart.reduce((sum, item) => sum + item.price, 0)
    };

    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));
    
    // Себетті тазарту
    localStorage.removeItem('cart');
    alert("Тапсырыс қабылданды! Тарихқа сақталды.");
    location.href = 'orders.html'; // Тарих бетіне бағыттау
}
function buyProduct(name, price) {
    let coins = parseInt(localStorage.getItem('coins')) || 0;
    if(coins >= price) {
        // Ақшаны шегеру
        localStorage.setItem('coins', coins - price);
        
        // Тарихқа қосу
        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push({ name: name, price: price, date: new Date().toLocaleString() });
        localStorage.setItem('orders', JSON.stringify(orders));

        alert("Сатып алынды!");
        location.reload();
    } else {
        alert("Монета жетпейді!");
    }
}
function checkout() {
    // 1. Себеттегі заттарды аламыз
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    if (cart.length === 0) {
        alert("Себет бос! Алдымен зат таңдаңыз.");
        return;
    }

    // 2. Қолда бар монетаны тексереміз
    let coins = parseInt(localStorage.getItem('coins')) || 0;
    let totalSum = cart.reduce((sum, item) => sum + item.price, 0);

    if (coins < totalSum) {
        alert("Монета жетпейді! Сізге тағы " + (totalSum - coins) + " монета керек.");
        return;
    }

    // 3. Тапсырыстар тарихын аламыз
    let orders = JSON.parse(localStorage.getItem('orders')) || [];

    // 4. Жаңа тапсырыс жасау (себеттегі барлық затты бірге қосамыз)
    cart.forEach(product => {
        orders.push({
            name: product.name,
            price: product.price,
            date: new Date().toLocaleString()
        });
    });

    // 5. Деректерді сақтау
    localStorage.setItem('orders', JSON.stringify(orders)); // Тарихқа сақтау
    localStorage.setItem('coins', coins - totalSum); // Ақшаны шегеру
    localStorage.removeItem('cart'); // Себетті тазарту

    alert("Тапсырыс сәтті қабылданды!");
    location.href = 'orders.html'; // Бірден тарих бетіне жіберу
}
// 1. Себетке қосу
function addToCart(name, price) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.push({ name: name, price: price });
    localStorage.setItem('cart', JSON.stringify(cart));
    alert(name + " себетке қосылды!");
    location.reload(); // Санын жаңарту үшін
}

// 2. Тапсырысты растау (ОСЫ ЖЕР ТАРИХҚА ЖАЗАДЫ)
function confirmPurchase() {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    let coins = parseInt(localStorage.getItem('coins')) || 0;
    
    // Егер баға есептелмесе, жай ғана 0-ден үлкен екенін тексереміз
    if (cart.length === 0) return alert("Себет бос!");

    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    
    // Себеттегіні тарихқа көшіру
    cart.forEach(item => {
        orders.push({
            name: item.name,
            price: item.price,
            date: new Date().toLocaleString()
        });
    });

    localStorage.setItem('orders', JSON.stringify(orders)); // Сақталды
    localStorage.removeItem('cart'); // Себетті тазалау
    
    alert("Тапсырыс қабылданды!");
    window.location.href = 'orders.html'; // Тарих бетіне бағыттау
}