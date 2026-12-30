/* KC agent when things go wrong: every way an AI, the web or the line can fail, with a scripted AI. Run: node .github/agent-break-test.cjs
   The rule: what is finished always reaches the person, what is missing is named, and nothing is called done that is not. */
const K = require("../kc-agent-core.js");
let pass = 0, fail = 0; const ok = (c, l) => { if (c) pass++; else { fail++; console.log("FAIL  " + l); } };
const J = JSON.stringify, bad = (m, x) => { throw Object.assign(new Error(m), x || {}); };
const PLAN = J({ title: "Bakery", done: ["has an email", "has a price list"], steps: [{ do: "Look up flour prices", use: "search", query: "flour price" }, { do: "Write the price list", use: "write", make: "answer" }, { do: "Draw a picture", use: "write", make: "image" }, { do: "Write the email", use: "write", make: "email" }] });
const GOOD = J({ checks: [{ c: 1, ok: true, why: "y" }, { c: 2, ok: true, why: "y" }], fix: [], lesson: null, next: "" });
const MAIL = "Subject: Prices\n\nHello, bread is 3 euro. See you soon.";
function host(o) {
  const h = { mind: K.mind(o.mind), facts: [], room: 13000, today: "30 Dec 2026", changed() {}, log: [], cap: o.cap, calc: async () => ({ out: "1" }), read: async () => null,
    search: async q => { h.log.push("search"); return o.search ? o.search(q) : [{ title: "t", url: "https://a.example.net/x", text: "2 euro" }]; }, draw: async () => { h.log.push("draw"); return o.draw ? o.draw() : "data:,"; },
    ask: async m => { const u = m[1].content, kind = /THIS STEP/.test(u) ? "write" : /strict checker/.test(u) ? "check" : "plan", mail = kind === "write" && /Write the email/.test(u.split("THIS STEP")[1]); h.log.push(mail ? "mail" : kind); h.u = u; if (mail) h.mail = u;
      if (o.ask) { const r = await o.ask(kind, mail, u, h.log.filter(x => x === (mail ? "mail" : kind)).length); if (r !== undefined) return typeof r === "string" ? { text: r, meta: {} } : r; } return { text: kind === "plan" ? PLAN : kind === "check" ? GOOD : mail ? MAIL : "Bread is 3 euro, cake is 5 euro.", meta: {} }; } };
  return h;
}
const go = async (o, job, sig) => { const h = host(o), j = job || K.start("Write my bakery price list and an email"); await K.run(j, h, sig); return { j, h }; };
const st = j => j.steps.map(s => s.state).join();
(async () => {
  let j, h;
  ({ j, h } = await go({ draw: () => bad("Too many pictures now") })); ok(j.status === "partly" && /Subject/.test(K.all(j)) && J(j.miss) === J(["Draw a picture"]) && j.steps[2].err === "Too many pictures now", "a picture that fails never stops the text: " + j.status + " " + st(j));
  { const n = h.log.length; K.again(j); ({ j, h } = await go({}, j)); ok(n && j.status === "done" && j.steps[2].pic && h.log.filter(x => x === "draw").length === 1 && !h.log.includes("write") && !h.log.includes("mail") && !h.log.includes("plan"), "Finish the rest draws only the picture: " + h.log); }
  ({ j, h } = await go({ ask: (k, mail, u, n) => mail && n === 1 ? "" : undefined })); ok(j.status === "done" && j.steps[3].out === MAIL && !/\[\[do:/.test(h.mail), "an empty reply is asked again in a simpler way: " + j.status + " " + j.error);
  ({ j, h } = await go({ ask: (k, mail) => mail ? "" : undefined })); ok(j.status === "partly" && /Bread is 3/.test(K.all(j)) && J(j.miss) === J(["Write the email"]) && h.log.filter(x => x === "mail").length <= 4, "always empty: the rest is handed over and the missing part named: " + j.status + " " + h.log);
  ok(h.log.filter(x => x === "check").length === 1 && !h.log.includes("fix"), "a missing part is not squeezed into another one by a repair");
  ({ j, h } = await go({ ask: (k, mail, u, n) => mail ? n === 1 ? { text: "Subject: Prices\n\nHello, this is the first half of", meta: { partial: true } } : /first half of/.test(u) ? "half of the email and this is the end." : "START AGAIN" : undefined })); ok(j.status === "done" && j.steps[3].out === "Subject: Prices\n\nHello, this is the first half of the email and this is the end.", "an answer that is cut off goes on where it stopped: " + J(j.steps[3].out));
  ({ j, h } = await go({ ask: (k, mail, u, n) => mail ? { text: "Piece number " + n + " of a text that never ends and is always cut", meta: { partial: true } } : undefined })); ok(j.status === "partly" && /Piece number 1/.test(j.steps[3].half) && !/Piece/.test(K.all(j)), "always cut off: the half is kept as a half, never called done: " + j.status + " " + st(j));
  ({ j, h } = await go({ ask: (k, mail, u) => k === "write" && /\[\[do: search/.test(u) ? "[[do: search | more]]" : undefined })); ok(j.status === "done" && h.log.filter(x => x === "search").length <= 7, "an AI that keeps searching is told to write now: " + j.status + " " + h.log);
  ({ j } = await go({ search: () => bad("no net") })); ok(j.status === "partly" && !j.miss.length && j.lost.length === 1, "a broken search does not stop the work");
  ({ j, h } = await go({ ask: (k, mail, u) => mail && /\[\[do: search/.test(u) ? "[[do: search | x]]" : undefined, search: (() => { let n = 0; return () => n++ ? bad("no net") : [{ title: "t", url: "https://a.example.net/x", text: "2" }]; })() })); ok(j.status === "done", "a search that breaks in the middle of a step does not stop it: " + j.status + " " + j.error);
  ({ j } = await go({ ask: (k, mail) => mail ? bad("400 bad request") : undefined })); ok(j.status === "partly" && j.steps[3].err === "400 bad request", "another AI error costs one part, not the job: " + j.status);
  ({ j } = await go({ ask: (k, mail, u, n) => mail && n < 3 ? bad("500 fault") : undefined })); ok(j.status === "done", "KC comes back to a failed step at the end: " + j.status + st(j));
  /* busy and limits: the job may wait; when it gives up the finished parts are handed over */
  ({ j } = await go({ ask: (k, mail) => mail ? bad("busy", { busy: true }) : undefined })); ok(j.status === "failed" && j.busy && j.steps[1].state === "done" && j.steps[3].state === "wait", "busy: it can wait and go on: " + st(j)); K.settle(j); ok(j.status === "partly" && J(j.miss) === J(["Write the email"]) && !/undefined/.test(J(j)), "gave up waiting: what is finished is handed over");
  ({ j } = await go({ ask: (k, mail) => mail ? bad("Used up for today", { limit: true, busy: true, again: 5 }) : undefined })); ok(j.busy && j.again === 5 && j.why === "limit", "a daily limit is told apart from a busy AI");
  ({ j } = await go({ ask: () => bad("busy", { busy: true }) })); ok(j.status === "failed" && !K.made(j), "nothing made: that is a failure, and it says so");
  ({ j } = await go({ ask: k => k === "check" ? bad("busy", { busy: true }) : undefined })); ok(j.status === "done" && !j.checked, "a broken checker: done, but not called checked");
  ({ j } = await go({ ask: k => k === "plan" ? "" : undefined })); ok(j.status === "done", "an empty plan still gives an answer");
  /* a hand that never comes back */
  { const t = Date.now(); ({ j } = await go({ cap: { ask: 60, look: 60, draw: 60 }, ask: (k, mail) => mail ? new Promise(() => {}) : undefined, search: () => new Promise(() => {}), draw: () => new Promise(() => {}) })); ok(Date.now() - t < 3000 && j.busy && j.steps[1].state === "done", "nothing hangs for ever: " + (Date.now() - t) + " ms " + st(j)); }
  { const c = new AbortController(); setTimeout(() => c.abort(), 40); const t = Date.now(); ({ j } = await go({ ask: k => k === "write" ? new Promise(() => {}) : undefined }, null, c.signal)); ok(j.status === "stopped" && Date.now() - t < 1000, "Stop works at once, also when the AI hangs"); }
  /* made-up links are taken out of a job that ended early as well */
  ({ j } = await go({ ask: (k, mail) => mail ? "" : k === "write" ? "See [this](https://made-up.example.net/a) for bread." : undefined })); ok(!/made-up/.test(j.steps[1].out) && /this/.test(j.steps[1].out), "no made-up link in a half finished job");
  { const P = J({ title: "T", done: ["a"], steps: Array.from({ length: 6 }, (_, i) => ({ do: "Part " + i, use: "write", make: "answer" })) }); ({ j } = await go({ ask: (k, mail, u) => k === "plan" ? P : k === "write" && /\[\[do: search/.test(u) ? "[[do: search | more]]" : undefined })); ok(j.steps.every(s => s.state === "done") && j.calls <= K.LIMIT.calls, "six greedy steps still all get written: " + st(j) + " " + j.calls); }
  /* any mix of faults, a thousand jobs: always an end, always what was finished, never a false "done" */
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sums = {}; let wrong = "";
  for (let n = 0; n < 1000 && !wrong; n++) { const p = n % 10 / 12;
    ({ j, h } = await go({ search: () => rnd() < p ? bad("net") : [], draw: () => rnd() < p ? bad("pic") : "data:,", ask: k => { if (rnd() >= p) return undefined; const x = Math.floor(rnd() * 6); return x === 0 ? "" : x === 1 ? { text: "A part of a longer text that was cut off here", meta: { partial: true } } : x === 2 ? "[[do: search | q]]" : x === 3 ? "{ nonsense" : x === 4 ? bad("400") : k === "check" ? "no" : bad("busy", { busy: true }); } }));
    if (j.busy && K.made(j)) K.settle(j); const all = K.all(j), miss = j.steps.filter(s => K.shown(s) && s.state !== "done"); sums[j.status] = (sums[j.status] || 0) + 1;
    if (j.status === "running" || j.status === "stopped") wrong = "no end"; if (j.status === "done" && (miss.length || !all)) wrong = "called done"; if (j.status === "failed" && all) wrong = "threw finished work away"; if (h.log.length > 60) wrong = "too many questions " + h.log.length;
    if (j.status === "partly" && miss.length !== (j.miss || []).length) wrong = "missing part not named"; if (wrong) wrong += " in job " + n + " " + st(j) + " " + j.error; }
  ok(!wrong, "a thousand broken jobs: " + wrong); console.log("a thousand jobs with random faults: " + J(sums));
  console.log(`${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
