/* Everyday tools: the page with all of them, and the words in a chat message that ask for one. The tools themselves load when somebody opens them.
   A message such as "sign this PDF" opens the tool at once: no AI is needed for it, so it uses none of today's messages. */
(function () {
  "use strict";
  if (window.kcBox) return;
  const T = (s, ...a) => window.kcI18n && kcI18n.t ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, i) => a[i - 1]);
  const E = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* name, what it does, colour and picture (docs/DESIGN.md), how it opens */
  const TOOLS = {
    pdf: ["PDF tools", "Scan, sign, fill in or join", "pink", "file", x => kcToolLoad("pdf").then(() => kcPdf.open(x))],
    money: ["My money", "Add what you spent, see your month", "green", "register", () => kcMoney.open()],
    ways: ["My ways", "Jobs KC does the way you like", "sun", "clipboard", () => kcWays.open()]
  };
  const PDF = /\b(?:sign|merge|combine|join|split|rotate|reorder|fill (?:in|out)|scan)\b.{0,40}\bpdfs?\b|\bpdfs?\b.{0,40}\b(?:sign|merge|combine|join|split|rotate|fill (?:in|out))\b|\bpdf\b.{0,40}(?:unterschreib|zusammenf|teilen|ausf[üu]ll|firmar|unir|dividir|rellenar|signer|fusionner|diviser|remplir|assinar|juntar|preencher|imzala|birleştir|подписать|объединить|tanda ?tangan|gabung)|(?:unterschreib|zusammenf|firmar|unir|rellenar|signer|fusionner|remplir|assinar|juntar|preencher|подписать|объединить|gabung)\S*.{0,40}\bpdf\b|\bpdf\b.{0,30}(?:साइन|जोड़|भर|ਸਾਈਨ|ਜੋੜ|دستخط|جوڑ|توقيع|وقع|دمج|সই|জোড়া|签名|簽名|合并|合併|署名|結合)|(?:توقيع|وقّ?ع|دمج|签名|簽名|合并|合併).{0,20}pdf/i;
  /* "make a PDF to sign" is a new file, not work on an old one */
  const NEW = /\b(?:make|create|write|generate|design|draft|prepare|explain|what|why|erstell\w*|schreib\w*|crea\w*|escrib\w*|cr[ée]e\w*|[ée]cri\w*|cri[ea]\w*|escrev\w*)\b|बना|लिख|ਬਣਾ|ਲਿਖ|بنا|لکھ|أنشئ|اكتب|বানা|লিখ|созда|напиш|作成|制作|生成/i;
  function wants(text) { const t = String(text || "").trim(); if (!t || t.length > 140) return ""; if (PDF.test(t) && !NEW.test(t)) return "pdf"; return ""; }
  const go = (k, x) => Promise.resolve().then(() => TOOLS[k][4](x)).catch(() => { if (window.toast) toast(T("This tool needs the internet the first time.")); });

  let sheet = null;
  function open() {
    if (!sheet) { sheet = document.createElement("div"); sheet.className = "sheet"; sheet.id = "kcBoxSheet"; sheet.innerHTML = '<div class="card"><div class="hd"><b></b><button class="iconbtn" data-close type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><div class="kbx"></div></div></div>'; document.body.appendChild(sheet);
      sheet.addEventListener("click", e => { if (e.target === sheet || e.target.closest("[data-close]")) return sheet.classList.remove("show"); const b = e.target.closest("[data-box]"); if (b) { sheet.classList.remove("show"); go(b.dataset.box); } }); }
    sheet.querySelector(".hd b").textContent = T("Everyday tools"); sheet.querySelector("[data-close]").setAttribute("aria-label", T("Close"));
    sheet.querySelector(".kbx").innerHTML = Object.entries(TOOLS).map(([k, [n, s, w, art]]) => `<button type="button" class="kd-card kd-w-${w}" data-box="${k}"><b>${E(T(n))}</b><span>${E(T(s))}</span>${window.kcDesign ? kcDesign.pic(art) : ""}</button>`).join(""); sheet.classList.add("show");
  }
  window.kcBox = { open, go, wants, TOOLS };
})();
