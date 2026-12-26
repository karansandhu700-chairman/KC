/* Emails through Brevo (a stand-in): the owner switches them on, codes to sign in, a new password with a code, confirming an
   email, and what must not work. The real worker.js answers. */
import { town } from "./stand-in.mjs";
let good = 0,
  bad = 0;
const log = console.log;
console.log = (...a) => {
  if (!String(a[0]).startsWith('{"at"')) log(...a);
};
const ok = (t, v, more) => {
  if (v) good++;
  else bad++;
  log((v ? "PASS " : "FAIL ") + t + (v || more === undefined ? "" : ": " + JSON.stringify(more).slice(0, 500)));
};
const T = await town(),
  act = T.act,
  last = () => T.letters.at(-1) || {},
  digits = () => (/\d{6}/.exec(last().subject) || [""])[0],
  later = () => T.db.prepare("UPDATE codes SET expires=expires-120000").run(),
  logins = async () => (await (await T.raw(new Request("https://kc.test/"))).json()).logins;

/* ---------- off ---------- */
ok("without a key there is no email way in, and KC says so", (await logins()).mail === false && /not switched on/.test((await act({ action: "sendCode", email: "ann@example.com" })).error));

/* ---------- the owner switches it on ---------- */
ok("only the owner can", !(await act({ action: "loginSetup", session: (await T.join("eve@example.com")).session, mail: T.brevo })).ok);
ok("and only after showing who they are", /Confirm it's you/.test((await act({ action: "loginSetup", session: T.owner.session, mail: T.brevo })).error));
ok("a key of another kind is refused", /isn't a Brevo API key/.test((await T.boss({ action: "loginSetup", mail: "xsmtpsib-" + "a".repeat(64) })).error));
ok("a wrong key is refused by Brevo", /does not know this key/.test((await T.boss({ action: "loginSetup", mail: "xkeysib-" + "b".repeat(64) })).error));
T.senders = [{ id: 1, email: "owner@example.com", active: false }];
ok("a sender that is not confirmed is said", /no confirmed sender/.test((await T.boss({ action: "loginSetup", mail: T.brevo })).error) && (await logins()).mail === false);
T.senders = [{ id: 1, email: "owner@example.com", active: true }];
let r = await T.boss({ action: "loginSetup", mail: T.brevo });
ok("the right key: on, with a letter to the owner", r.ok && r.mail === "owner@example.com" && last().to === "owner@example.com" && (await logins()).mail === true, r);
const kept = T.db.prepare("SELECT v FROM kc_state WHERE k='login-mail'").get().v;
ok("the key is locked away and never comes back out", !kept.includes(T.brevo.slice(8, 40)) && !JSON.stringify(r).includes("xkeysib"));

/* ---------- a code to sign in ---------- */
r = await act({ action: "sendCode", email: "ann@example.com" });
const first = digits();
ok("a code goes to the person", r.ok && last().to === "ann@example.com" && first.length === 6 && !JSON.stringify(r).includes(first));
ok("not again within a minute", /Wait a minute/.test((await act({ action: "sendCode", email: "ann@example.com" })).error));
ok("a wrong code is refused", /wrong or has expired/.test((await act({ action: "verifyCode", email: "ann@example.com", code: first === "123456" ? "654321" : "123456" })).error));
ok("the code of one person is nothing for another", /wrong or has expired/.test((await act({ action: "verifyCode", email: "eve@example.com", code: first })).error));
r = await act({ action: "verifyCode", email: "ann@example.com", code: first.slice(0, 3) + " " + first.slice(3), dev: "Mac computer" });
ok("the right one opens the account", r.ok && r.session && r.email === "ann@example.com" && !r.nopw, r);
const ann = r.session;
ok("it works once", !(await act({ action: "verifyCode", email: "ann@example.com", code: first })).ok);
r = await act({ action: "devices", session: ann });
ok("the account knows that the email is confirmed", r.proved === true && r.rows[0].way === "Email code" && r.rows[0].name === "Mac computer", r);

/* ---------- five wrong tries ---------- */
later();
await act({ action: "sendCode", email: "ann@example.com" });
const second = digits();
for (let i = 0; i < 5; i++) await act({ action: "verifyCode", email: "ann@example.com", code: "000000" });
ok("after five wrong tries even the right code is dead", /Too many wrong codes/.test((await act({ action: "verifyCode", email: "ann@example.com", code: second })).error));

later();
await act({ action: "sendCode", email: "ann@example.com" });
const rush = digits(),
  many = await Promise.all(Array.from({ length: 24 }, (_, i) => act({ action: "verifyCode", email: "ann@example.com", code: String(200000 + i) })));
ok("24 tries at the same moment: only five count, then the code is dead", many.filter((x) => /wrong or has expired/.test(x.error)).length <= 5 && !(await act({ action: "verifyCode", email: "ann@example.com", code: rush })).ok, many.map((x) => x.error));

/* ---------- a password from before the email was confirmed ---------- */
await T.join("bob@example.com");
await act({ action: "sendCode", email: "bob@example.com" });
r = await act({ action: "verifyCode", email: "bob@example.com", code: digits() });
ok("whoever set a password before the email was proved is out, and the person hears it", r.ok && r.nopw === true && !(await act({ action: "login", email: "bob@example.com", password: "Blue-river-77" })).ok, r);
let cat = await T.join("cat@example.com");
await act({ action: "sendCode", email: "cat@example.com" });
ok("confirming needs the code", !(await act({ action: "confirmMail", session: cat.session, code: "111111" })).ok && (await act({ action: "devices", session: cat.session })).proved === false);
ok("confirming from inside the account", (await act({ action: "confirmMail", session: cat.session, code: digits() })).proved && (await act({ action: "devices", session: cat.session })).proved === true);
later();
await act({ action: "sendCode", email: "cat@example.com" });
r = await act({ action: "verifyCode", email: "cat@example.com", code: digits() });
ok("then a sign-in by code leaves the password alone", r.ok && !r.nopw && (await act({ action: "login", email: "cat@example.com", password: "Blue-river-77" })).ok, r);

/* ---------- forgot the password ---------- */
later();
await act({ action: "sendCode", email: "cat@example.com" });
const third = digits();
ok("a weak new password is refused and the code still works", !(await act({ action: "resetPassword", email: "cat@example.com", code: third, password: "short" })).ok);
r = await act({ action: "resetPassword", email: "cat@example.com", code: third, password: "New-river-88" });
ok("a new password with the code", r.ok && /^\w{4}-/.test(r.recovery) && (await act({ action: "login", email: "cat@example.com", password: "New-river-88" })).ok && !(await act({ action: "login", email: "cat@example.com", password: "Blue-river-77" })).ok, r);
ok("every other phone is signed out", !(await act({ action: "devices", session: cat.session })).ok);
ok("the new recovery code works, the used email code doesn't", !(await act({ action: "resetPassword", email: "cat@example.com", code: third, password: "New-river-99" })).ok && (await act({ action: "resetPassword", email: "cat@example.com", code: r.recovery, password: "New-river-99" })).ok);
later();
await act({ action: "sendCode", email: "nobody@example.com" });
ok("no account: nothing is made", /no KC account/.test((await act({ action: "resetPassword", email: "nobody@example.com", code: digits(), password: "New-river-88" })).error) && !T.db.prepare("SELECT 1 FROM users WHERE email='nobody@example.com'").get());

/* ---------- a withdrawal's receipt, the owner's notes ---------- */
await act({ action: "withdraw", session: ann, name: "Ann", email: "ann@example.com", said: "KC Pro" });
ok("the receipt of a withdrawal comes by email", T.letters.some((l) => l.to === "ann@example.com" && /your withdrawal W\w{8,}/.test(l.subject)));
await T.boss({ action: "payPrefer", way: "link", on: false });
ok("the owner gets a letter when a payment setting changes", /payment settings changed/.test(last().subject) && last().to === "owner@example.com", last());

/* ---------- the free allowance, a refusal, off again ---------- */
T.db.prepare("UPDATE rate_limits SET n=250 WHERE k LIKE 'mail:%'").run();
ok("before the free allowance is gone KC stops", /all its emails for today/.test((await act({ action: "sendCode", email: "dan@example.com" })).error));
await T.boss({ action: "payPrefer", way: "link", on: true });
ok("the owner's own notes still go out", /payment settings changed/.test(last().subject));
T.db.prepare("UPDATE rate_limits SET n=1 WHERE k LIKE 'mail:%'").run();
T.refuse = "Sender is not valid";
ok("what the email company says is passed on", /refused: Sender is not valid/.test((await act({ action: "sendCode", email: "fay@example.com" })).error));
T.refuse = "";
ok("a letter that didn't go out makes nobody wait", (await act({ action: "sendCode", email: "fay@example.com" })).ok);
const from = (ip, n) => T.raw(new Request("https://kc.test/", { method: "POST", headers: { "CF-Connecting-IP": ip }, body: JSON.stringify({ action: "sendCode", email: `p${n}@example.com` }) })).then((x) => x.json());
let sent = 0;
for (let i = 0; i < 24; i++) sent += (await from("10.9.9.9", i)).ok ? 1 : 0;
ok("one connection gets at most 20 codes a day, another still gets one", sent === 20 && (await from("10.9.9.10", 99)).ok, sent);
r = await T.boss({ action: "loginSetup", off: "mail" });
ok("off: the key is deleted and the button goes", r.mail === "" && !T.db.prepare("SELECT 1 FROM kc_state WHERE k='login-mail'").get() && (await logins()).mail === false, r);
ok("on and off are in the history, without the key", T.db.prepare("SELECT COUNT(*) n FROM owner_log WHERE what LIKE 'emails switched%'").get().n === 2 && !JSON.stringify(T.db.prepare("SELECT * FROM owner_log").all()).includes("xkeysib"));

log(`\n${good} checks passed${bad ? ", " + bad + " FAILED" : ""}`);
process.exit(bad ? 1 : 0);
