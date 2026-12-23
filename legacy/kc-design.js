(function() {
  "use strict";
  if (window.kcDesign) return;
  const $ = (s, r) => (r || document).querySelector(s), E = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const tr = (s) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  const still = () => {
    try {
      return matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (_) {
      return false;
    }
  };
  const lang = () => {
    try {
      return document.documentElement.lang || "en";
    } catch (_) {
      return "en";
    }
  };
  const num = (n) => {
    try {
      return Number(n).toLocaleString(lang());
    } catch (_) {
      return String(n);
    }
  };
  let orbAsked = false;
  function wakeOrbs() {
    if (window.kcOrb) return window.kcOrb.wake();
    if (orbAsked) return;
    orbAsked = true;
    const s = document.createElement("script");
    s.src = "vendor/thinking-orbs/orb.js?v=1";
    s.onload = () => {
      if (window.kcOrb) window.kcOrb.wake();
    };
    s.onerror = () => {
      s.remove();
      orbAsked = false;
    };
    document.head.appendChild(s);
  }
  addEventListener("load", () => setTimeout(wakeOrbs, 4e3));
  const VS = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";
  const FS = "precision mediump float;uniform vec2 R;uniform float L;float h(vec2 p){p=fract(p*vec2(.1031,.1130));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f*=f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){vec2 u=gl_FragCoord.xy/R;float b=n(vec2(u.x*5.,gl_FragCoord.y*.55))*.6+n(vec2(u.x*17.+40.,gl_FragCoord.y*1.1))*.4;float a=u.x*.85+(1.-u.y)*.4;float l=exp(-pow((a-L)*2.7,2.))+.45*exp(-pow((a-L+.58)*5.,2.));vec3 g=vec3(.804,.651,.314),i=vec3(.945,.855,.620),d=vec3(.690,.535,.225);vec3 c=mix(g,d,clamp((1.-l)*.42*u.x+(.5-b)*.22,0.,1.));c=mix(c,i,clamp(l*.62+(b-.5)*.2*l,0.,1.));gl_FragColor=vec4(mix(c,g,smoothstep(.6,1.,u.y)),1.);}";
  const free = (f) => window.requestIdleCallback ? requestIdleCallback(f, { timeout: 1500 }) : setTimeout(f, 400);
  function metal(cv) {
    if (cv) free(() => {
      if (cv.isConnected) light(cv);
    });
  }
  function light(cv) {
    if (cv.__kd) return;
    cv.__kd = true;
    let gl = null;
    try {
      gl = cv.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power" });
    } catch (_) {
    }
    if (!gl) {
      cv.remove();
      return;
    }
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      return o;
    };
    const pr = gl.createProgram();
    gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) {
      cv.remove();
      return;
    }
    gl.useProgram(pr);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const at = gl.getAttribLocation(pr, "p");
    gl.enableVertexAttribArray(at);
    gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, "R"), uL = gl.getUniformLocation(pr, "L"), REST = 0.72;
    let at0 = still() ? REST : -0.35, want = REST, raf = 0, last = 0;
    const paint = () => {
      const w = Math.min(1100, Math.round(cv.clientWidth)), h = Math.round(cv.clientHeight * w / Math.max(1, cv.clientWidth));
      if (!w || !h) return;
      if (cv.width !== w || cv.height !== h) {
        cv.width = w;
        cv.height = h;
      }
      gl.viewport(0, 0, w, h);
      gl.uniform2f(uR, w, h);
      gl.uniform1f(uL, at0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    const step = (now) => {
      raf = 0;
      if (!cv.isConnected) {
        const x = gl.getExtension("WEBGL_lose_context");
        if (x) x.loseContext();
        return;
      }
      if (now - last > 30) {
        last = now;
        at0 += (want - at0) * 0.045;
        paint();
      }
      if (Math.abs(want - at0) > 4e-3) raf = requestAnimationFrame(step);
    };
    const go = (x) => {
      want = x;
      if (!raf && !still()) raf = requestAnimationFrame(step);
    };
    paint();
    cv.classList.add("on");
    (function wait() {
      if (document.getElementById("kcGate")) return setTimeout(wait, 600);
      go(REST);
    })();
    cv.parentNode.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = cv.getBoundingClientRect();
      go(0.15 + 0.95 * (e.clientX - r.left) / Math.max(1, r.width));
    });
    cv.parentNode.addEventListener("pointerleave", () => go(REST));
    if (window.ResizeObserver) new ResizeObserver(() => {
      if (cv.isConnected) paint();
    }).observe(cv);
  }
  const L = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="3" rx="1.5" fill="${c || "#cfc6b2"}"/>`;
  const P = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" rx="3" fill="#faf6ec"/>${b}</svg>`;
  const ART = {
    file: P(124, 120, `<text x="12" y="24" font-size="12" font-weight="700" fill="#1c1a16">Quotation</text>${L(12, 32, 46)}<path d="M12 45h100" stroke="#1c1a16"/>` + [54, 66, 78].map((y, i) => L(12, y, [44, 34, 40][i]) + L(92, y, 20, "#a89d84")).join("") + `<path d="M12 90h100" stroke="#ddd5c3"/>` + L(12, 98, 28, "#1c1a16") + `<rect x="82" y="95" width="30" height="9" rx="2" fill="#cda650"/>`),
    image: P(104, 96, `<rect x="7" y="7" width="90" height="70" fill="#1d2530"/><circle cx="68" cy="33" r="13" fill="#e3b95c"/><path d="M7 77V58l22-17 21 19 14-11 33 24v4z" fill="#b98a34"/><path d="M7 77V67l28-9 30 12 32-9v16z" fill="#7a5a20"/>${L(7, 84, 40)}`),
    site: P(116, 96, `<path d="M0 14h116" stroke="#ddd5c3"/><circle cx="8" cy="7" r="2" fill="#cda650"/><circle cx="15" cy="7" r="2" fill="#cfc6b2"/><circle cx="22" cy="7" r="2" fill="#cfc6b2"/><rect x="9" y="22" width="98" height="34" fill="#14110a"/><rect x="16" y="29" width="42" height="4" rx="2" fill="#f1ebdd"/><rect x="16" y="37" width="30" height="3" rx="1.5" fill="#8d8674"/><rect x="16" y="45" width="20" height="6" rx="2" fill="#cda650"/><rect x="9" y="62" width="29" height="24" fill="#ece4d2"/><rect x="43.500" y="62" width="29" height="24" fill="#ece4d2"/><rect x="78" y="62" width="29" height="24" fill="#ece4d2"/>`),
    research: P(100, 96, `${L(10, 12, 52, "#1c1a16")}${[24, 32, 40, 48].map((y, i) => L(10, y, [80, 74, 80, 46][i])).join("")}<text x="60" y="51" font-size="7" font-weight="700" fill="#a47a22">1</text>${[60, 68].map((y, i) => L(10, y, [80, 62][i])).join("")}<text x="76" y="71" font-size="7" font-weight="700" fill="#a47a22">2</text><path d="M10 80h30" stroke="#1c1a16"/><text x="10" y="91" font-size="7" font-weight="700" fill="#a47a22">1</text>${L(17, 86.5, 48)}`),
    study: P(100, 96, `${L(10, 12, 66, "#1c1a16")}${L(10, 20, 40, "#1c1a16")}${[32, 50, 68].map((y, i) => `<rect x="10" y="${y}" width="80" height="14" rx="3" fill="${i === 1 ? "#cda650" : "#ece4d2"}"/>${L(17, y + 5.5, [36, 44, 30][i], i === 1 ? "#14110a" : "#b3a98f")}`).join("")}<path d="M77 57l3 3 6-6" fill="none" stroke="#14110a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`)
  };
  const TILES = [["file", "Make a document", "Quotation, invoice, CV or letter"], ["image", "Create an image", "Posters, logos, photos"], ["site", "Build a website", "See it live as it's made"], ["research", "Research a topic", "A report with sources"], ["study", "Learn something", "Step by step, with quizzes"]];
  function home(e, hi) {
    const h = $(".hello", e), sg = $(".sugg", e);
    if (!h || !sg) return;
    e.classList.add("kd-home");
    const plate = document.createElement("section");
    plate.className = "kd-plate";
    plate.innerHTML = '<canvas class="kd-metal" aria-hidden="true"></canvas><img class="kd-mark" src="kc-mark-192.png" alt="" draggable="false">';
    e.insertBefore(plate, h);
    plate.appendChild(h);
    h.innerHTML = `<h1>${E(hi)}</h1><p class="kc-sub">${E(tr("What are we making today?"))}</p>`;
    sg.innerHTML = TILES.map(([k, t, s]) => `<button type="button" class="kd-tile" data-kcq="${k}"><span><b>${E(tr(t))}</b><small>${E(tr(s))}</small></span><i class="kd-paper">${ART[k]}</i></button>`).join("");
    const d = days(14), w = week();
    if (w) sg.insertAdjacentHTML("afterend", `<button type="button" class="kd-week" data-kdopen><span class="kd-spark" aria-hidden="true">${d.map((x) => `<i style="height:${Math.max(8, Math.round(100 * x.n / Math.max(1, ...d.map((y) => y.n))))}%"${x.n ? "" : ' class="z"'}></i>`).join("")}</span><b>${num(w)}</b><span>${E(tr("Questions this week"))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`);
    metal($(".kd-metal", plate));
  }
  const DOING = { image: "shaping", video: "shaping", search: "searching", pdf: "composing", docx: "composing", pptx: "composing", xlsx: "solving", csv: "solving", zip: "weaving" };
  const thinking = (label, tool) => {
    setTimeout(wakeOrbs, 0);
    return `<span class="thinking kd-think" role="status"><canvas data-orb="${DOING[tool] || "solving"}" data-size="26" width="26" height="26" aria-hidden="true"></canvas><span class="kd-say">${E(label || tr("Thinking"))}</span></span>`;
  };
  function say(el2, next) {
    if (!el2 || el2.textContent === next) return;
    if (still()) {
      el2.textContent = next;
      return;
    }
    el2.classList.add("is-exit");
    setTimeout(() => {
      el2.textContent = next;
      el2.classList.remove("is-exit");
      el2.classList.add("is-enter");
      void el2.offsetHeight;
      el2.classList.remove("is-enter");
    }, 150);
  }
  setInterval(() => {
    if (document.hidden) return;
    const x = $("#thread .kd-think");
    if (!x) return;
    const s = $(".kd-say", x);
    if (!x.__at) {
      x.__at = Date.now();
      return;
    }
    if (Date.now() - x.__at > 9e3 && s && s.textContent === tr("Thinking")) say(s, tr("Still working on it"));
  }, 1e3);
  const DAY = 864e5, chats = () => {
    try {
      return (window.__keychat.S || {}).chats || [];
    } catch (_) {
      return [];
    }
  };
  const each = (f) => chats().forEach((c) => (c.msgs || []).forEach((m, i) => f(m, m.t || c.updated || 0, c, i)));
  const dayOf = (t) => {
    const d = new Date(t);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  };
  function days(n) {
    const out = [], by = {};
    each((m, t) => {
      if (m.role === "user" && !m.tool) {
        const k = dayOf(t);
        by[k] = (by[k] || 0) + 1;
      }
    });
    for (let i = n - 1; i >= 0; i--) {
      const d = /* @__PURE__ */ new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      out.push({ t: d.getTime(), n: by[d.getTime()] || 0 });
    }
    return out;
  }
  const week = () => days(7).reduce((s, d) => s + d.n, 0);
  function facts() {
    const f = { files: [], images: 0, who: {}, ms: [] };
    each((m, t, c, i) => {
      if (m.role !== "assistant") return;
      if (m.file) f.files.push({ name: m.file.name || "", t, c: c.id });
      if (m.image) f.images++;
      const w = m.meta && (m.meta.provider || m.meta.model);
      if (w && !m.image) f.who[w] = (f.who[w] || 0) + 1;
      if (m.meta && m.meta.ms > 0 && !m.file && !m.image) f.ms.push(m.meta.ms);
    });
    f.files.sort((a, b) => b.t - a.t);
    f.ms.sort((a, b) => a - b);
    f.mid = f.ms.length ? f.ms[f.ms.length >> 1] : 0;
    f.who = Object.keys(f.who).map((k) => [k, f.who[k]]).sort((a, b) => b[1] - a[1]);
    return f;
  }
  const pop = (s) => `<span class="kd-num" aria-label="${E(s)}">${Array.from(s).map((c, i, a) => `<i aria-hidden="true" style="animation-delay:${Math.max(0, i - a.length + 3) * 70}ms">${E(c)}</i>`).join("")}</span>`;
  const dname = (t, o) => {
    try {
      return new Date(t).toLocaleDateString(lang(), o);
    } catch (_) {
      return new Date(t).toDateString();
    }
  };
  function chart(d) {
    const W = Math.max(280, Math.min(760, innerWidth - 40)), wide = W > 520, H = wide ? 200 : 150, top = 16, base = H - 22, gut = 22, gap = (W - gut) / d.length, bw = Math.round(gap * (wide ? 0.46 : 0.54)), max = Math.max(4, ...d.map((x) => x.n)), y = (n) => base - (base - top) * n / max, half = Math.round(max / 2);
    const rtl = document.documentElement.dir === "rtl", X = (i) => rtl ? gut + (d.length - 1 - i) * gap : i * gap;
    return `<svg class="kd-chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${E(tr("Questions per day"))}"><defs><pattern id="kdHatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><rect width="1.4" height="5" fill="var(--kd-bar)"/></pattern></defs>` + [max, half].map((v) => `<path class="g" d="M0 ${y(v)}H${W}"/><text class="v" x="${rtl ? 0 : W}" y="${y(v) - 4}" text-anchor="${rtl ? "start" : "end"}">${num(v)}</text>`).join("") + `<path class="b" d="M0 ${base}H${W}"/>` + d.map((x, i) => {
      const last = i === d.length - 1, h = base - y(x.n), px = X(i) + (gap - bw) / 2;
      return `<g class="d${last ? " now on" : ""}" data-i="${i}" tabindex="0" role="img" aria-label="${E(dname(x.t, { weekday: "long", day: "numeric", month: "long" }))}: ${num(x.n)}"><rect class="hit" x="${X(i)}" y="0" width="${gap}" height="${H}"/>` + (x.n ? `<g class="grow" style="animation-delay:${i * 28}ms;transform-origin:0 ${base}px"><rect class="body" x="${px}" y="${y(x.n)}" width="${bw}" height="${h}" rx="3"/><rect class="cap" x="${px}" y="${y(x.n)}" width="${bw}" height="3" rx="1.5"/></g>` : "") + (last || (d.length - 1 - i) % 4 === 0 ? `<text class="x" x="${px + bw / 2}" y="${H - 6}" text-anchor="middle">${E(last ? dname(x.t, { weekday: "short" }) : dname(x.t, { day: "numeric" }))}</text>` : "") + `</g>`;
    }).join("") + "</svg>";
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest(".sheet .seg button");
    if (!b || still() || !b.animate) return;
    const bar = b.parentNode, was = bar.querySelector("button.on");
    if (!was || was === b) return;
    const R = bar.getBoundingClientRect(), a = was.getBoundingClientRect(), z = b.getBoundingClientRect(), look = getComputedStyle(was), bg = look.backgroundColor, sh = look.boxShadow;
    setTimeout(() => {
      if (!bar.isConnected || !b.classList.contains("on")) return;
      const p = document.createElement("span");
      p.className = "kd-pill";
      p.style.cssText = `width:${z.width}px;height:${z.height}px;background:${bg};box-shadow:${sh}`;
      bar.appendChild(p);
      bar.classList.add("kd-slide");
      const at = (r) => `translate(${r.left - R.left - bar.clientLeft}px,${r.top - R.top - bar.clientTop}px)`, m = p.animate([{ transform: at(a), width: a.width + "px" }, { transform: at(z), width: z.width + "px" }], { duration: 250, easing: "cubic-bezier(.22,1,.36,1)" });
      m.onfinish = m.oncancel = () => {
        p.remove();
        bar.classList.remove("kd-slide");
      };
    }, 0);
  }, true);
  let el = null, back = null, watch = null;
  function busy() {
    return !!document.querySelector(".composer .box.busy");
  }
  function live() {
    if (!el || el.hidden) return;
    const b = busy(), o = $("canvas[data-orb]", el), s = $(".kd-live", el);
    if (o) o.dataset.orb = b ? "solving" : "breathing";
    say(s, tr(b ? "KC is answering" : "KC is ready"));
  }
  function draw() {
    const d = days(14), w = week(), f = facts(), any = d.some((x) => x.n) || f.files.length || f.images || f.who.length, sec = f.mid ? f.mid / 1e3 : 0, tot = f.who.reduce((s, x) => s + x[1], 0);
    $(".kd-body", el).innerHTML = `<section class="kd-plate"><canvas class="kd-metal" aria-hidden="true"></canvas><canvas data-orb="${busy() ? "solving" : "breathing"}" data-size="96" data-ink="1" width="96" height="96" aria-hidden="true"></canvas>
    <div class="hello"><h2>${any ? pop(num(w)) + " " + E(tr("questions this week")) : E(tr("Your work shows up here"))}</h2><p><span class="kd-live" role="status">${E(tr(busy() ? "KC is answering" : "KC is ready"))}</span></p></div></section>
   <div class="kd-in">` + (any ? `
    <dl class="kd-stats"><div><dt>${E(tr("Files made"))}</dt><dd>${pop(num(f.files.length))}</dd></div><div><dt>${E(tr("Images made"))}</dt><dd>${pop(num(f.images))}</dd></div><div><dt>${E(tr("Typical answer time"))}</dt><dd>${sec ? `<span class="kd-ltr">${pop(num(sec < 10 ? Math.round(sec * 10) / 10 : Math.round(sec)))}<small> s</small></span>` : "\u2013"}</dd></div></dl>
    <section class="kd-sec"><div class="kd-h"><h3>${E(tr("Questions per day"))}</h3><p class="kd-read" aria-live="polite"></p></div>${chart(d)}</section>` + (f.who.length ? `<section class="kd-sec"><div class="kd-h"><h3>${E(tr("Who answered"))}</h3></div><ul class="kd-who">${f.who.slice(0, 5).map(([k, n]) => `<li><span>${E(k)}</span><b>${num(n)}</b><i><i style="width:${Math.max(2, Math.round(100 * n / tot))}%"></i></i></li>`).join("")}</ul></section>` : "") + (f.files.length ? `<section class="kd-sec"><div class="kd-h"><h3>${E(tr("Latest files"))}</h3></div><ul class="kd-files">${f.files.slice(0, 5).map((x) => `<li><button type="button" data-chat="${E(x.c)}"><span>${E(x.name)}</span><small>${E(dname(x.t, { day: "numeric", month: "short" }))}</small></button></li>`).join("")}</ul></section>` : "") : `<p class="kd-none">${E(tr("Ask KC something. Your questions, files and images are counted here."))}</p><button type="button" class="kd-go" data-x>${E(tr("Ask KC"))}</button>`) + `<p class="kd-fine">${E(tr("Counted on this device from your saved chats. The counts are not sent anywhere."))}</p></div>`;
    const read = (i) => {
      const x = d[i], r = $(".kd-read", el);
      if (!r || !x) return;
      r.innerHTML = `<b>${num(x.n)}</b> ${E(dname(x.t, { weekday: "short", day: "numeric", month: "short" }))}`;
      el.querySelectorAll(".kd-chart .d").forEach((g) => g.classList.toggle("on", +g.dataset.i === i));
    };
    const c = $(".kd-chart", el);
    if (c) {
      read(d.length - 1);
      const on = (e) => {
        const g = e.target.closest && e.target.closest(".d");
        if (g) read(+g.dataset.i);
      };
      c.addEventListener("pointerover", on);
      c.addEventListener("click", on);
      c.addEventListener("focusin", on);
      c.addEventListener("pointerleave", () => read(d.length - 1));
    }
    metal($(".kd-metal", el));
    wakeOrbs();
  }
  function open() {
    if (!el) {
      el = document.createElement("div");
      el.id = "kcActivity";
      el.setAttribute("role", "dialog");
      el.setAttribute("aria-modal", "true");
      el.tabIndex = -1;
      el.setAttribute("aria-label", tr("Activity"));
      el.hidden = true;
      el.innerHTML = `<div class="kd-top"><b>${E(tr("Activity"))}</b><button type="button" class="kd-x" data-x aria-label="${E(tr("Close"))}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="kd-body"></div>`;
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-x]")) return close();
        const f = e.target.closest("[data-chat]");
        if (f) {
          close();
          try {
            window.__keychat.S.cur = f.dataset.chat;
            renderAll();
          } catch (_) {
          }
        }
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          close();
          return;
        }
        if (e.key !== "Tab") return;
        const a = [...el.querySelectorAll("button,[tabindex='0']")], i = a.indexOf(document.activeElement);
        if (e.shiftKey && i <= 0) {
          e.preventDefault();
          a[a.length - 1].focus();
        } else if (!e.shiftKey && i === a.length - 1) {
          e.preventDefault();
          a[0].focus();
        }
      });
      document.body.appendChild(el);
      const b = $(".composer .box");
      if (b) watch = new MutationObserver(live);
      if (watch) watch.observe(b, { attributes: true, attributeFilter: ["class"] });
    }
    back = document.activeElement;
    el.hidden = false;
    try {
      closeSide();
    } catch (_) {
    }
    draw();
    el.focus({ preventScroll: true });
  }
  function close() {
    if (!el || el.hidden) return;
    el.hidden = true;
    $(".kd-body", el).innerHTML = "";
    if (back && back.isConnected && back.offsetParent) try {
      back.focus({ preventScroll: true });
    } catch (_) {
    }
  }
  document.addEventListener("click", (e) => {
    if (e.target.closest && e.target.closest("[data-kdopen]")) open();
  });
  function nav(n) {
    if ($("#kdNav")) return;
    const at = $("#installNav") || $("#archiveView");
    if (!at || !at.parentNode) {
      if ((n || 0) < 20) setTimeout(() => nav((n || 0) + 1), 400);
      return;
    }
    const b = document.createElement("button");
    b.className = "navitem";
    b.id = "kdNav";
    b.type = "button";
    b.style.setProperty("display", "flex", "important");
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="M5 20v-7M12 20V5M19 20v-11"/></svg>` + E(tr("Activity"));
    b.onclick = open;
    at.parentNode.insertBefore(b, at);
  }
  nav();
  window.kcDesign = { home, thinking, say, open, close, wake: wakeOrbs };
})();
