(function() {
  "use strict";
  if (window.kcCode) return;
  const tr = (k, ...a) => window.kcI18n ? kcI18n.t(k, ...a) : a.reduce((s, v, i) => s.replace("{" + (i + 1) + "}", v), k);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const still = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches || !!window.KC_BATTERY;
    } catch (_) {
      return false;
    }
  };
  const css = document.createElement("style");
  css.textContent = `
.kcd{--kcd-track:rgba(255,255,255,.1);--kcd-ink:#f1ebdd;--kcd-fill:#f1ebdd;--kcd-on:#14110a;--kcd-dot:rgba(255,255,255,.38);--kcd-mark:#cda650;--kcd-bad:#ff8f8a;--kcd-badon:#b3262b;--kcd-good:#4cc38a;--kcd-soft:#a9a392;text-align:center;color:var(--kcd-ink)}
[data-light] .kcd{--kcd-track:#ecebf0;--kcd-ink:#14110a;--kcd-fill:#1a1420;--kcd-on:#fff;--kcd-dot:#a9a7b3;--kcd-mark:#8a6414;--kcd-bad:#c22f33;--kcd-badon:#ff9d98;--kcd-good:#148a55;--kcd-soft:#5f5b66}
.kcd-ic{display:grid;place-items:center;width:52px;height:52px;margin:0 auto 14px;border-radius:16px;background:#cda650;color:#14110a}
.kcd-ic svg{width:26px;height:26px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.kcd h2{margin:0;font-size:24px;line-height:1.15;font-weight:700;letter-spacing:-.02em;color:inherit}[dir=rtl] .kcd h2{letter-spacing:0}
.kcd .kcd-to{margin:6px 0 0;font-size:15px;line-height:1.45;color:var(--kcd-soft);text-wrap:balance}.kcd .kcd-to b{color:var(--kcd-ink);font-weight:600;white-space:nowrap}
.kcd-bare .kcd-ic,.kcd-bare h2,.kcd-bare .kcd-to{display:none}.kcd-bare .kcd-box{margin-top:4px}
.kcd-box{position:relative;width:100%;max-width:344px;height:92px;margin:18px auto 0}
.kcd-box svg{position:absolute;top:0;left:0;width:100%;height:100%;overflow:visible;pointer-events:none;direction:ltr;stroke:none;stroke-width:0;fill:none}
.kcd-box text{font:600 30px/1 var(--kc-display,system-ui),system-ui;text-anchor:middle;font-variant-numeric:tabular-nums}
.kcd-box input.kcd-in{position:absolute;top:0;left:0;width:100%;height:100%;margin:0;padding:0;border:0;border-radius:46px;background:transparent;color:transparent;caret-color:transparent;font-size:24px;letter-spacing:.6em;text-align:center;outline:none;-webkit-appearance:none;appearance:none;box-shadow:none}
.kcd-box input.kcd-in::selection{background:transparent}.kcd-box input.kcd-in:-webkit-autofill{-webkit-text-fill-color:transparent;transition:background-color 99999s}
.kcd-say{min-height:24px;margin:4px 0 0;font-size:15px;line-height:1.5;color:var(--kcd-soft)}.kcd-say.bad{color:var(--kcd-bad)}.kcd-say s{opacity:.75;margin-inline-end:8px;font-variant-numeric:tabular-nums}
.kcd-row{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:44px;max-width:344px;margin:10px auto 0;font-size:15px;color:var(--kcd-soft)}.kcd-row>:only-child{margin:0 auto}
.kcd .kcd-row button{min-height:44px;padding:0 4px;border:0;background:none;color:var(--kcd-ink);font:inherit;font-size:15px;font-weight:600;cursor:pointer;text-decoration:underline;text-decoration-color:var(--kcd-dot);text-underline-offset:4px}
.kcd .kcd-row button:disabled{color:var(--kcd-soft);text-decoration:none;cursor:default;font-weight:500;font-variant-numeric:tabular-nums}
.kcd .kcd-row button:focus-visible,.kcd .kcd-open:focus-visible{outline:2px solid var(--kcd-ink);outline-offset:2px;border-radius:8px}
.kcd-steps{max-width:344px;margin:14px auto 0;padding:0;list-style:none;text-align:start;font-size:15px;line-height:1.45;counter-reset:k}.kcd-steps li{counter-increment:k;position:relative;padding-inline-start:32px;margin:0 0 10px}.kcd-steps li::before{content:counter(k);position:absolute;inset-inline-start:0;top:0;width:22px;height:22px;border-radius:50%;background:var(--kcd-track);font-size:13px;font-weight:600;line-height:22px;text-align:center}
.kcd .kcd-open{display:flex;align-items:center;justify-content:center;width:100%;max-width:344px;min-height:48px;margin:14px auto 0;border-radius:999px;background:#cda650;color:#14110a;font-size:16px;font-weight:600;text-decoration:none}
.kcd[data-is=right] .kcd-row,.kcd[data-is=right] .kcd-steps,.kcd[data-is=right] .kcd-open{visibility:hidden}
`;
  document.head.appendChild(css);
  const IC = { phone: '<rect x="6.5" y="2.8" width="11" height="18.4" rx="2.6"/><path d="M10.6 18.2h2.8"/>', mail: '<path d="M3.5 6h17v12h-17zM4 6.5l8 6.5 8-6.5"/>', app: '<path d="M12 3 4.5 6v5.4c0 4.6 3.1 8 7.5 9.6 4.4-1.6 7.5-5 7.5-9.6V6z"/><path d="m8.8 12 2.3 2.3 4.2-4.5"/>' };
  let nr = 0;
  const back = (t) => {
    const c = 1.9;
    return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
  }, out = (t) => 1 - Math.pow(1 - t, 3), inout = (t) => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const CY = 46, H = 62, X = [34, 83, 132, 212, 261, 310];
  const pill = (x0, x1, a, b) => {
    const w = Math.max(0, x1 - x0), t = CY - H / 2, d = CY + H / 2, f = Math.min(1, w / Math.max(1, a + b));
    a *= f;
    b *= f;
    return `M${x0 + a} ${t}H${x1 - b}A${b} ${f < 1 ? H / 2 : b} 0 0 1 ${x1} ${f < 1 ? CY : t + b}${f < 1 ? "" : `V${d - b}`}A${b} ${f < 1 ? H / 2 : b} 0 0 1 ${x1 - b} ${d}H${x0 + a}A${a} ${f < 1 ? H / 2 : a} 0 0 1 ${x0} ${f < 1 ? CY : d - a}${f < 1 ? "" : `V${t + a}`}A${a} ${f < 1 ? H / 2 : a} 0 0 1 ${x0 + a} ${t}Z`;
  };
  window.kcCode = function(box, o) {
    const id = o.id || "kcCodeIn" + ++nr, u = "kcd" + ++nr;
    box.innerHTML = `<div class="kcd${o.bare ? " kcd-bare" : ""}" data-is="typing"><div class="kcd-ic" aria-hidden="true"><svg viewBox="0 0 24 24">${IC[o.icon] || IC.mail}</svg></div><h2 tabindex="-1">${esc(o.title || "")}</h2><p class="kcd-to">${o.to || ""}</p>
   ${o.open ? `<a class="kcd-open" href="${esc(o.open)}" target="_blank" rel="noopener">${tr("Open Telegram")}</a><ol class="kcd-steps"><li>${tr("Press Start in Telegram.")}</li><li>${tr('Press the button "This is my number".')}</li><li>${tr("Type the code from the chat here.")}</li></ol>` : ""}
   <div class="kcd-box"><svg viewBox="0 0 344 92" aria-hidden="true"><defs><linearGradient id="${u}g" gradientUnits="userSpaceOnUse" x1="0" x2="344" y1="0" y2="0"><stop class="s0" offset="0" stop-color="var(--kcd-good)"/><stop class="s1" offset="0" stop-color="var(--kcd-fill)"/></linearGradient><clipPath id="${u}c"><path class="c0"/><path class="c1"/></clipPath></defs>
     <g class="all"><path class="t0" fill="var(--kcd-track)"/><path class="t1" fill="var(--kcd-track)"/><g class="ink" fill="var(--kcd-ink)"></g>
     <path class="f0" fill="var(--kcd-fill)"/><path class="f1" fill="var(--kcd-fill)"/><path class="arm" fill="none" stroke="url(#${u}g)" stroke-linecap="round" stroke-linejoin="round"/>
     <g class="inv" fill="var(--kcd-on)"></g><rect class="dash" height="3.4" rx="1.7" fill="var(--kcd-dot)"/><circle class="mid" cx="172" cy="${CY}" fill="var(--kcd-mark)"/><text class="bang" x="172" y="${CY + 11}" fill="var(--kcd-bad)">!</text></g>
     <circle class="ring" cx="172" cy="${CY}" fill="none" stroke="var(--kcd-good)"/></svg>
     <input class="kcd-in" id="${id}" type="text" inputmode="numeric" autocomplete="one-time-code" autocapitalize="off" autocorrect="off" spellcheck="false" dir="ltr" aria-label="${esc(tr("6-digit code"))}" aria-describedby="${u}s"></div>
   <p class="kcd-say" id="${u}s" role="status"></p><div class="kcd-row"><button type="button" class="kcd-paste" hidden>${tr("Paste code")}</button>${o.again ? `<button type="button" class="kcd-new" id="${esc(o.againId || u + "n")}" disabled></button>` : ""}</div></div>`;
    const $ = (s) => box.querySelector(s), el = $(".kcd"), inp = $("input.kcd-in"), say = $(".kcd-say"), svg = $("svg[viewBox='0 0 344 92']"), calm = still();
    const mkT = (g, k) => X.map((_, i) => {
      const n = document.createElementNS("http://www.w3.org/2000/svg", k);
      g.append(n);
      return n;
    });
    const dots = mkT($(".ink"), "circle"), ink = mkT($(".ink"), "text"), inv = mkT($(".inv"), "text");
    $(".inv").setAttribute("clip-path", `url(#${u}c)`);
    const V = { a0: 0, b0: 0, a1: 0, b1: 0, w0: 0, w1: 0, j: 0, h: 0, m: 0, g: 0, r: 0, red: 0, bang: 0, sh: 0, foc: 0 }, T = /* @__PURE__ */ new Map();
    for (let i = 0; i < 6; i++) V["d" + i] = 0;
    let shown = ["", "", "", "", "", ""], is = "typing", raf = 0, t0 = 0, dead = false, clock = 0, stopSms = null;
    const to = (k, v, ms, e, wait2) => new Promise((res) => {
      const old = T.get(k);
      if (old) old.res();
      if (calm || !ms) {
        V[k] = v;
        T.delete(k);
        kick();
        return res();
      }
      T.set(k, { f: V[k], v, ms, e: e || out, at: performance.now() + (wait2 || 0), res });
      kick();
    });
    function kick() {
      if (!raf && !dead) raf = requestAnimationFrame(frame);
    }
    function frame(n) {
      raf = 0;
      if (dead || !box.isConnected) {
        end();
        return;
      }
      if (!t0) t0 = n;
      T.forEach((q, k) => {
        if (n < q.at) return;
        const p = Math.min(1, (n - q.at) / q.ms);
        V[k] = q.f + (q.v - q.f) * q.e(p);
        if (p >= 1) {
          T.delete(k);
          q.res();
        }
      });
      draw(n);
      if (T.size || is === "checking" && !calm) raf = requestAnimationFrame(frame);
    }
    const S = (s, a) => {
      const n = typeof s === "string" ? $(s) : s;
      for (const k in a) n.setAttribute(k, a[k]);
    };
    function draw(n) {
      const j = V.j, m = V.m, rock = is === "checking" && !calm ? Math.sin((n - t0) / 190) * 1.7 * Math.min(1, V.j) : 0, hinge = V.h + rock, L = 8 + 8 * j, E = 336 - 8 * j, li = 158 + 14 * Math.min(1, j / 0.55), ri = 186 - 14 * Math.min(1, j / 0.55), rr = H / 2 * (1 - Math.max(0, (j - 0.35) / 0.65)), one = j >= 0.999;
      S(".all", { transform: `translate(${(Math.sin(V.sh * Math.PI * 5) * 9 * (1 - V.sh)).toFixed(2)} 0)` });
      S(".t0", { d: pill(L, li, H / 2, rr), opacity: one ? 0 : 1 });
      S(".t1", { d: pill(ri, E, rr, H / 2), opacity: one ? 0 : 1 });
      const fill = (c, k, x0, x1, a, b, w2, r0, r1) => {
        const l = x1 - x0, s = x0 + a * (l - 30), z = Math.max(s, x0 + b * l), on2 = b > 0.02 && a < 0.98 && !one, d = on2 ? pill(s, Math.max(z, s + Math.min(30, 30 * b * 6)), Math.min(H / 2, b > 0.98 && a < 0.02 ? r0 : H / 2), Math.min(H / 2, b > 0.98 && a < 0.02 ? r1 : H / 2)) : "M0 0", tf = `rotate(${(Math.sin(w2 * Math.PI * 3) * (1 - w2) * 3.4 * (w2 > 0 && w2 < 1 ? 1 : 0)).toFixed(2)} ${s + 31} ${CY})`;
        S(c, { d, transform: tf, opacity: on2 ? 1 : 0 });
        S(k, { d, transform: tf });
      };
      fill(".f0", ".c0", L, li, V.a0, V.b0, V.w0, H / 2, rr);
      fill(".f1", ".c1", ri, E, 1 - V.b1, 1 - V.a1, V.w1, rr, H / 2);
      const q = inout(Math.min(1, m)), cx = 172 - 14 * q, cy = CY + 24 * q, a1 = (180 + hinge) * Math.PI / 180, a2 = -hinge * Math.PI / 180, l1 = 125 * (1 - q) + 36 * q, l2 = 125 * (1 - q) + 74 * q, t1 = a1 + (Math.PI * 1.25 - a1) * q, t2 = a2 + (-Math.PI * 0.29 - a2) * q;
      S(".arm", { d: `M${(cx + Math.cos(t1) * l1).toFixed(2)} ${(cy + Math.sin(t1) * l1).toFixed(2)}L${cx.toFixed(2)} ${cy.toFixed(2)}L${(cx + Math.cos(t2) * l2).toFixed(2)} ${(cy + Math.sin(t2) * l2).toFixed(2)}`, "stroke-width": (H * (1 - q) + 16 * q).toFixed(2), opacity: one ? 1 : 0 });
      if (one) S($(".inv"), { "clip-path": "none" });
      else S($(".inv"), { "clip-path": `url(#${u}c)` });
      const off = Math.max(0, V.g * 1.5 - 0.5), on = Math.min(1, V.g * 1.5);
      S(".s0", { offset: on.toFixed(3) });
      S(".s1", { offset: Math.max(on, off).toFixed(3) });
      X.forEach((x0, i) => {
        const s = V["d" + i], x = x0 + (i < 3 ? 10 : -10) * j, side = i < 3 ? 1 : -1, y = CY + (one ? -Math.tan(hinge * Math.PI / 180) * (x - 172) * (i < 3 ? -1 : 1) : 0), ch = shown[i], z = Math.max(1e-3, s), o1 = Math.min(1, s * 1.6) * (1 - Math.min(1, m * 2.6)), tf = `translate(${x.toFixed(2)} ${(y + (1 - Math.min(1, s)) * 12).toFixed(2)}) rotate(${one ? (-side * -hinge).toFixed(2) : 0}) scale(${z.toFixed(3)})`;
        [ink[i], inv[i]].forEach((e, k) => {
          if (e.textContent !== ch) e.textContent = ch;
          S(e, { y: 11, transform: tf, opacity: o1.toFixed(3), fill: V.red > 0.02 ? k ? "var(--kcd-badon)" : "var(--kcd-bad)" : k ? "var(--kcd-on)" : "var(--kcd-ink)" });
        });
        const next = i === inp.value.length && is === "typing" && V.foc > 0.5;
        S(dots[i], { cx: x, cy: CY, r: next ? 6 : 4.6, fill: next ? "var(--kcd-mark)" : "var(--kcd-dot)", opacity: ((1 - Math.min(1, s * 2)) * (one ? 0 : 1)).toFixed(3) });
      });
      const w = 12 * (1 - Math.min(1, j * 1.6));
      S(".dash", { x: 172 - w / 2, y: CY - 1.7, width: Math.max(0, w), opacity: (1 - V.bang).toFixed(2) });
      S(".mid", { r: (j > 0.6 ? 4.4 * (is === "checking" && !calm ? 1 + Math.sin((n - t0) / 160) * 0.18 : 1) * (1 - Math.min(1, m * 3)) : 0).toFixed(2) });
      S(".bang", { opacity: V.bang.toFixed(2), transform: `rotate(${(Math.sin(V.bang * 9) * 7 * (1 - V.bang)).toFixed(1)} 172 ${CY})` });
      S(".ring", { r: (46 + V.r * 42).toFixed(1), "stroke-width": (5 * (1 - V.r)).toFixed(2), opacity: V.r > 0 && V.r < 1 ? (1 - V.r).toFixed(2) : 0 });
    }
    const group = (g, on) => {
      const b = "b" + g, a = "a" + g, w = "w" + g;
      if (on && V[b] < 1 && !(T.get(b) && T.get(b).v === 1)) {
        V[a] = 0;
        to(b, 1, 300, out);
        V[w] = 0;
        to(w, 1, 620, (x) => x, 120).then(() => {
          V[w] = 0;
        });
      } else if (!on && (V[b] > 0 || T.get(b))) {
        to(b, 0, 200, out);
      }
    };
    function type(v) {
      for (let i = 0; i < 6; i++) {
        const c = v[i] || "";
        if (c && c !== shown[i]) {
          shown[i] = c;
          V["d" + i] = calm ? 1 : 0.3;
          to("d" + i, 1, 260, back);
        } else if (!c && shown[i]) {
          to("d" + i, 0, 120).then(() => {
            if (!inp.value[i]) shown[i] = "";
            kick();
          });
        }
      }
      group(0, v.length >= 3);
      group(1, v.length >= 6);
      kick();
    }
    const tell = (t, bad, html) => {
      say.className = "kcd-say" + (bad ? " bad" : "");
      if (html) say.innerHTML = html;
      else say.textContent = t || "";
    };
    const nap = (ms) => new Promise((r) => setTimeout(r, calm ? 0 : ms));
    async function check() {
      if (is !== "typing") return;
      const code = inp.value;
      is = "checking";
      el.dataset.is = is;
      inp.readOnly = true;
      t0 = 0;
      await nap(360);
      if (dead) return;
      tell(tr("Checking\u2026"));
      to("j", 1, 360, inout);
      let r;
      const from = Date.now();
      try {
        r = await o.check(code);
      } catch (e) {
        r = { error: e && e.message || String(e), left: e && e.left, need: e && e.need };
      }
      if (dead) return;
      await nap(Math.max(0, 1050 - (Date.now() - from)));
      if (dead) return;
      r && !r.error ? right(r) : wrong(r || {}, code);
    }
    async function right(r) {
      clearInterval(clock);
      is = "right";
      el.dataset.is = is;
      tell("");
      to("g", 1, 520, (x) => x, 80);
      await to("m", 1, 560, (x) => x);
      to("r", 1, 620, out);
      $("h2").textContent = o.good || tr("That's right");
      $(".kcd-to").textContent = "";
      try {
        navigator.vibrate && navigator.vibrate(12);
      } catch (_) {
      }
      await nap(620);
      if (!dead && o.done) o.done(r);
    }
    let hurry = null;
    async function wrong(r, code) {
      const skip = new Promise((x) => {
        hurry = x;
      }), rest = (ms) => Promise.race([nap(ms), skip]), miss = r.left !== void 0 || r.miss === true, left = r.left === void 0 ? 9 : Number(r.left);
      is = "wrong";
      el.dataset.is = is;
      V.red = miss ? 1 : 0;
      if (miss && left > 0) {
        inp.value = "";
        inp.readOnly = false;
      }
      to("sh", 1, 460, (x) => x).then(() => {
        V.sh = 0;
      });
      to("bang", 1, 300, out);
      to("j", 0, 260, out);
      await nap(200);
      V.b0 = V.b1 = 1;
      to("a0", 1, 420, inout);
      to("a1", 1, 420, inout);
      const words = r.left === void 0 ? r.error : left > 1 ? tr("Wrong code. {1} tries left.", left) : left === 1 ? tr("Wrong code. 1 try left.") : tr("Too many wrong codes. Ask for a new one.");
      tell(words, true);
      await rest(1e3);
      if (dead) return;
      if (miss) {
        for (let i = 5; i >= 0; i--) to("d" + i, 0, 150, out, (5 - i) * 45);
        await rest(420);
        if (dead) return;
        for (let i = 0; i < 6; i++) {
          T.delete("d" + i);
          V["d" + i] = 0;
        }
        shown = ["", "", "", "", "", ""];
        tell("", true, `<s dir="ltr">${esc(code.slice(0, 3) + " " + code.slice(3))}</s>${esc(words)}`);
      }
      hurry = null;
      V.a0 = V.a1 = V.b0 = V.b1 = V.red = 0;
      ["a0", "a1", "b0", "b1"].forEach((k) => T.delete(k));
      to("bang", 0, 160);
      is = "typing";
      el.dataset.is = is;
      inp.readOnly = miss && left <= 0;
      if (!miss) type(inp.value.slice(0, 5)), inp.value = inp.value.slice(0, 5);
      inp.focus({ preventScroll: true });
      kick();
      if (miss && inp.value) took();
    }
    const took = () => {
      const m = /(\d{3})[\s-]?(\d{3})/.exec(inp.value), v = m ? m[1] + m[2] : inp.value.replace(/\D/g, "").slice(0, 6);
      if (inp.value !== v) inp.value = v;
      if (is === "wrong") {
        if (v && hurry) hurry();
        return;
      }
      if (say.classList.contains("bad") && v) tell("");
      type(v);
      if (v.length === 6) check();
    };
    inp.addEventListener("input", took);
    const foc = () => {
      V.foc = document.activeElement === inp ? 1 : 0;
      kick();
      const n = inp.value.length;
      try {
        inp.setSelectionRange(n, n);
      } catch (_) {
      }
    };
    inp.addEventListener("focus", foc);
    inp.addEventListener("blur", foc);
    inp.addEventListener("click", foc);
    const paste = $(".kcd-paste");
    if (navigator.clipboard && navigator.clipboard.readText) {
      paste.hidden = false;
      paste.onclick = async () => {
        let t = "";
        try {
          t = await navigator.clipboard.readText();
        } catch (_) {
          inp.focus();
          return;
        }
        const m = /(?:^|\D)(\d{3})[\s-]?(\d{3})(?!\d)/.exec(t);
        if (!m || is === "checking" || is === "right") {
          tell(tr("No 6-digit code copied yet."));
          return;
        }
        inp.value = m[1] + m[2];
        inp.dispatchEvent(new Event("input", { bubbles: true }));
      };
    }
    const fresh = $(".kcd-new");
    let till = 0;
    const tick = () => {
      if (dead || !box.isConnected) {
        end();
        return;
      }
      const s = Math.ceil((till - Date.now()) / 1e3);
      if (s > 0) {
        fresh.disabled = true;
        fresh.textContent = tr("New code in {1}", "0:" + String(Math.min(59, s)).padStart(2, "0"));
      } else {
        fresh.disabled = false;
        fresh.textContent = tr("Send a new code");
        clearInterval(clock);
      }
    };
    const wait = (s) => {
      if (!fresh) return;
      till = Date.now() + (s == null ? 60 : s) * 1e3;
      clearInterval(clock);
      clock = setInterval(tick, 500);
      tick();
    };
    if (fresh) {
      fresh.onclick = async () => {
        fresh.disabled = true;
        tell("");
        try {
          const r = await o.again();
          if (dead) return;
          const a = $(".kcd-open");
          if (a && r && r.open) a.href = r.open;
          inp.readOnly = false;
          inp.value = "";
          type("");
          tell(tr("A new code is on its way."));
          wait();
          inp.focus({ preventScroll: true });
        } catch (e) {
          tell(e.message, true);
          fresh.disabled = false;
        }
      };
      wait(o.wait);
    }
    if (o.sms && window.OTPCredential && navigator.credentials) {
      stopSms = new AbortController();
      navigator.credentials.get({ otp: { transport: ["sms"] }, signal: stopSms.signal }).then((c) => {
        if (!dead && c && c.code) {
          inp.value = c.code;
          inp.dispatchEvent(new Event("input", { bubbles: true }));
        }
      }).catch(() => {
      });
    }
    function end() {
      dead = true;
      clearInterval(clock);
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      if (stopSms) try {
        stopSms.abort();
      } catch (_) {
      }
    }
    draw(0);
    if (o.focus !== false && !o.open) inp.focus({ preventScroll: !o.bare });
    return { input: inp, end, focus: () => inp.focus() };
  };
  const LANDS = "AD376:,AE971,AF93,AG1:1,AI1:1,AL355,AM374,AO244:,AR54,AS1:1,AT43,AU61,AW297:,AX358,AZ994,BA387,BB1:1,BD880,BE32,BF226:,BG359,BH973:,BI257:,BJ229:,BL590,BM1:1,BN673:,BO591,BQ599:,BR55,BS1:1,BT975:,BW267:,BY375:8,BZ501:,CA1:1,CC61,CD243,CF236:,CG242:,CH41,CI225:,CK682:,CL56:,CM237:,CN86,CO57,CR506:,CU53,CV238:,CW599:,CX61,CY357:,CZ420:,DE49,DJ253:,DK45:,DM1:1,DO1:1,DZ213,EC593,EE372:,EG20,EH212,ER291,ES34:,ET251,FI358,FJ679:,FK500:,FM691:,FO298:,FR33,GA241:,GB44,GD1:1,GE995,GF594,GG44,GH233,GI350:,GL299:,GM220:,GN224:,GP590,GQ240:,GR30:,GT502:,GU1:1,GW245:,GY592:,HK852:,HN504:,HR385,HT509:,HU36:06,ID62,IE353,IL972,IM44,IN91,IO246:,IQ964,IR98,IS354:,IT39:,JE44,JM1:1,JO962,JP81,KE254,KG996,KH855,KI686,KM269:,KN1:1,KP850,KR82,KW965:,KY1:1,KZ7:8,LA856,LB961,LC1:1,LI423,LK94,LR231,LS266:,LT370,LU352:,LV371:,LY218,MA212,MC377,MD373,ME382,MF590,MG261,MH692:1,MK389,ML223:,MM95,MN976,MO853:,MP1:1,MQ596,MR222:,MS1:1,MT356:,MU230:,MV960:,MW265,MX52:,MY60,MZ258:,NA264,NC687:,NE227:,NF672:,NG234,NI505:,NL31,NO47:,NP977,NR674:,NU683:,NZ64,OM968:,PA507:,PE51,PF689:,PG675:,PH63,PK92,PL48:,PM508,PR1:1,PS970,PT351:,PW680:,PY595,QA974:,RE262,RO40,RS381,RU7:8,RW250,SA966,SB677:,SC248:,SD249,SE46,SG65:,SH290:,SI386,SJ47:,SK421,SL232,SM378:,SN221:,SO252,SR597:,SS211,ST239:,SV503:,SX1:1,SY963,SZ268:,TC1:1,TD235:,TG228:,TH66,TJ992:,TK690:,TL670:,TM993:8,TN216:,TO676:,TR90,TT1:1,TV688:,TW886,TZ255,UA380,UG256,US1:1,UY598,UZ998:,VA39:,VC1:1,VE58,VG1:1,VI1:1,VN84,VU678:,WF681:,WS685:,XK383,YE967,YT262,ZA27,ZM260,ZW263".split(",").map((x) => {
    const m = /^([A-Z]{2})(\d+)(?::(\d*))?$/.exec(x);
    return { id: m[1], dial: m[2], home: m[3] === void 0 ? "0" : m[3] };
  }), MAIN = { 1: "US", 7: "RU", 39: "IT", 44: "GB", 47: "NO", 61: "AU", 212: "MA", 262: "RE", 358: "FI", 590: "GP", 599: "CW" };
  kcCode.lands = LANDS;
  kcCode.flag = (id) => String.fromCodePoint(...[...id].map((c) => 127397 + c.charCodeAt(0)));
  kcCode.tel = (land, typed) => {
    const t = String(typed || "").trim(), full = /^\s*(\+|00)/.test(t);
    let d = t.replace(/\D/g, ""), L = LANDS.find((l) => l.id === land) || LANDS[0];
    if (full) {
      d = d.replace(/^00/, "");
      if (!d.startsWith(L.dial)) {
        let hit = null;
        for (let n2 = 3; n2 > 0 && !hit; n2--) {
          const c = d.slice(0, n2);
          hit = LANDS.find((l) => l.id === MAIN[c]) || LANDS.find((l) => l.dial === c);
        }
        if (!hit) return null;
        L = hit;
      }
      d = d.slice(L.dial.length);
    }
    const h = L.home;
    if (h === "0" || h === "06") d = d.startsWith(h) ? d.slice(h.length) : d;
    else if ((h === "1" || h === "8") && d.length === 11 && d[0] === h) d = d.slice(1).replace(h === "8" ? /^0/ : /^$/, "");
    const n = L.dial.length + d.length;
    return { id: d.length >= 4 && n >= 8 && n <= 15 ? "+" + L.dial + d : "", land: L.id, rest: d };
  };
})();
