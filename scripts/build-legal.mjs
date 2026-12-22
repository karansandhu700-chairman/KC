/* Builds privacy.html and terms.html (the public pages the App Store and Google Play link to)
   from mobile/src/legal.json, the same text the phone app shows. Run: node scripts/build-legal.mjs */
import { readFileSync, writeFileSync } from "node:fs";
const L = JSON.parse(readFileSync(new URL("../mobile/src/legal.json", import.meta.url)));
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
for (const [file, doc] of [["privacy.html", L.privacy], ["terms.html", L.terms]]) {
  const who = [L.operator && `KC is run by ${esc(L.operator)}.`, L.contact && `Contact: <a href="mailto:${esc(L.contact)}">${esc(L.contact)}</a>`].filter(Boolean).join(" ") || "Contact details will be added here before KC opens in the App Store and Google Play.";
  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>KC · ${esc(doc.title)}</title><meta name="robots" content="index">
<style>:root{color-scheme:dark light}body{margin:0;background:#0b0a09;color:#ece6da;font:16px/1.6 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif}
main{max-width:720px;margin:0 auto;padding:48px 22px 80px}h1{font-size:30px;margin:0 0 4px;letter-spacing:-.02em}h2{font-size:17px;margin:28px 0 6px;color:#d6b46a}
.d{color:#9c968b;font-size:14px;margin-bottom:22px}a{color:#d6b46a}p{margin:0 0 10px}
@media (prefers-color-scheme:light){body{background:#faf8f4;color:#1b1813}.d{color:#6b655b}h2{color:#8a6a24}a{color:#8a6a24}}</style></head>
<body><main><h1>${esc(doc.title)}</h1><div class="d">Last updated ${esc(L.updated)}</div><p>${esc(doc.intro)}</p>
${doc.sections.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join("\n")}
${who ? `<h2>Contact</h2><p>${who}</p>` : ""}
<p style="margin-top:32px"><a href="./">Open KC</a> · <a href="${file === "privacy.html" ? "terms.html" : "privacy.html"}">${file === "privacy.html" ? "Terms of Service" : "Privacy Policy"}</a></p></main></body></html>
`;
  writeFileSync(new URL("../" + file, import.meta.url), html);
}
console.log("legal pages: privacy.html, terms.html");

if (!L.contact || !L.operator) throw new Error("Missing KC operator or support email");
const support = esc(L.contact);
const body = readFileSync(new URL("../privacy.html", import.meta.url), "utf8")
  .split("<body>")[0].replace(/<title>.*?<\/title>/,"<title>KC · Support and account deletion</title>");
writeFileSync(new URL("../support.html",import.meta.url),body + `<body><main>
<h1>KC support</h1>
<p>For help with sign-in, billing or the app, contact ${esc(L.operator)} at <a href="mailto:${support}">${support}</a>. Tell us which device you use and what went wrong. Keep passwords, recovery codes, API keys and card details private.</p>
<h2 id="delete">Delete your KC account and data</h2>
<p>In KC, open the menu, choose Account and select Delete my account. You can also request deletion here without reinstalling KC.</p>
<p><a href="mailto:${support}?subject=Delete%20my%20KC%20account">Email a deletion request</a> from your registered address or write to ${support} with the subject “Delete my KC account”. If you used an Apple relay address, include that address. We verify ownership before deleting data. Sending an email does not immediately erase the account.</p>
<p>${esc(L.privacy.sections.find(([h]) => h === "Keeping and deleting")[1])}</p>
<p>For a recurring web subscription, confirm cancellation in your billing account. Ask support about any pending payment before deleting.</p>
<p><a href="./">Open KC</a> · <a href="privacy.html">Privacy</a> · <a href="terms.html">Terms</a></p>
</main></body></html>\n`);
