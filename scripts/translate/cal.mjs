/* Dates for the languages a browser does not know. Chrome leaves the calendar words of about 25 of KC's languages out: it writes
   "M12 28, Mon" in Punjabi and plain English in Icelandic. Safari and Firefox know them. This script takes the words from the public
   Unicode data (CLDR) inside Node and puts a small helper with them
     - as one line at the top of lang/<code>.js, for KC itself, and
     - in ready/cal/<code>.txt, for the apps KC makes.
   The helper does nothing when the browser knows the language. Run it last, after build.mjs:  node scripts/translate/cal.mjs   (--check: only look) */
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), check = process.argv.includes("--check");
/* the languages of KC whose dates came out in English or as "M12" in Chrome 141 to 150, measured with .github/ready-check.cjs (part "dates") */
export const CODES = "az be bs gl ha hy ig is ka kk km lo mk mn my ne pa si so sq uz xh yo zu".split(" ");

/* runs in the browser. c.l language, c.m lists of month names, c.w weekdays from Sunday (long, short, narrow), c.p patterns, c.r "today" to seven days ago */
function helper(c) {
  var D = Date.prototype, old = D.toLocaleDateString, all = D.toLocaleString, I = window.Intl || {}, R = I["RelativeTimeFormat"], mine = function (l) { l = Array.isArray(l) ? l[0] : l; return typeof l === "string" && l.slice(0, 2).toLowerCase() === c.l && !/^[a-z]{3}/i.test(l); };
  try { if (old.call(new Date(2026, 11, 28), c.l, { weekday: "long" }).toLowerCase() === c.w[0][1].toLowerCase()) return; } catch (e) { }
  D.toLocaleDateString = function (l, o) {
    var t = this, m = o && o.month, w = o && o.weekday, W = w === "long" ? 0 : w === "short" ? 1 : 2, p; if (!mine(l) || !o || isNaN(t) || (m ? m === "numeric" || m === "2-digit" : !w || o.day)) return old.apply(t, arguments);
    if (!m) return c.w[W][t.getDay()];
    p = c.p[(w ? (W ? "s" : "l") : "") + (o.day ? "d" : "") + (m === "long" ? "L" : "S") + (o.year ? "y" : "")]; if (!p) return old.apply(t, arguments);
    return p.replace(/[{](\w+)[}]/g, function (x, k) { return k === "d" ? t.getDate() : k === "y" ? t.getFullYear() : k === "l" ? c.w[0][t.getDay()] : k === "s" ? c.w[1][t.getDay()] : c.m[k][t.getMonth()]; });
  };
  D.toLocaleString = function (l, o) { return o && o.dateStyle && mine(l) && !isNaN(this) ? this.toLocaleDateString(l, { day: "numeric", month: o.dateStyle === "long" || o.dateStyle === "full" ? "long" : "short", year: "numeric" }) + (o.timeStyle ? ",\u0020" + this.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "") : all.apply(this, arguments); };
  if (R) { var N = function (l, o) { var r = new R(l, o); if (!mine(l)) return r; return { format: function (n, u) { return /^days?$/.test(u) && n <= 0 && n > -8 ? c.r[-n] || "" : r.format(n, u); } }; }; N.supportedLocalesOf = R.supportedLocalesOf; I["RelativeTimeFormat"] = N; }
}

const small = s => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/\n\s*/g, " ").replace(/\s*([{}();,=?:<>&|+])\s*/g, "$1").replace(/\bvar\s+/g, "var ");
const names = (tag, o, type) => (type === "weekday" ? Array.from({ length: 7 }, (_, i) => new Date(2026, 1, 1 + i, 12)) : Array.from({ length: 12 }, (_, i) => new Date(2026, i, 9, 12))).map(d => new Intl.DateTimeFormat(tag, o).formatToParts(d).find(p => p.type === type).value);
export function data(code) {
  const tag = code + "-u-ca-gregory-nu-latn", m = [], put = l => { const k = l.join("|"), i = m.findIndex(x => x.join("|") === k); return i >= 0 ? i : m.push(l) - 1; }, p = {}, w = ["long", "short", "narrow"].map(x => names(tag, { weekday: x }, "weekday"));
  for (const [wk, wn] of [["", ""], ["l", "long"], ["s", "short"]]) for (const day of wk ? [1] : [1, 0]) for (const [mk, mn] of [["L", "long"], ["S", "short"]]) for (const y of [0, 1]) {
    const o = { month: mn, ...(wn && { weekday: wn }), ...(day && { day: "numeric" }), ...(y && { year: "numeric" }) }, f = new Intl.DateTimeFormat(tag, o), i = put(names(tag, o, "month")), d = new Date(2026, 11, 28, 12);
    p[wk + (day ? "d" : "") + mk + (y ? "y" : "")] = f.formatToParts(d).map(x => x.type === "month" ? "{" + i + "}" : x.type === "day" ? "{d}" : x.type === "year" ? "{y}" : x.type === "weekday" ? "{" + (wn === "long" ? "l" : "s") + "}" : x.value).join("").replace(/\s+,/g, ",");
  }
  const r = new Intl.RelativeTimeFormat(code, { numeric: "auto" }); return { l: code, m, w, p, r: Array.from({ length: 8 }, (_, n) => r.format(-n, "day")).map(x => /^-\d/.test(x) ? "" : x) }; /* "-3 d": the data has no words for it, KC then shows the date */
}
const line = code => "(" + small(helper.toString()) + ")(" + JSON.stringify(data(code)) + ");";

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  let old = 0; const dir = path.join(root, "ready", "cal"); if (!check) fs.mkdirSync(dir, { recursive: true });
  for (const code of CODES) {
    const text = line(code), f = path.join(root, "lang", code + ".js"), g = path.join(dir, code + ".txt"), s = fs.readFileSync(f, "utf8"), bare = s.replace(/^\(function helper\(.*\n/m, ""), at = bare.indexOf("window.kcLang="), next = bare.slice(0, at) + text + "\n" + bare.slice(at);
    if (next !== s || !fs.existsSync(g) || fs.readFileSync(g, "utf8") !== text + "\n") { old++; if (!check) { fs.writeFileSync(f, next); fs.writeFileSync(g, text + "\n"); } }
  }
  if (check && old) { console.error(old + " languages have old dates. Run: node scripts/translate/cal.mjs"); process.exit(1); } console.log("calendar words: " + CODES.length + " languages, " + old + (check ? " old" : " written"));
}
