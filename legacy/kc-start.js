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
    when: ["Date", "", "date"],
    time: ["Time", "", "time"],
    where: ["Place", "", "text"],
    host: ["Your WhatsApp number, for the answers", "+44 \u2026", "tel"],
    mail: ["Email", "", "email"],
    cur: ["Currency", "", "cur"],
    taxno: ["Tax number", "", "text"],
    bank: ["Bank details or payment link", "", "area"],
    links: ["Your links, one on each line", "", "area", 1],
    wish: ["Anything special you want?", "Your own categories, a colour\u2026", "area"]
  };
  const IDEAS = {
    "Shop website": ["Build a website for my business", ["biz", "kind", "sell", "place", "phone", "link"]],
    "Portfolio": ["Make a one-page portfolio with my photo, skills and contact", ["me", "job", "work", "reach"]],
    "Quiz game": ["Make a quiz game with 10 questions and a score", ["topic"]],
    "To-do app": ["Build a to-do list app that saves on this phone", ["wish"]],
    "Invitation": ["Make a birthday invitation page with a countdown", ["party", "when", "time", "where", "host"]],
    "Logo": ["Design a logo for my business", ["biz", "kind", "wish"]],
    "Link page": ["Make a one-page website with all my links and a short text about me", ["me", "job", "links", "reach"]],
    "Expense tracker": ["Build an expense tracker app with categories, a monthly budget and a chart", ["wish"]],
    "Invoice maker": ["Build an invoice maker app: items with amount and price, tax, total, and a button to print or save as PDF", ["biz", "place", "phone", "wish"]],
    "Appointment book": ["Build an appointment book app: add customers with date, time and service, see today and this week, and remind them on WhatsApp", ["biz", "wish"]],
    "Habit tracker": ["Build a habit tracker app with daily ticks, streaks and a chart", ["wish"]],
    "Stock list": ["Build a stock list app: items, amounts, a warning when something runs low, and search", ["biz", "wish"]],
    "Price calculator": ["Build a price calculator app: my customers choose what they need and see the total", ["biz", "sell", "phone"]]
  };
  const KEEP = ["biz", "kind", "place", "phone", "link", "me", "job", "reach"], known = () => {
    try {
      return S.biz || {};
    } catch (_) {
      return {};
    }
  };
  function learn(v) {
    try {
      const b = Object.assign({}, S.biz);
      let n = 0;
      for (const k of KEEP) if (v[k] && v[k] !== b[k]) {
        b[k] = v[k].slice(0, 300);
        n++;
      }
      if (!b.phone && v.host) {
        b.phone = v.host;
        n++;
      }
      if (n) {
        S.biz = b;
        save();
      }
    } catch (_) {
    }
  }
  const css = `#kcS .bd{padding:4px 20px 20px}#kcS .sp{margin:0 0 18px;color:var(--kd-soft,var(--muted));font-size:16px;line-height:1.45}
#kcS .old{margin:-8px 0 18px;font-size:14px;line-height:1.45;color:var(--kd-soft,var(--muted))}#kcS .old button{border:0;background:none;padding:12px 4px;margin:-12px 0;font:inherit;font-weight:600;color:var(--kd-text,var(--text));text-decoration:underline;cursor:pointer}
#kcS label{display:block;margin:0 0 16px;font-size:14px;font-weight:600;color:var(--kd-text,var(--text))}#kcS label i{font-style:normal;font-weight:400;color:var(--kd-soft,var(--muted))}
#kcS input,#kcS textarea{display:block;box-sizing:border-box;width:100%;margin-top:6px;min-height:48px;padding:12px 14px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:400;line-height:1.4;outline:0}
#kcS select{display:block;box-sizing:border-box;width:100%;margin-top:6px;min-height:48px;padding:12px 14px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px}#kcS .sp.end{margin:4px 0 0;font-size:14px}#kcS .lg{display:flex;align-items:center;justify-content:space-between;gap:16px;margin:0 0 18px;padding:14px 8px 14px 16px;border-radius:12px;background:#fff}#kcS .lg img{display:block;max-width:180px;max-height:64px}#kcS .lg button{border:0;background:none;min-height:44px;padding:0 12px;font:inherit;font-size:14px;font-weight:600;color:#5c6069;cursor:pointer}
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
      if (e.target.closest("[data-forget]")) {
        e.target.closest(".old").remove();
        try {
          const b = Object.assign({}, S.biz);
          el.querySelectorAll("input,textarea").forEach((i) => {
            i.value = "";
            delete b[i.name === "host" ? "phone" : i.name];
          });
          S.biz = b;
          save();
        } catch (_) {
        }
        return;
      }
      if (e.target.closest("[data-nologo]")) {
        e.target.closest(".lg").remove();
        return;
      }
      if (e.target.closest("[data-wipe]")) {
        delete S.biz;
        save();
        close();
        sums();
        toast("Deleted");
        return;
      }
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
      idea === "My business" ? keepBiz() : send();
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
    const all = {};
    for (const k of IDEAS[idea][1]) {
      const i = el.querySelector('[name="' + k + '"]'), v = i.value.trim();
      if (!v) {
        if (F[k][3]) {
          i.closest("label").classList.add("miss");
          miss = miss || i;
        }
        continue;
      }
      all[k] = v;
      lines.push(label(F[k][0], T) + ": " + (F[k][2] === "date" ? dayWords(v) : v.replace(/\n+/g, F[k][2] === "area" ? "\n" : " ")));
    }
    if (miss) {
      miss.focus();
      return null;
    }
    const t = T(IDEAS[idea][0]) + (lines.length ? "\n" + lines.join("\n") : "");
    sent = { text: flat(t), idea, v: all };
    learn(all);
    return t;
  }
  const flat = (s) => String(s || "").replace(/\s+/g, " ").trim(), label = (s, t) => t(s).replace(/\s*[?？؟]$/, "");
  function dayWords(d) {
    try {
      return (/* @__PURE__ */ new Date(d + "T12:00")).toLocaleDateString((window.kcI18n && kcI18n.lang || "en") + "-u-ca-gregory-nu-latn", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (_) {
      return d;
    }
  }
  let sent = null;
  function read(text) {
    const raw = String(text || ""), f = flat(raw);
    if (!f) return null;
    let r = null;
    if (sent && sent.text === f) r = { idea: sent.idea, v: Object.assign({}, sent.v) };
    for (const t of r ? [] : [T, (s) => s]) {
      for (const name of Object.keys(IDEAS)) {
        const say = flat(t(IDEAS[name][0]));
        if (!f.startsWith(say) || /[\p{L}\p{N}]/u.test(f.charAt(say.length))) continue;
        const at = [];
        for (const k of IDEAS[name][1]) {
          const l = label(F[k][0], t).replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+"), m = new RegExp("(?:^|[\\s\\n.])(" + l + "\\s*[:\uFF1A]\\s*)", "iu").exec(raw);
          if (m) at.push([m.index + m[0].length - m[1].length, m.index + m[0].length, k]);
        }
        at.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
        const v = {}, own = at.filter((x, i) => !i || x[0] >= at[i - 1][1]);
        own.forEach((x, i) => {
          const s = raw.slice(x[1], i + 1 < own.length ? own[i + 1][0] : raw.length).trim();
          if (s) v[x[2]] = s;
        });
        if (!own.length) {
          const rest = f.slice(say.length).replace(/^[\s.,:;–—-]+/, "");
          if (rest) v.wish = rest;
        }
        r = { idea: name, v };
        break;
      }
      if (r) break;
    }
    if (!r) return null;
    r.title = title(r);
    return r;
  }
  const title = (r) => {
    const v = r.v, w = v.biz || v.me || v.topic || v.party || "";
    return (T(r.idea) + (w ? ": " + w : "")).replace(/\s+/g, " ").slice(0, 60);
  };
  const MAKE = /^(?:hi|hey|hello|please|pls|ok|now|can you|could you|i (?:want|need|would like)(?: you)?(?: to)?|let'?s|help me(?: to)?|\s|,)*(?:build|make|create|design|code|write|develop|generate|give|get|do|have)?\s*(?:me|us)?\s*(?:an?|the|my|our|one|some)?\s*/i;
  const WORDS = [["Invoice maker", /^(?:\w+ ){0,3}(?:invoic\w*|bill(?:ing)?) (?:maker|generator|creator|app|tool|builder|page|program)(?: (?:app|tool|page|program))?\b/i], ["Appointment book", /^(?:\w+ ){0,3}(?:appointments?|bookings?|scheduling) (?:book|app|calendar|tool|system|manager|list)(?: app)?\b/i], ["Expense tracker", /^(?:\w+ ){0,3}(?:expens\w*|budget\w*|spendings?|money) (?:tracker|app|tool|manager|planner|list)(?: app)?\b/i], ["Habit tracker", /^(?:\w+ ){0,3}habits? (?:tracker|app|tool|list|planner)(?: app)?\b/i], ["Stock list", /^(?:\w+ ){0,3}(?:stock|inventory) (?:list|app|tracker|tool|manager|management|system)(?: app)?\b/i], ["To-do app", /^(?:\w+ ){0,3}(?:to-?\s?do|task|check)[- ]?(?:list)?(?: (?:app|list|manager|tool|tracker))+\b/i], ["Quiz game", /^(?:\w+ ){0,3}quiz(?: (?:game|app|page))?\b/i]];
  function guess(text) {
    const f = flat(text);
    if (!f || f.length > 170 || /\?$/.test(f)) return null;
    if (/^(how|what|why|when|where|who|which|explain|tell|is|are|does|do i|should|fix|change|repair|debug|open|show|delete|remove|compare|review|find|best|top)\b/i.test(f)) return null;
    const rest = f.replace(MAKE, "");
    for (const [idea2, r] of WORDS) {
      const m = r.exec(rest);
      if (!m) continue;
      let w = rest.slice(m[0].length).replace(/^[\s,.:;–—-]+/, "");
      const v = {};
      if (idea2 === "Quiz game") {
        const q = /^(?:with \w+ questions? )?(?:about|on|for|of|:)\s+(.{2,80}?)(?:\s+with \w+ questions?.*)?[.!]?$/i.exec(w);
        if (!q) return null;
        v.topic = q[1];
      } else {
        w = w.replace(/^for (?:my|our|a|the|me|myself|us|personal use)\b\s*(?:own )?(?:small |little |new )?(?:business|shop|store|company|phone|self)?[\s,.]*(?:please)?[.!]?$/i, "");
        const own = /^for (my|our|an?|the) ([\p{L}'’ -]{2,40}?)(?:,? please)?[.!]?$/iu.exec(w);
        if (own && own[2].split(/\s+/).length < 5 && !/\b(with|and|that|where|which|who|using|but)\b/i.test(own[2])) {
          if (/^(my|our)$/i.test(own[1])) v.mine = (/^m/i.test(own[1]) ? "My " : "Our ") + own[2];
          w = "";
        }
        if (w) v.wish = w;
      }
      const k = known();
      if (k.biz && IDEAS[idea2][1].includes("biz")) {
        for (const x of ["biz", "place", "phone"]) if (k[x]) v[x] = k[x];
      }
      const r2 = { idea: idea2, v };
      r2.title = title(r2);
      return r2;
    }
    return null;
  }
  function send() {
    const t = request();
    if (!t) return;
    close();
    window.__homeMode = "build";
    const i = put(t);
    if (i) {
      i.blur();
      document.getElementById("aHGo").click();
    }
  }
  function open(name) {
    if (!IDEAS[name]) return false;
    idea = name;
    const s = shell(), [say, f] = IDEAS[name], old = known(), had = f.some((k) => KEEP.includes(k) && old[k]);
    s.firstChild.setAttribute("aria-label", T(name));
    s.firstChild.innerHTML = `<div class="hd"><b>${esc(T(name))}</b><button type="button" class="iconbtn" data-close aria-label="${esc(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="bd"><p class="sp">${esc(T("Fill in what you know. KC does the rest, and you can change everything later."))}</p>${had ? `<p class="old">${esc(T("KC filled in what you typed last time."))} <button type="button" data-forget>${esc(T("Clear"))}</button></p>` : ""}${f.map((k) => {
      const [l, ex, kind, need] = F[k], was = KEEP.includes(k) ? old[k] || "" : k === "host" ? old.phone || "" : "", at = `name="${k}" ${need ? 'required aria-required="true"' : ""} ${ex ? `placeholder="${esc(T(ex))}"` : ""} maxlength="${kind === "area" ? 1500 : 160}" autocomplete="off"`;
      return `<label data-miss="${esc(T("Please fill this in."))}"><span>${esc(T(l))}${need ? "" : ` <i>(${esc(T("optional"))})</i>`}</span>${kind === "area" ? `<textarea rows="3" ${at}>${esc(was)}</textarea>` : `<input type="${/^(tel|date|time)$/.test(kind) ? kind : "text"}" value="${esc(was)}" ${kind === "url" ? 'inputmode="url" autocapitalize="off"' : ""} ${at}>`}</label>`;
    }).join("")}</div>
    <div class="sf"><button type="button" data-self>${esc(T("Write it myself"))}</button><button type="submit" class="k-yes">${esc(T("Build it"))}</button></div>`;
    s.classList.add("show");
    if (matchMedia("(min-width:821px)").matches) {
      const i = [...s.querySelectorAll("input,textarea")].find((x) => !x.value);
      if (i) i.focus();
    }
    return true;
  }
  const BIZ = ["biz", "kind", "place", "phone", "mail", "link", "cur", "taxno", "bank"], sums = () => {
    if (window.kcSettingsSums) kcSettingsSums();
  };
  const CUR = "USD EUR GBP INR AED CAD AUD NZD CHF SEK NOK DKK PLN CZK HUF RON TRY SAR QAR KWD BHD OMR PKR BDT LKR NPR IDR MYR SGD THB VND PHP JPY KRW CNY HKD TWD BRL MXN ARS CLP COP ZAR EGP NGN KES GHS MAD ILS UAH RUB".split(" ");
  const curName = (c) => {
    try {
      return new Intl.DisplayNames([window.kcI18n && kcI18n.lang || "en"], { type: "currency" }).of(c);
    } catch (_) {
      return c;
    }
  };
  function business() {
    idea = "My business";
    const s = shell(), old = known();
    s.firstChild.setAttribute("aria-label", T("My business"));
    s.firstChild.innerHTML = `<div class="hd"><b>${esc(T("My business"))}</b><button type="button" class="iconbtn" data-close aria-label="${esc(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
    <div class="bd"><p class="sp">${esc(T("Write it once. KC then uses it in your invoices, logos, websites and answers."))}</p>${/^<svg /.test(old.logo || "") ? `<div class="lg"><img alt="${esc(T("Your logo"))}" src="data:image/svg+xml,${encodeURIComponent(old.logo)}"><button type="button" data-nologo>${esc(T("Remove"))}</button></div>` : ""}${BIZ.map((k) => {
      const [l, ex, kind] = F[k], was = old[k] || "", at = `name="${k}" ${ex ? `placeholder="${esc(T(ex))}"` : ""} maxlength="${kind === "area" ? 600 : 160}" autocomplete="off"`;
      return `<label><span>${esc(T(l))}</span>${kind === "area" ? `<textarea rows="2" ${at}>${esc(was)}</textarea>` : kind === "cur" ? `<select name="cur"><option value="">${esc(T("Automatic"))}</option>${CUR.map((c) => `<option value="${c}"${c === was ? " selected" : ""}>${c} \xB7 ${esc(curName(c))}</option>`).join("")}</select>` : `<input type="${/^(tel|email)$/.test(kind) ? kind : "text"}" value="${esc(was)}" ${kind === "url" ? 'inputmode="url" autocapitalize="off"' : ""} ${at}>`}</label>`;
    }).join("")}
      <p class="sp end">${esc(T("This stays on your device. Tax number and bank details are only put on your invoices. No AI ever reads them."))}</p></div>
    <div class="sf">${Object.keys(old).length ? `<button type="button" data-wipe>${esc(T("Delete all"))}</button>` : ""}<button type="submit" class="k-yes">${esc(T("Save"))}</button></div>`;
    s.classList.add("show");
    return true;
  }
  function keepBiz() {
    const b = Object.assign({}, S.biz);
    for (const k of BIZ) {
      const v = el.querySelector('[name="' + k + '"]').value.trim();
      if (v) b[k] = v.slice(0, 600);
      else delete b[k];
    }
    if (!el.querySelector(".lg")) delete b.logo;
    if (Object.keys(b).length) S.biz = b;
    else delete S.biz;
    save();
    close();
    sums();
    toast("Saved");
  }
  function mine(text) {
    const k = known(), f = flat(text);
    if (!k.biz || f.length > 170 || /\?$/.test(f) || f.toLowerCase().includes(k.biz.toLowerCase()) || !/^(?:hi|hey|hello|please|pls|can you|could you|i (?:want|need|would like)|let'?s|help me|build|make|create|design|give|get|do|a|an|my|new)\b/i.test(f)) return null;
    const m = /\b(logo|web ?site|web ?page|home ?page|landing page)\b[^.]*?\b(?:for|of) (?:my|our) (?:own |small |little |new )?([a-z]+)/i.exec(f) || ((x) => x && [x[0], x[2], x[1]])(/\b(?:my|our) (?:own |small |little |new )?([a-z]+)(?:'s)? (logo|web ?site|web ?page|home ?page|landing page)\b/i.exec(f));
    if (!m) return null;
    if (!/^(business|shop|store|company|brand|firm)$/i.test(m[2]) && !(k.kind || "").toLowerCase().includes(m[2].toLowerCase())) return null;
    const name = /logo/i.test(m[1]) ? "Logo" : "Shop website", v = {};
    for (const x of IDEAS[name][1]) if (k[x]) v[x] = k[x];
    if (name === "Logo") v.wish = f;
    const r = { idea: name, v, lines: IDEAS[name][1].filter((x) => v[x] && x !== "wish").map((x) => label(F[x][0], T) + ": " + flat(v[x])).join("\n") };
    r.title = title(r);
    return r;
  }
  window.kcStart = { open, close, request, read, guess, mine, business, title, known, learn, IDEAS, F, KEEP };
})();
