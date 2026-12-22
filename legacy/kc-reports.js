/* Report only on explicit submission. No automatic collection of chat text or attachments. */
(function () {
  "use strict";
  const styles = document.createElement("style");
  styles.textContent = `
    .msg.ai .acts{flex-wrap:wrap}
    .msg.ai .acts button[data-kc-report]{min-width:32px;min-height:32px}
    .kc-report{position:fixed;inset:0;z-index:100050;display:grid;place-items:center;background:#0009;padding:16px}
    .kc-report form{box-sizing:border-box;width:min(100%,440px);max-height:90vh;overflow:auto;overscroll-behavior:contain;
      background:var(--bg,#151515);color:var(--text,#fff);border:1px solid var(--line,#555);border-radius:22px;padding:22px}
    .kc-report h2{font-size:21px;margin:0 0 12px}
    .kc-report p{font-size:14px;line-height:1.5;overflow-wrap:anywhere;margin:12px 0}
    .kc-report select,.kc-report textarea{font:inherit;width:100%;box-sizing:border-box;display:block;margin:8px 0 14px;
      background:var(--bg,#151515);color:inherit;border:1px solid var(--muted,#888);border-radius:10px;padding:11px}
    .kc-report button,#kcReviewReports{min-height:44px;padding:10px 14px;border-radius:14px}
    .kc-report button[type=submit]{background:var(--accent,#dbb675);color:var(--accentText,#18140d);font-weight:600}
    .kc-report article{padding:10px 0;border-top:1px solid var(--line,#444)}
  `;
  document.head.appendChild(styles);
  const user = () => window.kcAccount && window.kcAccount.user && window.kcAccount.user();
  async function request(action, data) {
    const me = user();
    if (action !== "reportContent" && (!me || !me.session)) throw Error("Sign in to send a report.");
    const body = Object.assign({action, session:me && me.session || ""}, data);
    if (action === "reportContent" && window.kcIdem) body.idem = window.kcIdem(action, data);
    const res = await fetch(window.KC_CONFIG.accountsUrl, {method:"POST", body:JSON.stringify(body)});
    const result = await res.json();
    if (!res.ok || !result.ok) throw Error("Could not save your changes. Please try again.");
    return result;
  }
  function panel(title) {
    const trigger = document.activeElement;
    const overlay = document.createElement("div");
    overlay.className = "kc-report";
    overlay.innerHTML = '<form role="dialog" aria-modal="true" aria-labelledby="reportTitle"><h2 id="reportTitle"></h2><section></section><p role="status"></p><button type="button" data-close-report>Cancel</button></form>';
    overlay.querySelector("h2").textContent = title;
    document.body.appendChild(overlay);
    const form = overlay.querySelector("form");
    const close = form.querySelector("button");
    const status = form.querySelector('[role="status"]');
    close.onclick = () => { overlay.remove(); if (trigger) trigger.focus(); };
    form.onkeydown = e => {
      if (e.key === "Escape") { e.preventDefault(); close.click(); }
      if (e.key !== "Tab") return;
      const items = form.querySelectorAll("select,textarea,button:not(:disabled)");
      const first = items[0], last = items[items.length-1];
      if (e.shiftKey && e.target === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && e.target === last) { e.preventDefault(); first.focus(); }
    };
    close.focus();
    return {form, close, status, body:form.querySelector("section")};
  }
  function report(kind) {
    const {form,close,status,body} = panel("Report AI content");
    body.innerHTML = `<label>What was wrong?
      <select name="reason"><option value="unsafe">Unsafe or harmful</option><option value="abuse">Hate or abuse</option>
      <option value="sexual">Sexual content</option><option value="misleading">Misleading</option>
      <option value="privacy">Privacy concern</option><option value="other">Other</option></select></label>
      <label>Optional details<textarea rows="3" name="details" maxlength="500" placeholder="Describe the issue without personal details"></textarea></label>
      <p>KC receives the category, content type and any details you enter. If signed in, your account is linked to this report. No chat, images or files are attached.</p>
      <button type="submit">Send report</button>`;
    body.querySelector("select").focus();
    form.onsubmit = async event => {
      event.preventDefault();
      const button = body.querySelector("button");
      if (!button || button.disabled) return;
      button.disabled = true;
      status.textContent = "Sending…";
      try {
        await request("reportContent", {kind, reason:form.elements.reason.value, details:form.elements.details.value.trim()});
        body.textContent = "";
        status.textContent = "Report received. Thank you.";
        close.textContent = "Done"; close.focus();
      } catch (_) {
        status.textContent = "Report not sent. Check your connection and try again.";
        button.disabled = false;
      }
    };
  }
  async function review() {
    const {form,close,status,body} = panel("AI content reports");
    close.textContent = "Close";
    form.onsubmit = e => e.preventDefault();
    status.textContent = "Loading…";
    try {
      const result = await request("contentReports", {});
      status.textContent = result.rows.length ? "Showing up to 50 oldest open reports." : "No open reports.";
      for (const row of result.rows) {
        const item = document.createElement("article");
        const text = document.createElement("p");
        text.textContent = [new Date(row.created_at).toLocaleDateString(),row.kind,row.reason,row.details].filter(Boolean).join(" · ");
        const done = document.createElement("button");
        done.type = "button"; done.textContent = "Mark reviewed";
        done.onclick = async () => {
          done.disabled = true;
          try { await request("reviewContent",{id:row.id}); item.remove(); status.textContent = "Marked reviewed."; }
          catch (_) { done.disabled = false; status.textContent = "Update failed. Try again."; }
        };
        item.append(text,done); body.appendChild(item);
      }
    } catch (_) { status.textContent = "Could not load reports."; }
  }
  document.addEventListener("click", e => {
    const button = e.target.closest(".msg.ai [data-kc-report]");
    if (button) {
      const msg = button.closest(".msg.ai");
      report(msg.querySelector(".genimg") ? "image" : msg.querySelector("video") ? "video" : msg.querySelector("[data-dl]") ? "file" : "text");
    }
  });
  window.addEventListener("kc-signed-out",()=>document.querySelectorAll(".kc-report").forEach(el=>el.remove()));
  const observer = new MutationObserver(() => {
    const account = document.querySelector("#kcAccount.show .bd");
    if (!account || !user() || !user().owner || account.querySelector("#kcReviewReports")) return;
    const button = document.createElement("button");
    button.type = "button"; button.id = "kcReviewReports"; button.className = "btn ghost";
    button.textContent = "Review AI content reports"; button.onclick = review;
    account.appendChild(button);
  });
  observer.observe(document.body,{childList:true,subtree:true});
})();
