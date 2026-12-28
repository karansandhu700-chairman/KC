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
    "Invoice maker": { say: "Write an invoice, save it as PDF or send it as a message. It numbers them and shows who still has to pay.", file: "invoice", look: [["green", "ink", "blue", "teal"], ["soft"], ["figtree", "sora"]], words: ["My business"], uses: ["money", "percent"], pick: (v, w) => ({ name: clean(v.biz, 60) || w("My business"), place: clean(v.place), phone: clean(v.phone, 40), mail: (reachIn(v.reach || "").find((x) => x.i === "mail") || {}).s || "", cur: currencyOf(v.wish + " " + v.sell) || v.cur || "", tax: percent(v.wish) || +v.tax || 0, items: priced(v.sell).filter((x) => x.p) }) },
    "Appointment book": { say: "Add your appointments. It warns you when two overlap and writes the reminder for your customer.", file: "appointments", look: [["plum", "teal", "rose", "ink"], ["round", "soft"], ["outfit", "figtree"]], words: ["My business"], uses: ["timed", "named"], pick: (v, w) => {
      const t = timed(v.wish);
      return { name: clean(v.biz, 60) || w("My business"), services: t.length ? t : named(v.wish).map((n) => ({ n, m: 30 })), from: "09:00", till: "18:00" };
    } },
    "Price calculator": { say: "Customers tap what they want, see the total and send you the order.", file: "prices", share: 1, look: [["orange", "teal", "blue", "rose"], ["round", "soft"], ["grotesk", "sora", "outfit"]], words: ["My business"], uses: ["money"], pick: (v, w) => ({ name: clean(v.biz, 60) || w("My business"), phone: phoneOf(v.phone), cur: currencyOf(v.sell + " " + (v.wish || "")) || v.cur || "", items: priced(v.sell) }), ready: (c) => c.items.length > 0 },
    "Invitation": { say: "Guests open it, save the date and send you their answer.", file: "invitation", share: 1, words: [], look: (c) => ({ birthday: [["rose", "violet", "orange", "sky"], ["round"], ["outfit", "grotesk"]], wedding: [["olive", "rose", "plum"], ["soft"], ["serif"]], baby: [["sky", "rose", "teal"], ["round"], ["outfit"]], graduation: [["blue", "plum", "green"], ["soft"], ["grotesk", "sora"]], party: [["violet", "orange", "red"], ["round"], ["grotesk", "outfit"]], other: [["plum", "teal", "blue"], ["soft"], ["serif", "outfit"]] })[c.kind], pick: (v, w, lang) => ({ name: clean(v.party, 80), kind: partyOf(v.party || ""), at: v.at || dateIn(clean((v.when || "") + (v.time ? " " + v.time : "")), lang), when: clean((v.when || "") + (v.time ? ", " + v.time : ""), 80), where: clean(v.where, 160), phone: phoneOf(v.host || v.phone) }) },
    "Link page": { say: "All your links on one page, ready for your profile.", file: "links", share: 1, words: [], look: [["violet", "blue", "rose", "teal", "orange", "plum"], ["round", "soft"], ["outfit", "sora", "grotesk"]], pick: (v) => ({ name: clean(v.me, 60), job: clean(v.job, 120), links: linksIn(v.links).concat(reachIn(v.reach)) }), ready: (c) => c.links.length > 0 },
    "Portfolio": { say: "Your work and how to reach you, on one page.", file: "portfolio", share: 1, words: [], look: [["ink", "orange", "olive", "plum", "blue"], ["soft", "flat"], ["grotesk", "serif", "sora"]], pick: (v) => ({ name: clean(v.me, 60), job: clean(v.job, 120), work: parts(v.work).slice(0, 12).map((x) => clean(up(x), 90)), contact: reachIn(v.reach) }) },
    "Quiz game": { say: "Play it, then challenge a friend to beat your score.", file: "quiz", share: 1, look: [["violet", "rose", "blue", "orange"], ["round", "soft"], ["outfit", "sora"]], words: [], pick: (v) => ({ name: up(clean(v.topic, 60)), questions: v.questions || [] }), ready: (c) => c.questions.length > 4 },
    "To-do app": { say: "Write what you have to do for today, tomorrow or later, and tick it off.", file: "todo", look: [["blue", "violet", "teal", "ink"], ["round", "soft"], ["figtree", "outfit"]], words: ["My tasks", "Home", "Work", "Shopping"], uses: ["named"], pick: (v, w) => {
      const n = named(v.wish, 10);
      return { name: w("My tasks"), lists: n.length ? n : [w("Home"), w("Work"), w("Shopping")] };
    } },
    "Expense tracker": { say: "Add what you spend and see each month where the money goes.", file: "expenses", look: [["green", "teal", "blue", "ink"], ["soft", "round"], ["figtree", "sora"]], words: ["My expenses", "Food", "Home", "Transport", "Shopping", "Health", "Fun", "Other"], uses: ["money", "named", "budget"], pick: (v, w) => {
      const n = named(v.wish, 12), b = budgetIn(v.wish), l = n.length ? n : ["Food", "Home", "Transport", "Shopping", "Health", "Fun"].map(w), o = w("Other");
      return { name: w("My expenses"), cur: currencyOf(v.wish) || v.cur || "", budget: b, cats: l.includes(o) ? l : l.concat(o) };
    } },
    "Habit tracker": { say: "Tick a habit when it is done and see your last five weeks.", file: "habits", look: [["teal", "violet", "orange", "green"], ["round", "soft"], ["outfit", "figtree"]], words: ["My habits", "Drink enough water", "Walk 20 minutes", "Read 10 pages"], uses: ["named"], pick: (v, w) => {
      const n = named(v.wish, 10);
      return { name: w("My habits"), habits: n.length ? n : [w("Drink enough water"), w("Walk 20 minutes"), w("Read 10 pages")] };
    } },
    "Stock list": { say: "Count up and down with one tap. It tells you when something runs low and writes the order.", file: "stock", look: [["blue", "olive", "orange", "ink"], ["soft", "crisp"], ["sora", "figtree"]], words: ["My business"], uses: ["named", "counted"], pick: (v, w) => {
      const c = counted(v.wish), n = c.length ? c : named(v.wish, 40).map((n2) => ({ n: n2, a: null }));
      return { name: clean(v.biz, 60) || w("My business"), items: n };
    } }
  };
  const budgetIn = (s) => {
    const m = /(?:budget|presupuesto|orçamento|bütçe|бюджет|बजट|ਬਜਟ|বাজেট|بجٹ|ميزانية|予算|预算|anggaran)\D{0,24}(\d[\d., ]*)/i.exec(lat(s));
    return m ? amount(m[1]) : 0;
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
    for (const k of list) {
      const v = d[k] || given && given[k] || own(k) || mem[k];
      if (v && good(k, v)) W[k] = v;
      else need.push(k);
    }
    if (need.length && ask) try {
      const name = new Intl.DisplayNames(["en"], { type: "language" }).of(lang), a = await ask("Translate the texts of a small app from English into " + name + ". Short, natural, friendly, as in a good " + name + " app. Keep {1}, {2}, {3} exactly. Answer with only a JSON object: the number as key, the translation as value.\n" + JSON.stringify(Object.fromEntries(need.map((k, i) => [i, k]))), 90 + need.join("").length * 1.4), j = JSON.parse(/\{[\s\S]*\}/.exec(a)[0]);
      need.forEach((k, i) => {
        if (good(k, j[i])) mem[k] = W[k] = j[i].trim();
      });
      localStorage.setItem("kc-ready-" + lang, JSON.stringify(mem));
    } catch (_) {
    }
    return W;
  }
  async function questions(topic, lang, ask) {
    const name = /^en/.test(lang) ? "English" : new Intl.DisplayNames(["en"], { type: "language" }).of(lang), list = (s) => {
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
    const lang = (o.lang || "en").toLowerCase(), [tpl, com] = await Promise.all([text(t.file), text("common")]), [html, css, js] = tpl.split(/\n===(?:css|js)===\n/), [ccss, cjs] = com.split("\n===js===\n");
    if (idea === "Quiz game" && !v.questions && o.ask) v = Object.assign({}, v, { questions: await questions(v.topic, lang, o.ask) });
    const W = await wordsFor([...new Set(phrases(tpl).concat(phrases(com), t.words || []))], lang, o.ask, o.words), w = (k) => W[k] || k, c = o.config || t.pick(v, w, lang);
    if (t.ready && !t.ready(c)) return null;
    const L = o.look || lookOf(t, c, v.wish, c.name + idea), put = (x) => x.replace(/\{\{([^}]+)\}\}/g, (m, k) => esc(w(k))).replace(/\[\[(\w+)\]\]/g, (m, k) => k === "mono" ? esc(initials(c.name)) : k === "gear" ? GEAR : k === "back" ? BACK : esc(c[k] || ""));
    const app = Object.assign({ key: t.file + "-" + (o.id || "1") }, c);
    if (o.url) app.url = o.url;
    const made = t.share && o.made !== false ? '<a class="made" href="https://kc-app.pages.dev/?from=made" target="_blank" rel="noopener">' + esc(w("Made with KC")) + "</a>" : "", F = K.FACES[L.face], font = F && F[0] ? '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=' + F[0] + '&display=swap">\n' : "";
    const page = '<!DOCTYPE html>\n<html lang="' + esc(lang) + '"' + (RTL.test(lang) ? ' dir="rtl"' : "") + '>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n<title>' + esc(c.name) + "</title>\n" + font + '<link rel="stylesheet" href="style.css">\n</head>\n<body>\n' + put(html).replace("<!--made-->", made) + '\n<script src="kit.js"><\/script>\n<script src="script.js"><\/script>\n</body>\n</html>\n';
    return { idea, say: t.say, name: c.name, look: L, config: c, words: W, share: !!t.share, left: left(idea, v.wish), files: { "index.html": page, "style.css": K.css(L) + ccss + css, "kit.js": K.js(), "script.js": "/* " + c.name.replace(/\*\//g, "") + ". What you filled in is in APP, the words of the app are in W. */\n(function () {\nvar APP = " + js0(app) + ";\nvar W = " + js0(W) + ";\n" + cjs + js + "})();\n" } };
  }
  const GEAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h9M17 7h3M4 17h3M11 17h9"/><circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/></svg>', BACK = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m14.5 5-7 7 7 7"/></svg>';
  const one = (f) => f["index.html"].replace('<link rel="stylesheet" href="style.css">', () => "<style>" + f["style.css"] + "</style>").replace(/<script src="(kit|script)\.js"><\/script>/g, (m, n) => "<script>" + f[n + ".js"].replace(/<\/script/gi, "<\\/script") + "<\/script>");
  window.kcReady = { TOOLS, make, one, left, phrases, text, wordsFor, questions, currencyOf, amount, priced, named, percent, timed, counted, linksIn, reachIn, dateIn, partyOf, budgetIn, phoneOf, initials };
})();
