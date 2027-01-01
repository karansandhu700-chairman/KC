(function() {
  "use strict";
  const R = document.documentElement, $ = (s) => document.querySelector(s), still = () => matchMedia("(prefers-reduced-motion: reduce)").matches, rtl = () => R.dir === "rtl";
  const main = $(".main"), thread = $("#thread"), app = $("#app") || $(".app");
  if (!main || !thread || !app) return;
  const plain = () => R.classList.toggle("ka-plain", !!window.KC_BATTERY || (navigator.deviceMemory || 8) <= 2);
  plain();
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("#perfSeg")) setTimeout(plain, 0);
  });
  let last = "";
  function bars() {
    let t = 0, b = 0, under = false;
    for (const x of main.children) {
      if (x === thread) {
        under = true;
        continue;
      }
      const s = x.getClientRects().length && getComputedStyle(x);
      if (!s || /absolute|fixed/.test(s.position)) continue;
      const h = x.offsetHeight + (parseFloat(s.marginTop) || 0) + (parseFloat(s.marginBottom) || 0);
      if (under) b += h;
      else t += h;
    }
    const now = t + "|" + b;
    if (now === last || !thread.clientHeight) return;
    last = now;
    const end2 = thread.scrollHeight - thread.scrollTop - thread.clientHeight < 24 && !document.body.classList.contains("kc-home");
    main.style.setProperty("--ka-top", t + "px");
    main.style.setProperty("--ka-bot", b + "px");
    if (end2) thread.scrollTop = thread.scrollHeight;
  }
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(bars), see = () => {
      for (const x of main.children) if (x !== thread) ro.observe(x);
      bars();
    };
    see();
    new MutationObserver(see).observe(main, { childList: true, attributes: true, subtree: false });
  }
  addEventListener("resize", bars);
  document.addEventListener("scroll", (e) => {
    const x = e.target;
    if (!x || !x.parentElement) return;
    if (x === thread) {
      main.classList.toggle("ka-under", x.scrollTop > 12);
      return;
    }
    const top = x.previousElementSibling;
    if (top && top.matches(".hd,.ph,.kd-top")) x.parentElement.classList.toggle("ka-down", x.scrollTop > 10);
  }, true);
  document.addEventListener("click", () => setTimeout(() => {
    for (const c of document.querySelectorAll(".ka-down")) {
      const b = [...c.children].find((x) => x.scrollTop > 10);
      if (!b) c.classList.remove("ka-down");
    }
  }, 60), true);
  let from = null;
  document.addEventListener("pointerdown", (e) => {
    from = { x: e.clientX, y: e.clientY };
  }, { capture: true, passive: true });
  new MutationObserver((l) => {
    for (const m of l) for (const n of m.addedNodes) if (n.classList && n.classList.contains("popm") && from) {
      const w = n.offsetWidth, h = n.offsetHeight, s = getComputedStyle(n), r = n.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
      if (s.position !== "fixed" || !w || !h) continue;
      n.style.setProperty("--ka-x", Math.max(0, Math.min(100, 50 + (from.x - cx) / w * 100)) + "%");
      n.style.setProperty("--ka-y", Math.max(0, Math.min(100, 50 + (from.y - cy) / h * 100)) + "%");
    }
  }).observe(document.body, { childList: true });
  const phone = () => innerWidth <= 820;
  const sideways = (t) => {
    for (let x = t; x && x !== document.body; x = x.parentElement) {
      if (x.matches("input,textarea,select,canvas,iframe,[contenteditable],.kcl-i,[data-kclight]")) return true;
      if (x.scrollWidth > x.clientWidth + 4 && /auto|scroll/.test(getComputedStyle(x).overflowX)) return true;
    }
    return false;
  };
  let g = null;
  document.addEventListener("pointerdown", (e) => {
    if (g || e.pointerType !== "touch" || !e.isPrimary || !phone() || still()) return;
    const set = e.target.closest("#settings.show");
    if (!set && (document.querySelector(".sheet.show,.popm") || !e.target.closest("#app"))) return;
    if (set && (set.dataset.page || "home") === "home") return;
    if (sideways(e.target)) return;
    g = { id: e.pointerId, x: e.clientX, y: e.clientY, open: app.classList.contains("open"), set, on: false, path: [[e.timeStamp, e.clientX]] };
  }, { passive: true });
  document.addEventListener("pointermove", (e) => {
    if (!g || e.pointerId !== g.id) return;
    const d = rtl() ? -1 : 1, dx = (e.clientX - g.x) * d, dy = e.clientY - g.y;
    g.path.push([e.timeStamp, e.clientX]);
    if (g.path.length > 8) g.path.shift();
    if (!g.on) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) {
        g = null;
        return;
      }
      if (Math.abs(dx) < 10) return;
      if (g.open ? dx > 0 : dx < 0) {
        g = null;
        return;
      }
      g.on = true;
      g.start = dx;
      if (!g.set) {
        app.classList.add("ka-drag");
        g.w = main.offsetWidth * 0.8;
      }
    }
    const go = dx - g.start;
    if (g.set) return;
    let p = (g.open ? g.w : 0) + go;
    if (p < 0) p = 0;
    if (p > g.w) {
      const o = p - g.w;
      p = g.w + o * 0.55 * g.w / (g.w + 0.55 * o);
    }
    g.p = p;
    main.style.transform = `translateX(${p * d}px)`;
  }, { passive: true });
  document.addEventListener("touchmove", (e) => {
    if (g && g.on && e.cancelable) e.preventDefault();
  }, { passive: false });
  function end(e) {
    if (!g || e.pointerId !== g.id) return;
    const s = g;
    g = null;
    if (!s.on) return;
    const d = rtl() ? -1 : 1, a = s.path[0], z = s.path[s.path.length - 1], dt = Math.max(1, z[0] - a[0]), v = e.type === "pointercancel" ? 0 : (z[1] - a[1]) * d / dt;
    if (s.set) {
      if ((z[1] - s.x) * d > 70 || v > 0.45) {
        const b = $("#setBack");
        if (b) b.click();
      }
      return;
    }
    const to = (s.p || 0) + v * 320, open = e.type === "pointercancel" ? s.open : to > s.w / 2, rest = Math.abs((open ? s.w : 0) - s.p), ms = Math.max(160, Math.min(420, Math.abs(v) > 0.2 ? rest / Math.abs(v) * 1.6 : 420));
    app.classList.remove("ka-drag");
    app.classList.toggle("open", open);
    main.style.transitionDuration = ms + "ms";
    void main.offsetWidth;
    main.style.transform = "";
    setTimeout(() => {
      main.style.transitionDuration = "";
    }, ms + 30);
    const eat = (c) => {
      c.stopPropagation();
      c.preventDefault();
    };
    document.addEventListener("click", eat, { capture: true, once: true });
    setTimeout(() => document.removeEventListener("click", eat, true), 80);
  }
  document.addEventListener("pointerup", end, { passive: true });
  document.addEventListener("pointercancel", end, { passive: true });
  window.kcTouch = { bars };
})();
