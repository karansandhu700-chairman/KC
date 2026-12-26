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
  const L = (x, y, w, c) => `<rect x="${x}" y="${y}" width="${w}" height="3" rx="1.5" fill="${c || "#cfc6b2"}"/>`;
  const P = (w, h, b) => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true"><rect width="${w}" height="${h}" rx="3" fill="#faf6ec"/>${b}</svg>`;
  const ART = {
    file: P(124, 120, `<text x="12" y="24" font-size="12" font-weight="700" fill="#1c1a16">Quotation</text>${L(12, 32, 46)}<path d="M12 45h100" stroke="#1c1a16"/>` + [54, 66, 78].map((y, i) => L(12, y, [44, 34, 40][i]) + L(92, y, 20, "#a89d84")).join("") + `<path d="M12 90h100" stroke="#ddd5c3"/>` + L(12, 98, 28, "#1c1a16") + `<rect x="82" y="95" width="30" height="9" rx="2" fill="#cda650"/>`),
    image: P(104, 96, `<rect x="7" y="7" width="90" height="70" fill="#1d2530"/><circle cx="68" cy="33" r="13" fill="#e3b95c"/><path d="M7 77V58l22-17 21 19 14-11 33 24v4z" fill="#b98a34"/><path d="M7 77V67l28-9 30 12 32-9v16z" fill="#7a5a20"/>${L(7, 84, 40)}`),
    site: P(116, 96, `<path d="M0 14h116" stroke="#ddd5c3"/><circle cx="8" cy="7" r="2" fill="#cda650"/><circle cx="15" cy="7" r="2" fill="#cfc6b2"/><circle cx="22" cy="7" r="2" fill="#cfc6b2"/><rect x="9" y="22" width="98" height="34" fill="#14110a"/><rect x="16" y="29" width="42" height="4" rx="2" fill="#f1ebdd"/><rect x="16" y="37" width="30" height="3" rx="1.5" fill="#8d8674"/><rect x="16" y="45" width="20" height="6" rx="2" fill="#cda650"/><rect x="9" y="62" width="29" height="24" fill="#ece4d2"/><rect x="43.500" y="62" width="29" height="24" fill="#ece4d2"/><rect x="78" y="62" width="29" height="24" fill="#ece4d2"/>`),
    research: P(100, 96, `${L(10, 12, 52, "#1c1a16")}${[24, 32, 40, 48].map((y, i) => L(10, y, [80, 74, 80, 46][i])).join("")}<text x="60" y="51" font-size="7" font-weight="700" fill="#a47a22">1</text>${[60, 68].map((y, i) => L(10, y, [80, 62][i])).join("")}<text x="76" y="71" font-size="7" font-weight="700" fill="#a47a22">2</text><path d="M10 80h30" stroke="#1c1a16"/><text x="10" y="91" font-size="7" font-weight="700" fill="#a47a22">1</text>${L(17, 86.5, 48)}`),
    study: P(100, 96, `${L(10, 12, 66, "#1c1a16")}${L(10, 20, 40, "#1c1a16")}${[32, 50, 68].map((y, i) => `<rect x="10" y="${y}" width="80" height="14" rx="3" fill="${i === 1 ? "#cda650" : "#ece4d2"}"/>${L(17, y + 5.5, [36, 44, 30][i], i === 1 ? "#14110a" : "#b3a98f")}`).join("")}<path d="M77 57l3 3 6-6" fill="none" stroke="#14110a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`),
    /* a message bubble with a warning sign, and a letter with the date that matters marked */
    check: P(100, 96, `<path d="M10 14h80v44H40L26 70V58H10z" fill="#ece4d2"/>${L(20, 24, 46, "#1c1a16")}${L(20, 33, 56)}${L(20, 42, 34, "#a47a22")}<path d="M74 58l15 27H59z" fill="#cda650"/><path d="M74 68v8M74 80v.5" stroke="#14110a" stroke-width="2.500" stroke-linecap="round"/>`),
    letter: P(100, 96, `${L(10, 12, 30, "#1c1a16")}${L(66, 12, 24, "#a89d84")}${[28, 36, 44].map((y, i) => L(10, y, [80, 72, 54][i])).join("")}<rect x="8" y="53" width="50" height="11" rx="3" fill="#cda650"/>${L(13, 57, 40, "#14110a")}${[70, 78].map((y, i) => L(10, y, [80, 46][i])).join("")}`)
  };
  const pic = (n, art) => `<i class="kd-pic" aria-hidden="true"${art ? ` data-art="${art}"` : ""}><img src="art/${n}.webp?v=1" alt="" loading="lazy" decoding="async" draggable="false"></i>`;
  const scene = (n, w, words) => `<div class="kd-scene kd-w-${w}">${words ? `<p>${E(words)}</p>` : ""}${pic(n)}</div>`;
  document.addEventListener("error", (e) => {
    const p = e.target.tagName === "IMG" && e.target.closest(".kd-pic");
    if (!p) return;
    p.classList.add("none");
    p.innerHTML = ART[p.dataset.art] || "";
  }, true);
  const HELP = [["sun", "postcards"], ["coral", "image"], ["green", "site"], ["blue", "research"], ["pink", "file"], ["sun", "study"], ["coral", "boombox"], ["blue", "clipboard"], ["pink", "payphone"], ["green", "chest"]];
  const CENTRE = { model: ["blue", "laptop"], agents: ["sun", "megaphone"], files: ["pink", "file"], code: ["green", "site"], research: ["blue", "research"], tasks: ["coral", "clock"], skills: ["sun", "chess"], keys: ["green", "chest"] };
  const TOPS = { "#fileLibrary .bd": ["pink", "cabinet"], "#kcResourceCentre .bd": ["sun", "chess"] };
  for (const [k, w, n] of [["general", "blue", "compass"], ["background", "coral", "image"], ["plugins", "sun", "chess"], ["memory", "pink", "postcards"], ["personality", "blue", "camcorder"], ["voice", "coral", "boombox"], ["security", "green", "chest"], ["storage", "pink", "cabinet"], ["providers", "green", "laptop"]]) TOPS['#settings .spage[data-page="' + k + '"]'] = [w, n];
  function dress() {
    for (const s in TOPS) {
      const p = $(s), f = p && p.firstElementChild;
      if (!f || f.classList.contains("kd-scene")) continue;
      f.insertAdjacentHTML("beforebegin", scene(TOPS[s][1], TOPS[s][0]));
      if (f.classList.contains("hint")) {
        f.removeAttribute("style");
        p.firstElementChild.prepend(f);
      }
    }
    document.querySelectorAll("#helpSheet .lx-tile").forEach((t, i) => {
      const h = HELP[i], c = $("i", t);
      if (!h || !c) return;
      t.className = "kd-card kd-w-" + h[0];
      c.remove();
      t.insertAdjacentHTML("beforeend", pic(h[1]));
    });
    document.querySelectorAll("#kcCentres .kc-centre[data-centre]").forEach((t) => {
      const h = CENTRE[t.dataset.centre];
      if (h && !$(".kd-scene", t)) t.insertAdjacentHTML("afterbegin", scene(h[1], h[0]));
    });
    titles(document);
  }
  document.addEventListener("DOMContentLoaded", dress);
  const TILES = [["file", "Make a document", "Quotation, invoice, CV or letter", "pink"], ["image", "Create an image", "Posters, logos, photos", "coral"], ["site", "Build a website", "See it live as it's made", "green"], ["research", "Research a topic", "A report with sources", "blue"], ["study", "Learn something", "Step by step, with quizzes", "sun"], ["check", "Is this a scam?", "Paste a message or a link", "pink", "payphone"], ["letter", "Explain a letter", "What it says, what to do", "coral", "clipboard"]];
  function home(e, hi) {
    const h = $(".hello", e), sg = $(".sugg", e);
    if (!h || !sg) return;
    e.classList.add("kd-home");
    const plate = document.createElement("section");
    plate.className = "kd-plate";
    plate.innerHTML = '<img class="kd-mark" src="kc-mark-192.png" alt="" draggable="false">';
    e.insertBefore(plate, h);
    plate.appendChild(h);
    h.innerHTML = `<h1>${E(hi)}</h1><p class="kc-sub">${E(tr("What are we making today?"))}</p>`;
    sg.innerHTML = TILES.map(([k, t, s, w2, art]) => `<button type="button" class="kd-tile kd-card kd-w-${w2}" data-kcq="${k}"><b>${E(tr(t))}</b><span>${E(tr(s))}</span>${pic(art || k, k)}</button>`).join("");
    titles(sg);
    const d = days(14), w = week();
    if (w) sg.insertAdjacentHTML("afterend", `<button type="button" class="kd-week" data-kdopen><span class="kd-spark" aria-hidden="true">${d.map((x) => `<i style="height:${Math.max(8, Math.round(100 * x.n / Math.max(1, ...d.map((y) => y.n))))}%"${x.n ? "" : ' class="z"'}></i>`).join("")}</span><b>${num(w)}</b><span>${E(tr("Questions this week"))}</span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg></button>`);
    examples(e);
  }
  function examples(e) {
    const go = () => {
      if (e.isConnected && typeof kcExLoad === "function") kcExLoad().then((X) => {
        if (e.isConnected) X.strip(e);
      }).catch(() => {
      });
    };
    if (window.kcExamples) return kcExamples.strip(e);
    const later = () => window.requestIdleCallback ? requestIdleCallback(go, { timeout: 2500 }) : setTimeout(go, 900);
    document.readyState === "complete" ? later() : addEventListener("load", later, { once: true });
  }
  const pen = document.createElement("canvas").getContext("2d"), FREE = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
  function fit(b) {
    const room = b.clientWidth, t = b.textContent, key = room + t;
    if (!room || b.__fit === key) return;
    b.__fit = key;
    b.style.removeProperty("font-size");
    if (FREE.test(t)) return;
    const f = getComputedStyle(b), px = parseFloat(f.fontSize), gap = parseFloat(f.letterSpacing) || 0;
    pen.font = f.fontWeight + " " + f.fontSize + " " + f.fontFamily;
    const need = Math.max(...t.split(/[\s-]+/).map((w) => pen.measureText(w).width + gap * w.length));
    if (need > room) b.style.setProperty("font-size", Math.max(12, Math.floor(px * room / need * 20 - 1) / 20) + "px", "important");
  }
  const sizes = window.ResizeObserver ? new ResizeObserver((l) => requestAnimationFrame(() => l.forEach((x) => {
    if (x.target.isConnected) fit(x.target);
    else sizes.unobserve(x.target);
  }))) : null;
  const titles = (root) => {
    if (sizes) root.querySelectorAll(".kd-card > b").forEach((b) => sizes.observe(b));
  };
  const refit = () => document.querySelectorAll(".kd-card > b").forEach((b) => {
    b.__fit = "";
    fit(b);
  });
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener("loadingdone", refit);
  new MutationObserver(() => setTimeout(refit, 60)).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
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
  const BARS = [[".seg2", ".on", "float"], [".seg", ".on", "stretch"], [".ow-tabs", "[aria-selected=true]", "line"], [".ow-nav", "[aria-current]", "icon"]];
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("button");
    if (!b || still() || !b.animate) return;
    const k = BARS.find((x) => b.parentNode.matches(x[0]));
    if (!k) return;
    const seen = (x) => x.getClientRects().length && x.getBoundingClientRect().width, was = [...b.parentNode.children].find((x) => x.matches(k[1]) && seen(x));
    if (!was || was === b) return;
    const spot = (x) => {
      const r = x.getBoundingClientRect();
      if (k[2] === "line") return { left: r.left + 14, top: r.bottom - 6, width: r.width - 28, height: 3 };
      if (k[2] === "icon") {
        const c = innerWidth >= 900 ? r : x.querySelector("svg").getBoundingClientRect(), m = innerWidth >= 900 ? 0 : 1;
        return { left: c.left - m * 14, top: c.top - m * 4, width: c.width + m * 28, height: c.height + m * 8 };
      }
      return { left: r.left, top: r.top, width: r.width, height: r.height };
    };
    const a = spot(was), look = getComputedStyle(was, k[2] === "line" || k[2] === "icon" && innerWidth < 900 ? "::after" : null), bg = look.backgroundColor, sh = look.boxShadow, round = look.borderRadius;
    let n = 0;
    const next = () => {
      const bar = [b.parentNode, ...document.querySelectorAll(k[0])].find((x) => x.isConnected && seen(x) && [...x.children].some((y) => y.matches(k[1]) && seen(y) && (x !== b.parentNode || y !== was) && y.textContent !== was.textContent));
      if (!bar) {
        if (++n < 12) requestAnimationFrame(next);
        return;
      }
      const now = [...bar.children].find((x) => x.matches(k[1]) && seen(x)), host = k[2] === "line" && bar.closest("#kcPanel .bd") || bar, H = host.getBoundingClientRect(), z = spot(now);
      if (Math.abs(z.left - a.left) > (k[2] === "float" ? 170 : 2e3)) return;
      if (getComputedStyle(host).position === "static") host.style.position = "relative";
      const p = document.createElement("span"), at = (r) => ({ transform: `translate(${r.left - H.left - host.clientLeft + (host === bar ? bar.scrollLeft : 0)}px,${r.top - H.top - host.clientTop}px)`, width: r.width + "px" });
      host.querySelectorAll(":scope>.kd-pill").forEach((x) => x.remove());
      p.className = "kd-pill";
      p.setAttribute("aria-hidden", "true");
      p.style.cssText = `height:${z.height}px;background:${bg};box-shadow:${sh};border-radius:${round}`;
      host.appendChild(p);
      host.classList.add("kd-slide");
      const l = Math.min(a.left, z.left), both = { left: l, top: z.top, width: Math.max(a.left + a.width, z.left + z.width) - l }, near = (1 - 0.86) / 2 * both.width, m = k[2] === "float" || k[2] === "icon" ? p.animate([at(a), at(z)], { duration: 320, easing: k[2] === "icon" ? "cubic-bezier(.3,1.1,.5,1)" : "cubic-bezier(.3,1.28,.5,1)" }) : p.animate([Object.assign(at(a), { easing: "cubic-bezier(.4,0,.5,1)" }), Object.assign(at({ left: both.left + near * 0.3, top: z.top, width: both.width - near * 0.6 }), { offset: 0.42, easing: "cubic-bezier(.22,1.2,.36,1)" }), at(z)], { duration: k[2] === "line" ? 300 : 360 });
      m.onfinish = m.oncancel = () => {
        p.remove();
        if (!host.querySelector(":scope>.kd-pill")) host.classList.remove("kd-slide");
      };
    };
    setTimeout(next, 0);
  }, true);
  const spring = (x) => {
    x.classList.remove("kc-el");
    void x.offsetWidth;
    x.classList.add("kc-el");
    setTimeout(() => x.classList.remove("kc-el"), 700);
  };
  document.addEventListener("change", (e) => {
    const x = e.target;
    if (x.matches && x.matches("input[type=checkbox]:not(.tog)") && !still()) spring(x);
  }, true);
  document.addEventListener("click", (e) => {
    const x = e.target.closest && e.target.closest(".kc-sw");
    if (!x || still()) return;
    const was = x.getAttribute("aria-checked"), id = x.getAttribute("aria-labelledby");
    let n = 0;
    const t = setInterval(() => {
      const y = document.querySelector(`.kc-sw[aria-labelledby="${id}"]`);
      if (y && y.getAttribute("aria-checked") !== was) {
        clearInterval(t);
        spring(y);
      } else if (++n > 120) clearInterval(t);
    }, 50);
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
    $(".kd-body", el).innerHTML = `<section class="kd-plate"><canvas data-orb="${busy() ? "solving" : "breathing"}" data-size="72" width="72" height="72" aria-hidden="true"></canvas>
    <div class="hello"><h2>${any ? pop(num(w)) + " " + E(tr(w === 1 ? "question this week" : "questions this week")) : E(tr("Your work shows up here"))}</h2><p><span class="kd-live" role="status">${E(tr(busy() ? "KC is answering" : "KC is ready"))}</span></p></div></section>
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
  dress();
  window.kcDesign = { pic, scene, home, thinking, say, open, close, titles, wake: wakeOrbs };
})();
