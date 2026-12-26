/* "I changed my mind": the page where a customer withdraws from a purchase within 14 days (EU rules since 19 June 2026:
   a clear button, a short statement, "Confirm withdrawal", and a receipt with the date and time). Loaded when it is opened.
   The server decides what goes back (server/cloudflare/worker.js, lastBuy). KC never moves money by itself. */
(function () {
  "use strict";
  const T = (t, ...v) => (window.kcI18n ? window.kcI18n.t(t, ...v) : t.replace(/\{(\d)\}/g, (m, n) => v[n - 1]));
  const E = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const cash = (a, c) => { try { return new Intl.NumberFormat(document.documentElement.lang || "en", { style: "currency", currency: String(c || "usd").toUpperCase() }).format(a / 100); } catch (_) { return (a / 100).toFixed(2) + " " + c; } };
  const when = t => new Date(t).toLocaleString(document.documentElement.lang || "en", { dateStyle: "long", timeStyle: "short" }), day = t => new Date(t).toLocaleDateString(document.documentElement.lang || "en", { dateStyle: "long" });
  const plan = p => "KC Pro, " + (p === "year" ? T("Yearly") : T("Monthly")).toLowerCase();
  let H = null, B = null;
  const css = "#kcWithdraw .bd{line-height:1.55}#kcWithdraw .bd>*{max-width:560px;margin-inline:auto}#kcWithdraw h3{margin:6px auto 8px;font-size:20px}#kcWithdraw label{display:block;margin:14px 0 0;font-weight:600}#kcWithdraw input{width:100%;margin-top:6px;font-weight:400}#kcWithdraw .kw-sum{margin:14px auto 0;padding:14px 16px;border:1px solid var(--line);border-radius:12px}#kcWithdraw .kw-err{min-height:1.5em;color:#e06c5a}#kcWithdraw .btn{min-height:48px}#kcWithdraw dl{display:grid;grid-template-columns:auto 1fr;gap:6px 16px;margin:14px auto}#kcWithdraw dt{opacity:.8}#kcWithdraw dd{margin:0;overflow-wrap:anywhere}#kcWithdraw .row{gap:10px;flex-wrap:wrap}";
  /* the receipt as a file the person keeps, whatever happens to KC */
  function paper(r) {
    return [T("Receipt of your withdrawal"), "", T("Number") + ": " + r.id, T("Received") + ": " + when(r.at) + " (" + new Date(r.at).toISOString() + ")", T("Name") + ": " + r.name, T("Email") + ": " + r.email, T("Withdrawal from") + ": " + r.said,
      r.back ? T("You get back") + ": " + cash(r.back.amount, r.back.currency) : "", "", T("I withdraw from this contract."), "KC, Karandeep Singh Sandhu"].filter((x, i) => x || i === 1 || i === 8).join("\n");
  }
  function receipt(r) {
    B.innerHTML = `<h3 tabindex="-1">${T("Your withdrawal has arrived")}</h3><p>${r.late ? T("The 14 days for this payment are over. KC still reads your message and answers by email.") : r.back ? T("You get {1} back within 14 days, the same way you paid.", `<b>${E(cash(r.back.amount, r.back.currency))}</b>`) : T("KC checks your payment and answers by email within 14 days.")}${r.ended ? " " + T("Your card is not charged again.") : ""}</p>
      <dl><dt>${T("Number")}</dt><dd data-noi18n>${E(r.id)}</dd><dt>${T("Received")}</dt><dd>${E(when(r.at))}</dd><dt>${T("Name")}</dt><dd data-noi18n>${E(r.name)}</dd><dt>${T("Email")}</dt><dd data-noi18n>${E(r.email)}</dd><dt>${T("Withdrawal from")}</dt><dd>${E(r.said)}</dd></dl>
      <div class="row"><button type="button" class="btn" data-save>${T("Save the receipt")}</button><button type="button" class="btn ghost" data-shut>${T("Close")}</button></div>`;
    B.querySelector("[data-save]").onclick = () => saveBlob(new TextEncoder().encode(paper(r)), "KC-" + r.id + ".txt", "text/plain");
    B.querySelector("[data-shut]").onclick = () => H.classList.remove("show"); B.querySelector("h3").focus();
  }
  function form(i) {
    const b = i && i.buy, said = b ? plan(b.plan) + ", " + T("paid on {1}", day(b.at)) + ", " + cash(b.amount, b.currency) : "";
    B.innerHTML = `<p>${T("You can change your mind within 14 days after you paid. You don't have to say why.")}</p>${i && i.said ? `<div class="kw-sum">${i.said.status === "done" ? T("Your last withdrawal ({1}) is finished.", E(i.said.id)) : T("Your withdrawal {1} of {2} has arrived. You don't need to send it again.", E(i.said.id), E(day(i.said.at)))}</div>` : ""}
      ${b ? `<div class="kw-sum"><b>${E(said)}</b><br>${b.late ? T("The 14 days for this payment ended on {1}.", E(day(b.end - 1))) : T("You get back {1}.", `<b>${E(cash(b.back, b.currency))}</b>`) + (b.back < b.amount ? " " + T("That is what you paid, minus the days already used.") : "")}</div>` : ""}
      <form novalidate><label>${T("Name")}<input class="field" name="name" autocomplete="name" maxlength="120" value="${E(i ? i.name : "")}"></label><label>${T("Email")}<input class="field" name="email" type="email" autocomplete="email" maxlength="120" ${i ? "readonly" : ""} value="${E(i ? i.email : "")}"></label>
      <label>${T("Withdrawal from")}<input class="field" name="said" maxlength="300" value="${E(said)}" placeholder="${T("KC Pro, and the day you paid")}"></label><p class="kw-err" role="alert"></p><p>${T("I withdraw from this contract.")}</p><button type="submit" class="btn">${T("Confirm withdrawal")}</button></form>`;
    const f = B.querySelector("form"), err = B.querySelector(".kw-err"), go = f.querySelector("button"), idem = "wd-" + Date.now() + "-" + Math.random().toString(36).slice(2, 10);
    f.onsubmit = async e => { e.preventDefault(); err.textContent = ""; for (const n of ["name", "email", "said"]) if (!f.elements[n].value.trim()) { err.textContent = T("Fill in every line, please."); return f.elements[n].focus(); }
      go.disabled = true; try { receipt(await H.ask("withdraw", { name: f.elements.name.value, email: f.elements.email.value, said: f.elements.said.value, idem })); } catch (x) { err.textContent = T(x.message); go.disabled = false; } };
  }
  async function open(o) {
    H = document.getElementById("kcWithdraw") || o.sheet("kcWithdraw", T("Withdraw from a purchase")); H.ask = o.ask; B = H.querySelector(".bd"); if (!document.getElementById("kwCss")) { const s = document.createElement("style"); s.id = "kwCss"; s.textContent = css; document.head.append(s); }
    B.innerHTML = `<p>${T("One moment…")}</p>`; H.classList.add("show");
    let i = null; if (o.signed()) try { i = await o.ask("withdrawInfo", {}); } catch (_) { /* no connection or signed out: the empty form still works */ } form(i);
  }
  window.kcWithdraw = { open, paper };
})();
