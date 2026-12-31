/* Builds privacy.html and terms.html (the public pages the App Store and Google Play link to)
   from mobile/src/legal.json, the same text the phone app shows. Run: node scripts/build-legal.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const L = JSON.parse(readFileSync(new URL("../mobile/src/legal.json", import.meta.url)));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
for (const [file, doc] of [["privacy.html", L.privacy], ["terms.html", L.terms]]) {
  const who = [L.operator && `KC is run by ${esc(L.operator)}.`, L.contact && `Contact: <a href="mailto:${esc(L.contact)}">${esc(L.contact)}</a>`].filter(Boolean).join(" ") || "Contact details will be added here before KC opens in the App Store and Google Play.";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://kc-app.pages.dev/${file}"><link rel="icon" href="icon-192.png"><meta name="description" content="KC's ${esc(doc.title)}, in plain words."><title>KC · ${esc(doc.title)}</title><meta name="robots" content="index">
<style>:root{color-scheme:dark light}body{margin:0;background:#0b0a09;color:#ece6da;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 22px 80px}h1{font-size:30px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:17px;margin:28px 0 6px;color:#d6b46a}
.d{color:#9c968b;font-size:14px;margin-bottom:22px}a{color:#d6b46a}p{margin:0 0 10px}
@media (prefers-color-scheme:light){body{background:#faf8f4;color:#1b1813}.d{color:#6b655b}h2{color:#8a6a24}a{color:#8a6a24}}</style></head>
<body><main><h1>${esc(doc.title)}</h1><div class="d">Last updated ${esc(L.updated)}</div><p>${esc(doc.intro)}</p>
${doc.sections.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join("\n")}
${who ? `<h2>Contact</h2><p>${who}</p>` : ""}
<p style="margin-top:32px"><a href="./">Open KC</a> · <a href="${file === "privacy.html" ? "terms.html" : "privacy.html"}">${file === "privacy.html" ? "Terms of Service" : "Privacy Policy"}</a> · <a href="credits.html">Licences and thanks</a></p>${L.operator ? `<p class="d">© 2026 ${esc(L.operator)}. All rights reserved.</p>` : ""}</main></body></html>
`;
  writeFileSync(new URL("../" + file, import.meta.url), html);
}
/* Google Play asks for a web page where people can delete their account without the app. */
const mail = `mailto:${esc(L.contact)}?subject=${encodeURIComponent("Delete my KC account")}`;
writeFileSync(new URL("../delete-account.html", import.meta.url), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://kc-app.pages.dev/delete-account.html"><link rel="icon" href="icon-192.png"><meta name="description" content="How to delete your KC account and everything saved with it."><title>Delete your KC account</title><meta name="robots" content="index">
<style>:root{color-scheme:dark light}body{margin:0;background:#0b0a09;color:#ece6da;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 22px 80px}h1{font-size:30px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:17px;margin:28px 0 6px;color:#d6b46a}
.d{color:#9c968b;font-size:14px;margin-bottom:22px}a{color:#d6b46a}p{margin:0 0 10px}
@media (prefers-color-scheme:light){body{background:#faf8f4;color:#1b1813}.d{color:#6b655b}h2{color:#8a6a24}a{color:#8a6a24}}</style></head>
<body><main><h1>Delete your KC account</h1><p>This is for the KC app and website, run by ${esc(L.operator)}.</p>
<h2>In the app or on the website</h2><p>1. <a href="./">Open KC</a> and sign in.<br>2. Open the menu and choose Account.<br>3. Choose Delete my account and confirm. It is deleted straight away.</p>
<h2>If you can't sign in</h2><p>Write from the email address of the account to <a href="${mail}">${esc(L.contact)}</a> with the subject "Delete my KC account". It is deleted within 30 days.</p>
<h2>What is deleted</h2><p>Your email, name, country, language, plan, password hash, synced data, stored photos, notification token, licences and usage counts. A card subscription is cancelled.</p>
<h2>What is kept</h2><p>Records of payments you made, for as long as tax and accounting rules require. Chats live on your own device: they go when you delete the app or clear its data. A subscription bought through Apple or Google must be cancelled in your phone's subscription settings.</p>
<p style="margin-top:32px"><a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Service</a></p></main></body></html>
`);
/* Apple asks for a support page with a way to reach a person. */
writeFileSync(new URL("../support.html", import.meta.url), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://kc-app.pages.dev/support.html"><link rel="icon" href="icon-192.png"><meta name="description" content="Help with KC: signing in, payments, wrong answers, deleting your account, and how to write to us."><title>KC support</title><meta name="robots" content="index">
<style>:root{color-scheme:dark light}body{margin:0;background:#0b0a09;color:#ece6da;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 22px 80px}h1{font-size:30px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:17px;margin:28px 0 6px;color:#d6b46a}
.d{color:#9c968b;font-size:14px;margin-bottom:22px}a{color:#d6b46a}p{margin:0 0 10px}
@media (prefers-color-scheme:light){body{background:#faf8f4;color:#1b1813}.d{color:#6b655b}h2{color:#8a6a24}a{color:#8a6a24}}</style></head>
<body><main><h1>KC support</h1><p>Write to ${esc(L.operator)} at <a href="mailto:${esc(L.contact)}?subject=KC%20support">${esc(L.contact)}</a>. Say which phone or computer you use and what went wrong. Never send a password, recovery code, API key or card number.</p>
<h2>I can't sign in</h2><p>On the sign-in screen choose Forgot password and use the recovery code you saved when you made your account. If you lost it, write to us from the email address of the account.</p>
<h2>I paid and Pro is not on</h2><p>Sign in with the same email you used to pay, then open Settings and Plans. If it is still off, write to us with the date and amount.</p>
<h2>An answer is wrong or offensive</h2><p>Tap the flag under the answer and pick a reason. KC's owner reads these reports.</p>
<h2>Stop sending messages to AI companies</h2><p>In the phone app, open Settings and tap AI permission.</p>
<h2>Delete my account</h2><p>See <a href="delete-account.html">Delete your KC account</a>.</p>
<p style="margin-top:32px"><a href="./">Open KC</a> · <a href="privacy.html">Privacy Policy</a> · <a href="terms.html">Terms of Service</a></p></main></body></html>
`);
console.log("legal pages: privacy.html, terms.html, delete-account.html, support.html");
/* Whose work KC is, and whose work KC uses. Skill texts are counted from skills/lib-index.json, so the list is never behind. */
const LIBS = [["marked","Christopher Jeffrey and contributors","MIT"],["highlight.js, with the GitHub themes","Ivan Sagalaev and contributors","BSD-3-Clause"],["KaTeX and its fonts","Khan Academy and contributors","MIT"],["Silero VAD, speech detector","Silero Team","MIT"],["PDF.js","Mozilla Foundation","Apache-2.0"],["TypeScript","Microsoft Corporation","Apache-2.0"],["Pyodide, Python in the browser","the Pyodide contributors and Mozilla","MPL-2.0"],["Python and its standard library","Python Software Foundation","PSF-2.0"],["pdf-lib","Andrew Dillon, Cantoo Scribe and contributors","MIT"],["signature_pad","Szymon Nowak and contributors","MIT"],["ts-fsrs, the day a flashcard comes back","Open Spaced Repetition","MIT"],["mammoth.js","Michael Williamson","BSD-2-Clause"],["DOMPurify","Cure53 and contributors","Apache-2.0"],["Tesseract.js and Tesseract","the Tesseract authors and Project Naptha","Apache-2.0"],["MediaPipe and its models","Google LLC","Apache-2.0"],["WebLLM","the MLC AI team","Apache-2.0"],["Qwen 3.5, on the phone","the Qwen team","Apache-2.0"],["MiniCPM5, on the phone","OpenBMB","Apache-2.0"],["Thinking Orbs","Jakub Antalik","MIT"],["Symbiote, the liquid in the dark and light switch","Vishal Kaithoju","MIT"],["Phosphor Icons, in the logo maker","Phosphor Icons","MIT"],["OpenCC, for Traditional Chinese","the OpenCC authors","MIT and Apache-2.0"],["Bricolage Grotesque","The Bricolage Grotesque Project Authors","SIL OFL 1.1"],["Letters in the logo maker","ten font projects, named in logo/LICENSES.txt","SIL OFL 1.1"]];
const by = {}; for (const x of JSON.parse(readFileSync(new URL("../skills/lib-index.json", import.meta.url))).items) { if (!x.licence || /^Owner/.test(x.licence)) continue; const g = /github\.com\/([^/]+\/[^/#?]+)/.exec(x.repository || ""), who = g ? g[1].replace(/\.git$/, "") : (x.lib || "").split("/")[2].replace(/^claude_/, "") + " (Claude plugin)"; const k = who + "|" + x.licence; by[k] = (by[k] || 0) + 1; }
const skills = Object.entries(by).map(([k, n]) => [...k.split("|"), n]).sort((a, b) => a[0].toLowerCase() < b[0].toLowerCase() ? -1 : 1), css = readFileSync(new URL("../terms.html", import.meta.url), "utf8").match(/<style>[\s\S]*?<\/style>/)[0];
writeFileSync(new URL("../credits.html", import.meta.url), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="https://kc-app.pages.dev/credits.html"><link rel="icon" href="icon-192.png"><meta name="description" content="The free and open-source work KC is built with, and its licences."><title>KC · Licences and thanks</title><meta name="robots" content="noindex">
${css.replace("</style>", "table{width:100%;border-collapse:collapse;font-size:14px;margin:6px 0 10px}td{padding:7px 10px 7px 0;border-top:1px solid #8884;vertical-align:top;overflow-wrap:anywhere}td:last-child{text-align:right;padding-right:0;white-space:nowrap}</style>")}</head>
<body><main><h1>Licences and thanks</h1><div class="d">Last updated ${esc(L.updated)}</div>
<p>KC was created by and belongs to ${esc(L.operator)}. Copyright © 2026 ${esc(L.operator)}. All rights reserved.</p>
<p>KC also uses work by other people. It stays theirs, under their own licences. Thank you to all of them.</p>
<h2>AI models on KC's server</h2><p>Gemma (Google), gpt-oss and Whisper (OpenAI), GLM (Z.ai), Mistral Small (Mistral AI), FLUX.1 schnell (Black Forest Labs) and Llama 3.1 (Meta), run by Cloudflare. A newer model of the same family can take over.</p>
<p><b>Built with Llama.</b> Llama 3.1 is licensed under the Llama 3.1 Community License, Copyright © Meta Platforms, Inc. All Rights Reserved.</p>
<h2>Software and fonts</h2><table>${LIBS.map(([a, b, c]) => `<tr><td>${esc(a)}<br><span class="d">${esc(b)}</span></td><td>${esc(c)}</td></tr>`).join("")}</table>
<h2>Skill texts</h2><p>These authors share the skills you can add in KC.</p><table>${skills.map(([a, b, n]) => `<tr><td>${esc(a)}</td><td>${n} · ${esc(b)}</td></tr>`).join("")}</table>
<h2>Licence texts</h2><p><a href="licences/mit.txt">MIT</a> · <a href="licences/apache-2.0.txt">Apache 2.0</a> · <a href="licences/bsd.txt">BSD</a> · <a href="licences/mpl-2.0.txt">Mozilla Public License 2.0</a> · <a href="fonts/OFL-bricolage-grotesque.txt">SIL Open Font License</a> · <a href="logo/LICENSES.txt">Logo maker</a></p>
<h2>Something missing or wrong?</h2><p>Write to <a href="mailto:${esc(L.contact)}">${esc(L.contact)}</a> and it will be corrected.</p>
<p style="margin-top:32px"><a href="./">Open KC</a> · <a href="terms.html">Terms of Service</a> · <a href="privacy.html">Privacy Policy</a></p></main></body></html>
`);
