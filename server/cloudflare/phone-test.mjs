/* Phone numbers: an account with a number and a password, codes through KC's Telegram bot (free) and by SMS (paid, only to chosen
   countries), a number added to an account, and what must not work. Telegram and Brevo are stand-ins; the real worker.js answers. */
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
  pw = "Blue-river-77",
  NEW = "Green-hill-88",
  ANN = "+36201234567",
  logins = async () => (await (await T.raw(new Request("https://kc.test/"))).json()).logins,
  later = () => T.db.prepare("UPDATE codes SET expires=expires-120000").run(),
  day = () => T.db.prepare("DELETE FROM rate_limits").run() && T.db.prepare("DELETE FROM codes").run(),
  told = () => T.tele.filter((x) => x.what === "sendMessage").at(-1) || {},
  digits = () => (/<code>(\d{6})<\/code>/.exec(told().text) || [])[1];

/* ---------- a number and a password: works for everyone, at no cost ---------- */
ok("KC says that phone numbers work and codes by phone are off", (await logins()).phone === true && (await logins()).telegram === false && (await logins()).sms.length === 0, await logins());
let r = await act({ action: "signup", email: "+36 20 123-4567", password: pw, name: "Ann" });
ok("an account with a phone number", r.ok && r.email === ANN && r.recovery && !r.owner, r);
const rec = r.recovery;
ok("the number can be typed in other ways", (await act({ action: "login", email: "0036 (20) 123 4567", password: pw })).ok && (await act({ action: "login", email: "+36.20.123.4567", password: pw })).ok);
for (const x of ["06201234567", "36201234567", "+3620", "+36 20 123 4567 890 123", "+36 20 abc 4567", "12345", "+0036201234567"]) ok("not a number with a country: " + x, /with its country|valid email/.test((await act({ action: "login", email: x, password: pw })).error || ""));
ok("the same number twice is refused", /phone number already has a KC account/.test((await act({ action: "signup", email: ANN, password: pw })).error));
ok("a wrong password says so in words for phones", (await act({ action: "login", email: ANN, password: "wrong-one-1" })).error === "Wrong phone number or password.");
r = await act({ action: "resetPassword", email: ANN, code: rec, password: NEW });
ok("the recovery code works for a phone account", r.ok && r.recovery !== rec && (await act({ action: "login", email: ANN, password: NEW })).ok, r);
ok("without a sender there is no phone code, and KC says so", /not switched on/.test((await act({ action: "sendCode", email: ANN })).error));

/* ---------- the owner switches Telegram on ---------- */
ok("only the owner can", !(await act({ action: "loginSetup", session: r.session, telegram: T.bot })).ok);
ok("and only after showing who they are", /Confirm it's you/.test((await act({ action: "loginSetup", session: T.owner.session, telegram: T.bot })).error));
ok("something else than a token is refused", /isn't a bot token/.test((await T.boss({ action: "loginSetup", telegram: "hello" })).error));
ok("a wrong token is refused by Telegram", /does not know this token/.test((await T.boss({ action: "loginSetup", telegram: "1234567890:AAE" + "z".repeat(32) })).error) && (await logins()).telegram === false);
r = await T.boss({ action: "loginSetup", telegram: T.bot });
const hook = T.tele.find((x) => x.what === "setWebhook");
ok("the right token: on, and Telegram knows where to report", r.ok && r.telegram === "KcCodesBot" && hook.url === "https://kc.test/telegram" && hook.secret_token.length >= 32 && (await logins()).telegram === true, r);
const kept = T.db.prepare("SELECT v FROM kc_state WHERE k='login-telegram'").get().v;
ok("the token is locked away and never comes back out", !kept.includes(T.bot.slice(11)) && !kept.includes(hook.secret_token) && !JSON.stringify(r).includes(T.bot.slice(11)));

/* ---------- a code through Telegram ---------- */
const tell = async (message, secret = hook.secret_token) => (await T.raw(new Request("https://kc.test/telegram", { method: "POST", headers: { "X-Telegram-Bot-Api-Secret-Token": secret }, body: JSON.stringify({ update_id: 1, message }) }))).status,
  who = (id) => ({ from: { id }, chat: { id, type: "private" } }),
  open = async (link) => (await T.raw(new Request(link))).headers.get("Location"),
  share = (id, phone, owner = id) => tell({ ...who(id), contact: { phone_number: phone, user_id: owner } });
/* the whole way: ask in KC, open the bot, press the button, read the code */
const byBot = async (phone, id = 77) => {
  const a = await act({ action: "sendCode", email: phone });
  const start = new URL(await open(a.open)).searchParams.get("start");
  await tell({ ...who(id), text: "/start " + start });
  await share(id, phone.replace("+", ""));
  return digits();
};
r = await act({ action: "sendCode", email: ANN });
ok("KC sends the person to its own address first", r.ok && r.by === "telegram" && r.open.startsWith("https://kc.test/auth/telegram?t="), r);
ok("nothing about the code is in the answer", !/\d{6}(?!\w)/.test(JSON.stringify({ ...r, open: "" })));
let go = await open(r.open);
ok("and from there to the bot", /^https:\/\/t\.me\/KcCodesBot\?start=[0-9a-f]{32}$/.test(go), go);
ok("a made-up link goes home, not to Telegram", (await open("https://kc.test/auth/telegram?t=hello")) === "https://kc-app.pages.dev/");
const token = new URL(go).searchParams.get("start");
ok("a message that isn't from Telegram is refused", (await tell({ ...who(5), text: "/start " + token }, "wrong")) === 403 && (await tell({ ...who(5), text: "/start " + token }, "")) === 403);
let n = T.tele.length;
await tell({ ...who(77), text: "/start " + token });
ok("the bot asks for the number with a button, and shows only its end", told().reply_markup.keyboard[0][0].request_contact === true && told().text.includes("+36 ••• ••67") && !told().text.includes("1234567") && !digits(), told());
await share(77, "36201234567", 88);
ok("somebody else's contact does not count", /somebody else's/.test(told().text) && !digits());
await share(99, "36201234567");
ok("nor does a chat that KC did not ask", /expired/.test(told().text) && !digits());
await share(77, "36201234567");
const code = digits();
ok("the right number gets the six digits, with a button to copy them", /^\d{6}$/.test(code || "") && told().chat_id === 77 && told().reply_markup.inline_keyboard[0][0].copy_text.text === code, told());
await share(77, "36201234567");
ok("once: a second press sends no new code", /expired/.test(told().text));
r = await act({ action: "verifyCode", email: ANN, code: code === "111111" ? "222222" : "111111" });
ok("a wrong code says how many tries are left", !r.ok && r.left === 4 && /wrong or has expired/.test(r.error), r);
r = await act({ action: "checkCode", email: ANN, code });
ok("the code can be checked before a new password is typed", r.ok && !r.session, r);
r = await act({ action: "resetPassword", email: ANN, code, password: pw });
ok("and then sets it", r.ok && r.session && r.email === ANN && (await act({ action: "login", email: ANN, password: pw })).ok, r);
ok("the code works once", !(await act({ action: "verifyCode", email: ANN, code })).ok);
day();
const bobCode = await byBot("+447911123456", 12);
r = await act({ action: "verifyCode", email: "+447911123456", code: bobCode });
ok("a new person comes in with only a phone", r.ok && r.email === "+447911123456" && !r.nopw, r);
ok("their devices say how they came in", (await act({ action: "devices", session: r.session })).rows[0].way === "Phone code");
day();
r = await act({ action: "sendCode", email: "+447911123456" });
await tell({ ...who(12), text: "/start " + new URL(await open(r.open)).searchParams.get("start") });
await share(12, "447911999999");
ok("another number than the one typed gets no code", /another number/.test(told().text) && !digits());
for (let i = 0; i < 5; i++) r = await act({ action: "verifyCode", email: "+447911123456", code: "000000" });
ok("five wrong codes: none left", r.left === 0, r);
r = await act({ action: "verifyCode", email: "+447911123456", code: "000000" });
ok("then it is over", /Too many wrong codes/.test(r.error), r);
n = 0;
day();
for (let i = 0; i < 7; i++) n += (await act({ action: "sendCode", email: "+447911123450" })).ok ? 1 : 0;
ok("one number: five codes in six hours", n === 5, n);

/* ---------- a number added to an account with an email ---------- */
day();
let dan = await T.join("dan@example.com");
r = await act({ action: "phoneAdd", session: dan.session, phone: "+49 151 2345 6789" });
const dAdd = async (phone, id) => {
  const start = new URL(await open(r.open)).searchParams.get("start");
  await tell({ ...who(id), text: "/start " + start });
  await share(id, phone.slice(1));
  return digits();
};
const dc = await dAdd("+4915123456789", 31);
ok("not without the code", !(await act({ action: "phoneOn", session: dan.session, phone: "+4915123456789", code: "123123" })).ok && !(await act({ action: "devices", session: dan.session })).phone);
r = await act({ action: "phoneOn", session: dan.session, phone: "+4915123456789", code: dc });
ok("with the code the number belongs to the account", r.ok && (await act({ action: "devices", session: dan.session })).phone === "+4915123456789", r);
r = await act({ action: "login", email: "+4915123456789", password: pw });
ok("number and password open the account with the email", r.ok && r.email === "dan@example.com", r);
ok("nobody can make a second account with it", /already has a KC account/.test((await act({ action: "signup", email: "+4915123456789", password: pw })).error));
const eva = await T.join("eva@example.com");
ok("nor add it to another account", /already has a KC account/.test((await act({ action: "phoneAdd", session: eva.session, phone: "+4915123456789" })).error));
ok("nor add a number that is an account itself", /already has a KC account/.test((await act({ action: "phoneAdd", session: eva.session, phone: ANN })).error));
day();
let c2 = await byBot("+4915123456789", 31);
r = await act({ action: "resetPassword", email: "+4915123456789", code: c2, password: NEW });
ok("forgot the password: the code on the phone sets a new one for the email account", r.ok && r.email === "dan@example.com" && (await act({ action: "login", email: "dan@example.com", password: NEW })).ok && !(await act({ action: "login", email: "dan@example.com", password: pw })).ok, r);
ok("every other sign-in ended", !(await act({ action: "devices", session: dan.session })).ok);
dan = r;
ok("the number stays, and the email does not count as confirmed by it", (await act({ action: "devices", session: dan.session })).phone === "+4915123456789" && (await act({ action: "devices", session: dan.session })).proved === false);
day();
await T.boss({ action: "loginSetup", mail: T.brevo });
await act({ action: "sendCode", email: "dan@example.com" });
r = await act({ action: "verifyCode", email: "dan@example.com", code: /\d{6}/.exec(T.letters.at(-1).subject)[0] });
ok("whoever proves the email first takes away a number that was added before", r.ok && r.nopw && !(await act({ action: "devices", session: r.session })).phone, r);
ok("so the number opens nothing any more", !(await act({ action: "login", email: "+4915123456789", password: NEW })).ok);
dan = r;
day();
r = await act({ action: "phoneAdd", session: dan.session, phone: "+4915123456789" });
r = await act({ action: "phoneOn", session: dan.session, phone: "+4915123456789", code: await dAdd("+4915123456789", 31) });
ok("adding a number is told by email", r.ok && T.letters.at(-1).to === "dan@example.com" && /phone number was added/.test(T.letters.at(-1).subject) && !T.letters.at(-1).text.includes("23456789"), T.letters.at(-1));
ok("taking it off", (await act({ action: "phoneOff", session: dan.session })).ok && !(await act({ action: "devices", session: dan.session })).phone);
ok("the owner's account never gets a phone door", /keeps it safe/.test((await act({ action: "phoneAdd", session: T.owner.session, phone: "+36301112233" })).error));
ok("an account with a number doesn't need a second one", /already sign in with a phone/.test((await act({ action: "phoneAdd", session: (await act({ action: "login", email: ANN, password: pw })).session, phone: "+36301112233" })).error));

/* ---------- SMS: only with bought messages, only to chosen countries ---------- */
day();
ok("without credits it can't be switched on", /no SMS credits/.test((await T.boss({ action: "loginSetup", sms: "36", day: 4 })).error) && (await logins()).sms.length === 0);
T.credits = 100;
r = await T.boss({ action: "loginSetup", sms: "36, +44", day: 4 });
ok("with credits it can", r.ok && r.sms.lands.join() === "36,44" && r.sms.day === 4 && (await logins()).sms.join() === "36,44", r);
r = await act({ action: "sendCode", email: ANN, by: "sms" });
const sms = T.texts.at(-1) || {},
  sc = (/^\d{6}/.exec(sms.content) || [])[0];
ok("a message goes out, with the line that lets the phone fill it in", r.ok && r.by === "sms" && !r.open && sms.recipient === "36201234567" && sms.type === "transactional" && sms.content.endsWith("\n\n@kc-app.pages.dev #" + sc), sms);
ok("not again within a minute", /Wait a minute/.test((await act({ action: "sendCode", email: ANN, by: "sms" })).error));
ok("its code signs in", (await act({ action: "verifyCode", email: ANN, code: sc })).ok);
r = await act({ action: "sendCode", email: "+998901234567", by: "sms" });
ok("another country gets no message, only Telegram", r.by === "telegram" && T.texts.length === 1, r);
await T.boss({ action: "loginSetup", off: "telegram" });
ok("Telegram off: the bot's reports stop and the token is gone", T.tele.at(-1).what === "deleteWebhook" && (await logins()).telegram === false && !T.db.prepare("SELECT v FROM kc_state WHERE k='login-telegram'").get() && (await tell({ ...who(1), text: "/start" })) === 403);
later();
ok("then a country without SMS is told so", /this country yet/.test((await act({ action: "sendCode", email: "+998901234567" })).error));
for (let i = 0; i < 6; i++) await act({ action: "sendCode", email: "+44791112340" + i });
ok("never more a day than the owner allowed", T.texts.length === 4, T.texts.length);
ok("and it says so", /all its messages for today/.test((await act({ action: "sendCode", email: "+447911123499" })).error));
await T.boss({ action: "loginSetup", off: "mail" });
ok("Brevo off: SMS is off too", (await logins()).sms.length === 0 && (await logins()).mail === false);

/* ---------- the owner's side ---------- */
r = await T.boss({ action: "people" });
ok("customers with a number are in the list", (r.rows || []).some((x) => x.email === ANN), Object.keys(r));
r = await T.boss({ action: "person", who: ANN });
ok("and open like the others", r.ok, r);
/* ---------- deleting ---------- */
r = await act({ action: "login", email: ANN, password: pw });
r = await act({ action: "deleteAccount", session: r.session, password: pw });
ok("an account with a number can be deleted, and nothing with the number stays", r.ok && ["users", "passwords", "codes", "licences"].every((t) => !T.db.prepare("SELECT 1 FROM " + t + " WHERE email=?").get(ANN)) && !T.db.prepare("SELECT 1 FROM phones").get(), r);
log(`${good} passed, ${bad} failed`);
process.exit(bad ? 1 : 0);
