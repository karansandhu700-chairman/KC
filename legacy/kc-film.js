(function() {
  "use strict";
  if (window.kcFilm) return;
  const W = 1080, H = 1350, M = 84, FOOT = 1130;
  const LOOKS = [["#2b5be0", "#5b86ff", "#ffffff"], ["#f0b942", "#ffdc8a", "#14110a"], ["#0f7444", "#1a9a5c", "#ffffff"], ["#ff704e", "#ff9a7d", "#14110a"], ["#15171c", "#363a45", "#f1eee6"], ["#ff8ba4", "#ffb9c7", "#14110a"]];
  const PICS = { notes: "binder", music: "boombox", food: "cake", film: "camcorder", camera: "camera", strategy: "chess", treasure: "chest", checklist: "clipboard", clock: "clock", compass: "compass", sport: "football", computer: "laptop", magnifier: "lens", megaphone: "megaphone", telephone: "payphone", plant: "plant", world: "postcards", radio: "radio", money: "register", books: "research", blackboard: "study", suitcase: "suitcase" };
  const S = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n);
  const NOSPACE = /[\u0e00-\u0eff\u1000-\u109f\u1780-\u17ff\u3040-\u30ff\u3400-\u9fff]/, DENSE = /[\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]/;
  const T = (x, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(x, ...a) : x;
  const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
  const ease = (x) => {
    x = Math.max(0, Math.min(1, x));
    return 1 - Math.pow(1 - x, 3);
  };
  function plan(d) {
    const list = (Array.isArray(d && d.scenes) ? d.scenes : []).map((s) => {
      s = s || {};
      const say = S(s.say || s.text, 700);
      return { say, head: S(s.head || s.title, 90), points: (Array.isArray(s.points) ? s.points : []).map((p) => S(p, 80)).filter(Boolean).slice(0, 3), number: S(s.number, 9), pic: PICS[S(s.pic, 20).toLowerCase()] || "" };
    }).filter((s) => s.say && (s.head || s.number)).slice(0, 14);
    const used = /* @__PURE__ */ new Set();
    let k = 0;
    list.forEach((s, i) => {
      if (used.has(s.pic)) s.pic = "";
      if (s.pic) used.add(s.pic);
      s.look = LOOKS[k++ % LOOKS.length];
      s.caps = phrases(s.say);
      s.len = seconds(s.say);
      s.last = i === list.length - 1;
    });
    const all = list.map((s) => s.head + " " + s.say).join(" "), lang = window.kcI18n && kcI18n.textLang(all.slice(0, 600)) || document.documentElement.lang || "en";
    return { title: S(d && d.title, 120), scenes: list, lang, rtl: /^(?:ar|fa|he|ur|ps|sd|ug|yi|ckb|dv)\b/.test(lang), total: list.reduce((n, s) => n + s.len, 0) };
  }
  function seconds(t) {
    return Math.max(3.2, t.length / (DENSE.test(t) ? 5.2 : 14) + 1.1);
  }
  function words(t) {
    if (!NOSPACE.test(t)) return t.split(" ").map((w, i) => i ? " " + w : w);
    try {
      return Array.from(new Intl.Segmenter(void 0, { granularity: "word" }).segment(t), (x) => x.segment);
    } catch (_) {
      return Array.from(t);
    }
  }
  function phrases(t) {
    const max = DENSE.test(t) ? 26 : 62, out = [], join = (a, b) => a + (NOSPACE.test(a.slice(-1)) || /[。！？，、]$/.test(a) ? "" : " ") + b;
    for (const line of t.replace(/([.!?…؟।]["”»']?) +|([。！？])/g, "$1$2\n").split("\n").map((x) => x.trim()).filter(Boolean)) {
      const parts = [];
      let cur = "";
      for (const p of line.replace(/([,;:،؛]) +|([，；：]|,(?=[\u3040-\u9fff]))/g, "$1$2\n").split("\n")) {
        if (cur && (cur + p).length > max) {
          parts.push(cur);
          cur = p;
        } else cur = cur ? join(cur, p) : p;
      }
      if (cur) parts.push(cur);
      for (const p of parts) {
        const n = Math.ceil(p.length / max);
        if (n < 2) {
          out.push(p);
          continue;
        }
        let c = "";
        const goal = p.length / n;
        for (const w of words(p)) {
          if (c && (c + w).length > goal * 1.12 && c.length > goal * 0.6) {
            out.push(c.trim());
            c = w;
          } else c += w;
        }
        if (c.trim()) out.push(c.trim());
      }
    }
    for (let i = out.length - 1; i > 0; i--) if (out[i].length < max * 0.24 && (out[i - 1] + out[i]).length < max * 1.25) {
      out[i - 1] = join(out[i - 1], out[i]);
      out.splice(i, 1);
    }
    return out.map((x) => x.trim()).filter(Boolean);
  }
  const HEADF = '"Bricolage Grotesque","Inter",system-ui,sans-serif', TEXTF = '"Inter",system-ui,sans-serif';
  const imgs = {};
  let markImg = null;
  function picture(n) {
    return imgs[n] || (imgs[n] = new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = "art/big/" + n + ".webp?v=1";
    }));
  }
  async function ready(f) {
    const t = f.scenes.map((s) => s.head + s.number + s.points.join("") + s.say).join("").slice(0, 3e3);
    try {
      if (document.fonts) await Promise.race([Promise.all([document.fonts.load('800 80px "Bricolage Grotesque"', t), document.fonts.load('600 40px "Inter"', t)]), new Promise((r) => setTimeout(r, 4e3))]);
    } catch (_) {
    }
    await Promise.all(f.scenes.map(async (s) => {
      if (s.pic) s.img = await picture(s.pic);
    }));
    if (!markImg) markImg = await new Promise((res) => {
      const i = new Image();
      i.onload = () => res(i);
      i.onerror = () => res(null);
      i.src = "kc-mark-192.png";
    });
  }
  function fit(g, t, w, h, size, min, font, lead) {
    const ws = words(t);
    g.save();
    for (; ; size -= 4) {
      g.font = font.replace("$", size);
      const L = [];
      let cur = "", ok = true;
      for (let x of ws) {
        if (g.measureText((cur + x).trim()).width <= w) {
          cur += x;
          continue;
        }
        if (cur.trim()) L.push(cur.trim());
        cur = x.replace(/^ /, "");
        if (g.measureText(cur).width > w) {
          ok = false;
          if (size - 4 < min) {
            let p = "";
            for (const c of Array.from(cur)) {
              if (p && g.measureText(p + c).width > w) {
                L.push(p);
                p = c;
              } else p += c;
            }
            cur = p;
          }
        }
      }
      if (cur.trim()) L.push(cur.trim());
      if (ok && L.length * size * lead <= h || size - 4 < min) {
        g.restore();
        return { size, lines: L, lh: size * lead, h: L.length * size * lead, font: font.replace("$", size) };
      }
    }
  }
  const tight = (g, t, size) => {
    if ("letterSpacing" in g) g.letterSpacing = /[^\u0000-\u024f\u1e00-\u1eff\u2000-\u206f]/.test(t) ? "0px" : (-size * 0.025).toFixed(1) + "px";
  };
  function place(g, f, s) {
    if (s.box) return s.box;
    const full = W - 2 * M, b = s.box = {}, few = !s.points.length && !s.number;
    tight(g, s.head, 100);
    b.pw = s.img ? few ? 640 : 480 : 0;
    const col = s.img && !few ? full - b.pw + 30 : full;
    b.head = fit(g, s.head || " ", full, few ? s.img ? 460 : 760 : 390, few ? 152 : 124, 60, "800 $px " + HEADF, /[\u0900-\u0fff\u1000-\u17ff]/.test(s.head) ? 1.2 : 1.06);
    if ("letterSpacing" in g) g.letterSpacing = "0px";
    let y = 150 + b.head.h + (few ? 0 : 52);
    if (s.number) {
      tight(g, s.number, 300);
      b.num = fit(g, s.number, s.img ? col + 60 : full, 320, 300, 110, "800 $px " + HEADF, 1);
      if ("letterSpacing" in g) g.letterSpacing = "0px";
      b.ny = y;
      y += b.num.h + 30;
    }
    let size = s.img ? 60 : 72;
    for (; ; size -= 4) {
      b.pts = [];
      let py = y;
      for (const p of s.points) {
        const x = fit(g, p, col - 56, 400, size, size, "600 $px " + TEXTF, 1.24);
        x.y = py;
        py += x.h + 32;
        b.pts.push(x);
      }
      if (py <= (s.last ? FOOT - 190 : FOOT - 10) || size <= 32) break;
    }
    b.caps = s.caps.map((c) => {
      const x = fit(g, c, full - 20, 130, 46, 30, "600 $px " + TEXTF, 1.28);
      if (x.lines.length > 1) for (let w = full * 0.5; w < full - 20; w += 36) {
        const y2 = fit(g, c, w, 130, x.size, x.size, "600 $px " + TEXTF, 1.28);
        if (y2.lines.length <= x.lines.length) return y2;
      }
      return x;
    });
    return b;
  }
  function lines(g, x, f, b, y, a) {
    g.font = b.font;
    b.lines.forEach((l, i) => {
      const k = a ? ease((a - i * 0.09) / 0.45) : 1;
      if (k <= 0) return;
      g.globalAlpha = k;
      g.fillText(l, x, y + b.lh * i + b.size * 0.86 + (1 - k) * 46);
    });
    g.globalAlpha = 1;
  }
  function scene(g, f, i, t, part, calm) {
    const s = f.scenes[i], [c1, c2, ink] = s.look, b = place(g, f, s), rtl = f.rtl, x0 = rtl ? W - M : M, late = calm ? 99 : t;
    g.fillStyle = c1;
    g.fillRect(0, 0, W, H);
    const r = g.createRadialGradient(rtl ? W * 0.16 : W * 0.84, H * 0.52, 0, rtl ? W * 0.16 : W * 0.84, H * 0.52, 900);
    r.addColorStop(0, c2);
    r.addColorStop(1, c1);
    g.fillStyle = r;
    g.fillRect(0, 0, W, H);
    g.direction = rtl ? "rtl" : "ltr";
    g.textAlign = rtl ? "right" : "left";
    g.textBaseline = "alphabetic";
    if (s.img) {
      const few = !s.points.length && !s.number, k = ease((late - 0.2) / 0.7), sc = Math.min(b.pw / s.img.width, (few ? 560 : 520) / s.img.height) * (0.9 + 0.1 * k), w = s.img.width * sc, h = s.img.height * sc, sway = calm ? 0 : Math.sin(t * 0.8) * 8;
      g.globalAlpha = Math.min(1, k * 1.4);
      g.imageSmoothingQuality = "high";
      g.drawImage(s.img, rtl ? M - 30 : W - M + 30 - w, FOOT - 10 - h + sway + (1 - k) * 60, w, h);
      g.globalAlpha = 1;
    }
    g.fillStyle = ink;
    if (s.head) {
      tight(g, s.head, b.head.size);
      lines(g, x0, f, b.head, 150, calm ? 0 : late - 0.12 || 1e-3);
    }
    if (b.num) {
      tight(g, s.number, b.num.size);
      const k = calm ? 1 : ease((late - 0.4) / 0.6);
      g.font = b.num.font;
      g.globalAlpha = k;
      g.fillText(b.num.lines[0], x0, b.ny + b.num.size * 0.82 + (1 - k) * 60);
      g.globalAlpha = 1;
    }
    if ("letterSpacing" in g) g.letterSpacing = "0px";
    b.pts.forEach((p, n2) => {
      const at2 = calm ? 0 : 0.7 + n2 * Math.max(0.5, s.len * 0.62 / b.pts.length), k = calm ? 1 : ease((late - at2) / 0.45);
      if (k <= 0) return;
      g.globalAlpha = k;
      const dx = (1 - k) * (rtl ? 40 : -40);
      g.beginPath();
      g.arc((rtl ? W - M - 13 : M + 13) + dx, p.y + p.size * 0.56, 11, 0, 7);
      g.fill();
      g.font = p.font;
      p.lines.forEach((l, j) => g.fillText(l, (rtl ? W - M - 54 : M + 54) + dx, p.y + p.lh * j + p.size * 0.88));
      g.globalAlpha = 1;
    });
    const sum = s.caps.reduce((n2, c) => n2 + c.length, 0);
    let at = Math.max(0, Math.min(0.9999, part)) * sum, n = 0;
    while (n < s.caps.length - 1 && at >= s.caps[n].length) {
      at -= s.caps[n].length;
      n++;
    }
    const cp = b.caps[n], bh = cp.h + 44, by = FOOT + 20 + (200 - bh) / 2;
    g.fillStyle = ink === "#ffffff" || ink === "#f1eee6" ? "rgba(10,11,14,.82)" : "rgba(20,17,10,.9)";
    const cw = Math.min(W - 2 * M + 40, Math.max(...cp.lines.map((l) => {
      g.font = cp.font;
      return g.measureText(l).width;
    })) + 72);
    g.beginPath();
    if (g.roundRect) g.roundRect((W - cw) / 2, by, cw, bh, 28);
    else g.rect((W - cw) / 2, by, cw, bh);
    g.fill();
    g.fillStyle = "#fff";
    g.textAlign = "center";
    g.font = cp.font;
    cp.lines.forEach((l, j) => g.fillText(l, W / 2, by + 22 + cp.lh * j + cp.size * 0.96));
    if (s.last && markImg && !s.img) {
      const k = calm ? 1 : ease((late - s.len * 0.6) / 0.5), y = FOOT - 140, say = T("Made with KC");
      g.globalAlpha = k;
      g.fillStyle = "#121317";
      g.beginPath();
      if (g.roundRect) g.roundRect(rtl ? W - M - 112 : M, y, 112, 112, 28);
      else g.rect(rtl ? W - M - 112 : M, y, 112, 112);
      g.fill();
      g.drawImage(markImg, (rtl ? W - M - 112 : M) + 16, y + 16, 80, 80);
      g.fillStyle = ink;
      g.textAlign = rtl ? "right" : "left";
      g.font = "600 44px " + TEXTF;
      g.fillText(say, rtl ? W - M - 140 : M + 140, y + 72);
      g.globalAlpha = 1;
    }
  }
  function frame(g, f, i, t, part, total) {
    const calm = still();
    g.save();
    g.scale(g.canvas.width / W, g.canvas.height / H);
    const k = i && t < 0.55 && !calm ? ease(t / 0.55) : 1;
    if (k < 1) {
      scene(g, f, i - 1, 99, 1, true);
      g.fillStyle = "rgba(0,0,0," + (0.35 * k).toFixed(3) + ")";
      g.fillRect(0, 0, W, H);
      g.beginPath();
      g.save();
      g.translate(0, H * (1 - k));
      if (g.roundRect) g.roundRect(0, 0, W, H + 80, [56 * (1 - k) + 0.01, 56 * (1 - k) + 0.01, 0, 0]);
      else g.rect(0, 0, W, H);
      g.clip();
      scene(g, f, i, t, part, false);
      g.restore();
    } else scene(g, f, i, t, part, calm);
    const n = f.scenes.length, gap = 10, w = (W - 2 * M - gap * (n - 1)) / n, ink = f.scenes[k < 0.5 && i ? i - 1 : i].look[2];
    for (let j = 0; j < n; j++) {
      const x = f.rtl ? W - M - w - j * (w + gap) : M + j * (w + gap), full = j < i ? 1 : j > i ? 0 : Math.min(1, part);
      g.fillStyle = ink;
      g.globalAlpha = 0.28;
      bar(g, x, 64, w);
      g.globalAlpha = 1;
      if (full > 0) bar(g, f.rtl ? x + w * (1 - full) : x, 64, w * full);
    }
    g.restore();
  }
  function bar(g, x, y, w) {
    g.beginPath();
    if (g.roundRect) g.roundRect(x, y, Math.max(w, 1), 8, 4);
    else g.rect(x, y, Math.max(w, 1), 8);
    g.fill();
  }
  const clock = (s) => {
    s = Math.round(s);
    return Math.floor(s / 60) + ":" + String(s % 60).padStart(2, "0");
  };
  const PLAY = '<path d="M8 5.500v13l10.500-6.500z" fill="currentColor"/>', HOLD = '<path d="M8 6v12M16 6v12"/>', ICON = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const TYPES = ["video/mp4;codecs=avc1.42E028", "video/mp4;codecs=avc1", "video/mp4", "video/webm;codecs=vp9", "video/webm;codecs=vp8", "video/webm"];
  const typeOf = () => {
    try {
      return window.MediaRecorder && HTMLCanvasElement.prototype.captureStream && TYPES.find((t) => MediaRecorder.isTypeSupported(t)) || "";
    } catch (_) {
      return "";
    }
  };
  function voice(f) {
    if (!window.speechSynthesis || typeof window.say !== "function") return false;
    const base = (x) => x.replace("_", "-").split("-")[0].toLowerCase(), vs = speechSynthesis.getVoices();
    return !vs.length || vs.some((v) => base(v.lang) === base(f.lang));
  }
  function draw(d, box, st, h) {
    const T2 = h.T, E = h.E;
    if (!st.f) {
      st.f = plan(d);
      st.i = 0;
      st.t = 0;
      st.run = 0;
      st.k = 1;
    }
    const f = st.f;
    if (f.scenes.length < 2) return false;
    st.el = box;
    st.h = h;
    if (st.on) stop(st);
    box.innerHTML = `<h4><span dir="auto">${E(f.title || T2("Video"))}</span><small data-noi18n dir="ltr">${clock(f.total)}</small></h4><div class="kcf"><canvas width="${W}" height="${H}" role="img" aria-label="${E(f.title || T2("Video"))}"></canvas><button type="button" class="kcf-go" data-kcc="vplay"></button></div><div class="kcc-row"><button type="button" class="btn" data-kcc="vplay"></button>${typeOf() ? `<button type="button" class="btn ghost" data-kcc="vsave"></button>` : ""}</div><p class="kcc-help kcf-note" role="status"></p>`;
    st.g = box.querySelector("canvas").getContext("2d", { alpha: false });
    show(st);
    ready(f).then(() => {
      f.scenes.forEach((s) => {
        s.box = null;
      });
      if (!st.on) still0(st);
    });
    still0(st);
    return true;
  }
  function still0(st) {
    const s = st.f.scenes[st.i];
    frame(st.g, st.f, st.i, s.len * 0.98, st.i || st.t ? 0.4 : 0);
  }
  function show(st) {
    const T2 = st.h.T, E = st.h.E, b = st.el, w = T2(st.on ? "Pause" : st.end ? "Watch again" : "Watch video");
    b.querySelectorAll('[data-kcc="vplay"]').forEach((x, i) => {
      if (i) {
        x.innerHTML = ICON(st.on ? HOLD : PLAY) + `<span>${E(w)}</span>`;
      } else {
        x.innerHTML = st.on ? "" : ICON(PLAY);
        x.setAttribute("aria-label", w);
        x.classList.toggle("on", !!st.on);
      }
    });
    const v = b.querySelector('[data-kcc="vsave"]'), n = b.querySelector(".kcf-note");
    if (v) v.textContent = st.rec != null ? T2("Stop") + " \xB7 " + st.rec + "%" : T2("Save video");
    n.textContent = st.rec != null ? T2("Keep KC open until the video is ready.") : st.file ? T2("Your video is ready. Tap Save video.") : v ? T2("The saved video shows the words on the screen. It has no voice.") : "";
  }
  function stop(st) {
    if (st.on && window.speechSynthesis) speechSynthesis.cancel();
    st.on = false;
    st.run++;
    show(st);
  }
  function play(st) {
    const f = st.f, run = ++st.run;
    let talk = voice(f);
    st.on = true;
    st.end = false;
    show(st);
    try {
      st.el.querySelector(".kcf").scrollIntoView({ block: "nearest", behavior: still() ? "auto" : "smooth" });
    } catch (_) {
    }
    const go = () => {
      if (run !== st.run) return;
      const s = f.scenes[st.i];
      let done = !talk, t0 = performance.now(), next = 0;
      st.t = 0;
      if (talk) {
        const ok = window.say(s.say, (err) => {
          if (run !== st.run || done) return;
          if (err && !/cancel|interrupt/.test(err) && window.say.n === mine) {
            talk = false;
            done = true;
            return;
          }
          if (err || window.say.n !== mine) {
            st.on = false;
            st.run++;
            return st.el.isConnected ? (show(st), still0(st)) : 0;
          }
          const took = (performance.now() - t0) / 1e3;
          if (took > 1) st.k = Math.max(0.55, Math.min(1.9, took / s.len));
          done = true;
          next = performance.now() + 260;
        }), mine = window.say.n;
        if (!ok) done = true;
      }
      const tick = () => {
        if (run !== st.run) return;
        if (!st.el.isConnected) return stop(st);
        const now = performance.now(), t = (now - t0) / 1e3, len = s.len * (talk ? st.k : 1);
        st.t = t;
        if (talk && !done && t > len + 3 && !speechSynthesis.speaking) {
          talk = false;
          done = true;
        }
        frame(st.g, f, st.i, t, Math.min(done && talk ? 1 : 0.985, t / len));
        if (done && (next ? now >= next : t >= s.len)) {
          if (st.i + 1 < f.scenes.length) {
            st.i++;
            return go();
          }
          st.on = false;
          st.end = true;
          st.run++;
          st.i = 0;
          st.t = 0;
          show(st);
          return still0(st);
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    ready(f).then(go);
  }
  async function save(st) {
    const T2 = st.h.T;
    if (st.rec != null) {
      st.quit = true;
      return;
    }
    const name = st.f.title.replace(/[^\p{L}\p{N} -]/gu, "").trim().slice(0, 60) || "KC video";
    if (st.file) return window.saveBlob(new Uint8Array(await st.file.arrayBuffer()), name + (/mp4/.test(st.file.type) ? ".mp4" : ".webm"), st.file.type);
    if (st.on) stop(st);
    const f = st.f, type = typeOf(), small = (navigator.deviceMemory || 4) <= 2;
    st.rec = 0;
    st.quit = false;
    show(st);
    let lock = null;
    try {
      await ready(f);
      try {
        lock = navigator.wakeLock && await navigator.wakeLock.request("screen");
      } catch (_) {
      }
      const c = document.createElement("canvas");
      c.width = small ? 720 : W;
      c.height = small ? 900 : H;
      const g = c.getContext("2d", { alpha: false }), parts = [];
      f.scenes.forEach((s) => {
        s.box = null;
      });
      frame(g, f, 0, 0, 0);
      const flow = c.captureStream(30), r = new MediaRecorder(flow, { mimeType: type, videoBitsPerSecond: small ? 12e5 : 2e6 }), over = new Promise((ok, no) => {
        r.onstop = ok;
        r.onerror = (e) => no(e.error || new Error("record"));
      });
      r.ondataavailable = (e) => {
        if (e.data && e.data.size) parts.push(e.data);
      };
      r.start(1e3);
      let i = 0, t = 0, sum = 0, last = performance.now();
      const tail = 0.9;
      const away = () => {
        if (r.state === "recording" && document.hidden) r.pause();
        else if (r.state === "paused" && !document.hidden) {
          last = performance.now();
          r.resume();
        }
      };
      document.addEventListener("visibilitychange", away);
      await new Promise((ok) => {
        const tick = () => {
          if (st.quit || r.state === "inactive") return ok();
          const now = performance.now();
          if (r.state === "recording") t += Math.min(0.25, (now - last) / 1e3);
          last = now;
          const s = f.scenes[i], len = s.len + (s.last ? tail : 0);
          if (t >= len) {
            if (s.last) return ok();
            sum += s.len;
            t -= len;
            i++;
          }
          const q = f.scenes[i];
          frame(g, f, i, t, Math.min(0.999, t / q.len));
          const p = Math.min(99, Math.floor(100 * (sum + t) / (f.total + tail)));
          if (p !== st.rec) {
            st.rec = p;
            if (st.el.isConnected) show(st);
            else st.quit = true;
          }
          requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      });
      document.removeEventListener("visibilitychange", away);
      if (r.state !== "inactive") r.stop();
      await over;
      flow.getTracks().forEach((x) => x.stop());
      if (!st.quit) {
        st.file = new Blob(parts, { type: type.split(";")[0] });
        if (st.file.size < 2e3) {
          st.file = null;
          throw new Error("empty");
        }
      }
    } catch (e) {
      if (window.toast) toast(T2("Couldn't save. Try again."));
    }
    try {
      if (lock) lock.release();
    } catch (_) {
    }
    f.scenes.forEach((s) => {
      s.box = null;
    });
    st.rec = null;
    if (!st.el.isConnected) return;
    show(st);
    still0(st);
    let share = false;
    try {
      share = !!(st.file && navigator.canShare && navigator.canShare({ files: [new File([st.file], "v", { type: st.file.type })] }));
    } catch (_) {
    }
    if (st.file && !share) save(st);
  }
  const css = document.createElement("style");
  css.textContent = `.kcc.kcc-film{max-width:min(560px,max(292px,calc((100dvh - 330px)*.8 + 32px)))}.kcf{position:relative;margin:0 0 4px;border-radius:12px;overflow:hidden;background:#15171c;line-height:0}.kcf canvas{display:block;width:100%;height:auto;aspect-ratio:4/5}.kcf-go{position:absolute;inset:0;display:grid;place-items:center;width:100%;padding:0;border:0;background:transparent;color:#fff;cursor:pointer}.kcc .kcf-go svg{width:72px;height:72px;padding:18px;box-sizing:border-box;border-radius:50%;background:rgba(10,11,14,.78)}.kcf-go:focus-visible{outline:3px solid var(--kd-bar,#cba74e);outline-offset:-3px}.kcc-film .btn{display:inline-flex;align-items:center;gap:8px}.kcc p.kcf-note:last-child{margin:12px 0 0;font-size:14px}.kcf-note:empty{display:none}`;
  document.head.appendChild(css);
  window.kcFilm = { draw, click: (a, st) => {
    if (a === "vplay") return st.on ? (stop(st), still0(st)) : st.rec != null ? 0 : play(st);
    if (a === "vsave") return void save(st);
  }, words: Object.keys(PICS), _: { plan, phrases, frame, ready, seconds } };
})();
