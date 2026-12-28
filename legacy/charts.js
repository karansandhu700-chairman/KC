(function() {
  "use strict";
  if (window.__kcCharts) return;
  window.__kcCharts = true;
  const tr = (s) => {
    try {
      return window.kcI18n ? window.kcI18n.t(s) : s;
    } catch (_) {
      return s;
    }
  };
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const LIGHT = ["#257de0", "#f47230", "#00b894", "#f2a600", "#ee7fac", "#008a17", "#6a4ce2", "#ec4647"], DARK = ["#338ced", "#e76624", "#00a888", "#d28e05", "#e24d8b", "#0aac23", "#9887ef", "#eb6263"];
  const RULE = `CHARTS: When the user asks for a chart or graph, or when a chart clearly helps explain numbers (for example data from a file they attached), include exactly one fenced code block with the language "chart" containing only JSON like:
{"type":"bar","title":"Monthly sales 2026","labels":["Jan","Feb","Mar"],"series":[{"name":"Sales","values":[120,180,150]}],"unit":"\u20AC"}
type is "bar", "line" or "pie" (pie uses only the first series). Use "bar" to compare, "line" for change over time, "pie" only for parts of one whole. unit is a currency sign, "%" or a short word such as "kg". Up to 12 labels and 4 series. values must be plain numbers computed from the user's data; never invent data. Put a one-line takeaway in your text, outside the block. KC draws the chart itself.`;
  (window.kcExtraRules = window.kcExtraRules || []).push((c) => {
    const u = c && [...c.msgs || []].reverse().find((m) => m.role === "user");
    return !u || /\p{Nd}|chart|graph|plot|diagram/iu.test(u.content || "") || (u.att || []).length || window.KCTools && KCTools.wantsChart && KCTools.wantsChart(u.content || "") ? RULE : "";
  });
  const css = document.createElement("style");
  css.textContent = `.kcChart{position:relative;border:1px solid var(--kd-line,#ddd);border-radius:18px;padding:18px 16px 14px;margin:10px 0;background:var(--kd-plate,#fff);color:var(--kd-text,#17161a);${DARK.map((c, i) => `--k${i}:${c}`).join(";")};--kg:var(--kd-line,#282b31);--km:var(--kd-soft,#a9a392)}
html[data-light] .kcChart{${LIGHT.map((c, i) => `--k${i}:${c}`).join(";")}}
.kcChart h4{margin:0 0 14px;font-size:17px;font-weight:600;line-height:1.3}
.kcChart svg{display:block;width:100%!important;height:auto!important;max-width:560px;stroke:none;fill:currentColor;overflow:visible;direction:ltr;touch-action:pan-y}
.kcChart svg text{stroke:none;font-variant-numeric:tabular-nums;unicode-bidi:plaintext}
.kcChart .lg{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:12px;font-size:14px}.kcChart .lg.rows{display:grid;gap:0;margin-top:6px}
.kcChart .lg span{display:flex;align-items:center;gap:8px}.kcChart .lg.rows span{padding:8px 0;border-bottom:1px solid var(--kg)}.kcChart .lg.rows b{margin-inline-start:auto;font-weight:600;font-variant-numeric:tabular-nums}
.kcChart .lg i{flex:none;width:12px;height:12px;border-radius:4px}
.kcChart .ca{display:flex;flex-wrap:wrap;gap:8px;margin-top:16px}
html:root body .kcChart .ca button{min-height:44px;border:1px solid var(--kd-rule,#ccc);border-radius:999px;padding:0 16px;font:inherit;font-size:15px;background:none;color:inherit;cursor:pointer}
.kcChart .tb{overflow-x:auto}html:root body .msg.ai .b .kcChart table{display:table;width:100%;border-collapse:collapse;margin:12px 0 0;font-size:14px}
html:root body .msg.ai .b .kcChart :is(td,th){padding:8px 0 8px 14px;text-align:right}html:root body .msg.ai .b .kcChart :is(td,th):first-child{padding-left:0;text-align:start}
.kcChart .tip{position:absolute;z-index:2;pointer-events:none;max-width:200px;padding:8px 12px;border-radius:10px;background:var(--kd-text,#17161a);color:var(--kd-plate,#fff);font-size:13px;line-height:1.4}.kcChart .tip b{display:block;font-weight:600}
@media (prefers-reduced-motion:no-preference){.kcChart .g{animation:kcGrow .5s var(--kd-ease,ease-out) both;transform-origin:var(--o,50% 100%);transform-box:fill-box}@keyframes kcGrow{from{transform:var(--f,scaleY(0))}}}`;
  document.head.appendChild(css);
  const LG = () => window.kcI18n && kcI18n.lang || void 0, RTL = () => document.documentElement.dir === "rtl";
  function num(v, short) {
    try {
      return v.toLocaleString(LG(), short && Math.abs(v) >= 1e4 ? { notation: "compact", maximumFractionDigits: 1 } : { maximumFractionDigits: Math.abs(v) >= 1e3 ? 0 : 2 });
    } catch (_) {
      return String(Math.round(v * 100) / 100);
    }
  }
  function fmt(v, unit, short) {
    const s = num(v, short);
    return !unit ? s : /^\p{Sc}$/u.test(unit) ? v < 0 ? "-" + unit + num(-v, short) : unit + s : unit === "%" ? s + "%" : s + " " + unit;
  }
  function stepFor(x) {
    if (!(x > 0)) return 1;
    const p = Math.pow(10, Math.floor(Math.log10(x))), n = x / p;
    return ([1, 2, 2.5, 5, 10].find((k) => n <= k + 1e-9) || 10) * p;
  }
  const wide = (s, z) => [...String(s)].reduce((n, c) => n + (/[\u1100-\u11ff\u2e80-\ud7ff\uf900-\ufaff\uff00-\uffef]/.test(c) ? 1 : /[ilj.,' ]/.test(c) ? 0.3 : /[A-ZmwMW]/.test(c) ? 0.74 : 0.56), 0) * z;
  function wrap(s, w, z, most) {
    const out = [""];
    for (const x of String(s).split(/\s+/)) {
      const l = out[out.length - 1], t = l ? l + " " + x : x;
      if (l && wide(t, z) > w) out.push(x);
      else out[out.length - 1] = t;
    }
    if (out.length > most) {
      out.length = most;
      out[most - 1] = out[most - 1].replace(/.$/, "") + "\u2026";
    }
    return out;
  }
  function validate(d) {
    if (!d || typeof d !== "object") throw 0;
    const type = ["bar", "line", "pie"].includes(d.type) ? d.type : "bar";
    const labels = (Array.isArray(d.labels) ? d.labels : []).slice(0, 12).map(String);
    const series = (Array.isArray(d.series) ? d.series : []).slice(0, 4).map((s, i) => ({ name: String(s && s.name || "Series " + (i + 1)), values: labels.map((_, j) => {
      const v = Number(s && s.values && s.values[j]);
      return isFinite(v) ? v : 0;
    }) }));
    if (!labels.length || !series.length) throw 0;
    return { type, title: String(d.title || ""), labels, series, unit: String(d.unit || "").trim().slice(0, 12) };
  }
  function parts(d) {
    const all = d.labels.map((l, i) => ({ l, v: Math.max(0, d.series[0].values[i]) }));
    if (all.length <= 8) return all;
    const big = all.slice().sort((a, b) => b.v - a.v).slice(0, 7), rest = all.filter((x) => !big.includes(x));
    return all.filter((x) => big.includes(x)).concat({ l: tr("Other"), v: rest.reduce((n, x) => n + x.v, 0) });
  }
  function draw(d, png) {
    const W = 360, C = (i) => png ? LIGHT[i % 8] : `var(--k${i % 8})`, INK = png ? "#17161a" : "currentColor", SOFT = png ? "#65625a" : "var(--km)", GRID = png ? "#e4e1d9" : "var(--kg)", BASE = png ? "#fff" : "var(--kd-plate,#fff)", k = d.series.length, n = d.labels.length, r1 = (x) => Math.round(x * 10) / 10;
    const text = (x, y2, s, o = {}) => `<text x="${r1(x)}" y="${r1(y2)}" font-size="${o.z || 12}" fill="${o.f || SOFT}"${o.a ? ` text-anchor="${o.a}"` : ""}${o.b ? ' font-weight="600"' : ""}>${E(s)}</text>`, hit = (i, x, y2, w, h) => `<rect data-i="${i}" x="${r1(x)}" y="${r1(y2)}" width="${r1(w)}" height="${r1(h)}" fill="transparent"/>`;
    const grow = (o, f, i) => png ? "" : ` class="g" style="--o:${o};--f:${f};animation-delay:${Math.min(i * 35, 280)}ms"`;
    let g = "", H = 0;
    if (d.type === "pie") {
      const p = parts(d), tot = p.reduce((a, x) => a + x.v, 0) || 1, cx = W / 2, r = 92, q = 56;
      H = 2 * r + 8;
      let a0 = -Math.PI / 2;
      const cy = r + 4;
      p.forEach((x, i) => {
        if (!x.v) return;
        const a1 = a0 + x.v / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, at = (R, a) => r1(cx + R * Math.cos(a)) + "," + r1(cy + R * Math.sin(a));
        g += x.v === tot ? `<circle data-i="${i}" cx="${cx}" cy="${cy}" r="${(r + q) / 2}" fill="none" stroke="${C(i)}" stroke-width="${r - q}"/>` : `<path data-i="${i}" d="M${at(r, a0)}A${r},${r} 0 ${big} 1 ${at(r, a1)}L${at(q, a1)}A${q},${q} 0 ${big} 0 ${at(q, a0)}Z" fill="${C(i)}" stroke="${BASE}" stroke-width="2.5"/>`;
        a0 = a1;
      });
      return { g, W, H };
    }
    const all = d.series.flatMap((s) => s.values), slot = (W - 44) / n;
    if (d.type === "bar" && Math.min(...all) >= 0 && d.labels.some((l) => wide(l, 12) > slot - 6)) {
      const mx = Math.max(...all) || 1, flip = RTL() && !png, X = (x, w) => flip ? W - x - w : x, bh = k > 1 ? 15 : 16;
      let y2 = 0;
      d.labels.forEach((l, i) => {
        const L2 = wrap(l, W - 4, 14, 2), y0 = y2;
        L2.forEach((t) => {
          y2 += 18;
          g += text(flip ? W : 0, y2 - 4, t, { z: 14, f: INK, a: flip ? "end" : "start" });
        });
        y2 += 3;
        d.series.forEach((s, si) => {
          const v = s.values[i], say = fmt(v, d.unit), room = W - wide(say, 14) - 10, w = Math.max(3, v / mx * room), c = Math.min(4, w / 2);
          g += `<path${grow(flip ? "100% 50%" : "0 50%", "scaleX(0)", i)} d="${flip ? `M${W},${y2}h${-(w - c)}q${-c},0 ${-c},${c}v${bh - 2 * c}q0,${c} ${c},${c}h${w - c}z` : `M0,${y2}h${r1(w - c)}q${c},0 ${c},${c}v${bh - 2 * c}q0,${c} ${-c},${c}h${-r1(w - c)}z`}" fill="${C(si)}"/>` + text(flip ? W - w - 7 : w + 7, y2 + bh - 3, say, { z: 14, f: INK, b: 1, a: flip ? "end" : "start" });
          y2 += bh + 3;
        });
        g += hit(i, 0, y0, W, y2 - y0);
        y2 += 12;
      });
      return { g, W, H: y2 - 10 };
    }
    const top = Math.max(...all), low = Math.min(...all), says = d.type === "bar" && k === 1 && n <= 8 && low >= 0 && d.labels.every((l, i) => wide(fmt(all[i], d.unit, 1), 13) < slot + 2), zero = d.type === "bar" || low <= 0 || low < top * 0.6;
    const lo0 = zero ? Math.min(0, low) : low, st = stepFor((Math.max(top, zero ? 0 : top) - lo0) / 4 || Math.abs(top) / 4), lo = Math.floor(lo0 / st + 1e-9) * st, hi = says ? top || 1 : Math.max(lo + st, Math.ceil(Math.max(top, zero ? 0 : top) / st - 1e-9) * st);
    const ticks = [];
    for (let v = lo; v <= hi + st / 1e6; v += st) ticks.push(Math.round(v / st) * st);
    const L = says ? 0 : Math.max(...ticks.map((v) => wide(fmt(v, d.unit, 1), 12))) + 10, T = says ? 20 : 8, ph = 190, pw = W - L - 2, y = (v) => T + ph - (v - lo) / (hi - lo) * ph, step = pw / n;
    H = T + ph + 24;
    if (!says) ticks.forEach((v) => {
      g += `<line x1="${r1(L)}" x2="${W}" y1="${r1(y(v))}" y2="${r1(y(v))}" stroke="${GRID}" stroke-width="1"/>` + text(L - 8, y(v) + 4, fmt(v, d.unit, 1), { a: "end" });
    });
    if (says || lo < 0) g += `<line x1="${r1(L)}" x2="${W}" y1="${r1(y(0))}" y2="${r1(y(0))}" stroke="${SOFT}" stroke-width="1"/>`;
    const every = Math.max(1, Math.ceil(Math.max(...d.labels.map((l) => Math.min(90, wide(l, 12)))) / (step - 4)));
    d.labels.forEach((l, i) => {
      if (i % every && !(every > 1 && i === n - 1 && i % every > every / 2)) return;
      const x = L + step * (i + 0.5), w = wide(l, 12), a = x + w / 2 > W ? "end" : x - w / 2 < L - 6 ? "start" : "middle";
      g += text(a === "end" ? W : a === "start" ? Math.max(0, x - step / 2) : x, T + ph + 19, wrap(l, 90, 12, 1)[0], { a });
    });
    if (d.type === "bar") {
      const bw = Math.min(46, (step * 0.76 - (k - 1) * 2) / k), all2 = bw * k + (k - 1) * 2;
      d.series.forEach((s, si) => s.values.forEach((v, i) => {
        const x = L + step * (i + 0.5) - all2 / 2 + si * (bw + 2), h = Math.max(v ? 1.5 : 0, Math.abs(y(v) - y(0))), c = Math.min(4, bw / 2, h), up = v >= 0, b = y(0);
        g += `<path${grow(up ? "50% 100%" : "50% 0", "scaleY(0)", i)} d="M${r1(x)},${r1(b)}v${r1(up ? -(h - c) : h - c)}q0,${up ? -c : c} ${c},${up ? -c : c}h${r1(bw - 2 * c)}q${c},0 ${c},${up ? c : -c}v${r1(up ? h - c : -(h - c))}z" fill="${C(si)}"/>`;
        if (says) g += text(x + bw / 2, y(v) - 7, fmt(v, d.unit, 1), { z: 13, f: INK, b: 1, a: "middle" });
      }));
    } else d.series.forEach((s, si) => {
      const P = s.values.map((v, i) => [r1(L + step * (i + 0.5)), r1(y(v))]);
      g += `<polyline points="${P.map((p) => p.join(",")).join(" ")}" fill="none" stroke="${C(si)}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`;
      P.forEach((p, i) => {
        if (n <= 8 || i === n - 1) g += `<circle cx="${p[0]}" cy="${p[1]}" r="4.5" fill="${C(si)}" stroke="${BASE}" stroke-width="2"/>`;
      });
      if (k === 1) {
        const p = P[n - 1], up = p[1] > T + 22;
        g += text(Math.min(W, p[0] + 6), up ? p[1] - 12 : p[1] + 22, fmt(s.values[n - 1], d.unit, 1), { z: 13, f: INK, b: 1, a: "end" });
      }
    });
    d.labels.forEach((l, i) => {
      g += hit(i, L + step * i, T, step, ph + 24);
    });
    return { g, W, H };
  }
  const names = (d) => d.type === "pie" ? parts(d).map((x) => x.l) : d.series.length > 1 ? d.series.map((s) => s.name) : [];
  const about = (d) => (d.title || tr("Chart")) + ": " + (d.type === "pie" ? parts(d).map((x) => x.l + " " + fmt(x.v, d.unit)) : d.labels.map((l, i) => l + " " + d.series.map((s) => fmt(s.values[i], d.unit)).join(", "))).join("; ");
  function svgFor(d) {
    const x = draw(d, false);
    return `<svg viewBox="0 0 ${x.W} ${Math.ceil(x.H)}" style="max-width:${Math.round(x.W * 1.12)}px" role="img" aria-label="${E(about(d))}">${x.g}</svg>`;
  }
  function legend(d) {
    const p = d.type === "pie" && parts(d), tot = p && p.reduce((a, x) => a + x.v, 0) || 1, N = names(d);
    return N.length ? `<div class="lg${p ? " rows" : ""}">${N.map((l, i) => `<span><i style="background:var(--k${i})"></i>${E(l)}${p ? `<b>${E(fmt(p[i].v, d.unit))}${d.unit === "%" ? "" : " (" + Math.round(p[i].v / tot * 100) + "%)"}</b>` : ""}</span>`).join("")}</div>` : "";
  }
  function tableFor(d) {
    return `<table><thead><tr><th></th>${d.series.map((s) => `<th>${E(s.name)}</th>`).join("")}</tr></thead><tbody>${d.labels.map((l, i) => `<tr><td>${E(l)}</td>${d.series.map((s) => `<td>${E(fmt(s.values[i], d.unit))}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
  }
  function pngSvg(d) {
    const x = draw(d, true), P = 24, p = d.type === "pie" && parts(d), head = d.title ? wrap(d.title, x.W, 18, 3) : [];
    let y = P, g = "";
    head.forEach((l) => {
      y += 22;
      g += `<text x="${P}" y="${y - 5}" font-size="18" font-weight="700" fill="#17161a">${E(l)}</text>`;
    });
    if (head.length) y += 12;
    g += `<g transform="translate(${P},${y})">${x.g}</g>`;
    y += x.H + 8;
    let lx = P;
    const N = names(d);
    if (N.length) y += 16;
    N.forEach((l, i) => {
      const s = p ? l + "  " + fmt(p[i].v, d.unit) : l, w = wide(s, 13) + 34;
      if (lx > P && lx + w > x.W + P) {
        lx = P;
        y += 22;
      }
      g += `<rect x="${lx}" y="${y - 10}" width="11" height="11" rx="3" fill="${LIGHT[i % 8]}"/><text x="${lx + 17}" y="${y}" font-size="13" fill="#17161a">${E(s)}</text>`;
      lx += w;
    });
    const W = x.W + 2 * P, H = Math.ceil(y + P);
    return { W, H, svg: `<svg xmlns="http://www.w3.org/2000/svg" width="${W * 3}" height="${H * 3}" viewBox="0 0 ${W} ${H}" font-family="Inter,Helvetica,Arial,sans-serif"><rect width="100%" height="100%" fill="#fff"/>${g}</svg>` };
  }
  function savePng(d) {
    const s = pngSvg(d), url = URL.createObjectURL(new Blob([s.svg], { type: "image/svg+xml" }));
    const img = new Image();
    img.onload = () => {
      const c = document.createElement("canvas");
      c.width = s.W * 3;
      c.height = s.H * 3;
      c.getContext("2d").drawImage(img, 0, 0);
      URL.revokeObjectURL(url);
      c.toBlob((b) => {
        const a = document.createElement("a"), u = URL.createObjectURL(b);
        a.href = u;
        a.download = ((d.title || "").replace(/[^\p{L}\p{M}\p{N}\- ]+/gu, "").trim().slice(0, 60) || "chart") + ".png";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(u), 4e3);
      }, "image/png");
    };
    img.src = url;
  }
  function upgrade(code) {
    const pre = code.closest("pre");
    if (!pre || pre.dataset.kcChart) return;
    let d;
    try {
      d = validate(JSON.parse(code.textContent));
    } catch (_) {
      return;
    }
    pre.dataset.kcChart = "1";
    const box = document.createElement("div");
    box.className = "kcChart";
    box.innerHTML = (d.title ? `<h4>${E(d.title)}</h4>` : "") + svgFor(d) + legend(d) + `<div class="ca"><button type="button" data-c="table" aria-expanded="false">${E(tr("Table"))}</button><button type="button" data-c="png">${E(tr("Save image"))}</button></div><div class="tb" hidden>${tableFor(d)}</div>`;
    box.addEventListener("click", (e) => {
      const b = e.target.closest("[data-c]");
      if (!b) return;
      if (b.dataset.c === "table") {
        const t = box.querySelector(".tb");
        t.hidden = !t.hidden;
        b.setAttribute("aria-expanded", String(!t.hidden));
      } else savePng(d);
    });
    const svg = box.querySelector("svg"), tip = document.createElement("div");
    tip.className = "tip";
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");
    box.append(tip);
    const show = (e) => {
      const h = e.target.closest && e.target.closest("[data-i]");
      if (!h) {
        tip.hidden = true;
        return;
      }
      const i = +h.dataset.i, p = d.type === "pie" && parts(d)[i];
      tip.innerHTML = `<b>${E(p ? p.l : d.labels[i])}</b>${p ? E(fmt(p.v, d.unit)) : d.series.map((s) => (d.series.length > 1 ? E(s.name) + ": " : "") + E(fmt(s.values[i], d.unit))).join("<br>")}`;
      tip.hidden = false;
      const r = box.getBoundingClientRect();
      tip.style.left = Math.max(6, Math.min(r.width - tip.offsetWidth - 6, e.clientX - r.left - tip.offsetWidth / 2)) + "px";
      tip.style.top = Math.max(4, e.clientY - r.top - tip.offsetHeight - 16) + "px";
    };
    svg.addEventListener("pointermove", show);
    svg.addEventListener("pointerdown", show);
    svg.addEventListener("pointerleave", () => {
      tip.hidden = true;
    });
    pre.replaceWith(box);
  }
  function scan(root) {
    (root || document).querySelectorAll("code.language-chart").forEach(upgrade);
  }
  new MutationObserver((ms) => {
    for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) {
      if (n.matches && n.matches("code.language-chart")) upgrade(n);
      else if (n.querySelector) scan(n);
    }
  }).observe(document.documentElement, { childList: true, subtree: true });
  scan();
  window.kcCharts = { svgFor, pngSvg, fmt, validate, scan };
})();
