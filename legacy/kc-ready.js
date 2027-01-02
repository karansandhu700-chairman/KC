(function() {
  "use strict";
  if (window.kcReady) return;
  const V = 1, esc = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const clean = (s, n) => String(s == null ? "" : s).replace(/\s+/g, " ").trim().slice(0, n || 160);
  const ZERO = [1632, 1776, 2406, 2534, 2662, 2790, 2918, 3046, 3174, 3302, 3430, 3664, 3792, 4160, 6112, 65296], lat = (s) => String(s == null ? "" : s).replace(/[^\u0000-\u065f\s\p{L}\p{P}\p{S}\p{M}]/gu, (c) => {
    const p = c.codePointAt(0), z = ZERO.find((x) => p >= x && p < x + 10);
    return z ? String(p - z) : c;
  });
  const up = (s) => s.charAt(0).toLocaleUpperCase() + s.slice(1);
  const MONEY = [["EUR", /€|\beuros?\b|\bEUR\b|евро|यूरो|يورو/i], ["GBP", /£|\bpounds?\b|\bGBP\b/i], ["INR", /₹|\brupees?\b|\brs\.?(?=\s|\d|$)|\bINR\b|रुपये|रुपए|ਰੁਪਏ|ਰੁਪਏ/i], ["AED", /\bAED\b|\bdirhams?\b|\bdhs?\b|د\.?إ|درهم/i], ["SAR", /\bSAR\b|\briyals?\b|﷼|ريال/i], ["PKR", /\bPKR\b/i], ["BDT", /৳|\btaka\b|\bBDT\b|টাকা/i], ["CNY", /元|\byuan\b|\bCNY\b|人民币/i], ["JPY", /¥|円|\byen\b|\bJPY\b/i], ["TRY", /₺|\bTRY\b|\blira\b/i], ["RUB", /₽|руб|\bRUB\b/i], ["BRL", /R\$|\breais\b|\bBRL\b/i], ["IDR", /\bRp\b|\bIDR\b|\brupiah\b/i], ["PLN", /\bzł|\bPLN\b/i], ["HUF", /\bFt\b|\bHUF\b|\bforint\b/i], ["CZK", /\bKč|\bCZK\b/i], ["CHF", /\bCHF\b/i], ["SEK", /\bSEK\b/i], ["NOK", /\bNOK\b/i], ["DKK", /\bDKK\b/i], ["CAD", /\bC\$|\bCAD\b/i], ["AUD", /\bA\$|\bAUD\b/i], ["NGN", /₦|\bnaira\b/i], ["KES", /\bKES\b|\bKSh/i], ["ZAR", /\bZAR\b|\bR(?=\d)/], ["USD", /\$|\bdollars?\b|\bUSD\b/i]];
  const currencyOf = (s) => (MONEY.find((m) => m[1].test(String(s || ""))) || [""])[0];
  function amount(s) {
    let t = String(s).replace(/[\s'’\u00a0]/g, "");
    const a = t.lastIndexOf(","), b = t.lastIndexOf(".");
    if (a >= 0 && b >= 0) t = a > b ? t.replace(/\./g, "").replace(",", ".") : t.replace(/,/g, "");
    else if (a >= 0) t = /,\d{3}$/.test(t) ? t.replace(/,/g, "") : t.replace(",", ".");
    else if ((t.match(/\./g) || []).length > 1) t = t.replace(/\./g, "");
    return +t || 0;
  }
  const parts = (s) => {
    const t = String(s || "").trim();
    return (/\n/.test(t) ? t.split(/\n+/) : t.split(/[;,](?=\s|$)|[;،、，]/)).map((x) => x.replace(/^[\s•*–—-]+|[\s.,;]+$/g, "").trim()).filter(Boolean);
  };
  function priced(s) {
    return parts(lat(s)).slice(0, 40).map((line) => {
      const all = [...line.matchAll(/\d[\d.,\u00a0' ]*\d|\d/g)], near = all.filter((m2) => currencyOf(line.slice(Math.max(0, m2.index - 5), m2.index)) || currencyOf(line.slice(m2.index + m2[0].length, m2.index + m2[0].length + 9))), m = near[near.length - 1] || (all.length && /[\d.,]\s*$/.test(line) ? all[all.length - 1] : null);
      let n = line, p = 0;
      if (m) {
        p = amount(m[0]);
        n = line.slice(0, m.index) + " " + line.slice(m.index + m[0].length);
        for (const [, r] of MONEY) n = n.replace(r, " ");
        n = n.replace(/\s+/g, " ").replace(/^[\s:=–—-]+|[\s:=–—-]+$/g, "").replace(/\s+(for|at|je|à|a|por|für|per)$/i, "").trim();
      }
      return { n: clean(n || line, 60), p };
    }).filter((x) => x.n);
  }
  function named(s, most) {
    let t = String(s || "").trim();
    if (!t) return [];
    const c = /[:：]/.exec(t);
    if (c) t = t.slice(c.index + 1);
    const first = t.split(/\.\s|\n\n|[。।]/)[0], l = parts(/\n/.test(t) && !/,/.test(first) ? t : first).flatMap((x) => x.split(/\s+(?:and|und|et|y|e|i|и|و|और|ਅਤੇ|اور|এবং|ve|dan)\s+|と|和/i)).map((x) => clean(x.replace(/[.!]+$/, ""), 28)).filter((x) => x && x.split(" ").length < 4);
    return l.length > 1 || c && l.length ? l.slice(0, most || 8).map(up) : [];
  }
  const percent = (s) => {
    const m = /(\d{1,2}(?:[.,]\d{1,2})?)\s*(?:%|per ?cent|prozent|pour ?cent|por ?ciento|per ?cento|процент|प्रतिशत|ਪ੍ਰਤੀਸ਼ਤ|في المئة|٪|％)/i.exec(lat(s));
    return m ? +m[1].replace(",", ".") : null;
  };
  const timed = (s) => parts(lat(s)).map((x) => {
    const m = /(\d{1,3})\s*(m(?:in(?:ute[ns]?|utos?|uti)?)?|мин\S*|मिनट|ਮਿੰਟ|منٹ|মিনিট|دقيقة|menit|dakika|分钟|分|h(?:ours?|rs?)?|std|stunden?|heures?|horas?|ore)(?![\p{L}])\.?/iu.exec(x);
    return m ? { n: clean(up(x.replace(m[0], "").replace(/^[\s:–—-]+|[\s:–—-]+$/g, "")), 40), m: Math.min(600, +m[1] * (/^(h|std|stunden|heure|hora|ore)/i.test(m[2]) ? 60 : 1)) } : null;
  }).filter((x) => x && x.n).slice(0, 12);
  const counted = (s) => parts(lat(s)).map((x) => {
    const m = /^(.*?\D)\s*[:x×]?\s*(\d{1,5})$/.exec(x);
    return m ? { n: clean(up(m[1].replace(/[\s:–—x×-]+$/, "")), 50), a: +m[2] } : null;
  }).filter((x) => x && x.n);
  const phoneOf = (s) => {
    let d = String(s || "").replace(/[^\d+]/g, "");
    if (/^00/.test(d)) d = "+" + d.slice(2);
    return /^\+\d{7,15}$/.test(d) ? d.slice(1) : "";
  };
  const initials = (s) => {
    const w = clean(s, 60).split(/[\s&+-]+/).filter((x) => /[\p{L}\p{N}]/u.test(x));
    return ((w[0] ? [...w[0]][0] : "") + (w.length > 1 ? [...w[w.length - 1]][0] : "")).toLocaleUpperCase();
  };
  const PLACES = [[/instagram\./i, "Instagram", "cam"], [/youtu(be\.|\.be)/i, "YouTube", "play"], [/tiktok\./i, "TikTok", "note"], [/facebook\.|fb\.(com|me)/i, "Facebook", "people"], [/(^|\.)(x|twitter)\.com/i, "X", "talk"], [/threads\./i, "Threads", "talk"], [/linkedin\./i, "LinkedIn", "bag"], [/wa\.me|whatsapp\./i, "WhatsApp", "talk"], [/(^|\.)t\.me|telegram\./i, "Telegram", "talk"], [/snapchat\./i, "Snapchat", "cam"], [/pinterest\./i, "Pinterest", "cam"], [/spotify\./i, "Spotify", "note"], [/soundcloud\./i, "SoundCloud", "note"], [/music\.apple\./i, "Apple Music", "note"], [/podcasts\.apple\./i, "Podcast", "note"], [/twitch\./i, "Twitch", "play"], [/vimeo\./i, "Vimeo", "play"], [/behance\./i, "Behance", "cam"], [/dribbble\./i, "Dribbble", "cam"], [/flickr\./i, "Flickr", "cam"], [/github\./i, "GitHub", "code"], [/etsy\./i, "Etsy", "shop"], [/ebay\./i, "eBay", "shop"], [/amazon\./i, "Amazon", "shop"], [/maps\.app\.goo|google\.[a-z.]+\/maps|maps\.google|maps\.apple/i, "Maps", "map"], [/discord\./i, "Discord", "talk"], [/medium\.com|substack\./i, "", "web"]];
  function linkOf(raw) {
    let s = clean(raw, 300), n = "";
    const lab = /^([^:/@]{2,40}):\s+(.+)$/.exec(s) || /^([^/@.]{2,40}?)\s+[-–—]\s+(\S+\.\S+)$/.exec(s) || /^([^/@.:]{2,40}?)\s+((?:https?:\/\/)?[^\s/]+\.[^\s]+)$/.exec(s);
    if (lab) {
      n = lab[1].trim();
      s = lab[2].trim();
    }
    const mail = /^(?:mailto:)?([^\s@]+@[^\s@]+\.[^\s@]{2,})$/i.exec(s);
    if (mail) return { u: "mailto:" + mail[1], n, s: mail[1], i: "mail" };
    if (/^(?:tel:)?\+?[\d\s()./-]{7,22}$/i.test(s) && s.replace(/\D/g, "").length > 6) return { u: "tel:" + s.replace(/[^\d+]/g, ""), n, s: s.replace(/^tel:/i, ""), i: "call" };
    if (/^@[\w.]{2,30}$/.test(s)) return { u: "https://www.instagram.com/" + s.slice(1), n: n || "Instagram", s, i: "cam" };
    if (!/^https?:\/\//i.test(s)) s = "https://" + s;
    let u;
    try {
      u = new URL(s);
    } catch (_) {
      return null;
    }
    if (!/\.[a-z\u0080-\uffff-]{2,}$/i.test(u.hostname)) return null;
    const bare = decodeURI0(u.hostname + u.pathname).replace(/^www\./, "").replace(/\/$/, ""), p = PLACES.find((x) => x[0].test(u.hostname + u.pathname)), shop = !p && /shop|store|laden|tienda|boutique|buy/i.test(u.hostname + u.pathname);
    return { u: u.href, n: n || p && p[1] || u.hostname.replace(/^www\./, ""), s: bare, i: p ? p[2] : shop ? "shop" : "web" };
  }
  const decodeURI0 = (s) => {
    try {
      return decodeURI(s);
    } catch (_) {
      return s;
    }
  };
  const linksIn = (s) => String(s || "").split(/\n+|,\s+|\s+(?=https?:\/\/)/).map(linkOf).filter(Boolean).filter((x, i, a) => a.findIndex((y) => y.u === x.u) === i).slice(0, 20);
  const reachIn = (s) => {
    const t = String(s || ""), out = [], m = /[^\s@,;<>]+@[^\s@,;<>]+\.[a-z]{2,}/i.exec(t);
    if (m) out.push(linkOf(m[0]));
    const r = m ? t.replace(m[0], " ") : t, p = /\+?\d[\d\s()./-]{6,20}\d/.exec(r);
    if (p) out.push(linkOf(p[0].trim()));
    r.replace(p ? p[0] : "\0", " ").split(/[\s,;]+/).forEach((x) => {
      if (/\w\.[a-z]{2,}/i.test(x) || /^@\w/.test(x)) {
        const l = linkOf(x);
        if (l) out.push(l);
      }
    });
    return out.filter(Boolean);
  };
  function dateIn(s, lang, now) {
    const t = lat(s).trim(), iso = /^(\d{4})-(\d\d)-(\d\d)(?:[T ](\d\d):(\d\d))?/.exec(t), two = (n) => String(n).padStart(2, "0");
    if (iso) return iso[4] ? iso[0].replace(" ", "T") : iso[0].slice(0, 10);
    now = now || /* @__PURE__ */ new Date();
    let d = 0, m = 0, y = 0, rest = t.toLowerCase(), f;
    const names = (l) => {
      const o = [];
      for (const w of ["long", "short"]) for (let i = 0; i < 12; i++) for (const x of [{ month: w }, { month: w, day: "numeric" }]) try {
        const p = new Intl.DateTimeFormat(l, x).formatToParts(new Date(2026, i, 9)).find((q) => q.type === "month");
        if (p && !/^\d+$/.test(p.value)) o.push([p.value.toLowerCase().replace(/\.$/, ""), i + 1]);
      } catch (_) {
      }
      return o;
    };
    const all = names(lang || "en").concat(names("en")).filter((x) => x[0].length > 1).sort((a, b) => b[0].length - a[0].length), hit = all.find((x) => {
      const i = rest.indexOf(x[0]);
      return i >= 0 && !/[\p{L}\p{M}]/u.test(rest[i - 1] || " ") && !/[\p{L}\p{M}]/u.test(rest[i + x[0].length] || " ");
    });
    if (hit) {
      m = hit[1];
      const i = rest.indexOf(hit[0]), a = /(\d{1,2})(?:st|nd|rd|th|er|º|\.|-?го)?\s*(?:de|of)?\s*$/.exec(rest.slice(0, i)), b = /^\.?\s*(\d{1,2})(?!\d|:)(?:st|nd|rd|th)?/.exec(rest.slice(i + hit[0].length));
      if (a) {
        d = +a[1];
        f = a[0] + hit[0];
      } else if (b) {
        d = +b[1];
        f = hit[0] + b[0];
      }
      if (f) rest = rest.replace(f, " ");
    } else if (f = /(\d{1,2})\s*月\s*(\d{1,2})\s*日/.exec(rest)) {
      m = +f[1];
      d = +f[2];
      rest = rest.replace(f[0], " ");
    } else if (f = /(?:^|\D)(\d{1,2})([./-])(\d{1,2})(?:\2(\d{4}|\d\d))?(?!\d)/.exec(rest)) {
      const us = /^en(-us)?$/i.test(lang || "") && f[2] === "/" && /-us$/i.test(typeof navigator !== "undefined" && navigator.language || "");
      d = +f[us ? 3 : 1];
      m = +f[us ? 1 : 3];
      if (f[4]) y = +f[4] + (f[4].length < 3 ? 2e3 : 0);
      rest = rest.replace(f[0], " ");
    }
    const yy = /(?:^|\D)(20\d\d)(?!\d)/.exec(rest);
    if (!y && yy) {
      y = +yy[1];
      rest = rest.replace(yy[1], " ");
    }
    if (!d || !m || d > 31 || m > 12) return "";
    if (!y) {
      y = now.getFullYear();
      if (new Date(y, m - 1, d, 23, 59) < now) y++;
    }
    if (new Date(y, m - 1, d).getDate() !== d) return "";
    let h = -1, min = 0, c = /(\d{1,2})[:.h](\d\d)\s*([ap])?\.?\s?m?/.exec(rest) || /(\d{1,2})()\s*([ap])\.?\s?m\b/.exec(rest) || /(\d{1,2})()()\s*(?:uhr|h\b|o'?clock|बजे|ਵਜੇ|بجے|час|時|点|টা)/.exec(rest);
    if (c) {
      h = +c[1];
      min = +c[2] || 0;
      if (c[3] === "p" && h < 12) h += 12;
      if (c[3] === "a" && h === 12) h = 0;
    } else if (/(?:^|\s)(noon|midday|mittags?|midi|mediodía)(?:\s|$|,)/.test(rest)) h = 12;
    return y + "-" + two(m) + "-" + two(d) + (h >= 0 && h < 24 && min < 60 ? "T" + two(h) + ":" + two(min) : "");
  }
  const PARTY = [["wedding", /wedding|marriage|engag|hochzeit|verlobung|\bboda\b|mariage|fiançailles|casamento|matrimonio|nozze|свадьб|düğün|nişan|زفاف|زواج|خطوبة|شادی|شادي|शादी|विवाह|सगाई|ਵਿਆਹ|ਮੰਗਣੀ|結婚|婚礼|结婚|婚禮|pernikahan|বিয়ে|বিবাহ|bruiloft|ślub|wesele|esküvő|nunta|anniversary/i], ["baby", /baby|gender reveal|christening|baptism|\btaufe\b|bautizo|baptême|batizado|battesimo|крестин|naming ceremony|newborn|عقيقة|नामकरण/i], ["graduation", /graduat|abschluss|abitur|diplom|graduación|formatura|laurea|выпускн|mezuniyet|تخرج|wisuda|卒業|毕业/i], ["birthday", /birthday|b-?day|geburtstag|cumple|anniversaire|aniversário|aniversario|compleanno|день рождения|дня рождения|doğum günü|عيد ميلاد|سالگرہ|जन्मदिन|ਜਨਮ ?ਦਿਨ|誕生日|生日|ulang tahun|জন্মদিন|urodzin|születésnap|verjaardag|turning \d|\b\d+(st|nd|rd|th)\b/i], ["party", /party|fest\b|feier|fiesta|fête|festa|вечерин|parti|حفل|पार्टी|ਪਾਰਟੀ|পার্টি|パーティ|派对|dinner|barbecue|bbq|housewarming|new year|christmas|diwali|eid|halloween/i]];
  const partyOf = (s) => (PARTY.find((p) => p[1].test(s)) || ["other"])[0];
  const w0 = (k) => k, TOOLS = {
    "Invoice maker": { say: "Write an invoice, save it as PDF or send it as a message. It numbers them and shows who still has to pay.", file: "invoice", look: [["green", "ink", "blue", "teal"], ["soft"], ["figtree", "sora"]], words: ["My business"], uses: ["money", "percent"], pick: (v, w) => ({ name: clean(v.biz, 60) || clean(v.mine, 48) || w("My business"), place: clean(v.place), phone: clean(v.phone, 40), mail: (reachIn(v.reach || "").find((x) => x.i === "mail") || {}).s || "", vat: clean(v.vat, 60), bank: String(v.bank || "").trim().slice(0, 600), logo: /^<svg /.test(v.logo || "") && !/<(script|foreignObject)|\son\w+=|href=["']?(?!#)/i.test(v.logo) ? "data:image/svg+xml," + encodeURIComponent(v.logo) : "", cur: currencyOf(v.wish + " " + v.sell) || v.cur || "", tax: percent(v.wish) || +v.tax || 0, items: priced(v.sell).filter((x) => x.p) }) },
    "Appointment book": { say: "Add your appointments. It warns you when two overlap and writes the reminder for your customer.", file: "appointments", look: [["plum", "teal", "rose", "ink"], ["round", "soft"], ["outfit", "figtree"]], words: ["My business"], uses: ["timed", "named"], pick: (v, w) => {
      const t = timed(v.wish);
      return { name: clean(v.biz, 60) || clean(v.mine, 48) || w("My business"), services: t.length ? t : named(v.wish).map((n) => ({ n, m: 30 })), from: "09:00", till: "18:00" };
    } },
    "Price calculator": { say: "Customers tap what they want, see the total and send you the order.", file: "prices", share: 1, look: [["orange", "teal", "blue", "rose"], ["round", "soft"], ["grotesk", "sora", "outfit"]], words: ["My business"], uses: ["money"], pick: (v, w) => ({ name: clean(v.biz, 60) || clean(v.mine, 48) || w("My business"), phone: phoneOf(v.phone), cur: currencyOf(v.sell + " " + (v.wish || "")) || v.cur || "", items: priced(v.sell) }), ready: (c) => c.items.length > 0 },
    "Invitation": { say: "Guests open it, save the date and send you their answer.", file: "invitation", share: 1, words: [], look: (c) => ({ birthday: [["rose", "violet", "orange", "sky"], ["round"], ["outfit", "grotesk"]], wedding: [["olive", "rose", "plum"], ["soft"], ["serif"]], baby: [["sky", "rose", "teal"], ["round"], ["outfit"]], graduation: [["blue", "plum", "green"], ["soft"], ["grotesk", "sora"]], party: [["violet", "orange", "red"], ["round"], ["grotesk", "outfit"]], other: [["plum", "teal", "blue"], ["soft"], ["serif", "outfit"]] })[c.kind], pick: (v, w, lang) => ({ name: clean(v.party, 80), kind: partyOf(v.party || ""), at: v.at || dateIn(clean((v.when || "") + (v.time ? " " + v.time : "")), lang), when: clean((v.when || "") + (v.time ? ", " + v.time : ""), 80), where: clean(v.where, 160), phone: phoneOf(v.host || v.phone) }) },
    "Link page": { say: "All your links on one page, ready for your profile.", file: "links", share: 1, words: [], look: [["violet", "blue", "rose", "teal", "orange", "plum"], ["round", "soft"], ["outfit", "sora", "grotesk"]], pick: (v) => ({ name: clean(v.me, 60), job: clean(v.job, 120), links: linksIn(v.links).concat(reachIn(v.reach)) }), ready: (c) => c.links.length > 0 },
    "Portfolio": { say: "Your work and how to reach you, on one page.", file: "portfolio", share: 1, words: [], look: [["ink", "orange", "olive", "plum", "blue"], ["soft", "flat"], ["grotesk", "serif", "sora"]], pick: (v) => ({ name: clean(v.me, 60), job: clean(v.job, 120), work: parts(v.work).slice(0, 12).map((x) => clean(up(x), 90)), contact: reachIn(v.reach) }) },
    "Quiz game": { say: "Play it, then challenge a friend to beat your score.", file: "quiz", share: 1, look: [["violet", "rose", "blue", "orange"], ["round", "soft"], ["outfit", "sora"]], words: [], pick: (v) => ({ name: up(clean(v.topic, 60)), questions: v.questions || [] }), ready: (c) => c.questions.length > 4 },
    "To-do app": { say: "Write what you have to do for today, tomorrow or later, and tick it off.", file: "todo", look: [["blue", "violet", "teal", "ink"], ["round", "soft"], ["figtree", "outfit"]], words: ["My tasks", "Home", "Work", "Shopping"], uses: ["named"], pick: (v, w) => {
      const n = named(v.wish, 10);
      return { name: clean(v.mine, 48) || w("My tasks"), lists: n.length ? n : [w("Home"), w("Work"), w("Shopping")] };
    } },
    "Expense tracker": { say: "Add what you spend and see each month where the money goes.", file: "expenses", look: [["green", "teal", "blue", "ink"], ["soft", "round"], ["figtree", "sora"]], words: ["My expenses", "Food", "Home", "Transport", "Shopping", "Health", "Fun", "Other"], uses: ["money", "named", "budget"], pick: (v, w) => {
      const n = named(v.wish, 12), b = budgetIn(v.wish), l = n.length ? n : ["Food", "Home", "Transport", "Shopping", "Health", "Fun"].map(w), o = w("Other");
      return { name: clean(v.mine, 48) || w("My expenses"), cur: currencyOf(v.wish) || v.cur || "", budget: b, cats: l.includes(o) ? l : l.concat(o) };
    } },
    "Habit tracker": { say: "Tick a habit when it is done and see your last five weeks.", file: "habits", look: [["teal", "violet", "orange", "green"], ["round", "soft"], ["outfit", "figtree"]], words: ["My habits", "Drink enough water", "Walk 20 minutes", "Read 10 pages"], uses: ["named"], pick: (v, w) => {
      const n = named(v.wish, 10);
      return { name: clean(v.mine, 48) || w("My habits"), habits: n.length ? n : [w("Drink enough water"), w("Walk 20 minutes"), w("Read 10 pages")] };
    } },
    "Stock list": { say: "Count up and down with one tap. It tells you when something runs low and writes the order.", file: "stock", look: [["blue", "olive", "orange", "ink"], ["soft", "crisp"], ["sora", "figtree"]], words: ["My business"], uses: ["named", "counted"], pick: (v, w) => {
      const c = counted(v.wish), n = c.length ? c : named(v.wish, 40).map((n2) => ({ n: n2, a: null }));
      return { name: clean(v.biz, 60) || clean(v.mine, 48) || w("My business"), items: n };
    } }
  };
  const budgetIn = (s) => {
    const m = /(?:budget|presupuesto|orçamento|bütçe|бюджет|बजट|ਬਜਟ|বাজেট|بجٹ|ميزانية|予算|预算|anggaran)\D{0,24}(\d[\d., ]*)/i.exec(lat(s));
    return m ? amount(m[1]) : 0;
  };
  const DIAL = { 1: "USD", 7: "RUB", 20: "EGP", 27: "ZAR", 30: "EUR", 31: "EUR", 32: "EUR", 33: "EUR", 34: "EUR", 36: "HUF", 39: "EUR", 40: "RON", 41: "CHF", 43: "EUR", 44: "GBP", 45: "DKK", 46: "SEK", 47: "NOK", 48: "PLN", 49: "EUR", 52: "MXN", 54: "ARS", 55: "BRL", 56: "CLP", 57: "COP", 60: "MYR", 61: "AUD", 62: "IDR", 63: "PHP", 64: "NZD", 65: "SGD", 66: "THB", 81: "JPY", 82: "KRW", 84: "VND", 86: "CNY", 90: "TRY", 91: "INR", 92: "PKR", 94: "LKR", 212: "MAD", 233: "GHS", 234: "NGN", 254: "KES", 351: "EUR", 352: "EUR", 353: "EUR", 356: "EUR", 357: "EUR", 358: "EUR", 359: "EUR", 370: "EUR", 371: "EUR", 372: "EUR", 380: "UAH", 385: "EUR", 386: "EUR", 420: "CZK", 421: "EUR", 852: "HKD", 880: "BDT", 886: "TWD", 965: "KWD", 966: "SAR", 968: "OMR", 971: "AED", 972: "ILS", 973: "BHD", 974: "QAR", 977: "NPR" };
  const ZONE = { INR: "Kolkata|Calcutta", AED: "Dubai", GBP: "London|Belfast|Jersey|Guernsey|Isle_of_Man", HUF: "Budapest", PLN: "Warsaw", CZK: "Prague", CHF: "Zurich|Vaduz", SEK: "Stockholm", NOK: "Oslo", DKK: "Copenhagen", RON: "Bucharest", TRY: "Istanbul", RUB: "Moscow|Samara|Yekaterinburg|Novosibirsk|Vladivostok", UAH: "Kiev|Kyiv", SAR: "Riyadh", QAR: "Qatar", KWD: "Kuwait", BHD: "Bahrain", OMR: "Muscat", PKR: "Karachi", BDT: "Dhaka", LKR: "Colombo", NPR: "Kathmandu|Katmandu", IDR: "Jakarta|Makassar|Pontianak|Jayapura", MYR: "Kuala_Lumpur|Kuching", SGD: "Singapore", THB: "Bangkok", VND: "Ho_Chi_Minh|Saigon", PHP: "Manila", JPY: "Tokyo", KRW: "Seoul", CNY: "Shanghai|Urumqi", HKD: "Hong_Kong", TWD: "Taipei", AUD: "Australia/", NZD: "Auckland", ZAR: "Johannesburg", EGP: "Cairo", NGN: "Lagos", KES: "Nairobi", GHS: "Accra", MAD: "Casablanca", ILS: "Jerusalem|Tel_Aviv", BRL: "Sao_Paulo|Bahia|Fortaleza|Recife|Manaus|Belem|Cuiaba", MXN: "Mexico_City|Monterrey|Tijuana|Cancun|Merida", ARS: "Buenos_Aires", CLP: "Santiago", COP: "Bogota", PEN: "Lima", CAD: "Toronto|Vancouver|Edmonton|Winnipeg|Halifax|Montreal|Regina|St_Johns", USD: "New_York|Chicago|Denver|Los_Angeles|Phoenix|Anchorage|Honolulu|Detroit", EUR: "Vienna|Brussels|Zagreb|Nicosia|Tallinn|Helsinki|Paris|Berlin|Busingen|Athens|Dublin|Rome|Riga|Vilnius|Luxembourg|Malta|Amsterdam|Lisbon|Bratislava|Ljubljana|Madrid|Sofia|Canary|Azores|Madeira" };
  const homeCur = (phone) => {
    const p = phoneOf(phone);
    for (let n = 3; p && n; n--) if (DIAL[p.slice(0, n)]) return DIAL[p.slice(0, n)];
    let z = "";
    try {
      z = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    } catch (_) {
    }
    return Object.keys(ZONE).find((c) => new RegExp("(^|/)(" + ZONE[c] + ")").test(z)) || "";
  };
  const SAID = /\b(blue|navy|black|gr[ae]y|green|emerald|olive|teal|turquoise|purple|violet|pink|red|orange|yellow|gold|brown|sky|dark|light|white)\b/i;
  function left(idea, wish) {
    const t = TOOLS[idea], uses = t.uses || [], out = [];
    let list = 0;
    for (const s of String(wish || "").replace(/(\D)[.;!।。](?=\s|$)/g, "$1\n").split(/\n+/).map((x) => x.trim()).filter(Boolean)) {
      const n = s.split(/\s+/).length;
      if (uses.includes("money") && currencyOf(s) && n < 7 || uses.includes("percent") && percent(s) != null && n < 7 || uses.includes("budget") && budgetIn(s) && n < 9 || SAID.test(s) && n < 7 || uses.includes("timed") && timed(s).length || uses.includes("counted") && counted(s).length) continue;
      if (uses.includes("named") && !list && named(s).length) {
        list = 1;
        continue;
      }
      if (/^(no|none|nothing|nein|non|nada|-+)$/i.test(s)) continue;
      out.push(s);
    }
    return out.join(". ");
  }
  const files = {}, DICT = {};
  const text = (f) => files[f] || (files[f] = fetch("ready/" + f + ".txt?v=" + V).then((r) => {
    if (!r.ok) throw new Error("template");
    return r.text();
  }).catch((e) => {
    delete files[f];
    throw e;
  }));
  const phrases = (s) => {
    const o = /* @__PURE__ */ new Set();
    for (const m of s.matchAll(/\{\{([^}]+)\}\}/g)) o.add(m[1]);
    for (const m of s.matchAll(/\bsay\("((?:[^"\\]|\\.)+)"/g)) o.add(JSON.parse('"' + m[1] + '"'));
    for (const m of s.matchAll(/\bsay\([^()"]*\? "([^"]+)" : [^()"]*"([^"]+)"(?: : "([^"]+)")?\)/g)) m.slice(1).filter(Boolean).forEach((x) => o.add(x));
    for (const m of s.matchAll(/answer\("([^"]+)"\)/g)) o.add(m[1]);
    return [...o];
  };
  const holes = (s) => (String(s).match(/\{\d\}/g) || []).sort().join();
  const good = (k, v) => typeof v === "string" && v.trim() && holes(k) === holes(v) && v.length < k.length * 4 + 24 && !/[<>{}]/.test(v.replace(/\{\d\}/g, ""));
  const W0 = [];
  async function wordsFor(list, lang, ask, given) {
    const W = {};
    if (/^en/.test(lang)) return W;
    const need = [], own = window.kcI18n && kcI18n.lang === lang ? (k) => {
      const v = kcI18n.t(k);
      return v !== k ? v : "";
    } : () => "";
    let d = DICT[lang];
    if (!d) {
      d = {};
      try {
        const r = await fetch("ready/words/" + lang + ".json?v=" + V);
        if (r.ok) d = await r.json();
      } catch (_) {
      }
      DICT[lang] = d;
    }
    let mem = {};
    try {
      mem = JSON.parse(localStorage.getItem("kc-ready-" + lang) || "{}");
    } catch (_) {
    }
    W0.length = 0;
    for (const k of list) {
      if (!d[k]) W0.push(k);
      const v = d[k] || given && given[k] || own(k) || mem[k];
      if (v && good(k, v)) W[k] = v;
      else need.push(k);
    }
    if (need.length && ask) try {
      const name = nameOf(lang), a = await ask("Translate the texts of a small app from English into " + name + ". Short, natural, friendly, as in a good " + name + " app. Keep {1}, {2}, {3} exactly. Answer with only a JSON object: the number as key, the translation as value.\n" + JSON.stringify(Object.fromEntries(need.map((k, i) => [i, k]))), 90 + need.join("").length * 1.4), j = JSON.parse(/\{[\s\S]*\}/.exec(a)[0]);
      need.forEach((k, i) => {
        if (good(k, j[i])) mem[k] = W[k] = j[i].trim();
      });
      localStorage.setItem("kc-ready-" + lang, JSON.stringify(mem));
    } catch (_) {
    }
    return W;
  }
  async function questions(topic, lang, ask) {
    const name = /^en/.test(lang) ? "English" : nameOf(lang), list = (s) => {
      const m = /\[[\s\S]*\]/.exec(s || "");
      let l = [];
      try {
        l = JSON.parse(m[0]);
      } catch (_) {
        for (const x of String(s).matchAll(/\{[^{}]*\}/g)) try {
          l.push(JSON.parse(x[0]));
        } catch (_2) {
        }
      }
      return Array.isArray(l) ? l : [];
    };
    const a = await ask("Write 13 quiz questions in " + name + " about: " + clean(topic, 200) + '\nRules: only facts you are certain of that do not change over time. One answer is right, the three others are clearly wrong but believable and of the same kind. No question gives away another. From easy to hard, each about something different. Short questions (under 90 characters) and short answers (under 40 characters). "w" is one short sentence that teaches something about the right answer.\nAnswer with only a JSON array: [{"q":"question","a":["right answer","wrong","wrong","wrong"],"w":"one sentence"}]', 2600);
    const seen = /* @__PURE__ */ new Set(), ok = list(a).map((x) => x && { q: clean(x.q, 160), a: Array.isArray(x.a) ? x.a.map((y) => clean(y, 70)) : [], w: clean(x.w, 200) }).filter((x) => x && x.q && x.a.length === 4 && x.a.every(Boolean) && new Set(x.a.map((y) => y.toLowerCase())).size === 4 && !seen.has(x.q) && seen.add(x.q));
    if (ok.length < 5) return [];
    try {
      const turn = ok.map((x, i) => {
        const s = (i * 7 + x.q.length) % 4;
        return x.a.map((_, k) => x.a[(k + s) % 4]);
      }), b = await ask("Answer these questions. For each one give the number of the right answer (1 to 4), or 0 when none or more than one is right.\n" + ok.map((x, i) => i + 1 + ". " + x.q + " " + turn[i].map((y, k) => k + 1 + ") " + y).join("  ")).join("\n") + "\nAnswer with only a JSON array of " + ok.length + " numbers.", 160), n = JSON.parse(/\[[\d,\s]*\]/.exec(b)[0]);
      if (n.length === ok.length) {
        const kept = ok.filter((x, i) => turn[i][n[i] - 1] === x.a[0]);
        if (kept.length > 4) return kept.slice(0, 10);
      }
    } catch (_) {
    }
    return ok.slice(0, 10);
  }
  const CAL = "az be bs gl ha hy ig is ka kk km lo mk mn my ne pa si so sq uz xh yo zu".split(" ");
  const tagOf = (l) => l === "zht" ? "zh-Hant" : l, nameOf = (l) => new Intl.DisplayNames(["en"], { type: "language" }).of(tagOf(l));
  const js0 = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " "), RTL = /^(ar|fa|he|ur|ps|sd|ug|yi)\b/;
  const lookOf = (t, c, said, seed) => {
    const K = window.kcAppKit, [h, s, f] = typeof t.look === "function" ? t.look(c) : t.look;
    let n = 7;
    for (const x of String(seed)) n = n * 31 + x.charCodeAt(0) | 0;
    n = Math.abs(n);
    const mine = said && SAID.test(said) ? K.look(said, seed).hue : "";
    return { hue: mine || h[n % h.length], shape: s[(n >> 3) % s.length], face: f[(n >> 5) % f.length] };
  };
  async function make(idea, v, o) {
    const t = TOOLS[idea], K = window.kcAppKit;
    if (!t || !K) return null;
    o = o || {};
    const lang = (o.lang || "en").toLowerCase(), [tpl, com, cal] = await Promise.all([text(t.file), text("common"), CAL.includes(lang) ? text("cal/" + lang).catch(() => "") : ""]), [html, css, js] = tpl.split(/\n===(?:css|js)===\n/), [ccss, cjs] = com.split("\n===js===\n");
    if (idea === "Quiz game" && !v.questions && o.ask) v = Object.assign({}, v, { questions: await questions(v.topic, lang, o.ask) });
    const W = await wordsFor([...new Set(phrases(tpl).concat(phrases(com), t.words || [], t.say, "Made with KC"))], lang, o.ask, o.words), loose = /^en/.test(lang) ? [] : W0.slice(), w = (k) => W[k] || k, c = o.config || t.pick(v, w, lang);
    if (t.ready && !t.ready(c)) return null;
    if (c.cur === "") c.cur = homeCur(v.phone || v.host);
    const L = o.look || lookOf(t, c, v.wish, c.name + idea), put = (x) => x.replace(/\{\{([^}]+)\}\}/g, (m, k) => esc(w(k))).replace(/\[\[(\w+)\]\]/g, (m, k) => k === "mono" ? esc(initials(c.name)) : k === "gear" ? GEAR : k === "back" ? BACK : esc(c[k] || ""));
    const app = Object.assign({ key: t.file + "-" + (o.id || "1") }, c);
    if (o.url) app.url = o.url;
    const made = t.share && o.made !== false ? '<a class="made" href="https://kc-app.pages.dev/?from=made" target="_blank" rel="noopener">' + esc(w("Made with KC")) + "</a>" : "", F = K.FACES[L.face], font = F && F[0] ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + F[0] + '&display=swap">\n' : "";
    const page = '<!DOCTYPE html>\n<html lang="' + esc(tagOf(lang)) + '"' + (RTL.test(lang) ? ' dir="rtl"' : "") + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>' + esc(c.name) + "</title>\n" + font + '<link rel="stylesheet" href="style.css">\n</head>\n<body>\n' + put(html).replace("<!--made-->", made) + '\n<script src="kit.js"><\/script>\n<script src="script.js"><\/script>\n</body>\n</html>\n';
    const extra = {};
    for (const k of loose) if (W[k] && k !== t.say) extra[k] = W[k];
    return { idea, say: w(t.say), name: c.name, lang, look: L, config: c, words: W, extra, share: !!t.share, left: left(idea, v.wish), files: { "index.html": page, "style.css": K.css(L) + ccss + css, "kit.js": K.js(), "script.js": "/* " + c.name.replace(/\*\//g, "") + ". What you filled in is in APP, the words of the app are in W. */\n" + cal + "(function () {\nvar APP = " + js0(app) + ";\nvar W = " + js0(W) + ";\n" + cjs + js + "})();\n" } };
  }
  const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg>';
  const one = (f) => f["index.html"].replace('<link rel="stylesheet" href="style.css">', () => "<style>" + f["style.css"] + "</style>").replace(/<script src="(kit|script)\.js"><\/script>/g, (m, n) => "<script>" + f[n + ".js"].replace(/<\/script/gi, "<\\/script") + "<\/script>");
  const HOME = "https://kc-app.pages.dev/open.html", IDS = Object.keys(TOOLS), b64 = (u) => {
    let s = "";
    for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }, un64 = (s) => {
    const b = atob(s.replace(/-/g, "+").replace(/_/g, "/")), u = new Uint8Array(b.length);
    for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    return u;
  };
  async function link(R, o) {
    const d = { i: TOOLS[R.idea].file, l: R.lang || "en", c: R.config, k: R.look };
    if (R.extra && Object.keys(R.extra).length) d.w = R.extra;
    if (o && o.made === false) d.m = 0;
    const raw = new TextEncoder().encode(JSON.stringify(d));
    if (window.CompressionStream) try {
      const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer());
      if (z.length < raw.length) return HOME + "#1" + b64(z);
    } catch (_) {
    }
    return HOME + "#0" + b64(raw);
  }
  async function unlink(hash) {
    const s = String(hash || "").replace(/^#/, ""), u = un64(s.slice(1));
    let raw = u;
    if (s[0] === "1") {
      raw = null;
      if (window.DecompressionStream) try {
        raw = new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer());
      } catch (_) {
      }
      if (!raw) raw = inflate(u);
    } else if (s[0] !== "0") throw new Error("link");
    const d = JSON.parse(new TextDecoder().decode(raw)), idea = IDS.find((k2) => TOOLS[k2].file === d.i);
    if (!idea || !TOOLS[idea].share || !d.c || typeof d.c !== "object") throw new Error("link");
    const K = window.kcAppKit, k = d.k || {}, has = (m, x) => typeof x === "string" && Object.prototype.hasOwnProperty.call(m, x), look = has(K.HUES, k.hue) && has(K.SHAPES, k.shape) && has(K.FACES, k.face) ? { hue: k.hue, shape: k.shape, face: k.face } : null;
    return { idea, lang: /^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(d.l) ? d.l : "en", config: tidy(d.c), look, words: d.w && typeof d.w === "object" ? tidy2(d.w) : null, made: d.m !== 0 };
  }
  const tidy = (x, k, deep) => {
    deep = deep || 0;
    if (deep > 6) return null;
    if (typeof x === "string") {
      const s = x.slice(0, 600);
      return k === "u" && !/^(https?:\/\/|mailto:|tel:)/i.test(s) ? "#" : s;
    }
    if (typeof x === "number") return isFinite(x) ? x : 0;
    if (typeof x === "boolean" || x == null) return x;
    if (Array.isArray(x)) return x.slice(0, 80).map((y) => tidy(y, "", deep + 1));
    const o = {};
    for (const n of Object.keys(x).slice(0, 40)) if (/^\w{1,20}$/.test(n) && n !== "__proto__") o[n] = tidy(x[n], n, deep + 1);
    return o;
  };
  const tidy2 = (w) => {
    const o = {};
    for (const k of Object.keys(w).slice(0, 200)) if (typeof w[k] === "string") o[k] = w[k].slice(0, 300);
    return o;
  };
  function inflate(d) {
    let p = 0, bit = 0, n = 0;
    const out = [], need = (k) => {
      while (n < k) {
        if (p >= d.length) throw new Error("link");
        bit |= d[p++] << n;
        n += 8;
      }
      const v = bit & (1 << k) - 1;
      bit >>>= k;
      n -= k;
      return v;
    };
    const tree = (l) => {
      const c = new Uint16Array(16), at = new Uint16Array(16), sy = [];
      l.forEach((x) => c[x]++);
      c[0] = 0;
      for (let i = 1; i < 16; i++) at[i] = at[i - 1] + c[i - 1];
      l.forEach((x, i) => {
        if (x) sy[at[x]++] = i;
      });
      return { c, sy };
    }, code = (t) => {
      let v = 0, f = 0, ix = 0;
      for (let i = 1; i < 16; i++) {
        v |= need(1);
        const c = t.c[i];
        if (v - c < f) return t.sy[ix + (v - f)];
        ix += c;
        f = f + c << 1;
        v <<= 1;
      }
      throw new Error("link");
    };
    const LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0], DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13];
    let last;
    do {
      last = need(1);
      const t = need(2);
      if (t === 0) {
        bit = 0;
        n = 0;
        let l = d[p] | d[p + 1] << 8;
        p += 4;
        while (l--) out.push(d[p++]);
        continue;
      }
      if (t === 3) throw new Error("link");
      let L, D;
      if (t === 1) {
        const l = [];
        for (let i = 0; i < 288; i++) l.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
        L = tree(l);
        D = tree(new Array(30).fill(5));
      } else {
        const a = need(5) + 257, b = need(5) + 1, c = need(4) + 4, o = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15], l = new Array(19).fill(0);
        for (let i = 0; i < c; i++) l[o[i]] = need(3);
        const T = tree(l), all = [];
        while (all.length < a + b) {
          const s = code(T);
          if (s < 16) all.push(s);
          else {
            const v = s === 16 ? all[all.length - 1] : 0;
            let r = s === 16 ? 3 + need(2) : s === 17 ? 3 + need(3) : 11 + need(7);
            while (r--) all.push(v);
          }
        }
        L = tree(all.slice(0, a));
        D = tree(all.slice(a));
      }
      for (; ; ) {
        let s = code(L);
        if (s < 256) out.push(s);
        else if (s === 256) break;
        else {
          s -= 257;
          let l = LB[s] + need(LX[s]);
          const z = code(D), back = DB[z] + need(DX[z]);
          if (back > out.length) throw new Error("link");
          while (l--) out.push(out[out.length - back]);
        }
        if (out.length > 4e5) throw new Error("link");
      }
    } while (!last);
    return Uint8Array.from(out);
  }
  window.kcReady = { link, unlink, inflate, homeCur, TOOLS, make, one, left, phrases, text, wordsFor, questions, currencyOf, amount, priced, named, percent, timed, counted, linksIn, reachIn, dateIn, partyOf, budgetIn, phoneOf, initials };
})();
