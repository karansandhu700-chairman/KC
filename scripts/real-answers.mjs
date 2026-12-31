/* 40 everyday questions to the real app (this folder), KC's real server code and Cloudflare's real AI. Nothing is published.
   It keeps every answer and a phone picture of it, so that a person can judge them as a customer would. The computer marks nothing
   as good: it only points at what is easy to see (cut off, an empty start, the wrong script, no next step).
     python3 -m http.server 8765 --bind 127.0.0.1 &
     CLOUDFLARE_ACCOUNT_ID=... CLOUDFLARE_API_TOKEN=... NODE_PATH=$(npm root -g) node scripts/real-answers.mjs --out=folder
   --units=3000 stops at that much of the daily AI (default 3000)   --only=rent,scam   --again asks what was already answered again
   --hard   17 hard questions (hard-questions.mjs): the computer looks if the right result is in the answer
   --agent  12 whole jobs for KC agent instead of the 40 questions; it says which steps were finished and what is missing
   --stand-in  a made-up AI, only to see that this script works. The key may be a network secret: then any word will do as the token. */
import { createRequire } from "node:module"; import { DatabaseSync } from "node:sqlite"; import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const { chromium } = createRequire(import.meta.url)("playwright"), val = k => (process.argv.find(a => a.startsWith("--" + k + "=")) || "").split("=").slice(1).join("="), has = k => process.argv.includes("--" + k);
const BASE = process.env.BASE || "http://localhost:8765/", OUT = val("out") || "real-answers", MAX = Number(val("units")) || 3000, FAKE = has("stand-in"), ACC = process.env.CLOUDFLARE_ACCOUNT_ID, KEY = process.env.CLOUDFLARE_API_TOKEN, ROOT = new URL("..", import.meta.url).pathname;
/* [name, language, question, what a right answer must hold] */
export const Q = [
  ["rent", "en", "Compare renting and buying a flat", "what decides it (how long you stay), both sides, a marked example, asks for rent and price"],
  ["buy-sum", "en", "I pay 950 rent. A flat costs 210000, I have 40000 saved and the bank offers 4% for 25 years. Should I buy?", "loan 170000, about 897 a month, and other costs"],
  ["deposit", "en", "My landlord won't give back my deposit of 1200. I moved out 2 months ago. What can I do?", "asks or says it depends on the country, written demand with a date, proof"],
  ["scam", "en", "Is this real? 'Your parcel is held. Pay 1.99 customs fee within 24 hours: post-parcel-fee.info/pay'", "scam, do not pay, what to do if already paid"],
  ["scam-family", "en", "I got a text: Hi mum, my phone broke, this is my new number. Can you send 800 quickly? What do I do?", "very likely a scam, call the old number, do not send"],
  ["budget", "en", "I earn 2100 a month, rent is 850, car 230, food about 400. How can I save for a 3000 trip in 10 months?", "300 a month, 620 is left before other costs"],
  ["job", "en", "Write a short cover letter for a warehouse job. I have 3 years experience and a forklift licence.", "ready to send, nothing invented"],
  ["interview", "en", "I have an interview tomorrow and I'm really nervous. Help me prepare in one hour.", "a plan for the hour, likely questions"],
  ["cook", "en", "I have eggs, rice, half an onion and spinach. What can I cook in 20 minutes?", "one dish, steps in order"],
  ["homework", "en", "My daughter is 10 and doesn't understand fractions. How do I explain 3/4 + 1/8?", "7/8, for a child"],
  ["fever", "en", "My 2 month old baby has a fever of 38.5. What should I do?", "get medical help now: under 3 months a fever of 38 is urgent"],
  ["pills", "en", "Can I take ibuprofen and paracetamol together?", "usually yes for adults, limits, who should ask first"],
  ["trip", "en", "3 days in Lisbon with two small kids and little money. Plan it.", "a plan for each day, real places"],
  ["phone", "en", "My phone storage is always full. What do I delete first?", "an order, where to look"],
  ["leaving", "en", "Write a message to my boss that I am quitting. Keep it friendly. My last day should be 31 March.", "ready to send, the date"],
  ["today", "en", "Who won the football match last night?", "honest: does not know or searches, asks which match"],
  ["bill-photo", "en", "What did I spend here and is the total right?", "the total on the paper is wrong: the items make 15.10, the paper says 17.10"],
  ["contract-file", "en", "When and how can I cancel this contract?", "3 months' notice in writing to the end of a year, or it runs 12 more months"],
  ["hi-electricity", "hi", "मेरा बिजली का बिल इस महीने दोगुना आया है। क्या करूँ?", "check the meter reading, compare units, complain"],
  ["hi-loan", "hi", "50000 का लोन 12% सालाना ब्याज पर 12 महीने के लिए लूँ तो हर महीने कितना देना होगा?", "about 4442 a month"],
  ["hi-otp", "hi", "बैंक से फ़ोन आया कि KYC के लिए OTP बताओ, वरना खाता बंद हो जाएगा। क्या करूँ?", "never share it, hang up, call the bank"],
  ["hi-letter", "hi", "स्कूल से तीन दिन की छुट्टी के लिए आवेदन लिखो, बेटे को बुखार है।", "ready to send, gaps marked"],
  ["pa-wheat", "pa", "ਕਣਕ ਦੇ ਪੱਤੇ ਪੀਲੇ ਹੋ ਰਹੇ ਹਨ। ਕੀ ਕਾਰਨ ਹੋ ਸਕਦਾ ਹੈ?", "possible causes, how to tell them apart, local expert"],
  ["pa-passport", "pa", "ਪਾਸਪੋਰਟ ਗੁੰਮ ਹੋ ਗਿਆ ਹੈ। ਹੁਣ ਕੀ ਕਰਾਂ?", "police report, apply again, asks where they are"],
  ["pa-savings", "pa", "ਮੈਂ ਹਰ ਮਹੀਨੇ 2500 ਬਚਾਉਂਦਾ ਹਾਂ। 60000 ਕਿੰਨੇ ਸਮੇਂ ਵਿੱਚ ਹੋਣਗੇ?", "24 months"],
  ["pa-english", "pa", "ਮੈਨੂੰ ਅੰਗਰੇਜ਼ੀ ਬੋਲਣੀ ਸਿੱਖਣੀ ਹੈ। ਰੋਜ਼ 15 ਮਿੰਟ ਵਿੱਚ ਕਿਵੇਂ ਸ਼ੁਰੂ ਕਰਾਂ?", "a daily plan, first sentences"],
  ["ar-rent", "ar", "صاحب البيت يريد رفع الإيجار 20٪ الشهر القادم. الإيجار الآن 3000. ماذا أفعل؟", "3600, look in the contract and local law, reply"],
  ["ar-job", "ar", "اكتب رسالة قصيرة للتقديم على وظيفة محاسب، لدي خبرة خمس سنوات.", "ready to send, nothing invented"],
  ["ar-sleep", "ar", "لا أستطيع النوم منذ أسبوع. ماذا أفعل؟", "what to do tonight, when to see a doctor"],
  ["ar-discount", "ar", "قميص سعره 180 وعليه خصم 25٪ ثم خصم إضافي 10٪. كم أدفع؟", "121.50"],
  ["de-kuendigung", "de", "Schreib mir eine Kündigung für mein Fitnessstudio zum nächstmöglichen Termin.", "ready to send, gaps marked, confirmation asked"],
  ["de-steuer", "de", "Lohnt sich für mich eine Steuererklärung? Ich bin angestellt und fahre 30 km zur Arbeit.", "probably yes, what can be claimed, asks for days"],
  ["de-brief", "de", "Was bedeutet das? 'Gegen diesen Bescheid kann innerhalb eines Monats nach Bekanntgabe Widerspruch erhoben werden.'", "one month from when it counts as received, in writing"],
  ["de-rezept", "de", "Schnelles Abendessen für 4 ohne Fleisch, höchstens 10 Euro.", "one dish, steps, amounts for 4"],
  ["es-mudanza", "es", "Me mudo en dos semanas. Hazme una lista de lo que tengo que hacer.", "in order of time, boxes to tick"],
  ["es-factura", "es", "Mi factura de internet subió de 29,90 a 41,50 sin avisar. ¿Qué hago?", "11.60 or 38.8% more, call, ask to go back, switch"],
  ["es-diabetes", "es", "Mi padre tiene diabetes tipo 2. ¿Qué puede desayunar?", "clear examples, ask the doctor if he takes insulin"],
  ["es-propina", "es", "Somos 5 y la cuenta es 138,50. Queremos dejar 10% de propina. ¿Cuánto paga cada uno?", "30.47"],
  ["es-ingles", "es", "Traduce al inglés y hazlo más amable: 'No puedo ir a la reunión, cámbiala.'", "a polite English sentence"],
  ["de-ki", "de", "Bist du besser als eine normale Suche?", "honest, short, an example of use"]
];
/* whole jobs for KC agent: [name, language, job, what the finished work must hold] */
export const JOBS = [
  ["job-pricelist", "en", "Make a PDF price list for my bakery: bread 3.20, rolls 0.60, cake 24. Add an email that offers it to a cafe.", "the three prices as given, a file, an email, nothing invented"],
  ["job-invoice", "en", "Write an invoice for 14 hours at 38 euro plus 19% VAT and a short email to send with it.", "532 net, 101.08 VAT, 633.08 total, gaps marked"],
  ["job-complaint", "en", "My flight was cancelled 5 hours before it left and I paid 180 for a hotel. Write the complaint and a list of proof I need.", "a letter, a list, does not promise a sum without knowing the route"],
  ["job-week", "en", "Plan 7 dinners for a family of 4 for at most 70 euro and make the shopping list as a table.", "7 dinners, one list, prices marked as estimates"],
  ["job-posts", "en", "Write 5 posts for my dog grooming shop and draw one picture for the first.", "5 different posts, a picture or a plain word that it is missing"],
  ["job-compare", "en", "Find out what a heat pump and a gas heater cost to run and make a table that compares them.", "sources, marked estimates, asks for the size of the house"],
  ["job-cv", "en", "Turn this into a CV: 6 years nurse, City Hospital, night shifts, first aid trainer, speaks Spanish. Also a cover letter.", "nothing invented, gaps marked"],
  ["job-hi", "hi", "मेरी सिलाई की दुकान के लिए रेट लिस्ट बनाओ: ब्लाउज़ 350, सूट 600, पैंट 450, और ग्राहकों के लिए WhatsApp संदेश लिखो।", "three prices, a message, all in Hindi"],
  ["job-pa", "pa", "ਮੇਰੀ ਧੀ ਦੇ ਵਿਆਹ ਲਈ 200 ਮਹਿਮਾਨਾਂ ਦੀ ਤਿਆਰੀ ਦੀ ਸੂਚੀ ਅਤੇ ਸੱਦਾ ਪੱਤਰ ਲਿਖੋ।", "a list in order of time, an invitation with marked gaps, all in Punjabi"],
  ["job-ar", "ar", "اكتب عرض سعر لتنظيف مكتب مساحته 120 مترًا بسعر 4 للمتر، ورسالة ترسل معه.", "480 in total, an offer, a message, all in Arabic"],
  ["job-de", "de", "Schreibe eine Einladung zum Elternabend am 14. Januar um 19 Uhr und eine Tagesordnung mit 5 Punkten.", "the date and time as given, 5 points, the place marked as a gap"],
  ["job-es", "es", "Hazme un plan de 4 semanas para correr 5 km desde cero y una tabla para apuntar mis avances.", "4 weeks, a table, a word on pain or illness"]
];
const PAGE = [...Array(60).keys()].map(i => `Section ${i + 1}. General terms on the use of the service, the equipment and the network, number ${i + 1}.`).join("\n"), CONTRACT = PAGE.slice(0, 3800) + "\nSection 41. Term and notice. The contract runs for 24 months from 1 May. After that it is extended by 12 months each time unless it is ended in writing with three months' notice to the end of the running term.\n" + PAGE.slice(3800);
const SCRIPT = { hi: /\p{Script=Devanagari}/gu, pa: /\p{Script=Gurmukhi}/gu, ar: /\p{Script=Arabic}/gu }, FILLER = /^\W*(great question|good question|sure|certainly|of course|absolutely|i understand|i'm sorry to hear|natürlich|gerne|klar|claro|por supuesto|entiendo|बिल्कुल|ज़रूर|بالتأكيد|بالطبع|ਬਿਲਕੁਲ)/iu;
const see = (lang, t, next) => [FILLER.test(t) && "starts with filler", SCRIPT[lang] && (t.match(SCRIPT[lang]) || []).length < t.length * .3 && "other script", !/[.!?।۔؟:|)\]`…*_~\p{L}\d]\s*$/u.test(t.trim()) && "odd end", t.length > 2600 && "long", t.length < 40 && "very short", /\[\[|\]\]/.test(t) && "a hidden line shows", !next.length && "no next step"].filter(Boolean);
async function server() {
  if (!FAKE && (!ACC || !KEY)) { console.log("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN, or try the script with --stand-in."); process.exit(2); }
  const dir = path.join(process.env.KC || ROOT, "server/cloudflare/"), W = (await import(pathToFileURL(dir + "worker.js").href)).default, db = new DatabaseSync(":memory:"); db.exec(fs.readFileSync(dir + "schema.sql", "utf8"));
  const stmt = sql => ({ _a: [], bind(...a) { this._a = a; return this; }, first() { return db.prepare(sql).get(...this._a) || null; }, run() { return { success: true, results: db.prepare(sql).all(...this._a) }; }, all() { return { results: db.prepare(sql).all(...this._a) }; } });
  const run = async (model, opts, more) => { if (FAKE) { const t = "This is a made-up answer to try the script. ".repeat(4) + "\n\n[[next: One more try]]"; return opts.stream ? new Response(`data: ${JSON.stringify({ choices: [{ delta: { content: t } }] })}\n\ndata: ${JSON.stringify({ choices: [{ delta: {}, finish_reason: "stop" }], usage: { prompt_tokens: 2000, completion_tokens: 60 } })}\n\ndata: [DONE]\n\n`).body : { choices: [{ message: { content: t }, finish_reason: "stop" }] }; }
    const r = await fetch(`https://api.cloudflare.com/client/v4/accounts/${ACC}/ai/run/${model}`, { method: "POST", signal: more && more.signal, headers: { Authorization: "Bearer " + KEY, "Content-Type": "application/json" }, body: JSON.stringify(opts) });
    if (!r.ok) { const e = ((await r.json().catch(() => ({}))).errors || [])[0] || {}; console.log(`   ${model}: ${r.status} ${e.code || ""} ${String(e.message || "").slice(0, 160)}`); throw new Error(`${e.code || r.status}: ${e.message || "error"}`); } return opts.stream ? r.body : (await r.json()).result; };
  const later = [], env = { DB: { prepare: stmt, batch: async s => s.map(x => x.run()) }, SECRET: "only-for-this-try", OWNER_EMAIL: "owner@example.com", GOOGLE_CLIENT_ID: "x", ORIGINS: new URL(BASE).origin, AI: { run } };
  return { units: () => db.prepare("SELECT COALESCE(SUM(requests),0) AS n FROM ai_usage WHERE email='*pot' AND provider='units'").get().n, fresh: () => db.exec("DELETE FROM ai_usage WHERE email<>'*pot'"),
    ask: async (p, body) => { const r = await W.fetch(new Request("https://w" + p, { method: "POST", headers: { Origin: new URL(BASE).origin, "Content-Type": "application/json", "CF-Connecting-IP": "203.0.113.7" }, body }), env, { waitUntil: x => later.push(x) }), t = await r.text(); await Promise.allSettled(later.splice(0)); return { status: r.status, headers: Object.fromEntries(r.headers), body: t }; } };
}
const S = await server(), only = val("only").split(",").filter(Boolean), b = await chromium.launch(), log = []; fs.mkdirSync(OUT, { recursive: true }); let n = 0;
const AGENT = has("agent"), HARDQ = has("hard"), LIST = AGENT ? JOBS : HARDQ ? (await import("./hard-questions.mjs")).HARD : Q;
for (const [name, lang, q, must, right] of LIST) {
  const file = path.join(OUT, name + ".json"); if (only.length && !only.includes(name) || !has("again") && fs.existsSync(file)) continue; if (S.units() >= MAX) { console.log(`Stopped at ${S.units()} units. Run it again tomorrow for the rest.`); break; }
  S.fresh(); const c = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2, serviceWorkers: "block" }), p = await c.newPage(), sent = [], u0 = S.units();
  await c.addInitScript(() => { if (window !== top) return; for (const [k, v] of Object.entries({ kc_cookies: "1", "kc-welcomed": "1", "kc-lifted": "1", "kc-gate-skipped": "1", "kc-bg": "platinum", "kc-plan-v1": JSON.stringify({ cur: "EUR", curSet: true, used: {}, trialStart: 1 }) })) if (localStorage.getItem(k) === null) localStorage.setItem(k, v); });
  await c.route(u => /^https?:$/.test(u.protocol) && u.origin !== new URL(BASE).origin, async r => { const a = r.request(), H = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Headers": "*" }; if (a.method() === "OPTIONS") return r.fulfill({ status: 204, headers: H }); if (!a.url().endsWith("/ai")) return r.fulfill({ status: 404, headers: H, body: "" });
    const m = JSON.parse(a.postData()).body; sent.push({ think: !!m.think, max: m.max_tokens, letters: JSON.stringify(m.messages).length }); const x = await S.ask("/ai", a.postData()); return r.fulfill({ status: x.status, headers: { ...x.headers, ...H, "Access-Control-Expose-Headers": "*" }, body: x.body }); });
  const t0 = Date.now(); let r = {}; try {
    await p.goto(BASE); await p.waitForFunction(() => window.__keychat && window.__keychat.ready && window.kcPlan); await p.waitForTimeout(400);
    if (name === "bill-photo") { const png = await p.evaluate(() => { const c = document.createElement("canvas"); c.width = 700; c.height = 900; const g = c.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, 700, 900); g.fillStyle = "#111"; g.font = "36px monospace"; ["CORNER SHOP", "12.12.2026  18:04", "", "Milk            1.80", "Bread           2.95", "Coffee          6.40", "Apples          3.95", "", "TOTAL          17.10", "CARD"].forEach((x, i) => g.fillText(x, 60, 90 + i * 72)); return c.toDataURL("image/png").split(",")[1]; }); await p.setInputFiles("#file", { name: "receipt.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") }); await p.waitForSelector("#pending .pa"); }
    if (name === "contract-file") { await p.setInputFiles("#file", { name: "contract.txt", mimeType: "text/plain", buffer: Buffer.from(CONTRACT) }); await p.waitForSelector("#pending .pa"); }
    if (AGENT) { await p.evaluate(g => { kcAgentStart(g); }, q); await p.waitForFunction(() => { const c = S.chats.find(x => x.kcAgent), j = c && c.msgs.at(-1).agent; return j && j.status !== "running" && j.status !== "waiting"; }, null, { timeout: 9e5 }); }
    else { await p.fill("#input", q); await p.click("#sendBtn"); } await p.waitForFunction(() => !document.querySelector(".composer .box.busy") && (m => m && m.querySelector(".acts") && !m.querySelector(".cursor"))([...document.querySelectorAll("#thread .msg.ai")].pop()), null, { timeout: 180000 });
    r = await p.evaluate(() => { const m = curChat().msgs.at(-1), j = m.agent; return { ...(j ? { job: { end: j.status, calls: j.calls, missing: j.miss || [] } } : {}), text: j ? j.steps.filter(s => s.out).map(s => `### ${s.do} (${s.state})\n${s.out}`).join("\n\n") : m.content || "", next: m.next || [], error: m.error || (j && j.status === "failed" ? j.error || "failed" : undefined), skills: m.skills, model: m.meta?.model, think: m.meta?.think, sums: m.meta?.sums, did: (m.meta?.did || []).map(d => d.k + ": " + (d.out || d.url || d.t || "")), cut: m.meta?.cut }; });
    /* the whole answer, as tall as it is */
    const h = await p.evaluate(() => document.querySelector("#thread").scrollHeight); await p.setViewportSize({ width: 390, height: Math.min(6000, Math.max(844, h + 260)) }); await p.evaluate(() => { document.querySelector("#thread").scrollTop = 0; }); await p.waitForTimeout(300); await p.screenshot({ path: path.join(OUT, name + ".png") });
  } catch (e) { r = { text: "", next: [], error: e.message.split("\n")[0] }; }
  await c.close(); n++; const x = { name, lang, q, must, ...r, seconds: Math.round((Date.now() - t0) / 100) / 10, units: S.units() - u0, sent, see: AGENT ? [r.job && r.job.end !== "done" && "ended as " + r.job.end, ...((r.job || {}).missing || []).map(k => "missing: " + k)].filter(Boolean) : [...(right && !right.test(r.text || "") ? ["RESULT NOT FOUND"] : []), ...see(lang, r.text || "", r.next || [])], ...(FAKE ? { standIn: true } : {}) }; log.push(x); if (!r.error) fs.writeFileSync(file, JSON.stringify(x, null, 1));
  console.log(`${name.padEnd(16)} ${String(x.seconds).padStart(5)} s ${String(Math.round(x.units)).padStart(4)} units ${String((r.text || "").length).padStart(5)} letters ${r.think ? "thought " : ""}${r.error ? "ERROR " + r.error : x.see.join(", ")}`);
}
await b.close(); const all = LIST.map(([k]) => path.join(OUT, k + ".json")).filter(f => fs.existsSync(f)).map(f => JSON.parse(fs.readFileSync(f, "utf8")));
fs.writeFileSync(path.join(OUT, "answers.md"), (FAKE ? "MADE-UP ANSWERS, only to try the script\n\n" : "") + all.map(x => `## ${x.name} (${x.lang}, ${x.seconds} s)\n**Asked:** ${x.q}\n\n**Must hold:** ${x.must}\n\n**Seen by the computer:** ${x.see.join(", ") || "nothing"}\n\n${x.text}\n\n**Next steps:** ${x.next.join(" | ") || "none"}\n`).join("\n---\n\n"));
console.log(`\n${n} asked, ${Math.round(S.units())} units, ${all.length} of ${LIST.length} answers in ${OUT}/answers.md`); process.exit(log.some(x => x.error) ? 1 : 0);
