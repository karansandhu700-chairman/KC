(function() {
  if (window.kcStart) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, n) => a[n - 1]);
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const F = {
    biz: ["Name of your business", "", "text", 1],
    kind: ["What you do", "Bakery, hair salon, plumber\u2026", "text", 1],
    sell: ["What you sell, with prices", "Sourdough bread 4 \u20AC", "area"],
    place: ["Address or city", "", "text"],
    phone: ["WhatsApp or phone number", "", "tel"],
    link: ["Your website or Instagram, if you have one", "", "url"],
    me: ["Your name", "", "text", 1],
    job: ["What you do", "Photographer, designer, driver\u2026", "text", 1],
    work: ["Your best work or skills", "", "area"],
    reach: ["Email or phone", "", "text"],
    topic: ["What is the quiz about?", "Football, films, world capitals\u2026", "text", 1],
    party: ["What are you celebrating?", "Maya's 7th birthday", "text", 1],
    when: ["Date and time", "", "text"],
    where: ["Place", "", "text"],
    links: ["Your links, one on each line", "", "area", 1],
    wish: ["Anything special you want?", "Your own categories, a colour\u2026", "area"]
  };
  const IDEAS = {
    "Shop website": ["Build a website for my business", ["biz", "kind", "sell", "place", "phone", "link"]],
    "Portfolio": ["Make a one-page portfolio with my photo, skills and contact", ["me", "job", "work", "reach"]],
    "Quiz game": ["Make a quiz game with 10 questions and a score", ["topic"]],
    "To-do app": ["Build a to-do list app that saves on this phone", ["wish"]],
    "Invitation": ["Make a birthday invitation page with a countdown", ["party", "when", "where"]],
    "Logo": ["Design a logo for my business", ["biz", "kind", "wish"]],
    "Link page": ["Make a one-page website with all my links and a short text about me", ["me", "job", "links"]],
    "Expense tracker": ["Build an expense tracker app with categories, a monthly budget and a chart", ["wish"]],
    "Invoice maker": ["Build an invoice maker app: items with amount and price, tax, total, and a button to print or save as PDF", ["biz", "place", "wish"]],
    "Appointment book": ["Build an appointment book app: add customers with date, time and service, see today and this week, and remind them on WhatsApp", ["biz", "wish"]],
    "Habit tracker": ["Build a habit tracker app with daily ticks, streaks and a chart", ["wish"]],
    "Stock list": ["Build a stock list app: items, amounts, a warning when something runs low, and search", ["biz", "wish"]],
    "Price calculator": ["Build a price calculator app: my customers choose what they need and see the total", ["biz", "sell"]]
  };
  const css = `#kcS .bd{padding:4px 20px 20px}#kcS .sp{margin:0 0 18px;color:var(--kd-soft,var(--muted));font-size:16px;line-height:1.45}
#kcS label{display:block;margin:0 0 16px;font-size:14px;font-weight:600;color:var(--kd-text,var(--text))}#kcS label i{font-style:normal;font-weight:400;color:var(--kd-soft,var(--muted))}
#kcS input,#kcS textarea{display:block;box-sizing:border-box;width:100%;margin-top:6px;min-height:48px;padding:12px 14px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:400;line-height:1.4;outline:0}
#kcS textarea{min-height:88px;resize:vertical}#kcS input:focus,#kcS textarea:focus{border-color:var(--kd-gold,#cda650)}#kcS .miss input,#kcS .miss textarea{border-color:#d8574b}#kcS .miss::after{content:attr(data-miss);display:block;margin-top:6px;font-size:14px;font-weight:400;color:#e0776c}
#kcS .sf{display:flex;gap:10px;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--kd-line,var(--line))}
#kcS .sf button{flex:1;min-height:48px;border-radius:999px;border:1px solid var(--kd-rule,var(--line));background:none;color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:600;line-height:1.2;padding:0 16px;cursor:pointer}
#kcS .sf .k-yes{background:var(--kd-gold,#cda650);border-color:transparent;color:var(--kd-ink,#17130a);flex:1.4}`;
  let el = null, idea = "";
  function shell() {
    if (el && el.isConnected) return el;
    const st = document.createElement("style");
    st.textContent = css;
    document.head.appendChild(st);
    el = document.createElement("div");
    el.className = "sheet";
    el.id = "kcS";
    el.innerHTML = '<form class="card" role="dialog" aria-modal="true" novalidate></form>';
    el.addEventListener("click", (e) => {
      if (e.target === el || e.target.closest("[data-close]")) return close();
      if (e.target.closest("[data-self]")) {
        const t = T(IDEAS[idea][0]);
        close();
        put(t);
      }
    });
    el.addEventListener("input", (e) => {
      const l = e.target.closest(".miss");
      if (l) l.classList.remove("miss");
    });
    el.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        close();
      }
    });
    el.addEventListener("submit", (e) => {
      e.preventDefault();
      send();
    });
    document.body.appendChild(el);
    return el;
  }
  function close() {
    if (el) el.classList.remove("show");
  }
  function put(t) {
    const i = document.getElementById("aHIn");
    if (!i) return null;
    i.value = t;
    i.dispatchEvent(new Event("input", { bubbles: true }));
    i.focus();
    return i;
  }
  function request() {
    const lines = [];
    let miss = null;
    for (const k of IDEAS[idea][1]) {
      const i = el.querySelector('[name="' + k + '"]'), v = i.value.trim();
      if (!v) {
        if (F[k][3]) {
          i.closest("label").classList.add("miss");
          miss = miss || i;
        }
        continue;
      }
      lines.push(T(F[k][0]).replace(/\?$/, "") + ": " + v.replace(/\n+/g, F[k][2] === "area" ? "\n" : " "));
    }
    if (miss) {
      miss.focus();
      return null;
    }
    return T(IDEAS[idea][0]) + (lines.length ? "\n" + lines.join("\n") : "");
  }
  function send() {
    const t = request();
    if (!t) return;
    close();
    const i = put(t);
    if (i) {
      i.blur();
      document.getElementById("aHGo").click();
    }
  }
  function open(name) {
    if (!IDEAS[name]) return false;
    idea = name;
    const s = shell(), [say, f] = IDEAS[name];
    s.firstChild.setAttribute("aria-label", T(name));
    s.firstChild.innerHTML = `<div class="hd"><b>${esc(T(name))}</b><button type="button" class="iconbtn" data-close aria-label="${esc(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="bd"><p class="sp">${esc(T("Fill in what you know. KC does the rest, and you can change everything later."))}</p>${f.map((k) => {
      const [l, ex, kind, need] = F[k], at = `name="${k}" ${need ? 'required aria-required="true"' : ""} ${ex ? `placeholder="${esc(T(ex))}"` : ""} maxlength="${kind === "area" ? 1500 : 160}" autocomplete="off"`;
      return `<label data-miss="${esc(T("Please fill this in."))}"><span>${esc(T(l))}${need ? "" : ` <i>(${esc(T("optional"))})</i>`}</span>${kind === "area" ? `<textarea rows="3" ${at}></textarea>` : `<input type="${kind === "tel" ? "tel" : "text"}" ${kind === "url" ? 'inputmode="url" autocapitalize="off"' : ""} ${at}>`}</label>`;
    }).join("")}</div>
    <div class="sf"><button type="button" data-self>${esc(T("Write it myself"))}</button><button type="submit" class="k-yes">${esc(T("Build it"))}</button></div>`;
    s.classList.add("show");
    if (matchMedia("(min-width:821px)").matches) {
      const i = s.querySelector("input,textarea");
      if (i) i.focus();
    }
    return true;
  }
  window.kcStart = { open, close, request, IDEAS, F };
})();
