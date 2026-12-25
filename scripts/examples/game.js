/* Stack: one finger, one tower. What hangs over falls off. Three exact landings in a row make the tower wider again. */
const canvas = document.getElementById("game"), c = canvas.getContext("2d");
const W = 360, H = 460, FLOOR = 24, EXACT = 5;
let tower = [], block = null, pieces = [], score = 0, streak = 0, best = kit.load("best", 0), playing = false, lift = 0, last = 0, flash = 0;
const el = (id) => document.getElementById(id);

/* sharp on every screen */
const ratio = Math.min(3, window.devicePixelRatio || 1);
canvas.width = W * ratio;
canvas.height = H * ratio;
c.scale(ratio, ratio);

const colour = (floor) => `hsl(${(200 + floor * 9) % 360} 72% ${document.documentElement.dataset.theme === "dark" ? 62 : 52}%)`;

function start() {
  tower = [{ x: 90, w: 180 }];
  pieces = [];
  score = streak = 0;
  lift = 0;
  playing = true;
  next();
  el("go").hidden = true;
  el("tip").textContent = "Tap when the block is above the tower.";
  show();
}
function next() {
  const top = tower[tower.length - 1], fromLeft = tower.length % 2 === 1;
  block = { x: fromLeft ? -top.w : W, w: top.w, speed: (fromLeft ? 1 : -1) * Math.min(330, 130 + score * 6) };
}
function drop() {
  if (!playing) return;
  const top = tower[tower.length - 1], floor = tower.length;
  let left = Math.max(block.x, top.x), right = Math.min(block.x + block.w, top.x + top.w);
  if (right <= left) return over();
  if (Math.abs(block.x - top.x) <= EXACT) {
    left = top.x;
    right = top.x + top.w;
    streak++;
    flash = 1;
    kit.sound("good");
    if (streak % 3 === 0) {
      left = Math.max(10, left - 10);
      right = Math.min(W - 10, right + 10);
    }
  } else {
    streak = 0;
    kit.sound();
    const rest = block.x < top.x ? { x: block.x, w: top.x - block.x } : { x: right, w: block.x + block.w - right };
    pieces.push({ ...rest, y: 0, v: 40, floor });
  }
  tower.push({ x: left, w: right - left });
  score++;
  show();
  next();
}
function over() {
  playing = false;
  pieces.push({ x: block.x, w: block.w, y: 0, v: 40, floor: tower.length });
  block = null;
  kit.sound("bad");
  const record = score > best;
  if (record) kit.save("best", (best = score));
  show();
  el("go").hidden = false;
  el("go").textContent = "Play again";
  el("tip").textContent = record && score ? "New best: " + score + " floors!" : score + (score === 1 ? " floor. " : " floors. ") + "Once more?";
}
function show() {
  el("score").textContent = score;
  el("best").textContent = Math.max(best, score);
}

function draw(now) {
  const dt = Math.min(0.04, (now - last) / 1000 || 0);
  last = now;
  if (block) {
    block.x += block.speed * dt;
    if (block.x < -block.w * 0.6) block.speed = Math.abs(block.speed);
    if (block.x > W - block.w * 0.4) block.speed = -Math.abs(block.speed);
  }
  /* the view climbs with the tower */
  lift += (Math.max(0, tower.length - 9) * FLOOR - lift) * Math.min(1, dt * 8);
  const y = (floor) => H - 26 - (floor + 1) * FLOOR + lift;
  c.clearRect(0, 0, W, H);
  tower.forEach((f, i) => {
    if (y(i) > H) return;
    c.fillStyle = colour(i);
    c.fillRect(f.x, y(i), f.w, FLOOR - 2);
  });
  if (flash > 0 && tower.length) {
    const f = tower[tower.length - 1];
    c.strokeStyle = `hsl(45 95% 55% / ${flash})`;
    c.lineWidth = 4;
    c.strokeRect(f.x - 6 * (1 - flash), y(tower.length - 1) - 6 * (1 - flash), f.w + 12 * (1 - flash), FLOOR - 2 + 12 * (1 - flash));
    flash -= dt * 2.4;
  }
  if (block) {
    c.fillStyle = colour(tower.length);
    c.fillRect(block.x, y(tower.length) - 8, block.w, FLOOR - 2);
  }
  pieces = pieces.filter((p) => y(p.floor) + p.y < H + 40);
  pieces.forEach((p) => {
    p.v += 900 * dt;
    p.y += p.v * dt;
    c.fillStyle = colour(p.floor);
    c.fillRect(p.x, y(p.floor) + p.y, p.w, FLOOR - 2);
  });
  requestAnimationFrame(draw);
}

el("go").addEventListener("click", start);
el("stage").addEventListener("pointerdown", (e) => {
  e.preventDefault();
  if (playing) drop();
  else if (el("go").textContent === "Start") start();
});
document.addEventListener("keydown", (e) => {
  if (e.code !== "Space" || e.repeat) return;
  e.preventDefault();
  if (playing) drop();
  else start();
});
/* before the first game: a small tower to look at */
tower = [90, 90, 96, 96, 84, 90].map((x, i) => ({ x, w: 180 - i * 14 }));
best = kit.load("best", 0);
show();
requestAnimationFrame(draw);
