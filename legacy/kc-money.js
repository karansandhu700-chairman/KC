(function() {
  "use strict";
  if (window.kcMoney) return;
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cash = (cents, cur) => {
    const c = String(cur || "usd").toUpperCase();
    try {
      return new Intl.NumberFormat(void 0, { style: "currency", currency: c }).format((Number(cents) || 0) / 100);
    } catch (_) {
      return c + " " + ((Number(cents) || 0) / 100).toFixed(2);
    }
  };
  const num = (n) => new Intl.NumberFormat().format(Number(n) || 0), part = (a, b) => b ? (Math.round(a / b * 1e3) / 10).toLocaleString() + "%" : "\u2013";
  const PERIODS = [[7, "7 days"], [30, "30 days"], [90, "90 days"], [365, "1 year"]], WAYS = { card: "Card", revolut: "Revolut", apple: "Apple", google: "Google Play" };
  const css = document.createElement("style");
  css.textContent = `#kcMoney .om-top{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:0 0 22px}
#kcMoney .om-days{display:flex;gap:2px;padding:3px;border-radius:999px;background:var(--kd-hover)}
#kcMoney .om-days button{min-height:38px;padding:0 14px;border:0;border-radius:999px;background:none;color:var(--kd-soft);font:inherit;font-size:14px;cursor:pointer}
#kcMoney .om-days button[aria-pressed=true]{background:var(--kd-raise);color:var(--kd-text);font-weight:600}
#kcMoney h3{margin:34px 0 10px;font-size:18px;font-weight:600}#kcMoney p{margin:0 0 10px;font-size:14px;line-height:1.5;color:var(--kd-soft);max-width:68ch}
#kcMoney .om-hero{margin:0 0 4px;font-size:clamp(30px,8vw,46px);line-height:1.1;font-weight:600;color:var(--kd-text);font-variant-numeric:tabular-nums}
#kcMoney .om-wait{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin:16px 0 0;padding:12px 16px;border:1px solid var(--kd-bar);border-radius:14px;color:var(--kd-text);font-size:14px}
#kcMoney .om-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:18px 20px;margin:22px 0 0;padding:18px 0;border-block:1px solid var(--kd-line)}
@media (min-width:760px){#kcMoney .om-nums{grid-template-columns:repeat(3,1fr)}}
#kcMoney .om-nums b{display:block;font-size:26px;line-height:1.2;font-weight:600;color:var(--kd-text);font-variant-numeric:tabular-nums}#kcMoney .om-nums span{display:block;font-size:14px;color:var(--kd-text)}#kcMoney .om-nums small{display:block;font-size:12px;color:var(--kd-soft)}
#kcMoney .om-read{margin:0 0 4px;font-size:14px;color:var(--kd-text);font-variant-numeric:tabular-nums}#kcMoney .om-read b{font-weight:600}
#kcMoney .om-chart{display:block;width:100%;height:auto;overflow:visible;stroke:none;fill:none}#kcMoney .om-chart :is(rect,text){stroke:none}#kcMoney .om-chart rect.b{fill:var(--kd-bar)}#kcMoney .om-chart .d.on rect.b{fill:var(--kd-text)}#kcMoney .om-chart line{stroke:var(--kd-rule)}#kcMoney .om-chart text{fill:var(--kd-soft);font-size:12px;font-weight:400;font-variant-numeric:tabular-nums}#kcMoney .om-chart .d{outline:0;cursor:default}#kcMoney .om-chart .d:focus-visible rect.h{stroke:var(--kd-bar);stroke-width:2}
#kcMoney .om-two{display:grid;gap:0 40px}@media (min-width:760px){#kcMoney .om-two{grid-template-columns:1fr 1fr}}
#kcMoney table{width:100%;border-collapse:collapse;font-size:14px;font-variant-numeric:tabular-nums}#kcMoney td,#kcMoney th{padding:9px 0;border-bottom:1px solid var(--kd-line);text-align:start;font-weight:400;color:var(--kd-text);background:none}#kcMoney th{color:var(--kd-soft);font-size:12px}#kcMoney :is(td,th)+:is(td,th){text-align:end;padding-inline-start:14px}#kcMoney tr.sum td{font-weight:600;border-bottom:0}
#kcMoney .om-list{display:grid;gap:12px;margin:0;padding:0;list-style:none;font-size:14px}#kcMoney .om-list li{display:grid;grid-template-columns:1fr auto;gap:4px 12px;color:var(--kd-text)}#kcMoney .om-list span:first-child{overflow-wrap:anywhere}#kcMoney .om-list i{grid-column:1/-1;height:6px;border-radius:0 4px 4px 0;background:var(--kd-bar);min-width:2px}
#kcMoney .om-meter{height:10px;margin:0 0 8px;border-radius:5px;background:var(--kd-line);overflow:hidden}#kcMoney .om-meter i{display:block;height:100%;border-radius:0 4px 4px 0;background:var(--kd-bar)}
#kcMoney details{margin:10px 0 0}#kcMoney summary{min-height:32px;font-size:14px;color:var(--kd-soft);cursor:pointer}#kcMoney .om-end{margin-top:36px;padding-top:6px;border-top:1px solid var(--kd-line)}`;
  document.head.append(css);
  function slots(days2, now) {
    const out = [];
    if (days2 > 90) {
      const d = new Date(now), y = d.getUTCFullYear(), m = d.getUTCMonth();
      for (let i = 12; i >= 0; i--) out.push(new Date(Date.UTC(y, m - i, 1)).toISOString().slice(0, 7));
    } else for (let i = days2 - 1; i >= 0; i--) out.push(new Date(now - i * 864e5).toISOString().slice(0, 10));
    return out;
  }
  const dayName = (d, long) => (/* @__PURE__ */ new Date(d.length < 8 ? d + "-15T12:00:00Z" : d + "T12:00:00Z")).toLocaleDateString(void 0, d.length < 8 ? { month: long ? "long" : "short", year: long ? "numeric" : void 0 } : long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
  function chart(id, name, list, say, W) {
    const H = 170, top = 16, foot = 22, max = Math.max(0, ...list.map((x) => x.n)), min = Math.min(0, ...list.map((x) => x.n)), span = max - min || 1, h = H - top - foot, y = (v) => top + (max - v) / span * h, w = W / list.length, bw = Math.min(26, Math.max(2, w - 2)), every = Math.ceil(list.length / Math.max(3, Math.min(7, Math.floor(W / 78)))), last = list.length - 1;
    const bars = list.map((x, i) => {
      const y0 = y(Math.max(0, x.n)), bh = Math.abs(y(0) - y(x.n)), r = Math.min(4, bw / 2, bh);
      return `<g class="d" data-i="${i}" tabindex="${i === last ? 0 : -1}" role="img" aria-label="${E(dayName(x.d, 1) + ": " + say(x.n))}"><rect class="h" x="${i * w}" y="${top}" width="${w}" height="${h}" fill="transparent"/>${bh ? `<rect class="b" x="${i * w + (w - bw) / 2}" y="${y0}" width="${bw}" height="${bh}" rx="${r}"/>` : ""}${(last - i) % every === 0 && i >= every / 2 ? `<text x="${Math.min(W - 2, i * w + w / 2)}" y="${H - 4}" text-anchor="${i === last ? "end" : "middle"}">${E(dayName(x.d))}</text>` : ""}</g>`;
    }).join("");
    return `<div class="om-plot" id="${id}"><p class="om-read" aria-live="polite"></p><svg class="om-chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${E(name)}"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>${bars}</svg>
      <details><summary>Show as a table</summary><table><tbody>${list.filter((x) => x.n).map((x) => `<tr><td>${E(dayName(x.d, 1))}</td><td>${E(say(x.n))}</td></tr>`).join("") || "<tr><td>Nothing in this time</td><td></td></tr>"}</tbody></table></details></div>`;
  }
  function alive(box, list, say) {
    if (!box) return;
    const read = box.querySelector(".om-read"), g = [...box.querySelectorAll(".d")];
    const show = (i) => {
      read.innerHTML = `<b>${E(say(list[i].n))}</b> ${E(dayName(list[i].d, 1))}`;
      g.forEach((x, k) => {
        x.classList.toggle("on", k === i);
        x.tabIndex = k === i ? 0 : -1;
      });
    };
    let best = list.length - 1;
    while (best > 0 && !list[best].n) best--;
    show(list[best].n ? best : list.length - 1);
    const on = (e) => {
      const d = e.target.closest && e.target.closest(".d");
      if (d) show(+d.dataset.i);
    };
    box.addEventListener("pointermove", on);
    box.addEventListener("pointerdown", on);
    box.addEventListener("focusin", on);
    box.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], d = e.target.closest(".d");
      if (!k || !d) return;
      const n = g[+d.dataset.i + k];
      if (n) {
        e.preventDefault();
        n.focus();
      }
    });
  }
  function draw(j, W) {
    const P = j.people, byCur = {}, cur = (c) => byCur[c || "usd"] = byCur[c || "usd"] || { paid: 0, n: 0, back: 0, backs: 0, fee: 0, failed: 0, fails: 0 };
    for (const m of j.money) {
      const c = cur(m.currency);
      if (m.kind === "paid") {
        c.paid += m.sum;
        c.n += m.n;
        c.fee += m.fee || 0;
      } else if (m.kind === "refund" || m.kind === "part") {
        c.back += m.sum;
        c.backs += m.n;
      } else if (m.kind === "failed") {
        c.failed += m.sum;
        c.fails += m.n;
      }
    }
    for (const f of j.stripe && j.stripe.fees || []) cur(f.currency).fee += f.amount;
    const monthly = {};
    let payers = 0;
    for (const x of j.paying) {
      payers += x.n;
      monthly[x.currency] = (monthly[x.currency] || 0) + (x.plan === "year" ? x.sum / 12 : x.sum);
    }
    const curs = Object.keys(byCur).filter((c) => byCur[c].n || byCur[c].backs || byCur[c].fails).sort(), per = PERIODS.find((x) => x[0] === j.days)[1], S = slots(j.days, j.now);
    const fill = (rows) => S.map((d) => ({ d, n: Number((rows.find((r) => r.d === d) || {}).n) || 0 })), signs = fill(j.signups), many = (n) => num(n) + (n === 1 ? " new customer" : " new customers");
    const incomes = [...new Set(j.income.map((x) => x.currency))].map((c) => [c, fill(j.income.filter((x) => x.currency === c).map((x) => ({ d: x.d, n: x.sum })))]);
    const cards = Object.fromEntries((j.cards || []).map((x) => [x.status, x.n])), late = (cards.past_due || 0) + (cards.unpaid || 0), wait = (j.waiting || []).reduce((n, x) => n + x.n, 0), T = j.stripe || {};
    const list = (rows, name, more) => {
      const top = Math.max(1, ...rows.map((x) => x.n));
      return rows.length ? `<ul class="om-list">${rows.map((x) => `<li><span>${E(name(x))}</span><span>${E(num(x.n) + (more ? more(x) : ""))}</span><i style="width:${x.n / top * 100}%"></i></li>`).join("")}</ul>` : "";
    };
    const amounts = (a) => (a || []).filter((x) => x.amount).map((x) => cash(x.amount, x.currency)).join(" + ") || cash(0, "usd");
    const bank = T.on === false ? "<p>Card payments are off: there is no Stripe key on the server yet.</p>" : T.test ? "<p>Stripe is in test mode. No real card can be charged, so nothing here is real money.</p>" : `<table><tbody><tr><td>Ready to be paid out</td><td>${T.balance ? E(amounts(T.balance.available)) : "Stripe did not answer"}</td></tr><tr><td>On its way to the balance</td><td>${T.balance ? E(amounts(T.balance.pending)) : "\u2013"}</td></tr>${(T.payouts || []).map((x) => `<tr><td>${x.status === "paid" ? "Sent to your bank" : x.status === "failed" ? "Payout failed" : "On its way to your bank"}, ${E(new Date(x.day).toLocaleDateString())}</td><td>${E(cash(x.amount, x.currency))}</td></tr>`).join("") || "<tr><td>Paid out to your bank</td><td>Nothing yet</td></tr>"}</tbody></table>`;
    const A = j.ai || {}, gone = Math.min(1, (A.used || 0) / (A.size || 1));
    return { signs, incomes, many, html: `
      <div class="om-top"><div class="om-days" role="group" aria-label="Period">${PERIODS.map(([d, t]) => `<button type="button" data-days="${d}" aria-pressed="${d === j.days}">${t}</button>`).join("")}</div><button type="button" class="btn ghost" data-csv>Download payments (CSV)</button></div>
      ${payers ? `<p class="om-hero">${E(Object.entries(monthly).map(([c, n]) => cash(n, c)).join(" + "))}</p><p>a month right now, from ${num(payers)} paying ${payers === 1 ? "customer" : "customers"}. A year at this pace: ${E(Object.entries(monthly).map(([c, n]) => cash(n * 12, c)).join(" + "))}. A yearly plan counts as one twelfth a month.</p>` : `<p class="om-hero">Nobody pays yet</p><p>The first payment shows here the moment it arrives. Your own test accounts are never counted.</p>`}
      ${wait ? `<div class="om-wait"><span>${wait === 1 ? "1 Revolut payment waits" : num(wait) + " Revolut payments wait"} for your check: ${E(j.waiting.map((x) => cash(x.sum, x.currency)).join(" + "))}</span><button type="button" class="btn" data-pay>Open Payments</button></div>` : ""}
      ${j.back ? `<div class="om-wait"><span>${j.back === 1 ? "1 person wants" : num(j.back) + " people want"} their money back. The law gives you 14 days.</span><button type="button" class="btn" data-backs>See who</button></div>` : ""}
      <div class="om-nums"><div><b>${num(P.total)}</b><span>customers</span><small>with an account</small></div><div><b>${num(P.fresh)}</b><span>new</span><small>${P.before ? num(P.before) + " in the " + per + " before" : "in " + per}</small></div><div><b>${num(P.active)}</b><span>active</span><small>opened KC in ${per}</small></div><div><b>${num(payers)}</b><span>paying now</span><small>${part(payers, P.total)} of all customers</small></div><div><b>${part(P.back, P.older)}</b><span>came back</span><small>${P.older ? num(P.back) + " of " + num(P.older) + " were here a week or more after joining" : "nobody has been here a week yet"}</small></div><div><b>${num(late)}</b><span>cards failing</span><small>card plans ended: ${num(cards.canceled || 0)}</small></div></div>
      <h3>New customers</h3>${chart("omNew", "New customers", signs, many, W)}
      ${incomes.map(([c, l], i) => `<h3>Money in, ${E(String(c || "usd").toUpperCase())}</h3>${chart("omIn" + i, "Money in", l, (n) => cash(n, c), W)}`).join("")}
      <h3>Payments in ${per}</h3>${curs.length ? `<div style="overflow-x:auto"><table><thead><tr><th></th>${curs.map((c) => `<th>${E(c.toUpperCase())}</th>`).join("")}</tr></thead><tbody>
        <tr><td>Paid</td>${curs.map((c) => `<td>${E(cash(byCur[c].paid, c))} (${num(byCur[c].n)})</td>`).join("")}</tr><tr><td>Given back</td>${curs.map((c) => `<td>${E(cash(-byCur[c].back, c))} (${num(byCur[c].backs)})</td>`).join("")}</tr><tr><td>Fees we know of</td>${curs.map((c) => `<td>${E(cash(-byCur[c].fee, c))}</td>`).join("")}</tr>
        <tr class="sum"><td>Left before tax</td>${curs.map((c) => `<td>${E(cash(byCur[c].paid - byCur[c].back - byCur[c].fee, c))}</td>`).join("")}</tr><tr><td>Failed, not counted</td>${curs.map((c) => `<td>${num(byCur[c].fails)}</td>`).join("")}</tr></tbody></table></div><p style="margin-top:10px">By ${E([...new Set(j.money.filter((m) => m.kind === "paid").map((m) => WAYS[m.way] || m.way))].join(", ") || "nobody")}. What you spend on KC is not in here, because KC can't see it.</p>` : `<p>No payment in ${per}.</p>`}
      <h3>Stripe and your bank</h3>${bank}<p style="margin-top:10px">Revolut money goes straight to your Revolut account. KC can't look in there: it counts what you approved.</p>
      <div class="om-two"><section><h3>Where new customers come from</h3>${list(j.sources, (x) => x.src === "direct" ? "Came straight to KC" : x.src, (x) => x.paid ? ", " + num(x.paid) + " paid" : "") || "<p>Not known yet. It is noted when somebody makes an account.</p>"}</section><section><h3>Countries</h3>${list(j.countries, (x) => x.country === "?" ? "Not known" : x.country) || "<p>No new customers in this time.</p>"}</section></div>
      <h3>From opening KC to paying</h3>${j.steps && j.steps.open ? list([["Opened KC", j.steps.open], ["Asked something", j.steps.ask], ["Made an account", P.fresh], ["Looked at Plans", j.steps.plans], ["Went to pay", j.steps.pay], ["Paid", j.money.filter((m) => m.kind === "paid").reduce((n, m) => n + m.n, 0)]].map(([src, n]) => ({ src, n: n || 0 })), (x) => x.src) + `<p style="margin-top:10px">Each opening of KC counts once for each line, so one person who opens it twice counts twice. KC keeps only these numbers, never who it was.</p>` : "<p>No visits counted yet. This starts when the new version is live.</p>"}
      <h3>Free AI today</h3><div class="om-meter" role="img" aria-label="${part(A.used || 0, A.size || 1)} used"><i style="width:${gone * 100}%"></i></div><p>About ${num(A.used)} of ${num(A.size)} free units used (${part(A.used || 0, A.size || 1)}), for ${num(A.answers)} answers to ${num(A.people)} ${A.people === 1 ? "person" : "people"}. It is an estimate and starts again at midnight UTC. When half is gone, everyone on the free plan gets a smaller share.</p>
      <details class="om-end"><summary>How these numbers are made</summary><p>Each payment, refund and failed card is written down once, when Stripe, a store or you confirm it. Test payments are never written down. "Paying now" means the newest payment still covers today and was not given back. Card fees are read from Stripe${T.more ? " (only the newest 100 movements)" : ""}; store commission is worked out from the store's rate. Tax is not taken off. Ask an accountant what you owe.</p></details>` };
  }
  let days = 30, api = null;
  async function open(a) {
    api = a || api;
    const s = api.sheet("kcMoney", "Money"), bd = s.querySelector(".bd");
    s.setAttribute("data-noi18n", "");
    s.lang = "en";
    s.dir = "ltr";
    s.classList.add("show");
    const get = async () => {
      const mine = days;
      if (!bd.querySelector(".om-top")) bd.innerHTML = api.wait();
      else bd.style.opacity = ".55";
      try {
        const j = await api.call("money", { session: api.session(), days: mine });
        if (mine !== days) return;
        const c = getComputedStyle(bd), d = draw(j, Math.max(260, bd.clientWidth - parseFloat(c.paddingLeft) - parseFloat(c.paddingRight)));
        bd.innerHTML = d.html;
        alive(bd.querySelector("#omNew"), d.signs, d.many);
        d.incomes.forEach(([c2, l], i) => alive(bd.querySelector("#omIn" + i), l, (n) => cash(n, c2)));
      } catch (e) {
        if (mine === days) {
          bd.innerHTML = `<p>${E(e.message)}</p><button type="button" class="btn" data-again>Try again</button>`;
        }
      }
      if (mine === days) bd.style.opacity = "";
    };
    bd.onclick = async (e) => {
      const b = e.target.closest("button");
      if (!b) return;
      if (b.dataset.days) {
        days = +b.dataset.days;
        bd.querySelectorAll("[data-days]").forEach((x) => x.setAttribute("aria-pressed", x === b));
        get();
      }
      if ("again" in b.dataset) get();
      if ("pay" in b.dataset) {
        s.classList.remove("show");
        api.payments();
      }
      if ("backs" in b.dataset) {
        s.classList.remove("show");
        api.payments("back");
      }
      if ("csv" in b.dataset) {
        b.disabled = true;
        try {
          const j = await api.call("money", { session: api.session(), days, rows: 1 });
          save(j.rows);
        } catch (x) {
          api.say(x.message);
        }
        b.disabled = false;
      }
    };
    await get();
  }
  function save(rows) {
    const cell = (v) => {
      let t = String(v == null ? "" : v);
      if (/^[=+\-@\t\r]/.test(t) && !/^-?[\d.]+$/.test(t)) t = "'" + t;
      return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    };
    const text = "\uFEFF" + [["Date (UTC)", "Kind", "Customer", "Plan", "Way", "Amount", "Currency", "Fee", "Number"], ...rows.map((r) => [new Date(r.at).toISOString().slice(0, 16).replace("T", " "), { paid: "paid", refund: "given back", part: "partly given back", failed: "failed", void: "not received" }[r.kind] || r.kind, r.email, r.plan === "year" ? "Pro yearly" : r.plan === "month" ? "Pro monthly" : r.plan, WAYS[r.way] || r.way, ((r.kind === "refund" || r.kind === "part" ? -1 : 1) * r.amount / 100).toFixed(2), String(r.currency || "").toUpperCase(), r.fee == null ? "" : (r.fee / 100).toFixed(2), r.id])].map((l) => l.map(cell).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([text], { type: "text/csv" })), a = document.createElement("a");
    a.href = url;
    a.download = "kc-payments-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10) + ".csv";
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4e3);
    api.say(rows.length ? rows.length + (rows.length === 1 ? " payment saved" : " payments saved") : "No payments in this time, so the file is empty");
  }
  window.kcMoney = { open };
})();
