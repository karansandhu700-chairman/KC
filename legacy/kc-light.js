(function() {
  "use strict";
  const H = document.documentElement, NS = "http://www.w3.org/2000/svg";
  let made = 0, late = null;
  const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches || !!window.KC_BATTERY, dark = () => !H.hasAttribute("data-light"), word = (s) => {
    try {
      return window.kcI18n ? kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  const css = document.createElement("style");
  css.textContent = `
.kcl{display:inline-block;position:relative;width:var(--w,56px);height:calc(var(--w,56px)/2);padding:0;margin:0;border:0;background:none;flex:none;cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent;border-radius:999px;overflow:visible;box-shadow:none;min-width:0;min-height:0}
.kcl::before{content:"";position:absolute;left:0;right:0;top:50%;height:48px;margin-top:-24px}
html:root body .kcl.kcl svg.kcl-p{display:block;box-sizing:border-box;position:relative;width:100%;height:100%;max-width:none;margin:0;padding:0;border-radius:0;background:none;overflow:visible;stroke:none;fill:none;pointer-events:none}
.kcl:focus-visible{outline:2px solid var(--kd-gold,#cda650);outline-offset:3px}
[dir=rtl] .kcl svg.kcl-p{transform:scaleX(-1)}
.kcl-row{display:flex;align-items:center;gap:12px;cursor:pointer}.kcl-row>span{flex:1;min-width:0}
.kcl-big{display:flex;flex-direction:column;align-items:center;gap:14px;padding:26px 16px 22px;margin:0 0 14px;border-radius:22px;background:var(--kd-raise,rgba(128,128,128,.08))}
.kcl-big b{font-size:17px;font-weight:600;color:var(--kd-text,inherit)}
::view-transition-group(kc-switch){z-index:3;animation:none}::view-transition-old(kc-switch){display:none}::view-transition-new(kc-switch){animation:none}
`;
  document.head.appendChild(css);
  function drop(s, i) {
    const cy = 31.5, q = s.ry / s.rx, R = s.rx - i, f = (x2, y2) => x2.toFixed(2) + " " + (cy + (y2 - cy) * q).toFixed(2), far = Math.abs(s.x - s.t), rt = s.r * Math.max(0.34, 1 - far / 80) - i;
    const ball = (x2, r) => `M${f(x2 - r, cy)}A${r.toFixed(2)} ${(r * q).toFixed(2)} 0 1 0 ${f(x2 + r, cy)}A${r.toFixed(2)} ${(r * q).toFixed(2)} 0 1 0 ${f(x2 - r, cy)}Z`;
    let d = ball(s.x, R);
    if (far > 1.5) {
      d += ball(s.t, rt);
      if (far > Math.abs(R - rt) + 0.5 && far < 74) {
        const a0 = s.t > s.x ? 0 : Math.PI, v = 0.5, u1 = far < R + rt ? Math.acos((R * R + far * far - rt * rt) / (2 * R * far)) : 0, u2 = far < R + rt ? Math.acos((rt * rt + far * far - R * R) / (2 * rt * far)) : 0, k = Math.acos((R - rt) / far);
        const A = [a0 + u1 + (k - u1) * v, a0 - u1 - (k - u1) * v], B = [a0 + Math.PI - u2 - (Math.PI - u2 - k) * v, a0 - Math.PI + u2 + (Math.PI - u2 - k) * v], on = (x2, r, a) => [x2 + Math.cos(a) * r, cy + Math.sin(a) * r], to = (o, a, r) => [o[0] + Math.cos(a) * r, o[1] + Math.sin(a) * r];
        const p = on(s.x, R, A[0]), n2 = on(s.x, R, A[1]), t = on(s.t, rt, B[0]), w2 = on(s.t, rt, B[1]), h = Math.min(v * 2.4, Math.hypot(p[0] - t[0], p[1] - t[1]) / (R + rt)) * Math.min(1, far * 2 / (R + rt)), H2 = Math.PI / 2;
        d += `M${f(...p)}C${f(...to(p, A[0] - H2, R * h))} ${f(...to(t, B[0] + H2, rt * h))} ${f(...t)}L${f(...w2)}C${f(...to(w2, B[1] - H2, rt * h))} ${f(...to(n2, A[1] + H2, R * h))} ${f(...n2)}Z`;
      }
    }
    const g = (x2, y2) => x2.toFixed(2) + " " + y2.toFixed(2), y = cy + (s.ry - i) * 0.84, w = 4.7 - i, e = Math.max(y + w + 6 - i, s.y - i), x = s.x, b = x + Math.max(-5, Math.min(5, (s.d - x) * 0.6)), m = (x + b) / 2, n = Math.min(y + 5.5, e - w);
    return d + `M${g(x - 13 + i, y)}C${g(x - 8, y + 3.4)} ${g(m - w - 0.4, y + 2.8)} ${g(m - w, n)}L${g(b - w, e - w)}A${w.toFixed(2)} ${w.toFixed(2)} 0 0 0 ${g(b + w, e - w)}L${g(m + w, n)}C${g(m + w + 0.4, y + 2.8)} ${g(x + 8, y + 3.4)} ${g(x + 13 - i, y)}Z`;
  }
  function make(size) {
    const id = "kcl" + ++made, b = document.createElement("button");
    b.type = "button";
    b.className = "kcl";
    b.setAttribute("role", "switch");
    b.setAttribute("aria-label", word("Dark mode"));
    b.setAttribute("data-kcl", "");
    if (size) b.style.setProperty("--w", size + "px");
    b.innerHTML = `<svg class="kcl-p" viewBox="0 0 128 64" aria-hidden="true"><defs>
<linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".55" stop-color="#ececf1"/><stop offset="1" stop-color="#b4b4c0"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3b4bf"/><stop offset=".1" stop-color="#d3d4dd"/><stop offset=".45" stop-color="#dfdfe7"/><stop offset="1" stop-color="#f2f2f5"/></linearGradient>
<linearGradient id="${id}r" gradientUnits="userSpaceOnUse" x1="-24" y1="0" x2="24" y2="0"><stop offset="0" stop-color="#2f8d8a"/><stop offset=".36" stop-color="#2a7f88"/><stop offset=".62" stop-color="#5b4be0"/><stop offset="1" stop-color="#8a78ff"/></linearGradient>
<linearGradient id="${id}m" x1="0" y1="0" x2="0" y2="1"><stop offset=".34" stop-color="#000"/><stop offset=".72" stop-color="#fff"/></linearGradient><mask id="${id}k" maskUnits="userSpaceOnUse" x="-40" y="-10" width="210" height="90"><rect x="-40" y="0" width="210" height="72" fill="url(#${id}m)"/></mask>
<linearGradient id="${id}h" x1="0" y1="1" x2=".9" y2="0"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".45" stop-color="#fff" stop-opacity=".62"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient><radialGradient id="${id}g" cx=".3" cy=".2" r=".52"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#cfd3e2" stop-opacity=".13"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
<rect x=".5" y=".5" width="127" height="63" rx="31.5" fill="url(#${id}a)" stroke="rgba(12,12,20,.2)"/><rect x="6" y="6" width="116" height="51.5" rx="25.7" fill="url(#${id}b)"/><path d="M31 9.2h66" stroke="#fff" stroke-opacity=".55" stroke-width="1.4" stroke-linecap="round"/>
<path data-s fill="#0b0b14" fill-opacity=".2"/><path data-a fill="#000"/><g mask="url(#${id}k)"><path data-r fill="url(#${id}r)"/></g><path data-b fill="#030306"/><g data-h><path d="M-19.6-7.6C-17.4-16.4-8.6-22.2 1.4-21.4-6.2-20-13-15.4-15.8-8.6-17-5.8-20.2-5-19.6-7.6Z" fill="url(#${id}h)"/><ellipse rx="23" ry="23" fill="url(#${id}g)"/></g></svg>`;
    const at = (n) => b.querySelector("[data-" + n + "]"), P = { s: at("s"), a: at("a"), r: at("r"), b: at("b"), h: at("h") }, grad = b.querySelector("#" + id + "r"), home = () => dark() ? 95.5 : 32.5;
    const s = { x: home(), v: 0, t: 0, tv: 0, d: 0, dv: 0, y: 62.6, yv: 0, r: 24.4, rx: 24.4, ry: 24.4 };
    s.t = s.d = s.x;
    let frame = 0, last = 0, press = 0;
    const draw = () => {
      P.s.setAttribute("d", drop(s, 0));
      P.s.setAttribute("transform", "translate(0 2.2)");
      P.a.setAttribute("d", drop(s, 0));
      P.r.setAttribute("d", drop(s, 0.9));
      P.b.setAttribute("d", drop(s, 2));
      P.h.setAttribute("transform", `translate(${s.x.toFixed(2)} 31.5) scale(${(s.rx / 24.4).toFixed(3)} ${(s.ry / 24.4).toFixed(3)})`);
      grad.setAttribute("gradientTransform", `translate(${s.x.toFixed(2)} 0)`);
    };
    const run = (now) => {
      let dt = Math.min(0.05, (now - last) / 1e3 || 0.016);
      last = now;
      const to = home();
      while (dt > 0) {
        const h = Math.min(dt, 8e-3);
        dt -= h;
        const sp = (p, v, k, c, g) => {
          s[v] += ((g - s[p]) * k - s[v] * c) * h;
          s[p] += s[v] * h;
        };
        sp("x", "v", 190, 19, to);
        sp("t", "tv", 120, 17, s.x);
        sp("d", "dv", 150, 11, s.x);
        sp("y", "yv", 130, 9, 62.6 - Math.min(5, Math.abs(s.v) * 0.03));
      }
      const q = Math.min(0.13, Math.abs(s.v) / 1500) + press * 0.05;
      s.rx = s.r * (1 + q);
      s.ry = s.r * (1 - q);
      draw();
      if (!b.isConnected) {
        frame = 0;
        return;
      }
      if (Math.abs(s.v) + Math.abs(s.tv) + Math.abs(s.dv) + Math.abs(s.yv) < 0.6 && Math.abs(s.x - to) < 0.05 && !press) {
        rest();
        frame = 0;
      } else frame = requestAnimationFrame(run);
    };
    const rest = () => {
      s.x = s.t = s.d = home();
      s.v = s.tv = s.dv = s.yv = 0;
      s.y = 62.6;
      s.rx = s.ry = s.r;
      draw();
    };
    const wake = () => {
      if (still() || document.hidden || !b.isConnected) {
        rest();
        return;
      }
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(run);
      }
    };
    b.sync = () => {
      b.setAttribute("aria-checked", String(dark()));
      wake();
    };
    const near = () => {
      if (!late) late = liquid();
    };
    b.addEventListener("pointerenter", near);
    b.addEventListener("focus", near);
    b.addEventListener("pointerdown", () => {
      near();
      press = 1;
      wake();
    });
    for (const e of ["pointerup", "pointercancel", "pointerleave"]) b.addEventListener(e, () => {
      press = 0;
    });
    b.addEventListener("click", (e) => {
      e.stopPropagation();
      press = 0;
      turn(!(moving ? moving.dark : dark()), b);
    });
    b.setAttribute("aria-checked", String(dark()));
    rest();
    return b;
  }
  const can = () => !!document.startViewTransition && !!(window.CSS && CSS.supports("clip-path", 'path("M0 0L1 0L1 1Z")')) && !!window.Path2D;
  const liquid = () => can() && !still() ? loadScript("legacy/kc-symbiote.js?v=1").then(() => true, () => {
    late = null;
    return false;
  }) : Promise.resolve(false);
  let moving = null;
  function turn(to, from) {
    if (moving) {
      moving.back(to);
      return;
    }
    const swap = (v) => window.kcTheme(v);
    if (to === dark()) return;
    if (!from || still() || document.hidden || !can()) {
      swap(to);
      return;
    }
    const wait = new Promise((r) => setTimeout(r, 350));
    if (!late) late = liquid();
    moving = { dark: to, back(v) {
      this.dark = v;
    } };
    const mine = moving;
    Promise.race([late, wait]).then((ok) => {
      if (ok !== true || !window.kcSymbiote || mine.dark === dark()) {
        moving = null;
        swap(mine.dark);
        return;
      }
      kcSymbiote(from, mine.dark, swap, (m) => {
        moving = m;
      }, () => {
        moving = null;
      });
    }).catch(() => {
      moving = null;
      swap(mine.dark);
    });
  }
  function fill(place) {
    (place || document).querySelectorAll("[data-kclight]").forEach((h) => {
      if (!h.querySelector(".kcl")) {
        const b = make(+h.dataset.kclight || 56), row = h.closest(".kcl-row");
        h.appendChild(b);
        if (row) row.addEventListener("click", () => b.click());
      }
    });
  }
  new MutationObserver(() => document.querySelectorAll(".kcl").forEach((b) => b.sync && b.sync())).observe(H, { attributes: true, attributeFilter: ["data-light"] });
  window.kcLight = { make, fill, turn, dark };
  fill();
})();
