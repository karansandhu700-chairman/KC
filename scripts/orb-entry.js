/* Builds vendor/thinking-orbs/orb.js. In an empty folder: npm i thinking-orbs@0.3.2 esbuild, copy this file there, then
   npx esbuild orb-entry.js --bundle --minify --target=es2019 --format=iife --outfile=orb.js (keep the licence line at the top).
   KC's small wrapper around the thinking-orbs drawing engine: a <canvas data-orb="working" data-size="20"> anywhere on the
   page comes alive by itself, in KC's brass. One shared clock, 30 pictures a second, asleep when nothing is on screen. */
import { MODE_FRAMES, paintFrame, resolvePreset } from "thinking-orbs/engine";
const live = new Map(), BRASS = { r: 226, g: 190, b: 112 }, INK = { r: 20, g: 17, b: 10 };
let raf = 0, last = 0;
const still = () => { try { return matchMedia("(prefers-reduced-motion: reduce)").matches; } catch (_) { return false; } };
function draw(c, now) {
  const o = live.get(c), size = o.size, dpr = Math.min(window.devicePixelRatio || 1, 2), px = Math.round(size * dpr);
  if (c.width !== px) { c.width = c.height = px; c.style.width = c.style.height = size + "px"; }
  if (o.state !== c.dataset.orb) { o.state = c.dataset.orb; o.preset = resolvePreset(o.state, size > 32 ? 64 : 20); }
  const g = c.getContext("2d"), base = size > 32 ? 64 : 20, k = px / base, ink = c.dataset.ink === "1";
  g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px); g.setTransform(k, 0, 0, k, 0, 0);
  paintFrame(g, MODE_FRAMES[o.preset.mode](base, now / 1000 * o.preset.speed, o.preset.opts), !ink, ink ? INK : BRASS);
}
function tick(now) {
  raf = 0; let on = 0;
  for (const c of live.keys()) { if (!c.isConnected) { live.delete(c); continue; } if (c.offsetParent) on++; }
  if (now - last > 32) { last = now; live.forEach((o, c) => { if (c.offsetParent) try { draw(c, now); } catch (_) { live.delete(c); } }); }
  if (on && !document.hidden && !still()) raf = requestAnimationFrame(tick);
}
function wake() {
  document.querySelectorAll("canvas[data-orb]").forEach(c => { if (!live.has(c)) { live.set(c, { size: +c.dataset.size || 20, state: "" }); try { draw(c, 1200); } catch (_) { live.delete(c); } } });
  if (live.size && !raf) raf = requestAnimationFrame(tick);
}
document.addEventListener("visibilitychange", () => { if (!document.hidden) wake(); });
window.kcOrb = { wake };
