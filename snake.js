// Snake Game (super stable)
// Controls: WASD / Arrow keys
// Space: Pause
// Best score saved in localStorage: en_snake_best

document.addEventListener("DOMContentLoaded", () => {
  const canvas = document.getElementById("snakeCanvas");
  const ctx = canvas ? canvas.getContext("2d") : null;

  const startBtn = document.getElementById("snakeStart");
  const resetBtn = document.getElementById("snakeReset");
  const scoreEl  = document.getElementById("snakeScore");
  const msgEl    = document.getElementById("snakeMsg");
  const bestEl   = document.getElementById("snakeBest");

  // Егер бір элемент жоқ болса — ойын іске қосылмайды
  if (!canvas || !ctx || !startBtn || !resetBtn || !scoreEl || !msgEl) {
    console.error("Snake: elements not found. Check IDs in snake.html");
    return;
  }

  const LS_SNAKE_BEST = "en_snake_best";
  const GRID = 20;
  const SIZE = canvas.width / GRID;

  let snake, dir, food, score, best;
  let running = false;
  let paused = false;
  let timer = null;

  function getBest(){
    return Math.max(0, parseInt(localStorage.getItem(LS_SNAKE_BEST) || "0", 10));
  }
  function setBest(v){
    localStorage.setItem(LS_SNAKE_BEST, String(Math.max(0, v|0)));
  }

  function randCell(){
    return { x: Math.floor(Math.random()*GRID), y: Math.floor(Math.random()*GRID) };
  }

  function placeFood(){
    let f = randCell();
    while (snake.some(p => p.x === f.x && p.y === f.y)) f = randCell();
    food = f;
  }

  function updateUI(){
    scoreEl.textContent = String(score);
    if (bestEl) bestEl.textContent = String(best);
  }

  function drawGrid(){
    ctx.globalAlpha = 0.10;
    ctx.fillStyle = "#ffffff";
    for (let i=0;i<=GRID;i++){
      ctx.fillRect(i*SIZE, 0, 1, canvas.height);
      ctx.fillRect(0, i*SIZE, canvas.width, 1);
    }
    ctx.globalAlpha = 1;
  }

  function draw(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    drawGrid();

    // food
    ctx.fillStyle = "rgba(34,197,94,0.95)";
    ctx.fillRect(food.x*SIZE, food.y*SIZE, SIZE, SIZE);

    // snake
    snake.forEach((p, i) => {
      ctx.fillStyle = (i === 0) ? "rgba(43,124,255,0.95)" : "rgba(255,255,255,0.60)";
      ctx.fillRect(p.x*SIZE, p.y*SIZE, SIZE, SIZE);
    });
  }

  function gameOver(){
    running = false;
    paused = false;
    if (timer) clearInterval(timer);
    timer = null;
    msgEl.textContent = `Game Over 😅 Score: ${score}. Start басып қайта ойна.`;
  }

  function step(){
    if (!running || paused) return;

    const head = snake[0];
    const next = { x: head.x + dir.x, y: head.y + dir.y };

    // wall
    if (next.x < 0 || next.x >= GRID || next.y < 0 || next.y >= GRID) {
      return gameOver();
    }

    // self collision
    if (snake.some(p => p.x === next.x && p.y === next.y)) {
      return gameOver();
    }

    snake.unshift(next);

    // eat
    if (next.x === food.x && next.y === food.y) {
      score++;
      if (score > best) {
        best = score;
        setBest(best);
      }
      placeFood();
      updateUI();
    } else {
      snake.pop();
    }

    draw();
  }

  function setDirection(nx, ny){
    // reverse forbid
    if (dir.x === -nx && dir.y === -ny) return;
    dir = { x: nx, y: ny };
  }

  // controls
  document.addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();

    if (k === "arrowup" || k === "w") setDirection(0, -1);
    if (k === "arrowdown" || k === "s") setDirection(0, 1);
    if (k === "arrowleft" || k === "a") setDirection(-1, 0);
    if (k === "arrowright" || k === "d") setDirection(1, 0);

    if (k === " ") {
      if (!running) return;
      paused = !paused;
      msgEl.textContent = paused ? "Pause ⏸️ (Space)" : "Ойын жалғасты ▶️";
    }
  });

  // buttons
  startBtn.addEventListener("click", () => {
    if (running) return;
    running = true;
    paused = false;
    msgEl.textContent = "Ойын жүріп жатыр… (WASD/стрелка)";
    if (!timer) timer = setInterval(step, 110); // speed
  });

  resetBtn.addEventListener("click", () => {
    running = false;
    paused = false;
    if (timer) clearInterval(timer);
    timer = null;
    init();
  });

  function init(){
    snake = [{x:10,y:10},{x:9,y:10},{x:8,y:10}];
    dir = {x:1,y:0};
    score = 0;
    best = getBest();
    placeFood();
    updateUI();
    draw();
    msgEl.textContent = "Start бас. WASD/стрелка, Space — pause.";
  }

  // First render
  init();
  console.log("Snake loaded ✅");
});
