(function() {
  "use strict";
  if (window.kcOwner) return;
  const E = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
  const cash = (cents, cur) => {
    const c = String(cur || "usd").toUpperCase(), n = (Number(cents) || 0) / 100;
    try {
      return new Intl.NumberFormat("en", { style: "currency", currency: c, currencyDisplay: "narrowSymbol" }).format(n);
    } catch (_) {
      return n.toFixed(2) + " " + c;
    }
  };
  const cashFull = (cents, cur) => cash(cents, cur) + (/^(aud|cad|nzd|hkd|sgd|twd|mxn|dkk|nok|sek|czk)$/i.test(cur || "") ? " " + String(cur).toUpperCase() : "");
  const num = (n) => new Intl.NumberFormat("en").format(Number(n) || 0), s1 = (n, one, many) => num(n) + " " + (Number(n) === 1 ? one : many || one + "s");
  const and = (l) => l.length > 1 ? l.slice(0, -1).join(", ") + " and " + l[l.length - 1] : l[0] || "";
  const when = (t) => typeof t === "number" ? t : Date.parse(String(t || "").replace(" ", "T").replace(" UTC", "Z").replace(/^(\d{4}-\d\d-\d\d)$/, "$1T12:00:00Z"));
  const day = (t) => {
    const d = when(t);
    return d ? new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) : "";
  };
  const clock = (t) => {
    const d = when(t);
    return d ? day(d) + ", " + new Date(d).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }) : "";
  };
  const ago = (t) => {
    const m = Math.max(0, Math.round((Date.now() - when(t)) / 6e4));
    return m < 1 ? "just now" : m < 60 ? s1(m, "minute") + " ago" : m < 1440 ? s1(Math.round(m / 60), "hour") + " ago" : m < 43200 ? s1(Math.round(m / 1440), "day") + " ago" : day(when(t));
  };
  const svg = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const WAY = { paypal: "PayPal", card: "Stripe", revolut: "Revolut", link: "Revolut", apple: "Apple", google: "Google Play" };
  const PLAN = (p) => p === "year" ? "KC Pro, one year" : p === "month" ? "KC Pro, one month" : p || "KC Pro";
  const NONE = "Information unavailable.";
  const ICON = {
    home: '<path d="M4 10.5 12 4l8 6.5V20h-5.5v-5.5h-5V20H4z"/>',
    earn: '<path d="M4 19V9m5.3 10V5m5.4 14v-7M20 19V8"/>',
    paid: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10.5h18M15 15h2.5"/>',
    people: '<circle cx="9" cy="8.5" r="3.5"/><path d="M3 19.5c.7-3.3 3-5 6-5s5.300 1.700 6 5M16 5.300a3.500 3.500 0 0 1 0 6.400M18 15c1.700.700 2.700 2.200 3 4.500"/>',
    price: '<path d="M4 4h7.500L20 12.500 12.500 20 4 11.500z"/><circle cx="8.300" cy="8.300" r="1.300"/>',
    app: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
    safe: '<path d="M12 3.500 5 6v5.500c0 4.300 2.900 7.300 7 9 4.100-1.700 7-4.700 7-9V6z"/><path d="m9 12 2.200 2.200L15.200 10"/>',
    help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.600a2.400 2.400 0 1 1 3.500 2.100c-.8.4-1.200.9-1.200 1.800M12 16.700v.1"/>',
    more: '<path d="M5 12h.01M12 12h.01M19 12h.01"/>',
    back: '<path d="M14.500 5.500 8 12l6.500 6.500"/>',
    go: '<path d="m9.500 5.500 6.500 6.500-6.500 6.500"/>'
  };
  const PAGES = [["home", "Overview"], ["earn", "My earnings"], ["paid", "Get paid"], ["people", "Customers"], ["price", "Pricing"], ["app", "Application"], ["safe", "Security"], ["help", "Help"]];
  const TABS = {
    earn: [["list", "Payments"], ["bank", "Bank transfers"], ["costs", "Expenses"], ["report", "Report"]],
    paid: [["how", "How I get paid"], ["set", "Payment settings"], ["log", "Changes"]],
    people: [["all", "Everyone"], ["subs", "Subscriptions"], ["back", "Money back"]],
    price: [["plans", "Plans and prices"], ["codes", "Discount codes"], ["limits", "What customers get"]],
    app: [["now", "How it runs"], ["errors", "Errors"], ["parts", "Switches"], ["logins", "Sign-in buttons"], ["copies", "Copies of KC"]]
  };
  const css = document.createElement("style");
  css.textContent = `
#kcPanel .bd{padding:0!important;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;overflow:hidden!important;color:var(--kd-text);font-size:16px;line-height:1.5;text-align:left}
#kcPanel .hd{max-width:none!important;padding-inline:20px 8px!important}#kcPanel .ow-page{overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;padding:4px 20px 40px}
#kcPanel .ow-in{max-width:760px;margin:0 auto}
#kcPanel .ow-nav{display:flex;border-top:1px solid var(--kd-line);background:var(--sheet);padding-bottom:env(safe-area-inset-bottom)}
#kcPanel .ow-nav button{flex:1 1 0;min-width:0;min-height:58px;padding:7px 2px 6px;border:0;background:none;color:var(--kd-soft);font:inherit;font-size:12px;line-height:1.2;display:grid;justify-items:center;align-content:center;gap:4px;cursor:pointer}
#kcPanel .ow-nav button[aria-current]{color:var(--kd-text);font-weight:600}#kcPanel .ow-nav button[aria-current] svg{color:var(--kd-mark)}
@media (max-width:899px){#kcPanel .ow-nav button{position:relative}#kcPanel .ow-nav button svg{position:relative;z-index:1}#kcPanel .ow-nav button[aria-current] svg{color:#14110a}#kcPanel .ow-nav button[aria-current]::after{content:"";position:absolute;left:50%;top:5px;width:50px;height:30px;margin-left:-25px;border-radius:999px;background:var(--kd-gold,#cda650)}}
#kcPanel svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:1.700;stroke-linecap:round;stroke-linejoin:round;flex:none}
#kcPanel .ow-nav [data-wide]{display:none}
@media (min-width:900px){#kcPanel .bd{grid-template-columns:232px minmax(0,1fr);grid-template-rows:minmax(0,1fr)}#kcPanel .ow-nav{order:-1;flex-direction:column;gap:2px;border:0;border-right:1px solid var(--kd-line);padding:8px 12px 20px}
  #kcPanel .ow-nav button{flex:none;display:flex;justify-content:flex-start;align-items:center;gap:12px;min-height:44px;padding:0 12px;border-radius:12px;font-size:15px}#kcPanel .ow-nav button[aria-current]{background:var(--kd-hover)}#kcPanel .ow-nav [data-wide]{display:flex}#kcPanel .ow-nav [data-more]{display:none}#kcPanel .ow-page{padding:12px 40px 64px}}
@media (hover:hover){#kcPanel .ow-nav button:hover{color:var(--kd-text)}#kcPanel .ow-row:is(button):hover,#kcPanel .ow-todo button.ow-go:hover{background:var(--kd-hover)}}
#kcPanel button:focus-visible,#kcPanel :is(input,select,textarea,summary):focus-visible{outline:2px solid var(--kd-text);outline-offset:2px}
#kcPanel h2{margin:14px 0 6px;font-size:clamp(24px,6.500vw,32px);line-height:1.200;font-weight:600;letter-spacing:-.02em;text-wrap:balance}
#kcPanel h3{margin:36px 0 8px;font-size:18px;font-weight:600;line-height:1.300}#kcPanel h4{margin:20px 0 4px;font-size:16px;font-weight:600}
#kcPanel p{margin:0 0 12px;max-width:66ch}#kcPanel .ow-soft{color:var(--kd-soft);font-size:14px}#kcPanel small{font-size:14px;color:var(--kd-soft)}
#kcPanel .ow-tabs{display:flex;gap:4px;overflow-x:auto;scrollbar-width:none;margin:4px -20px 8px;padding:4px 20px;position:sticky;top:-4px;background:var(--sheet);z-index:2}
#kcPanel .ow-tabs::-webkit-scrollbar{display:none}
#kcPanel .ow-tabs button{flex:none;min-height:44px;padding:0 14px;border:1px solid transparent;border-radius:999px;background:none;color:var(--kd-soft);font:inherit;font-size:15px;cursor:pointer}#kcPanel .ow-tabs button{position:relative}#kcPanel .ow-tabs button[aria-selected=true]{color:var(--kd-text);font-weight:600}#kcPanel .ow-tabs button[aria-selected=true]::after{content:"";position:absolute;left:13px;right:13px;bottom:3px;height:3px;border-radius:3px;background:var(--kd-gold,#cda650)}
#kcPanel .bd{position:relative}#kcPanel .bd.kd-slide .ow-tabs button[aria-selected=true]::after,#kcPanel .ow-nav.kd-slide button[aria-current]::after{opacity:0}#kcPanel .bd>.kd-pill{z-index:3}#kcPanel .ow-nav{position:relative}#kcPanel .ow-nav button{position:relative;z-index:1;transition:color .2s}#kcPanel .ow-nav svg{transition:color .2s}#kcPanel .ow-nav.kd-slide button[aria-current]{background:none}
@media (min-width:900px){#kcPanel .ow-tabs{margin-inline:0;padding-inline:0}}
/* what to do */
#kcPanel .ow-todo{margin:20px 0 0;border:1px solid var(--kd-bar);border-radius:16px;overflow:hidden}#kcPanel .ow-todo ol{list-style:none;margin:0;padding:0}#kcPanel .ow-todo li+li{border-top:1px solid var(--kd-line)}#kcPanel .ow-todo details{border:0;border-top:1px solid var(--kd-line)}#kcPanel .ow-todo summary{padding:0 16px;font-size:15px}#kcPanel .ow-todo details li:first-child{border-top:1px solid var(--kd-line)}
#kcPanel .ow-todo li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:4px 16px;align-items:center;padding:14px 16px}#kcPanel .ow-todo b{font-weight:600}#kcPanel .ow-todo p{margin:2px 0 0;font-size:14px;color:var(--kd-soft)}
#kcPanel .ow-ok{margin:20px 0 0;padding:14px 16px;border:1px solid var(--kd-line);border-radius:16px;font-size:15px}
/* the road of the money */
#kcPanel .ow-road{list-style:none;margin:12px 0 0;padding:0}
#kcPanel .ow-road li{position:relative;padding:0 0 22px 34px}#kcPanel .ow-road li:last-child{padding-bottom:0}
#kcPanel .ow-road li:before{content:"";position:absolute;left:5px;top:6px;width:12px;height:12px;border-radius:50%;border:2px solid var(--kd-rule);background:var(--sheet);z-index:1}
#kcPanel .ow-road li:after{content:"";position:absolute;left:12px;top:18px;bottom:-6px;width:2px;background:var(--kd-rule)}#kcPanel .ow-road li:last-child:after{display:none}
#kcPanel .ow-road li.on:before{background:var(--kd-bar);border-color:var(--kd-bar)}#kcPanel .ow-road li.on:not(.edge):after{background:var(--kd-bar)}#kcPanel .ow-road li.bad:before{background:var(--kd-bad);border-color:var(--kd-bad)}
#kcPanel .ow-road b{display:block;font-weight:600;font-variant-numeric:tabular-nums}#kcPanel .ow-road span{display:block;font-size:14px;color:var(--kd-soft)}#kcPanel .ow-road .big{font-size:22px;line-height:1.250;letter-spacing:-.01em}
@media (min-width:700px){#kcPanel .ow-road.flat{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr)}#kcPanel .ow-road.flat li{padding:30px 14px 0 0}#kcPanel .ow-road.flat li:before{left:0;top:4px}#kcPanel .ow-road.flat li:after{left:16px;right:0;top:11px;bottom:auto;width:auto;height:2px}}
/* question and answer, a plain list, rows of people and payments */
#kcPanel .ow-qa{margin:8px 0 0;border-top:1px solid var(--kd-line)}#kcPanel .ow-qa>div{display:grid;gap:0 20px;padding:12px 0;border-bottom:1px solid var(--kd-line)}#kcPanel .ow-qa dt{color:var(--kd-soft);font-size:14px}#kcPanel .ow-qa dd{margin:0;overflow-wrap:anywhere;font-variant-numeric:tabular-nums}
#kcPanel .ow-qa.tight>div{grid-template-columns:minmax(0,36%) minmax(0,1fr);align-items:baseline;padding:9px 0}
@media (min-width:600px){#kcPanel .ow-qa>div{grid-template-columns:minmax(0,38%) minmax(0,1fr);align-items:baseline}#kcPanel .ow-qa dt{font-size:15px}}
#kcPanel .ow-yes:before,#kcPanel .ow-no:before,#kcPanel .ow-half:before{content:"";display:inline-block;width:9px;height:9px;margin-right:9px;border-radius:50%;background:var(--kd-good);vertical-align:1px}#kcPanel .ow-no:before{background:var(--kd-bad);border-radius:2px}#kcPanel .ow-half:before{background:none;box-shadow:inset 0 0 0 2px var(--kd-bar)}
#kcPanel .ow-rows{margin:8px 0 0;border-top:1px solid var(--kd-line)}
#kcPanel .ow-row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:0 14px;width:calc(100% + 16px);margin:0 -8px;padding:12px 8px;border:0;border-bottom:1px solid var(--kd-line);background:none;color:inherit;font:inherit;text-align:left}#kcPanel button.ow-row{cursor:pointer}
#kcPanel .ow-row b{font-weight:600;overflow-wrap:anywhere}#kcPanel .ow-row b+b{white-space:nowrap}#kcPanel .ow-row span{font-size:14px;color:var(--kd-soft);overflow-wrap:anywhere}#kcPanel .ow-row :nth-child(even){text-align:right;font-variant-numeric:tabular-nums}#kcPanel .ow-row .good{color:var(--kd-good)}#kcPanel .ow-row .bad{color:var(--kd-bad)}#kcPanel .ow-row .look{color:var(--kd-mark)}
#kcPanel .ow-nums{display:grid;grid-template-columns:repeat(auto-fit,minmax(140px,1fr));gap:16px 20px;margin:16px 0 0;padding:16px 0;border-block:1px solid var(--kd-line)}#kcPanel .ow-nums b{display:block;font-size:22px;line-height:1.250;font-weight:600;font-variant-numeric:tabular-nums}#kcPanel .ow-nums span{font-size:14px;color:var(--kd-soft)}
/* forms */
#kcPanel .ow-bar{display:flex;flex-wrap:wrap;gap:10px;margin:14px 0}#kcPanel .ow-bar .grow{flex:1 1 220px}@media (max-width:599px){#kcPanel .ow-bar .grow{flex-basis:100%}#kcPanel .ow-bar select{flex:1 1 calc(50% - 5px);width:auto;min-width:0;padding-right:4px}}
#kcPanel label{display:block;margin:0 0 6px;font-size:14px;font-weight:500}#kcPanel .ow-f{margin:0 0 14px}#kcPanel .ow-f small{display:block;margin-top:6px}
#kcPanel :is(input:not([type=checkbox]),select,textarea){box-sizing:border-box;width:100%;min-height:48px;margin:0;padding:0 14px;border:1px solid var(--kd-rule);border-radius:12px;background:var(--kd-plate);color:var(--kd-text);font:inherit;font-size:16px}#kcPanel textarea{min-height:92px;padding:12px 14px}#kcPanel .ow-bar :is(input,select){width:auto;min-width:0}#kcPanel select{max-width:100%}
#kcPanel .btn{min-height:46px;padding:0 18px;border-radius:999px;font-size:15px;font-weight:600}#kcPanel .btn.small{min-height:44px;padding:0 14px;font-size:14px}#kcPanel .btn.red{border:1px solid var(--kd-bad);background:none;color:var(--kd-bad)}
#kcPanel .ow-bar>p{margin:0;align-self:center}#kcPanel .ow-way>:last-child{border-bottom:0}#kcPanel .ow-two{display:grid;gap:0 16px}@media (min-width:600px){#kcPanel .ow-two{grid-template-columns:1fr 1fr}}
#kcPanel .ow-steps{margin:8px 0 16px;padding-left:22px}#kcPanel .ow-steps li{margin:0 0 10px;padding-left:4px}#kcPanel .ow-steps li::marker{color:var(--kd-mark);font-weight:600}
#kcPanel code{font:inherit;font-weight:600;overflow-wrap:anywhere;user-select:all;-webkit-user-select:all;background:none;padding:0}
#kcPanel .ow-way{padding:20px 0 24px;border-bottom:1px solid var(--kd-line)}#kcPanel .ow-way>h3{display:flex;flex-wrap:wrap;gap:2px 14px;justify-content:space-between;align-items:baseline;margin:0 0 8px}#kcPanel .ow-way>h3 small{font-weight:500}#kcPanel .ow-way .on{color:var(--kd-good)}
#kcPanel details{border-bottom:1px solid var(--kd-line)}#kcPanel summary{display:flex;justify-content:space-between;align-items:center;gap:12px;min-height:52px;padding:6px 0;cursor:pointer;font-weight:500;list-style:none}#kcPanel summary::-webkit-details-marker{display:none}#kcPanel summary:after{content:"";flex:none;width:9px;height:9px;margin:0 6px 4px;border:solid var(--kd-soft);border-width:0 2px 2px 0;transform:rotate(45deg)}#kcPanel details[open]>summary:after{transform:rotate(225deg);margin-bottom:-4px}#kcPanel details>div{padding:0 0 14px}
#kcPanel .kc-sw{flex:none;width:52px;height:44px;padding:0;border:0;background:none;cursor:pointer;display:grid;place-items:center}#kcPanel .kc-sw i{display:block;width:48px;height:28px;border-radius:999px;background:var(--kd-rule);position:relative;transition:background-color .15s}#kcPanel .kc-sw i:after{content:"";position:absolute;top:3px;left:3px;width:22px;height:22px;border-radius:50%;background:var(--kd-text)}
#kcPanel .kc-sw[aria-checked=true] i{background:#cda650}#kcPanel .kc-sw[aria-checked=true] i:after{transform:translateX(20px);background:#14110a}
@media (prefers-reduced-motion:no-preference){#kcPanel .kc-sw.kc-el[aria-checked=true] i:after{animation:owOn .42s var(--kd-ease)}#kcPanel .kc-sw.kc-el[aria-checked=false] i:after{animation:owOff .42s var(--kd-ease)}@keyframes owOn{0%{transform:none}38%{transform:translateX(11px) scale(1.55,.84)}72%{transform:translateX(21px) scale(.93,1.05)}100%{transform:translateX(20px)}}@keyframes owOff{0%{transform:translateX(20px)}38%{transform:translateX(9px) scale(1.55,.84)}72%{transform:translateX(-1px) scale(.93,1.05)}100%{transform:none}}
#kcPanel .ow-dial.kc-el[aria-checked=true] .r{animation:owTurn .6s var(--kd-ease)}#kcPanel .ow-dial.kc-el[aria-checked=false] .r{animation:owTurn .5s var(--kd-ease) reverse}@keyframes owTurn{0%{stroke-dashoffset:100}100%{stroke-dashoffset:0}}}
/* a part of KC is switched on and off like a machine: a ring that fills round the power sign */
#kcPanel .ow-dial{width:52px;height:52px}#kcPanel .ow-dial svg{width:48px;height:48px;fill:none;stroke-width:2.600}#kcPanel .ow-dial .d{fill:var(--kd-raise);stroke:none}#kcPanel .ow-dial .t{stroke:var(--kd-rule)}#kcPanel .ow-dial .r{stroke:var(--kd-gold,#cda650);stroke-linecap:butt;stroke-dasharray:100 100;stroke-dashoffset:100}#kcPanel .ow-dial .p{stroke:var(--kd-soft);stroke-width:2.200}#kcPanel .ow-dial[aria-checked=true] .r{stroke-dashoffset:0}#kcPanel .ow-dial[aria-checked=true] .p{stroke:var(--kd-text)}#kcPanel .kc-sw:disabled{opacity:.5}
#kcPanel .ow-sw{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:60px;border-bottom:1px solid var(--kd-line)}#kcPanel .ow-sw p{margin:0;font-size:14px;color:var(--kd-soft)}
#kcPanel table{width:100%;border-collapse:collapse;font-size:15px;font-variant-numeric:tabular-nums}#kcPanel :is(td,th){padding:10px 0;border-bottom:1px solid var(--kd-line);text-align:left;font-weight:400;background:none;position:static;white-space:normal;color:var(--kd-text)}#kcPanel th{font-size:14px;color:var(--kd-soft)}#kcPanel :is(td,th)+:is(td,th){text-align:right;padding-left:14px;white-space:nowrap}#kcPanel .ow-sums th+th{white-space:normal;vertical-align:bottom}@media (max-width:599px){#kcPanel .ow-sums{font-size:14px}#kcPanel .ow-sums :is(td,th)+:is(td,th){padding-left:8px}#kcPanel .ow-sums th{font-size:13px}}#kcPanel tr.sum td{font-weight:600}
#kcPanel .ow-prices td{padding:6px 0}#kcPanel .ow-prices td+td{padding-left:10px}#kcPanel .ow-prices input{text-align:right;min-width:86px}#kcPanel .ow-prices td:last-child{width:44px}#kcPanel .ow-x{width:44px;height:44px;padding:0;border:0;border-radius:999px;background:none;color:var(--kd-soft);font-size:20px;cursor:pointer}
#kcPanel .ow-back{display:inline-flex;align-items:center;gap:6px;min-height:44px;margin:4px 0 0 -8px;padding:0 12px 0 4px;border:0;background:none;color:var(--kd-soft);font:inherit;font-size:15px;cursor:pointer}
#kcPanel .ow-chart{display:block;width:100%;height:auto;overflow:visible;stroke:none;fill:none}#kcPanel .ow-chart :is(rect,text){stroke:none}#kcPanel .ow-chart rect.b{fill:var(--kd-bar)}#kcPanel .ow-chart .d.on rect.b{fill:var(--kd-text)}#kcPanel .ow-chart line{stroke:var(--kd-rule)}#kcPanel .ow-chart text{fill:var(--kd-soft);font-size:12px;font-variant-numeric:tabular-nums}#kcPanel .ow-chart .d{outline:0;cursor:default}#kcPanel .ow-chart .d:focus-visible rect.h{stroke:var(--kd-bar);stroke-width:2}#kcPanel .ow-read{margin:0 0 4px;font-size:14px}
#kcPanel .ow-list{display:grid;gap:12px;margin:0;padding:0;list-style:none;font-size:15px}#kcPanel .ow-list li{display:grid;grid-template-columns:1fr auto;gap:4px 12px}#kcPanel .ow-list i{grid-column:1/-1;height:6px;border-radius:0 4px 4px 0;background:var(--kd-bar);min-width:2px}
#kcPanel .ow-meter{height:10px;margin:8px 0;border-radius:5px;background:var(--kd-line);overflow:hidden}#kcPanel .ow-meter i{display:block;height:100%;background:var(--kd-bar)}
/* "are you sure" and "is it you" */
#kcPanel .ow-ask{position:absolute;inset:0;z-index:20;display:grid;place-items:end center;background:rgba(10,9,7,.55);padding:16px;padding-bottom:max(16px,env(safe-area-inset-bottom))}
#kcPanel .ow-ask form{box-sizing:border-box;width:min(460px,100%);max-height:100%;overflow:auto;padding:22px 20px 20px;border-radius:20px;background:var(--kd-raise);border:1px solid var(--kd-rule)}#kcPanel .ow-ask h3{margin:0 0 8px;font-size:20px}#kcPanel .ow-ask .btn{width:100%;margin-top:10px}#kcPanel .ow-ask .ow-err{margin:10px 0 0;color:var(--kd-bad);font-size:14px}
@media (min-width:700px){#kcPanel .ow-ask{place-items:center}}
#kcPanel .card{position:relative}
@media (prefers-reduced-motion:no-preference){#kcPanel .ow-ask form{animation:owUp .25s var(--kd-ease)}@keyframes owUp{from{transform:translateY(14px);opacity:0}}}`;
  document.head.append(css);
  let api = null, box = null, at = { page: "home", tab: "", id: "" }, turn = 0, proof = "", proofTill = 0, filter = { days: 3650, show: "", way: "" }, who = { find: "", show: "", country: "", sort: "new" };
  const $ = (s, r) => (r || box).querySelector(s), $$ = (s, r) => [...(r || box).querySelectorAll(s)];
  const ask = (action, o) => api.call(action, Object.assign({ session: api.session() }, o || {}));
  const mine = () => at.page + "/" + at.tab + "/" + at.id;
  function frame() {
    const s = api.sheet("kcPanel", "Owner panel");
    s.setAttribute("data-noi18n", "");
    s.lang = "en";
    s.dir = "ltr";
    box = s;
    if ($(".ow-page")) return s;
    const phone = ["home", "earn", "paid", "people"];
    $(".bd").innerHTML = `<div class="ow-page" tabindex="-1"><div class="ow-in"></div></div><nav class="ow-nav" aria-label="Owner panel">${PAGES.map(([k, n]) => `<button type="button" data-go="${k}"${phone.includes(k) ? "" : " data-wide"}>${svg(ICON[k])}<span>${n}</span></button>`).join("")}<button type="button" data-go="more" data-more>${svg(ICON.more)}<span>More</span></button></nav>`;
    s.addEventListener("click", press);
    s.addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target.closest("[data-form]");
      if (f && DO[f.dataset.form]) run(DO[f.dataset.form], f, f.querySelector("[type=submit]"));
    });
    s.addEventListener("change", (e) => {
      const c = e.target.closest("[data-pick]");
      if (c && PICK[c.dataset.pick]) PICK[c.dataset.pick](c);
    });
    s.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && $(".ow-ask")) {
        e.stopPropagation();
        e.preventDefault();
        $(".ow-ask").dispatchEvent(new Event("no"));
      }
    }, true);
    return s;
  }
  function press(e) {
    const g = e.target.closest("[data-go]");
    if (g) {
      const [p, t, ...id] = g.dataset.go.split("/");
      go(p, t, decodeURIComponent(id.join("/")));
      return;
    }
    const b = e.target.closest("[data-do]");
    if (b && DO[b.dataset.do]) run(DO[b.dataset.do], b, b);
  }
  async function run(f, el, btn) {
    if (btn) btn.disabled = true;
    try {
      await f(el.dataset, el);
    } catch (e) {
      if (e && e.message) api.say(e.message);
    }
    if (btn && btn.isConnected) btn.disabled = false;
  }
  async function go(page, tab, id, keep) {
    const T = TABS[page];
    at = { page, tab: T ? T.some((x) => x[0] === tab) ? tab : T[0][0] : "", id: id || "" };
    const me2 = ++turn, inn = $(".ow-in");
    $$(".ow-nav button").forEach((b) => {
      const on = b.dataset.go === page || b.dataset.go === "more" && ["price", "app", "safe", "help", "more"].includes(page);
      if (on) b.setAttribute("aria-current", "page");
      else b.removeAttribute("aria-current");
    });
    const head = T && !at.id ? `<div class="ow-tabs" role="tablist">${T.map(([k, n]) => `<button type="button" role="tab" aria-selected="${k === at.tab}" data-go="${page}/${k}">${n}</button>`).join("")}</div>` : "";
    const name2 = (d) => d.querySelector("summary").textContent;
    if (keep) inn.style.opacity = ".55";
    else {
      inn.innerHTML = head + api.wait();
      $(".ow-page").scrollTop = 0;
      const on = $(".ow-tabs [aria-selected=true]");
      if (on && on.offsetLeft > 60) on.parentNode.scrollLeft = on.offsetLeft - 60;
    }
    try {
      const v = await VIEW[page + (at.tab ? "/" + at.tab : "")]();
      if (me2 !== turn) return;
      const x = $(".ow-tabs") ? $(".ow-tabs").scrollLeft : 0, open2 = keep ? $$("details[open]").filter((d) => !d.querySelector("form")).map(name2) : [];
      inn.innerHTML = head + v.html;
      $$("details").forEach((d) => {
        if (open2.includes(name2(d))) d.open = true;
      });
      if ($(".ow-tabs")) $(".ow-tabs").scrollLeft = x;
      if (v.after) v.after();
    } catch (e) {
      if (me2 !== turn) return;
      const x = $(".ow-tabs") ? $(".ow-tabs").scrollLeft : 0;
      inn.innerHTML = head + `<p style="margin-top:16px">${E(e.message)}</p><button type="button" class="btn" data-do="again">Try again</button>`;
      if ($(".ow-tabs")) $(".ow-tabs").scrollLeft = x;
    }
    inn.style.opacity = "";
  }
  const again = () => go(at.page, at.tab, at.id, true);
  function dialog(html, want) {
    return new Promise((done) => {
      const d = document.createElement("div"), before = document.activeElement;
      d.className = "ow-ask";
      d.innerHTML = `<form role="dialog" aria-modal="true" aria-label="${E(want.title)}" novalidate><h3>${E(want.title)}</h3>${html}<p class="ow-err" role="alert" hidden></p><button type="submit" class="btn${want.red ? " red" : ""}">${E(want.yes || "Yes")}</button><button type="button" class="btn ghost" data-no>${E(want.no || "Cancel")}</button></form>`;
      const end = (v) => {
        d.remove();
        try {
          before && before.focus();
        } catch (_) {
        }
        done(v);
      }, bad = (m) => {
        const e = d.querySelector(".ow-err");
        e.textContent = m;
        e.hidden = !m;
      };
      d.addEventListener("no", () => end(null));
      d.addEventListener("click", (e) => {
        if (e.target === d || e.target.closest("[data-no]")) end(null);
      });
      d.addEventListener("submit", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        const f = d.querySelector("form"), v = {};
        f.querySelectorAll("input,select,textarea").forEach((x) => {
          v[x.name] = x.type === "checkbox" ? x.checked : x.type === "radio" ? x.checked ? x.value : v[x.name] : x.value;
        });
        const b = f.querySelector("[type=submit]");
        b.disabled = true;
        try {
          bad("");
          const r = want.check ? await want.check(v, d) : v;
          if (r !== void 0) end(r);
        } catch (x) {
          bad(x.message);
        }
        b.disabled = false;
      });
      if (want.live) want.live(d, end, bad);
      $(".card").append(d);
      const first = d.querySelector("input,select,textarea,button");
      if (first) first.focus();
    });
  }
  const sure = (title, text, yes, red) => dialog(`<p>${text}</p>`, { title, yes, red });
  async function me() {
    if (proof && Date.now() < proofTill - 2e4) return proof;
    const take = (j) => {
      proof = j.proof;
      proofTill = j.until;
      return proof;
    }, first = await ask("ownerProof", { fresh: true });
    if (first.proof) return take(first);
    const can = first.can, key = can.key && api.lock && (await api.lock.ready(), api.lock.ok), way = [];
    if (key) way.push(`<button type="button" class="btn" data-key>Use my fingerprint or face</button>`);
    if (can.password) way.push(`<div class="ow-f"${key ? ' style="margin-top:16px"' : ""}><label for="owPw">${key ? "Or your KC password" : "Your KC password"}</label><input id="owPw" name="password" type="password" autocomplete="current-password"></div>${can.code ? `<div class="ow-f"><label for="owTwo">Code from your authenticator app</label><input id="owTwo" name="code2" inputmode="numeric" autocomplete="one-time-code" maxlength="7"></div>` : ""}`);
    if (!way.length) {
      await dialog("<p>To change money, prices or customers, KC must know it is really you. Sign out, sign in again, and do this within ten minutes. Or make a password in Account first.</p>", { title: "Sign in again first", yes: "OK", no: "Close" });
      throw new Error("");
    }
    const r = await dialog(`<p>This protects your money: nobody who finds your phone open can change this.</p>${way.join("")}`, {
      title: "Is it really you?",
      yes: can.password ? "Continue" : "Use my fingerprint or face",
      check: async (v) => {
        if (!can.password) return api.lock.sign().then((k) => ask("ownerProof", k));
        if (!v.password) throw new Error("Type your KC password.");
        const j = await ask("ownerProof", { password: v.password, code2: v.code2 || "" });
        if (!j.proof) throw new Error("Type the code from your authenticator app too.");
        return j;
      },
      live: (d, end, bad) => {
        const b = d.querySelector("[data-key]");
        if (b) b.onclick = async () => {
          b.disabled = true;
          try {
            end(await ask("ownerProof", await api.lock.sign()));
          } catch (e) {
            bad(e.message);
          }
          b.disabled = false;
        };
      }
    });
    if (!r) throw new Error("");
    return take(r);
  }
  const change = async (action, o) => ask(action, Object.assign({ proof: await me() }, o));
  const STAGE = {
    said: ["Customer says it is paid", "look"],
    waits: ["Payment pending", "look"],
    paid: ["Paid and verified", "good"],
    soon: ["Paid, not free yet", "good"],
    ready: ["Money available", "good"],
    moving: ["On its way to your bank", "good"],
    sent: ["Marked as sent to your bank", "good"],
    bank: ["In your account, confirmed", "good"],
    refunded: ["Given back", ""],
    part: ["Part given back", ""],
    dispute: ["Disputed", "bad"],
    failed: ["Failed", "bad"],
    no: ["Not received", "bad"]
  };
  const stage = (r) => r.stage === "bank" && r.way === "revolut" ? "Received on Revolut, confirmed" : STAGE[r.stage] ? STAGE[r.stage][0] : r.stage;
  const each = (list2, k) => list2.filter((x) => x[k]).map((x) => cashFull(x[k], x.currency));
  const works = (w) => w.on && w.works, name = (w) => w.id === "link" ? w.name : WAY[w.id];
  const copyable = (t) => `<code>${E(t)}</code>`;
  const facts = (l, tight) => `<dl class="ow-qa${tight ? " tight" : ""}">${l.filter(Boolean).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("")}</dl>`;
  const held = (ways, cur) => {
    let known = false, free = 0, wait = 0;
    for (const w of ways) {
      const s = w.says;
      if (!s) continue;
      if (w.id === "paypal" && s.balance) {
        known = true;
        for (const b of s.balance) if (b.currency === cur) {
          free += b.available || 0;
          wait += b.held || 0;
        }
      }
      if (w.id === "card" && s.balance && w.live) {
        known = true;
        for (const b of s.balance.available || []) if (b.currency === cur) free += b.amount;
        for (const b of s.balance.pending || []) if (b.currency === cur) wait += b.amount;
      }
    }
    return known ? { free, wait } : null;
  };
  const VIEW = {}, DO = {}, PICK = {};
  DO.again = again;
  VIEW.home = async () => {
    const t0 = performance.now(), j = await ask("owner"), took = Math.round(performance.now() - t0), W = j.ways, by = Object.fromEntries(W.map((w) => [w.id, w])), open2 = W.filter(works), plans = [j.sale.month && "monthly", j.sale.year && "yearly"].filter(Boolean), aiOff = j.off.includes("ai"), can = open2.length && plans.length && !aiOff, live = { paypal: by.paypal.connected && by.paypal.live, card: by.card.connected && by.card.live };
    const todo = [], add = (b, p, go2, yes) => todo.push(`<li><div><b>${b}</b><p>${p}</p></div><button type="button" class="btn small${todo.length ? " ghost" : ""}" data-go="${go2}">${yes}</button></li>`);
    if (aiOff) add("KC's AI is switched off", "Nobody gets free answers and nobody can buy while it is off.", "app/parts", "Switch on");
    if (j.disputes) add(s1(j.disputes, "payment is", "payments are") + " disputed", "The customer asked the company to take the money back. Answer there before the date it gives you.", "earn/list", "Look");
    if (j.claims) add("Check " + s1(j.claims, "payment") + " on Revolut", "The customer says they paid. Look in Revolut and confirm it. Until then their Pro ends after 7 days.", "earn/list", "Check");
    if (j.back) add(s1(j.back, "person wants", "people want") + " their money back", "The law gives you 14 days from the day they asked.", "people/back", "Open");
    const sent = j.moves.filter((m) => m.status === "paid");
    if (sent.length) add("Look in your bank: " + E(and(sent.map((m) => cashFull(m.amount, m.currency)))), `${and([...new Set(sent.map((m) => WAY[m.way]))])} ${new Set(sent.map((m) => m.way)).size > 1 ? "say they" : "says it"} sent this. Tell KC when you see it in your account.`, "earn/bank", "Look");
    if (!live.paypal && !live.card) add("Connect PayPal", "It is free. Then customers can pay with PayPal or a card in more than 20 currencies, and KC sees every payment by itself.", "paid/set", "Connect");
    if (live.paypal && by.paypal.verified === false) add("Finish the check of your PayPal account", "PayPal says your account is not verified yet. Sign in at PayPal and follow what it asks. Until then it can limit what you take out.", "paid/set", "How");
    if (live.card && by.card.says && by.card.says.needs) add("Stripe needs something from you", s1(by.card.says.needs, "answer is", "answers are") + " missing. Sign in at Stripe to see which.", "paid/set", "Look");
    if (live.paypal && by.paypal.says && by.paypal.says.no === "off") add("Let KC see your PayPal balance", "Without it KC can't tell you what waits at PayPal and what went to your bank.", "paid/set", "How");
    if (!j.safe.two) add("Protect your own sign-in", "You run the money from here. Add a second step, so a stolen password is not enough.", "safe", "Do it");
    if (j.errors) add(s1(j.errors, "error") + " in the app", "Customers ran into " + (j.errors === 1 ? "it" : "them") + ". Look what it is.", "app/errors", "Look");
    const all = [...j.all].sort((a, b) => b.n - a.n || b.paid - a.paid), any = all.length || j.moves.length, vis = (c) => {
      const h = held(W, c);
      return h ? cashFull(h.free + h.wait, c) : null;
    };
    const road = (c) => {
      const s = all.find((x) => x.currency === c) || {}, h = held(W, c), went = (s.moving || 0) + (s.sent || 0), used = W.filter((w) => w.id !== "link" && w.connected && w.live).map(name);
      return `<ol class="ow-road flat">
      <li class="${s.paid ? "on" : ""}"><b class="big">${s.paid ? cashFull(s.paid, c) : "Nothing yet"}</b><span>${s.paid ? "Customers paid, " + s1(s.n || 0, "payment") : "No verified payment"}${s.wait ? ". " + cashFull(s.wait, c) + " waits for your check" : ""}${s.back ? ". " + cashFull(s.back, c) + " given back" : ""}</span></li>
      <li class="${h && h.free + h.wait ? "on" : ""}"><b class="big">${used.length ? vis(c) || "Not known" : "None"}</b><span>${used.length ? h ? "Waits at " + and(used) + (h.wait ? ", " + cashFull(h.wait, c) + " not free yet" : "") : and(used) + " has not told KC" : "No payment company connected"}</span></li>
      <li class="${went ? "on" : ""}"><b class="big">${went ? cashFull(went, c) : "Nothing yet"}</b><span>Sent to your bank, not confirmed</span></li><li class="${s.bank ? "on" : ""}"><b class="big">${s.bank ? cashFull(s.bank, c) : "Nothing yet"}</b><span>In your bank, confirmed by you</span></li></ol>`;
    };
    const curs = [...new Set(all.map((x) => x.currency))], next = j.moves.filter((m) => m.status !== "paid").sort((a, b) => (a.arrive || 9e15) - (b.arrive || 9e15))[0], fee = all.filter((x) => x.feeOf), wait = each(all, "wait"), got = each(all, "bank");
    const acc = (w) => !w.connected ? "Not connected." : !w.live ? "Connected for trying out only. No real money." : "Connected.", check = by.paypal.connected && by.paypal.live ? by.paypal.verified === true ? ["yes", "Yes. PayPal says your account is verified."] : by.paypal.verified === false ? ["no", "Verification required, at PayPal."] : ["half", "PayPal has not said. " + NONE] : by.card.connected && by.card.live && by.card.says ? by.card.says.payouts ? ["yes", "Yes. Stripe can pay out" + (by.card.says.bank ? " to " + E(by.card.says.bank.name || "your bank") + ", ending " + E(by.card.says.bank.last4) : "") + "."] : ["no", "Verification required, at Stripe."] : ["half", "Not connected, so there is nothing to verify. Your Revolut link goes to your own account, and KC can't look into it."];
    return { html: `<h2>${can ? "KC is live and customers can buy Pro" : "KC is live, but customers can't buy Pro"}</h2><p class="ow-soft">Checked just now. The server answered in ${took < 1e3 ? took + " ms" : (took / 1e3).toFixed(1) + " seconds"}.</p>
      ${todo.length ? `<div class="ow-todo"><ol aria-label="What you need to do">${todo.slice(0, 3).join("")}</ol>${todo.length > 3 ? `<details><summary>${todo.length - 3} more to do</summary><ol start="4">${todo.slice(3).join("")}</ol></details>` : ""}</div>` : `<p class="ow-ok">There is nothing you need to do right now.</p>`}
      <h3>Your money</h3>${curs.length ? road(curs[0]) + (curs.length > 1 ? `<details><summary>Also ${E(and(curs.slice(1).map((c) => {
      const x = all.find((y) => y.currency === c);
      return x.paid ? cashFull(x.paid, c) : cashFull(x.wait || 0, c) + " to check";
    })))}</summary>${curs.slice(1).map((c) => `<h4>${E(c.toUpperCase())}</h4>` + road(c)).join("")}</details>` : "") : `<p>No transactions recorded. The first payment shows here as soon as it is verified.</p>`}
      <h3>Is everything all right?</h3>${facts([
      ["Is KC live?", `<span class="ow-yes">Yes</span>${j.off.length ? ", but switched off: " + E(j.off.join(", ")) : ""}`],
      ["Can customers buy?", can ? `<span class="ow-yes">Yes</span>, ${and(plans)} Pro, with ${E(and(open2.map(name)))}` : `<span class="ow-no">No</span>. ${aiOff ? "KC's AI is switched off." : !plans.length ? "No plan is for sale." : "No way to pay is switched on."}`],
      ["Is my payment account connected?", `<span class="ow-${live.paypal ? "yes" : "half"}">PayPal: ${acc(by.paypal)}</span><br><span class="ow-${live.card ? "yes" : "half"}">Stripe: ${acc(by.card)}</span>`],
      ["Is my receiving account verified?", `<span class="ow-${check[0]}">${check[1]}</span>`],
      ["How many customers do I have?", `${s1(j.people.total, "account")}, ${num(j.people.pro)} with Pro, ${j.people.paid === 1 ? "1 has paid" : num(j.people.paid) + " have paid"}. ${num(j.people.week)} new in 7 days. Yours is not counted.`],
      ["How much have I earned?", all.some((x) => x.paid) ? E(and(all.filter((x) => x.paid).map((x) => cashFull(x.paid - x.back, x.currency)))) + ", after money given back and before charges" : "No transactions recorded."],
      ["How much have I received?", got.length ? E(and(got)) + ", confirmed by you" : "Nothing confirmed yet."],
      ["How much is pending?", wait.length ? E(and(wait)) + " waits for a check" : "Nothing waits for a check."],
      ["What charges were deducted?", fee.length ? E(and(fee.map((x) => (x.feeKnown ? cashFull(x.fee, x.currency) : "Not known yet") + (x.feeKnown < x.feeOf ? " (known for " + x.feeKnown + " of " + x.feeOf + " payments)" : "")))) : all.length ? "None recorded. KC can't see what Revolut takes." : "No transactions recorded."],
      ["When do I get my next payment?", next ? cashFull(next.amount, next.currency) + (next.arrive ? " around " + day(next.arrive) : ", " + WAY[next.way] + " gave no date") : live.paypal ? "When you press Transfer money at PayPal. Nothing is on its way now." : live.card ? "Nothing is on its way. Stripe sends it by itself." : "Nothing is on its way."]
    ])}
      <h3>Latest payments</h3>${j.last.length ? `<div class="ow-rows">${j.last.map((m) => `<div class="ow-row"><b>${cashFull(m.amount, m.currency)}</b><span>${ago(m.at)}</span><span>${E(PLAN(m.plan))}, ${WAY[m.way] || E(m.way)}</span><span>${{ paid: "Paid", refund: "Given back", part: "Part given back", wait: "Pending", failed: "Failed", void: "Failed" }[m.kind] || E(m.kind)}</span></div>`).join("")}</div>` : "<p>No transactions recorded.</p>"}` };
  };
  VIEW.more = async () => ({ html: `<h2>More</h2><div class="ow-rows">${[["price", "Pricing", "Plans, prices, currencies, discount codes, limits"], ["app", "Application", "How KC runs, errors, switches"], ["safe", "Security", "Your sign-in and everything that was changed"], ["help", "Help", "Where to find what, in plain words"]].map(([k, n, t]) => `<button type="button" class="ow-row" data-go="${k}"><b>${n}</b><span>${svg(ICON.go)}</span><span>${t}</span></button>`).join("")}</div>` });
  const DAYS = [[7, "Last 7 days"], [30, "Last 30 days"], [90, "Last 90 days"], [365, "Last year"], [3650, "All time"]];
  const pick = (id, list2, now, label) => `<select data-pick="${id}" aria-label="${label}">${list2.map(([v, n]) => `<option value="${E(v)}"${String(v) === String(now) ? " selected" : ""}>${E(n)}</option>`).join("")}</select>`;
  const who1 = (r) => r.name ? E(r.name) : r.email ? E(r.email).replace("@", "<wbr>@") : "Deleted account";
  const payRow = (r) => `<button type="button" class="ow-row" data-go="earn/list/${encodeURIComponent(r.id)}"><b>${who1(r)}</b><b>${r.kind === "refund" || r.kind === "part" ? "\u2212" : ""}${cashFull(r.amount, r.currency)}</b><span>${E(PLAN(r.plan))}, ${WAY[r.way] || E(r.way)}, ${day(r.at)}</span><span class="${STAGE[r.stage] ? STAGE[r.stage][1] : ""}">${stage(r)}</span></button>`;
  let earned = null;
  const bare = (n, c) => {
    const s = plain(n, c), k = s.includes(".") ? 2 : 0;
    return (+s).toLocaleString("en", { minimumFractionDigits: k, maximumFractionDigits: k }).replace("-", "\u2212");
  }, minus = (n, c) => n ? bare(-n, c) : "None";
  const sumTable = (l, costs) => {
    const known = l.filter((x) => x.paid || x.back || x.fee || x.cost), wait = each(l, "wait"), fee = (x) => !x.paid ? "None" : x.feeKnown ? minus(x.fee, x.currency) : "Not known";
    return (known.length ? `<div style="overflow-x:auto"><table class="ow-sums"><thead><tr><th></th><th>Paid</th><th>Given back</th><th>Charges</th>${costs ? "<th>Expenses</th>" : ""}<th>Left, before tax</th></tr></thead><tbody>${known.map((x) => `<tr><td>${E(x.currency.toUpperCase())}</td><td>${bare(x.paid, x.currency)}</td><td>${minus(x.back, x.currency)}</td><td>${fee(x)}</td>${costs ? `<td>${minus(x.cost, x.currency)}</td>` : ""}<td><b>${bare(x.paid - x.back - x.fee - (x.cost || 0), x.currency)}</b></td></tr>`).join("")}</tbody></table></div>` : "") + (wait.length ? `<p class="ow-soft" style="margin-top:10px">${E(and(wait))} not counted: a customer says it is paid and nobody has checked.</p>` : "") + (l.some((x) => x.feeKnown < x.feeOf) ? `<p class="ow-soft" style="margin-top:10px">Charges are known for ${num(l.reduce((n, x) => n + x.feeKnown, 0))} of ${num(l.reduce((n, x) => n + x.feeOf, 0))} payments, so a little less is left than it says here.</p>` : "");
  };
  VIEW["earn/list"] = async () => {
    if (at.id) return payment(at.id);
    const j = earned = await ask("earned", filter);
    return { html: `<div class="ow-bar">${pick("days", DAYS, filter.days, "Time")}${pick("show", [["", "Every payment"], ["paid", "Paid"], ["waiting", "Waiting"], ["back", "Given back"], ["failed", "Failed"]], filter.show, "Kind")}${pick("way", [["", "Every company"], ["paypal", "PayPal"], ["card", "Stripe"], ["revolut", "Revolut"], ["apple", "Apple"], ["google", "Google Play"]], filter.way, "Company")}</div>
      ${sumTable(j.sums)}
      ${j.rows.length ? `<div class="ow-rows" style="margin-top:20px">${j.rows.map(payRow).join("")}</div>${j.more ? `<div class="ow-bar"><button type="button" class="btn ghost" data-do="moreEarned">Show more</button></div>` : ""}<div class="ow-bar"><button type="button" class="btn ghost" data-do="payFile" data-kind="csv">Download as CSV</button><button type="button" class="btn ghost" data-do="payFile" data-kind="xlsx">Download as Excel</button></div>` : `<p style="margin-top:20px">No transactions recorded${filter.show || filter.way || filter.days < 3650 ? " that fit this choice" : ""}.</p>`}` };
  };
  PICK.days = (c) => {
    filter.days = +c.value;
    again();
  };
  PICK.show = (c) => {
    filter.show = c.value;
    again();
  };
  PICK.way = (c) => {
    filter.way = c.value;
    again();
  };
  DO.moreEarned = async (d, b) => {
    const n = await ask("earned", Object.assign({}, filter, { offset: earned.rows.length })), have = new Set(earned.rows.map((r) => r.id)), add = n.rows.filter((r) => !have.has(r.id));
    earned.rows = earned.rows.concat(add);
    box.querySelector(".ow-rows").insertAdjacentHTML("beforeend", add.map(payRow).join(""));
    if (!n.more || !add.length) b.remove();
  };
  async function payment(id) {
    let r = earned && earned.rows.find((x) => x.id === id);
    if (!r) {
      for (let o = 0; !r; o += 100) {
        const j = await ask("earned", { days: 3650, limit: 100, offset: o });
        r = j.rows.find((x) => x.id === id);
        if (!j.more) break;
      }
    }
    if (!r) throw new Error("KC has no such payment.");
    const co = WAY[r.way] || r.way, s = r.stage, out = r.kind === "refund" || r.kind === "part", paid = r.kind === "paid", pp = r.way === "paypal", rev = r.way === "revolut", ref = String(r.ref || r.id).replace(/^(paypal|pp|rev|claim|store|store-back)-/, "");
    const li = (on, b, t, k) => `<li class="${on ? "on" : ""} ${k || ""}"><b>${b}</b><span>${t}</span></li>`;
    const road = out ? li(1, "Given back", cashFull(r.amount, r.currency) + " on " + clock(r.at)) : r.kind === "failed" || r.kind === "void" ? li(1, "Payment failed", "No money came. " + (r.way === "card" || pp ? co + " tries again by itself, and the customer keeps Pro until the paid days are over." : ""), "bad") : [
      li(1, r.kind === "said" || s === "no" ? "Customer says they paid" : "Customer paid", clock(r.at), s === "said" || s === "no" || s === "waits" ? "edge" : ""),
      s === "no" ? li(1, "Not received", "You said this money did not arrive.", "bad") : s === "said" ? li(0, "Not verified", "Only you can see your Revolut. Look for " + cashFull(r.amount, r.currency) + " there.") : s === "waits" ? li(0, "Payment pending", "PayPal holds it. " + (r.hold ? "Its reason: " + E(String(r.hold).toLowerCase().replace(/_/g, " ")) + "." : "It gave no reason.")) : li(1, "Payment verified", rev ? "Confirmed by you." : "Confirmed by " + co + " itself, not by the customer's word.", ["paid", "ready", "soon", "dispute", "refunded"].includes(s) && !pp && s !== "ready" ? "edge" : ""),
      s === "dispute" ? li(1, "Disputed", "The customer asked for the money back through " + co + ". Answer there.", "bad") : "",
      s === "refunded" ? li(1, "Given back", "All of it went back to the customer.") : "",
      ["said", "no", "waits", "dispute", "refunded"].includes(s) ? "" : rev ? li(1, "In your Revolut account", "You confirmed it when you approved the payment.") : [
        li(["ready", "moving", "sent", "bank"].includes(s), "Money available", s === "soon" ? "From " + day(r.ready_at) : s === "paid" ? r.way === "card" ? "Stripe has not told KC the date yet." : co + " pays out by itself." : pp ? "In your PayPal balance since the payment." : r.ready_at ? "Since " + day(r.ready_at) : "", s === "ready" ? "edge" : ""),
        pp ? li(0, "Sent to your bank", "PayPal sends your balance in one sum when you transfer it. It doesn't say which payments were inside, so look under Bank transfers.") : li(["moving", "sent", "bank"].includes(s), "Sent to your bank", r.payout ? (r.pstatus === "paid" ? co + " marked it as sent" : "Started") + (r.arrive ? ", expected " + day(r.arrive) : "") : "Not yet.", s === "sent" || s === "moving" ? "edge" : ""),
        pp ? "" : li(s === "bank", "In your bank", r.seen_at ? "You confirmed it on " + day(r.seen_at) : "Not confirmed. Look in your bank, then tell KC under Bank transfers.")
      ].join("")
    ].join("");
    const no = `<span class="ow-soft">${NONE}</span>`;
    const back = (earned ? earned.rows : []).filter((x) => (x.kind === "part" || x.kind === "refund") && x.email === r.email && x.ref && x.ref === r.ref && x.id !== r.id);
    return { html: `<button type="button" class="ow-back" data-go="earn/list">${svg(ICON.back)}Payments</button><h2>${out ? "\u2212" : ""}${cashFull(r.amount, r.currency)}</h2><p class="ow-soft">${E(r.name || r.email || "Deleted account")}, ${E(PLAN(r.plan))}</p>
      ${r.kind === "said" ? `<div class="ow-bar"><button type="button" class="btn" data-do="claimYes" data-id="${E(r.id)}">It arrived</button><button type="button" class="btn ghost" data-do="claimNo" data-id="${E(r.id)}">It did not arrive</button></div>` : ""}
      <h3>Where this money is</h3><ol class="ow-road">${road}</ol>
      <h3>All details</h3>${facts([
      ["Payment number", copyable(ref)],
      ["Customer number", r.user_id ? copyable(r.user_id) : "The account was deleted"],
      ["Email", r.email ? E(r.email) : no],
      ["Product", E(PLAN(r.plan))],
      ["Date", clock(r.at)],
      ["Amount paid", cashFull(r.amount, r.currency)],
      ["Currency", E(String(r.currency || "").toUpperCase())],
      ["Paid with", r.method ? E(r.method) : rev ? "Your Revolut link" : r.way === "card" ? "Card, Apple Pay or Google Pay. Stripe shows which." : pp ? "PayPal, or a card on PayPal's page" : "In the store"],
      ["Company", E(co)],
      !out && ["Charges", r.fee == null ? rev ? "KC can't see what Revolut takes" : co + " has not told KC yet" : cashFull(r.fee, r.fee_currency)],
      !out && ["Currency exchange", r.rate ? "Exchanged at " + E(r.rate) + (r.net_currency ? " into " + E(r.net_currency.toUpperCase()) : "") : r.net_currency && r.net_currency !== r.currency ? "Yes, into " + E(r.net_currency.toUpperCase()) : r.net != null ? "None" : "Not known"],
      ["Discount code", r.code ? E(r.code) : "None"],
      paid && ["Corrections", back.length ? E(back.map((x) => "\u2212" + cashFull(x.amount, x.currency) + " on " + day(x.at)).join(", ")) : s === "refunded" ? "Given back" : "None recorded"],
      paid && ["You get", r.net != null ? "<b>" + cashFull(r.net, r.net_currency || r.currency) + "</b>" : r.fee != null && r.fee_currency === r.currency ? "<b>" + cashFull(r.amount - r.fee, r.currency) + "</b>" : no],
      ["Payment status", E(stage(r))],
      paid && !rev && ["Transfer status", r.payout ? { paid: "Marked as sent by " + co, in_transit: "On its way", pending: "Being prepared", failed: "Failed", canceled: "Cancelled" }[r.pstatus] || E(r.pstatus) : pp ? "PayPal doesn't link transfers to single payments" : "No transfer yet"],
      paid && !rev && !pp && ["Transfer number", r.payout ? copyable(r.payout) : "None yet"],
      paid && !rev && !pp && ["Expected in your bank", r.arrive ? day(r.arrive) : no],
      paid && ["Seen in your account", rev ? "Yes, confirmed by you" : r.seen_at ? "Yes, on " + day(r.seen_at) : "Not confirmed"]
    ], 1)}
      <div class="ow-bar" style="margin-top:20px">${r.user_id ? `<button type="button" class="btn ghost" data-go="people/all/${encodeURIComponent(r.email)}">Open this customer</button>` : ""}${paid && (pp || r.way === "card") && !["refunded", "dispute"].includes(s) ? `<button type="button" class="btn red" data-do="giveBack" data-id="${E(r.id)}" data-who="${E(r.email)}" data-sum="${r.amount}" data-cur="${E(r.currency)}" data-way="${r.way}">Send money back</button>` : ""}</div>` };
  }
  DO.claimYes = async (d) => {
    await ask("approvePayment", { id: +d.id.replace("claim-", "") });
    api.say("Confirmed. Their full Pro is on.");
    api.badge();
    go("earn", "list");
  };
  DO.claimNo = async (d) => {
    if (!await sure("It did not arrive?", "Pro ends for this customer now. If the money comes later, they can write to you and you can give Pro back under Customers.", "Yes, end their Pro", true)) return;
    await ask("rejectPayment", { id: +d.id.replace("claim-", "") });
    api.say("Done. Pro is off for them.");
    api.badge();
    go("earn", "list");
  };
  DO.giveBack = async (d) => {
    const r = await dialog(`<p>${WAY[d.way]} sends it to the way the customer paid. This can't be undone. ${d.way === "paypal" ? "PayPal" : "Stripe"} does not give you its charges back.</p><div class="ow-f"><label for="owSum">How much, in ${E(d.cur.toUpperCase())}</label><input id="owSum" name="sum" inputmode="decimal" value="${(+d.sum / 100).toFixed(2)}"><small>All of it ends their Pro. A part does not.</small></div>`, { title: "Send money back", yes: "Send it back", red: true, check: (v) => {
      const n = Math.round(parseFloat(String(v.sum).replace(",", ".")) * 100);
      if (!(n > 0)) throw new Error("Write an amount.");
      if (n > +d.sum) throw new Error("That is more than the customer paid.");
      return { part: n < +d.sum ? (n / 100).toFixed(2) : "" };
    } });
    if (!r) return;
    const j = await change("personDo", { who: d.who, what: "refund", id: d.id, part: r.part });
    api.say(j.done ? "Sent back." : WAY[d.way] + " has it. It shows here when it is done.");
    earned = null;
    again();
  };
  VIEW["earn/bank"] = async () => {
    const [j, w] = await Promise.all([ask("earned", { days: 3650, limit: 1 }), ask("settleNow")]), pp = w.ways.find((x) => x.id === "paypal"), cd = w.ways.find((x) => x.id === "card");
    const bal = [];
    if (pp.connected && pp.live) bal.push(`<h4>PayPal</h4>${pp.says && pp.says.balance ? pp.says.balance.length ? pp.says.balance.map((b) => `<p>${b.available == null ? cashFull(b.total, b.currency) : cashFull(b.available, b.currency) + " free to use" + (b.held ? ", " + cashFull(b.held, b.currency) + " held by PayPal" : "")}</p>`).join("") : "<p>PayPal says the balance is empty.</p>" : `<p>${pp.says && pp.says.no === "off" ? "KC may not see your balance yet. At PayPal, open your app and tick Transaction search. It works a few hours later." : "PayPal has not told KC yet."}</p>`}<p class="ow-soft">To move it: sign in at ${copyable("paypal.com")}, press Transfer money, choose your bank. KC can't do this for you, and that is on purpose.</p>`);
    if (cd.connected && cd.live) bal.push(`<h4>Stripe</h4>${cd.says && cd.says.balance ? `<p>${E(and((cd.says.balance.available || []).map((b) => cashFull(b.amount, b.currency)))) || "Nothing"} free, ${E(and((cd.says.balance.pending || []).map((b) => cashFull(b.amount, b.currency)))) || "nothing"} not free yet.</p>` : "<p>Stripe has not told KC yet.</p>"}<p class="ow-soft">Stripe sends it by itself${cd.says && cd.says.every ? ", " + E({ daily: "every working day", weekly: "every week", monthly: "every month", manual: "only when you press Pay out there" }[cd.says.every] || cd.says.every) : ""}.</p>`);
    return { html: `<h3 style="margin-top:12px">Waiting for you</h3>${bal.join("") || "<p>Not connected. Connect PayPal or Stripe and their balance shows here. Money paid through your Revolut link is in your Revolut account already.</p>"}${w.checked ? `<p class="ow-soft">Asked ${ago(w.checked)}. <button type="button" class="ow-back" style="margin:0" data-do="askAgain">Ask again</button></p>` : ""}
      <h3>Transfers to your bank</h3>${j.moves.length ? `<div class="ow-rows">${j.moves.map((m) => {
      const ok = !!m.seen_at;
      return `<div class="ow-row"><b>${cashFull(m.amount, m.currency)}</b><span class="${ok ? "good" : m.status === "failed" ? "bad" : "look"}">${ok ? "In your bank, confirmed" : { paid: "Marked as sent", in_transit: "On its way", pending: "Being prepared", failed: "Failed", canceled: "Cancelled" }[m.status] || E(m.status)}</span><span>${WAY[m.way]}, ${day(m.at)}${m.arrive ? ", expected " + day(m.arrive) : ""}<br>${copyable(m.id.replace(/^pp-/, ""))}</span><span>${m.status === "paid" ? `<button type="button" class="btn small ghost" data-do="seen" data-id="${E(m.id)}" data-on="${ok ? "" : "1"}">${ok ? "Undo" : "It is in my bank"}</button>` : ""}</span></div>`;
    }).join("")}</div>` : "<p>No transfers recorded.</p>"}<p class="ow-soft" style="margin-top:12px">"Marked as sent" is what the company says. Only you can see your bank, so KC calls money received only after you confirm it.</p>` };
  };
  DO.askAgain = async () => {
    await ask("settleNow", { force: true });
    await again();
  };
  DO.seen = async (d) => {
    await ask("arrived", { id: d.id, on: !!d.on });
    await again();
  };
  VIEW["earn/costs"] = async () => {
    const j = await ask("earned", { days: 3650, limit: 1 }), by = {};
    for (const c of j.costs) by[c.currency] = (by[c.currency] || 0) + c.amount;
    return { html: `<p style="margin-top:12px">Write down what you pay for KC, so the report shows what is really left. KC can't see your bank or your bills.</p>
      <form data-form="cost"><div class="ow-two"><div class="ow-f"><label for="owWhat">What for</label><input id="owWhat" name="what" maxlength="80" placeholder="Domain name" required></div><div class="ow-f"><label for="owDay">Day</label><input id="owDay" name="day" type="date" value="${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}"></div><div class="ow-f"><label for="owAm">Amount</label><input id="owAm" name="amount" inputmode="decimal" placeholder="11.90" required></div><div class="ow-f"><label for="owCu">Currency</label><input id="owCu" name="cur" maxlength="3" value="${E(localStorage.getItem("kc-own-cur") || "EUR")}" autocapitalize="characters" required></div></div><button type="submit" class="btn">Add expense</button></form>
      <h3>Written down</h3>${j.costs.length ? `<div class="ow-rows">${j.costs.map((c) => `<div class="ow-row"><b>${E(c.what)}</b><b>${cashFull(c.amount, c.currency)}</b><span>${day(c.at)}</span><span><button type="button" class="btn small ghost" data-do="dropCost" data-id="${c.id}">Delete</button></span></div>`).join("")}</div><p style="margin-top:14px"><b>Together: ${E(and(Object.entries(by).map(([c, n]) => cashFull(n, c))))}</b></p>` : "<p>No expenses recorded.</p>"}` };
  };
  const field = (f, n) => f.querySelector(`[name="${n}"]`).value.trim();
  DO.cost = async (d, f) => {
    const cur = field(f, "cur").toUpperCase();
    await ask("cost", { what: field(f, "what"), amount: field(f, "amount").replace(",", "."), cur, day: field(f, "day") });
    try {
      localStorage.setItem("kc-own-cur", cur);
    } catch (_) {
    }
    api.say("Added.");
    await again();
  };
  DO.dropCost = async (d) => {
    await ask("cost", { drop: +d.id });
    await again();
  };
  let span = 30;
  const SPANS = DAYS.slice(0, 4);
  function slots(days, now) {
    const out = [];
    if (days > 90) {
      const d = new Date(now), y = d.getUTCFullYear(), m = d.getUTCMonth();
      for (let i = 12; i >= 0; i--) out.push(new Date(Date.UTC(y, m - i, 1)).toISOString().slice(0, 7));
    } else for (let i = days - 1; i >= 0; i--) out.push(new Date(now - i * 864e5).toISOString().slice(0, 10));
    return out;
  }
  const dayName = (d, long) => (/* @__PURE__ */ new Date(d.length < 8 ? d + "-15T12:00:00Z" : d + "T12:00:00Z")).toLocaleDateString("en-GB", d.length < 8 ? { month: long ? "long" : "short", year: long ? "numeric" : void 0 } : long ? { weekday: "short", day: "numeric", month: "short" } : { day: "numeric", month: "short" });
  function chart(id, title, list2, say, W) {
    const H = 170, top = 16, foot = 22, max = Math.max(0, ...list2.map((x) => x.n)), min = Math.min(0, ...list2.map((x) => x.n)), sp = max - min || 1, h = H - top - foot, y = (v) => top + (max - v) / sp * h, w = W / list2.length, bw = Math.min(26, Math.max(2, w - 2)), every = Math.ceil(list2.length / Math.max(3, Math.min(7, Math.floor(W / 78)))), last = list2.length - 1;
    const bars = list2.map((x, i) => {
      const y0 = y(Math.max(0, x.n)), bh = Math.abs(y(0) - y(x.n)), r = Math.min(4, bw / 2, bh);
      return `<g class="d" data-i="${i}" tabindex="${i === last ? 0 : -1}" role="img" aria-label="${E(dayName(x.d, 1) + ": " + say(x.n))}"><rect class="h" x="${i * w}" y="${top}" width="${w}" height="${h}" fill="transparent"/>${bh ? `<rect class="b" x="${i * w + (w - bw) / 2}" y="${y0}" width="${bw}" height="${bh}" rx="${r}"/>` : ""}${(last - i) % every === 0 && i >= every / 2 ? `<text x="${Math.min(W - 2, i * w + w / 2)}" y="${H - 4}" text-anchor="${i === last ? "end" : "middle"}">${E(dayName(x.d))}</text>` : ""}</g>`;
    }).join("");
    return `<div id="${id}"><p class="ow-read" aria-live="polite"></p><svg class="ow-chart" viewBox="0 0 ${W} ${H}" role="group" aria-label="${E(title)}"><line x1="0" x2="${W}" y1="${y(0)}" y2="${y(0)}"/>${bars}</svg><details><summary>Show as a table</summary><div><table><tbody>${list2.filter((x) => x.n).map((x) => `<tr><td>${E(dayName(x.d, 1))}</td><td>${E(say(x.n))}</td></tr>`).join("") || "<tr><td>Nothing in this time</td><td></td></tr>"}</tbody></table></div></details></div>`;
  }
  function alive(b, list2, say) {
    if (!b) return;
    const read = b.querySelector(".ow-read"), g = [...b.querySelectorAll(".d")], show = (i) => {
      read.innerHTML = `<b>${E(say(list2[i].n))}</b> ${E(dayName(list2[i].d, 1))}`;
      g.forEach((x, k) => {
        x.classList.toggle("on", k === i);
        x.setAttribute("tabindex", k === i ? 0 : -1);
      });
    };
    let best = list2.length - 1;
    while (best > 0 && !list2[best].n) best--;
    show(list2[best].n ? best : list2.length - 1);
    const on = (e) => {
      const d = e.target.closest && e.target.closest(".d");
      if (d) show(+d.dataset.i);
    };
    b.addEventListener("pointermove", on);
    b.addEventListener("pointerdown", on);
    b.addEventListener("focusin", on);
    b.addEventListener("keydown", (e) => {
      const k = { ArrowLeft: -1, ArrowRight: 1 }[e.key], d = e.target.closest(".d");
      if (!k || !d) return;
      const n = g[+d.dataset.i + k];
      if (n) {
        e.preventDefault();
        n.focus();
      }
    });
  }
  VIEW["earn/report"] = async () => {
    const [j, m] = await Promise.all([ask("money", { days: span }), ask("earned", { days: span, limit: 1 })]), W = Math.max(260, Math.min(760, $(".ow-page").clientWidth - (innerWidth >= 900 ? 80 : 40))), S = slots(j.days, j.now), P = j.people, A = j.ai || {}, part = (a, b) => b ? (Math.round(a / b * 1e3) / 10).toLocaleString("en") + "%" : NONE;
    const fill = (rows) => S.map((d) => ({ d, n: rows.filter((r) => r.d === d).reduce((n, r) => n + Number(r.n || r.sum || 0), 0) })), signs = fill(j.signups || []), curs = [...new Set((j.income || []).map((x) => x.currency))], inc = curs.map((c) => [c, fill((j.income || []).filter((x) => x.currency === c).map((x) => ({ d: x.d, n: x.sum })))]);
    const cost = {};
    for (const c of m.costs) cost[c.currency] = (cost[c.currency] || 0) + c.amount;
    const all = [.../* @__PURE__ */ new Set([...m.sums.map((x) => x.currency), ...Object.keys(cost)])].map((c) => Object.assign({ currency: c, paid: 0, back: 0, fee: 0, feeKnown: 0, feeOf: 0 }, m.sums.find((x) => x.currency === c), { cost: cost[c] || 0 }));
    const list2 = (rows, label, more) => {
      const l = (rows || []).filter((x) => x.n), top = Math.max(1, ...l.map((x) => x.n));
      return l.length ? `<ul class="ow-list">${l.map((x) => `<li><span>${E(label(x))}</span><span>${num(x.n)}${more ? E(more(x)) : ""}</span><i style="width:${x.n / top * 100}%"></i></li>`).join("")}</ul>` : "";
    };
    const many = (n) => s1(n, "new customer"), T = j.steps || {};
    return { html: `<div class="ow-bar">${pick("span", SPANS, span, "Time")}<button type="button" class="btn ghost" data-do="report" data-kind="xlsx">Download as Excel</button></div>
      <h3 style="margin-top:12px">Money</h3>${all.length ? sumTable(all, true) : "<p>No transactions recorded in this time.</p>"}
      ${inc.map(([c, l], i) => `<h3>Paid by customers, ${E(c.toUpperCase())}</h3>${chart("owIn" + i, "Paid by customers", l, (n) => cash(n, c), W)}`).join("")}
      <h3>Customers</h3><div class="ow-nums"><div><b>${num(P.total)}</b><span>accounts in all</span></div><div><b>${num(P.fresh)}</b><span>new, ${num(P.before)} in the time before</span></div><div><b>${num(P.active)}</b><span>opened KC in this time</span></div><div><b>${part(P.back, P.older)}</b><span>${P.older ? "came back a week or more after joining" : "nobody has been here a week yet"}</span></div></div>
      <h3>New customers</h3>${chart("owNew", "New customers", signs, many, W)}
      <div class="ow-two"><section><h3>Where they come from</h3>${list2(j.sources, (x) => x.src === "direct" ? "Came straight to KC" : x.src, (x) => x.paid ? ", " + num(x.paid) + " paid" : "") || `<p>${NONE}</p>`}</section><section><h3>Countries</h3>${list2(j.countries, (x) => x.country === "?" ? "Not known" : x.country) || `<p>${NONE}</p>`}</section></div>
      <h3>From opening KC to paying</h3>${T.open ? list2([["Opened KC", T.open], ["Asked something", T.ask], ["Made an account", P.fresh], ["Looked at Plans", T.plans], ["Went to pay", T.pay], ["Paid", (j.money || []).filter((x) => x.kind === "paid").reduce((n, x) => n + x.n, 0)]].map(([src, n]) => ({ src, n: n || 0 })), (x) => x.src) + `<p class="ow-soft" style="margin-top:10px">Somebody who opens KC twice counts twice. KC keeps only these numbers, never who it was.</p>` : `<p>${NONE}</p>`}
      <h3>People who come back</h3>${T.day ? `<div class="ow-nums"><div><b>${num(T.day)}</b><span>openings, one for each device and day</span></div><div><b>${num(T.back)}</b><span>of them had used KC on an earlier day</span></div><div><b>${part(T.back || 0, T.day)}</b><span>came back</span></div></div><p class="ow-soft">This is the number that says whether people love KC. It counts everybody, with or without an account, but never who it was. A phone and a computer of one person count as two. It starts with version 192.</p>` : `<p>${NONE}</p>`}
      <h3>Free AI used today</h3><div class="ow-meter" role="img" aria-label="${part(A.used || 0, A.size || 1)} used"><i style="width:${Math.min(100, (A.used || 0) / (A.size || 1) * 100)}%"></i></div><p class="ow-soft">About ${num(A.used)} of ${num(A.size)} free units, for ${s1(A.answers, "answer")}. KC's own tests are in here too, because they use the same free AI. KC works this out itself; Cloudflare's own count can differ a little. It starts again at midnight UTC.</p>
      <p class="ow-soft">Your own account and test payments are not in these numbers. Tax is not taken off: ask an accountant what you owe.</p>`, after: () => {
      alive($("#owNew"), signs, many);
      inc.forEach(([c, l], i) => alive($("#owIn" + i), l, (n) => cash(n, c)));
    } };
  };
  PICK.span = (c) => {
    span = +c.value;
    again();
  };
  const tame = (v) => {
    const t = String(v == null ? "" : v);
    return /^[=+\-@\t\r]/.test(t) && !/^-?[\d.]+$/.test(t) ? "'" + t : t;
  };
  function give(bytes, file2, type) {
    const u = URL.createObjectURL(new Blob([bytes], { type })), a = document.createElement("a");
    a.href = u;
    a.download = file2;
    document.body.append(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(u), 4e3);
  }
  function file(kind, base, sheets) {
    const n = "kc-" + base + "-" + (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    if (kind === "xlsx") return give(window.KCTools.xlsx({ sheets: sheets.map((s) => ({ name: s.name, rows: s.rows.map((r) => r.map(tame)) })) }), n + ".xlsx", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
    give("\uFEFF" + sheets[0].rows.map((r) => r.map((v) => {
      const t = tame(v);
      return /[",\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t;
    }).join(",")).join("\r\n"), n + ".csv", "text/csv");
  }
  const two = (n) => n == null ? "" : (n / 100).toFixed(2);
  async function everyPayment(o) {
    const rows = [];
    for (; ; ) {
      const j = await ask("earned", Object.assign({}, o, { limit: 100, offset: rows.length }));
      rows.push(...j.rows);
      if (!j.more || rows.length >= 5e3) return rows;
    }
  }
  const PAYHEAD = ["Date", "Status", "Customer", "Product", "Company", "Amount", "Currency", "Charges", "Charges currency", "You get", "You get currency", "Exchange rate", "Discount code", "Payment number", "Transfer number", "Expected in bank", "Confirmed in bank"];
  const payLine = (r) => [new Date(r.at).toISOString().slice(0, 10), stage(r), r.email || "deleted account", PLAN(r.plan), WAY[r.way] || r.way, (r.kind === "refund" || r.kind === "part" ? "-" : "") + two(r.amount), String(r.currency || "").toUpperCase(), two(r.fee), r.fee == null ? "" : String(r.fee_currency || "").toUpperCase(), two(r.net), String(r.net_currency || "").toUpperCase(), r.rate || "", r.code || "", r.ref || r.id, r.payout || "", r.arrive ? new Date(r.arrive).toISOString().slice(0, 10) : "", r.seen_at ? new Date(r.seen_at).toISOString().slice(0, 10) : ""];
  DO.payFile = async (d) => {
    const rows = await everyPayment(filter);
    file(d.kind, "payments", [{ name: "Payments", rows: [PAYHEAD, ...rows.map(payLine)] }]);
    api.say(s1(rows.length, "payment") + " saved.");
  };
  DO.report = async (d) => {
    const [rows, m, j] = await Promise.all([everyPayment({ days: span }), ask("earned", { days: span, limit: 1 }), ask("money", { days: span })]);
    file(d.kind, "report", [{ name: "Money", rows: [["Currency", "Customers paid", "Given back", "Charges known", "Payments"], ...m.sums.map((x) => [x.currency.toUpperCase(), two(x.paid), two(x.back), two(x.fee), x.n])] }, { name: "Payments", rows: [PAYHEAD, ...rows.map(payLine)] }, { name: "Expenses", rows: [["Date", "What for", "Amount", "Currency"], ...m.costs.map((c) => [new Date(c.at).toISOString().slice(0, 10), c.what, two(c.amount), c.currency.toUpperCase()])] }, { name: "New customers", rows: [["Day", "New customers"], ...(j.signups || []).map((x) => [x.d, x.n])] }]);
    api.say("Report saved.");
  };
  let shown = "";
  VIEW["paid/how"] = async () => {
    const j = await ask("settleNow"), W = j.ways, ready = W.filter(works), w = W.find((x) => x.id === shown) || ready[0] || W[0], p = w.price || {}, id = w.id, is = w.connected && w.live && (w.on || id !== "link"), mail = w.mail ? " (" + E(w.mail) + ")" : "", bank = id === "card" && w.says && w.says.bank, from = p.from ? `<p class="ow-soft">Source: ${E(p.from)}.</p>` : "";
    const own = `The exact price for your country is on ${id === "paypal" ? "PayPal's page Business fees, at " + copyable("paypal.com") : id === "card" ? "Stripe's page Pricing, at " + copyable("stripe.com") : E(w.name) + "'s page Fees"}. After each payment KC shows what was really taken, under My earnings.`;
    const C = { paypal: "PayPal", card: "Stripe", link: E(w.name || "Revolut") }[id];
    const road = {
      paypal: [["The customer pays on PayPal's page", "In KC they open Plans and press PayPal. PayPal's own page opens. They pay with their PayPal account, and in many countries with a card too. KC never sees a card number."], ["PayPal takes the payment", "PayPal is the company that processes it."], ["PayPal and KC's server check it", "PayPal tells KC's server. KC then asks PayPal back if it is true, and believes only PayPal's own answer. Nobody can get Pro by pretending."], ["The customer gets Pro", "It turns on by itself, usually in seconds. If they close the window too early, it turns on anyway."], ["The money is in your PayPal balance" + mail, "PayPal has taken its charge already."], ["You move it to your bank", "Sign in at PayPal and press Transfer money. This is by hand. KC can't do it, so nobody who gets into KC can either."], ["You see it in your bank", "Then press It is in my bank, under My earnings, Bank transfers."]],
      card: [["The customer pays on Stripe's page", "With a card, Apple Pay or Google Pay. KC never sees a card number."], ["Stripe takes the payment", "Stripe is the company that processes it."], ["Stripe and KC's server check it", "Stripe sends KC's server a signed message. A message without the right signature is thrown away."], ["The customer gets Pro", "It turns on by itself, usually in seconds."], ["The money is in your Stripe balance", "Not free at once: Stripe names the day for each payment, and KC shows it."], ["Stripe sends it to your bank", "By itself" + (w.says && w.says.every ? ", " + E({ daily: "every working day", weekly: "every week", monthly: "every month", manual: "but you chose by hand" }[w.says.every] || w.says.every) : "") + (bank ? ", to " + E(bank.name || "your bank") + ", ending " + E(bank.last4) : "") + "."], ["You see it in your bank", "Then press It is in my bank, under My earnings, Bank transfers."]],
      link: [["The customer pays on your " + C + " link", "In KC they open Plans and press Pay. " + C + "'s page opens and they type the amount KC tells them."], [C + " takes the payment", C + " is the company that processes it."], ["The customer gets Pro for 7 days", "At once, when they come back to KC. KC can't look into " + C + ", so this is on trust."], ["You check it", "KC tells you. You look in " + C + " for the amount and press It arrived, under My earnings. Then the full month or year is on. If you don't, Pro ends after 7 days."], ["The money is in your " + C + " account", "There is nothing to transfer."]]
    }[id];
    const QA = [
      ["What does " + C + " take?", p.take ? `<p>${E(p.take)}</p>${p.examples ? `<table><tbody>${p.examples.map((x) => `<tr><td>${E(x[0])}</td><td>${E(x[1])}</td></tr>`).join("")}</tbody></table>` : ""}${from}<p>After each payment KC shows what was really taken, under My earnings.</p>` : `<p>A part of each payment, and nothing when nobody pays. ${own}</p>`],
      ["What if the customer pays in another currency?", p.change ? `<p>${E(p.change)}</p>${from}` : `<p>You sell in the currencies you choose under Pricing. If your account holds another one, ${C} exchanges it at its own rate, and that costs extra. ${own}</p>`],
      ["Does the rest go to " + C + " or to my bank?", id === "paypal" ? "<p>First to your PayPal balance. From there you send it to the bank account you linked at PayPal.</p>" : id === "card" ? "<p>Straight to the bank account you gave Stripe. It only rests at Stripe for a few days.</p>" : `<p>To your ${C} account. That is where it stays.</p>`],
      ["Is it automatic or by hand?", id === "paypal" ? "<p>Taking payments, renewals and turning on Pro are automatic. Moving money to your bank is by hand, at PayPal, whenever you like.</p>" : id === "card" ? "<p>Everything is automatic, the transfer to your bank too.</p>" : "<p>The customer pays by hand each time, and you confirm by hand. Nothing renews by itself.</p>"],
      ["How long does it take?", p.time ? `<p>${E(p.time)}</p>${from}` : id === "paypal" ? "<p>In your PayPal balance: usually at once. To your bank: PayPal shows the day when you press Transfer money.</p>" : id === "card" ? `<p>${w.says && w.says.delay ? "Stripe says " + s1(w.says.delay, "day") + " for your account." : "Stripe names the day for each payment, and KC shows it. The very first transfer takes longer."}</p>` : `<p>${C} shows it when it arrives.</p>`],
      ["How do I know I really received it?", "<p>Look in your bank app. KC says received only after you confirm it, because no company can see your bank for you. Until then KC says sent, on its way or available.</p>"],
      ["What if a customer wants their money back?", id === "link" ? `<p>You send it back in ${C}, then press Done under Customers, Money back.</p>` : `<p>Open the payment and press Send money back. ${C} returns it the way they paid. If all of it goes back, their Pro ends. ${C} keeps its charge, so you lose that part. In the EU a customer may change their mind for 14 days, and KC has a button for that.</p>`],
      ["What if a payment fails?", id === "link" ? "<p>Then no money arrives and you press It did not arrive.</p>" : `<p>${C} tries again by itself and tells the customer. They keep Pro for the days already paid. If it never works, Pro ends and nothing is charged.</p>`],
      ["What if I change my account?", id === "paypal" ? "<p>Connect the other PayPal account under Payment settings. New customers pay there from that moment. Customers who already pay every month stay with the old account until they stop, and you can still send their money back. PayPal can't move a running subscription to another account.</p>" : id === "card" ? "<p>To change the bank, do it at Stripe. Another Stripe account can be connected when nobody pays every month through the old one.</p>" : "<p>Put the new link under Payment settings. New customers see it at once.</p>"]
    ];
    return { html: `<div class="ow-bar" role="group" aria-label="Company">${W.map((x) => `<button type="button" class="btn small${x.id === id ? "" : " ghost"}" data-do="how" data-id="${x.id}" aria-pressed="${x.id === id}">${E(name(x))}</button>`).join("")}</div>
      <h2>${is && works(w) ? "This is how " + C + " pays you" : "This is how " + C + " would pay you"}</h2><p>${is && works(w) ? `<span class="ow-yes">Connected${id === "link" ? "" : " and working"}.</span> This is your real way, not an example.` : `<span class="ow-half">${!w.connected ? "Not connected." : !w.live ? "Connected for trying out only." : !w.on ? "Switched off for new customers." : "Not ready yet."}</span> <button type="button" class="ow-back" style="margin:0" data-go="paid/set">Open payment settings</button>`}</p>
      ${id === "link" && /revolut\.me/.test(w.url) ? `<p class="ow-soft">A personal Revolut account may not be used for a business, by Revolut's own rules. Ask Revolut for Revolut Pro or a business account, or use PayPal.</p>` : ""}
      <ol class="ow-road" style="margin-top:20px">${road.map(([b, t]) => `<li class="${is ? "on" : ""}"><b>${b}</b><span>${t}</span></li>`).join("")}</ol>
      <h3>Your questions</h3>${QA.map(([q, a]) => `<details><summary>${q}</summary><div>${a}</div></details>`).join("")}` };
  };
  DO.how = async (d) => {
    shown = d.id;
    await again();
  };
  const onoff = (id, on, label, more) => `<div class="ow-sw"><div><span id="ow-${id}">${label}</span>${more ? `<p>${more}</p>` : ""}</div><button type="button" class="kc-sw" role="switch" aria-checked="${on}" aria-labelledby="ow-${id}" data-do="${id}" data-on="${on ? "" : "1"}"><i></i></button></div>`;
  VIEW["paid/set"] = async () => {
    const [j, t] = await Promise.all([ask("settleNow"), ask("tellMe").catch(() => null)]), W = j.ways, by = Object.fromEntries(W.map((w) => [w.id, w])), P = by.paypal, C = by.card, L = by.link, cs = C.says || {};
    const badge = (w) => !w.connected ? "<small>Not connected</small>" : !w.live ? "<small>Test only</small>" : !w.on ? "<small>Off for new customers</small>" : w.works ? '<small class="on">Working</small>' : "<small>Not ready yet</small>";
    const first = (w) => w.connected && w.live && w.on ? W.find(works) === w ? `<p class="ow-soft">Offered first to customers.</p>` : `<button type="button" class="btn small ghost" data-do="first" data-id="${w.id}">Offer this first</button>` : "", sw = (w) => w.connected && w.live ? onoff("way", w.on, "Offer it to new customers", "Off does not stop anyone who already pays.").replace('data-do="way"', `data-do="way" data-id="${w.id}"`).replace(/ow-way/g, "ow-way-" + w.id) : "";
    const bal = P.says && P.says.balance, form = (way, a, b, yes) => `<form data-form="connect" data-way="${way}" autocomplete="off">${a}${b}<button type="submit" class="btn">${yes}</button><p class="ow-soft" style="margin-top:12px">KC checks the keys, locks them on the server and never shows them again. KC never asks for your ${way === "paypal" ? "PayPal" : "Stripe"} password, a card or a bank PIN.</p></form>`;
    const pform = form("paypal", `<div class="ow-f"><label for="owPid">Client ID</label><input id="owPid" name="id" autocapitalize="off" spellcheck="false" autocomplete="off"></div>`, `<div class="ow-f"><label for="owPs">Secret key</label><input id="owPs" name="secret" type="password" autocomplete="off"></div>`, P.connected ? "Change to this account" : "Connect PayPal");
    const psteps = `<ol class="ow-steps"><li>Open a PayPal Business account at ${copyable("paypal.com/business")}. It is free. PayPal checks who you are on its own site.</li><li>Open ${copyable("developer.paypal.com")} and sign in with the same account.</li><li>Choose Apps and Credentials, switch from Sandbox to Live, and press Create App. Call it KC.</li><li>In the app, tick Subscriptions, so customers can pay every month, and Transaction search, so KC can show your balance and transfers.</li><li>Copy the Client ID and the Secret key into the two boxes here.</li></ol>`;
    const cform = form("card", "", `<div class="ow-f"><label for="owSk">Secret key</label><input id="owSk" name="secret" type="password" autocomplete="off" placeholder="sk_live_\u2026"></div>`, C.connected ? "Change the key" : "Connect Stripe");
    return { html: `<p style="margin-top:12px">Choose who takes your payments. You can change it at any time, and running subscriptions are not touched.</p>
      <section class="ow-way" id="owPaypal"><h3>PayPal ${badge(P)}</h3>${P.connected ? facts([["Account", P.mail ? E(P.mail) : NONE], ["Verified by PayPal", P.verified === true ? '<span class="ow-yes">Yes</span>' : P.verified === false ? '<span class="ow-no">Verification required</span>. Sign in at PayPal and do what it asks.' : NONE], ["Connected", P.at ? day(P.at) : NONE], ["Pays every month through it", s1(P.subs, "customer")], P.live && ["Balance", bal ? bal.length ? E(and(bal.map((b) => cashFull(b.available == null ? b.total : b.available, b.currency)))) : "Empty" : P.says && P.says.no === "off" ? "KC may not see it yet. At PayPal, open your app, tick Transaction search and wait a few hours." : NONE]]) + sw(P) + `<div class="ow-bar">${first(P)}<button type="button" class="btn small red" data-do="drop" data-way="paypal" data-subs="${P.subs}">Disconnect</button></div><details><summary>Use another PayPal account</summary><div>${psteps}${pform}</div></details>` : `<p>Customers pay with PayPal, or with a card on PayPal's page. PayPal takes a part of each payment and costs nothing when nobody pays.</p>${psteps}${pform}`}
        ${P.older.length ? `<h4>Older accounts, kept for running subscriptions and money back</h4>${P.older.map((o) => `<div class="ow-row"><b>${E(o.mail || "PayPal account")}</b><span>${o.subs ? "" : `<button type="button" class="btn small ghost" data-do="dropOld" data-tag="${E(o.tag)}">Delete its keys</button>`}</span><span>${o.subs ? s1(o.subs, "customer") + " still pays there every month" : "Nobody pays there any more"}</span></div>`).join("")}` : ""}</section>
      <section class="ow-way" id="owCard"><h3>Stripe ${badge(C)}</h3>${C.connected ? facts([["Takes payments", cs.charges === true ? '<span class="ow-yes">Yes</span>' : cs.charges === false ? '<span class="ow-no">Not yet</span>. Finish the form about you at Stripe.' : NONE], ["Pays out to your bank", cs.payouts === true ? '<span class="ow-yes">Yes</span>' : cs.payouts === false ? '<span class="ow-no">Verification required</span>, at Stripe.' : NONE], C.live && ["Bank account", cs.bank ? E(cs.bank.name || "Bank") + ", ending " + E(cs.bank.last4) + ", " + E(String(cs.bank.currency || "").toUpperCase()) : NONE], ["Pays every month through it", s1(C.subs, "customer")]]) + sw(C) + `<div class="ow-bar">${first(C)}${C.byHand ? "" : `<button type="button" class="btn small red" data-do="drop" data-way="card" data-subs="${C.subs}">Disconnect</button>`}</div>` : `<p>Cards, Apple Pay and Google Pay. In some countries Stripe accepts only registered businesses, so ask first.</p>`}
        ${C.byHand ? "" : `<details${C.connected ? "" : " open"}><summary>${C.connected ? "Use another key or account" : "Connect Stripe"}</summary><div><ol class="ow-steps"><li>Open ${copyable("dashboard.stripe.com")} and finish the form about you and your bank.</li><li>Leave the test mode, open Developers, API keys, and copy the secret key. It starts with ${copyable("sk_live_")}.</li><li>Paste it here.</li></ol>${cform}</div></details>`}</section>
      <section class="ow-way" id="owLink"><h3>Payment link ${badge(L)}</h3><p>The customer pays on your link and you confirm each payment by hand. Good as a start, but nothing renews by itself.</p>${/revolut\.me/.test(L.url) ? `<p class="ow-soft">A personal Revolut account may not be used for a business, by Revolut's own rules. Revolut Pro and Revolut Business may.</p>` : ""}${sw(L)}<div class="ow-bar">${first(L)}</div><details><summary>Change the link</summary><div><form data-form="link"><div class="ow-f"><label for="owUrl">Your link</label><input id="owUrl" name="url" value="${E(L.url)}" autocapitalize="off" spellcheck="false"><small>From Revolut, Wise, PayPal.me, Stripe or Razorpay.</small></div><div class="ow-f"><label for="owName">Name of the company</label><input id="owName" name="name" value="${E(L.name)}" maxlength="30"></div><button type="submit" class="btn">Save the link</button></form></div></details></section>
      <section class="ow-way"><h3>Your bank account and its currency</h3><p>KC does not keep your bank number. You add or change your bank where the money waits: at PayPal under Wallet, at Stripe under Payouts. They check that the bank account is yours. There you also choose which currencies you keep.</p><p class="ow-soft">In which currencies customers pay, you choose under Pricing.</p></section>
      <section class="ow-way"><h3>Notices</h3>${onoff("quiet", !j.quiet, "Tell me about each payment", "Changes to these settings, disputes and lost payments are always told.")}<p style="margin-top:14px">${t && t.devices ? "Notices go to " + s1(t.devices, "device") + " of yours." : "No device of yours gets notices yet."}</p><div class="ow-bar"><button type="button" class="btn small ghost" data-do="ring">${t && t.devices ? "Also on this device" : "Turn on notices here"}</button>${t && t.devices ? `<button type="button" class="btn small ghost" data-do="ringTest">Send me a test</button>` : ""}</div></section>
      <section class="ow-way" style="border:0"><h3>Another company</h3><p>KC works with PayPal and Stripe, and with a payment link from Revolut, Wise, PayPal.me, Stripe or Razorpay. Others, such as Paddle or Dodo Payments, must be built into KC first.</p></section>` };
  };
  DO.connect = async (d, f) => {
    const paypal = d.way === "paypal", id = paypal ? field(f, "id") : "", secret = field(f, "secret");
    if (paypal && !id || !secret) throw new Error(paypal ? "Paste both keys first." : "Paste the secret key first.");
    const w = (await ask("settleNow")).ways.find((x) => x.id === d.way);
    if (w.connected && w.live && !await sure("Change where you get your money?", "New customers will pay to the new account from now on." + (w.subs ? " " + s1(w.subs, "customer") + " who already pays every month stays with the old account." : "") + " You get a notice about this, and it is written in the history.", "Yes, change it")) return;
    const j = await change("payConnect", { way: d.way, id, secret }), now = j.ways.find((x) => x.id === d.way);
    f.reset();
    api.say(now.live ? WAY[d.way] + " is connected." : "Connected, for trying out only. Use the Live keys to get real money.");
    await again();
  };
  DO.drop = async (d) => {
    const n = +d.subs, c = WAY[d.way];
    if (!await sure("Disconnect " + c + "?", d.way === "card" ? "New customers can't pay by card any more." : "New customers can't pay with PayPal any more." + (n ? " " + s1(n, "customer") + " who already pays every month keeps paying, and KC keeps listening for that." : "") + " KC keeps the keys as long as somebody may still get money back, then deletes them.", "Disconnect", true)) return;
    await change("payDrop", { way: d.way });
    api.say(c + " is disconnected.");
    await again();
  };
  DO.dropOld = async (d) => {
    if (!await sure("Delete the keys of the old account?", "KC can then no longer send money back for payments that went there. You still can, at PayPal.", "Delete", true)) return;
    await change("payDrop", { way: "paypal", tag: d.tag });
    await again();
  };
  DO.first = async (d) => {
    await change("payPrefer", { first: d.id });
    await again();
  };
  DO.way = async (d) => {
    await change("payPrefer", { way: d.id, on: !!d.on });
    await again();
  };
  DO.quiet = async (d) => {
    await change("payPrefer", { quiet: !d.on });
    await again();
  };
  DO.link = async (d, f) => {
    const url = field(f, "url"), n = field(f, "name");
    if (!await sure("Use this link?", "New customers will pay to " + E(url.replace("https://", "")) + ". Open it yourself once and look whose name is on it.", "Yes, use it")) return;
    await change("payPrefer", { url, name: n });
    api.say("The new link is on Plans now.");
    await again();
  };
  async function ring() {
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) throw new Error("This browser can't show notices. On an iPhone, add KC to the home screen first and open it from there.");
    if (Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") throw new Error("Notices are blocked for KC on this device. Allow them in the browser's settings for this site, then try again.");
    const reg = await navigator.serviceWorker.ready, key = Uint8Array.from(atob((await ask("pushKey")).key.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0)), sub = await reg.pushManager.getSubscription() || await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key });
    await (await caches.open("kc-words")).put(new URL("kc-push-words", location.href), new Response(JSON.stringify({ title: "KC", body: "Your job is ready. Tap to read it.", ask: api.server })));
    await ask("pushRegister", { token: sub.endpoint, platform: "web" });
  }
  DO.ring = async () => {
    await ring();
    api.say("Notices are on here.");
    await again();
  };
  DO.ringTest = async () => {
    const j = await ask("tellMe", { test: true });
    api.say("Sent to " + s1(j.devices, "device") + ". It can take a minute.");
  };
  const logRows = (l) => l.length ? `<div class="ow-rows">${l.map((x) => `<div class="ow-row"><b>${E(x.what.charAt(0).toUpperCase() + x.what.slice(1))}</b><span>${clock(x.at)}</span><span style="grid-column:1/-1;text-align:left">${E(x.detail || "")}${x.about ? (x.detail ? "<br>" : "") + E(x.about) : ""}</span></div>`).join("")}</div>` : "<p>Nothing was changed yet.</p>";
  let area = "";
  const history = async (a) => {
    const j = await ask("ownerLog", { area: a });
    return `<div id="owLog">${logRows(j.rows)}</div>${j.more ? `<div class="ow-bar"><button type="button" class="btn ghost" data-do="moreLog" data-area="${a}">Show more</button></div>` : ""}`;
  };
  DO.moreLog = async (d, b) => {
    const n = $$("#owLog .ow-row").length, j = await ask("ownerLog", { area: d.area, offset: n }), t = document.createElement("div");
    t.innerHTML = logRows(j.rows);
    $("#owLog .ow-rows").append(...t.querySelectorAll(".ow-row"));
    if (!j.more) b.remove();
  };
  VIEW["paid/log"] = async () => ({ html: `<p style="margin-top:12px">Every change to how you get paid. Nobody can edit or delete this list, not even you.</p>${await history("pay")}` });
  const SHOW = [["", "Everyone"], ["paid", "Has paid"], ["renews", "Pays every month or year"], ["pro", "Has Pro"], ["free", "Free account"], ["fresh", "New in 7 days"], ["quiet", "Not here for 30 days"], ["back", "Wants money back"], ["news", "Agreed to news"], ["paused", "Paused"]];
  const spent = (p) => p.spent.filter((x) => x.sum).length ? and(p.spent.filter((x) => x.sum).map((x) => cashFull(x.sum, x.currency))) : "", planOf = (p) => p.status === "Suspended" ? "Paused" : p.pro ? p.plan + (p.pro_until ? " until " + day(p.pro_until) : "") : "Free";
  const manRow = (p) => `<button type="button" class="ow-row" data-go="people/all/${encodeURIComponent(p.email)}"><b>${who1(p)}</b><b>${E(spent(p))}</b><span>${p.name ? E(p.email) + "<br>" : ""}${E([p.country, p.owner ? "you" : ""].filter(Boolean).join(", "))}</span><span class="${p.status === "Suspended" ? "bad" : p.pro ? "good" : ""}">${E(planOf(p))}</span></button>`;
  let list = null, typing = 0;
  VIEW["people/all"] = async () => {
    if (at.id) return person(at.id);
    const j = list = await ask("people", who);
    return { html: `<div class="ow-bar"><input class="grow" type="search" id="owFind" placeholder="Name, email or customer number" aria-label="Search customers" value="${E(who.find)}" autocapitalize="off" autocomplete="off">${pick("pshow", SHOW, who.show, "Which customers")}${pick("psort", [["new", "Newest first"], ["old", "Oldest first"], ["seen", "Last here first"], ["name", "By name"], ["bought", "Most payments first"]], who.sort, "Order")}${pick("pland", [["", "Every country"], ...j.countries.filter((c) => c.country).map((c) => [c.country, c.country + ", " + num(c.n)])], who.country, "Country")}</div><div id="owPeople">${peopleHtml(j)}</div>`, after: () => {
      const f = $("#owFind");
      f.oninput = () => {
        clearTimeout(typing);
        typing = setTimeout(async () => {
          who.find = f.value;
          const now = f.value, x = await ask("people", who).catch((e) => {
            api.say(e.message);
            return null;
          });
          if (x && now === f.value && $("#owPeople")) {
            list = x;
            $("#owPeople").innerHTML = peopleHtml(x);
          }
        }, 250);
      };
    } };
  };
  const peopleHtml = (j) => `<p class="ow-soft">${s1(j.total, "account")}</p>${j.rows.length ? `<div class="ow-rows">${j.rows.map(manRow).join("")}</div>${j.rows.length < j.total ? `<div class="ow-bar"><button type="button" class="btn ghost" data-do="morePeople">Show more</button></div>` : ""}<div class="ow-bar"><button type="button" class="btn ghost" data-do="peopleFile" data-kind="csv">Download as CSV</button><button type="button" class="btn ghost" data-do="peopleFile" data-kind="xlsx">Download as Excel</button></div><p class="ow-soft">The file holds personal data. Keep it only as long as you need it, and give it to nobody who has no right to it.</p>` : "<p>No customer fits this.</p>"}`;
  PICK.pshow = (c) => {
    who.show = c.value;
    again();
  };
  PICK.psort = (c) => {
    who.sort = c.value;
    again();
  };
  PICK.pland = (c) => {
    who.country = c.value;
    again();
  };
  DO.morePeople = async (d, b) => {
    const n = await ask("people", Object.assign({}, who, { offset: list.rows.length })), have = new Set(list.rows.map((r) => r.id)), add = n.rows.filter((r) => !have.has(r.id));
    list.rows = list.rows.concat(add);
    $("#owPeople .ow-rows").insertAdjacentHTML("beforeend", add.map(manRow).join(""));
    if (list.rows.length >= n.total || !add.length) b.remove();
  };
  DO.peopleFile = async (d) => {
    const j = await change("peopleFile", who);
    file(d.kind, "customers", [{ name: "Customers", rows: [["Customer number", "Name", "Email", "Email confirmed", "Country", "Language", "Joined", "Signs in with", "Account", "Plan", "Pro until", "Renews", "First payment", "Payments", "Paid in all", "Refunds", "Last here", "Answers in 30 days", "Asked for money back", "Agreed to news"], ...j.rows.map((p) => [p.id, p.name, p.email, p.verified ? "yes" : "no", p.country, p.lang, String(p.created_at).slice(0, 10), p.signin, p.status === "Suspended" ? "Paused" : "Active", p.pro ? p.plan : "Free", p.pro_until || "", p.next_at ? new Date(p.next_at).toISOString().slice(0, 10) : p.card === "active" ? "yes, by Stripe" : "", p.since ? new Date(p.since).toISOString().slice(0, 10) : "", p.bought, p.spent.map((x) => two(x.sum) + " " + x.currency.toUpperCase()).join(" + "), p.backs, String(p.last_active).slice(0, 10), p.asked || 0, p.asks, p.news ? "yes" : "no"])] }]);
    api.say(s1(j.rows.length, "customer") + " saved.");
  };
  let man = null;
  async function person(email) {
    const j = man = await ask("person", { who: email }), p = j.who, renew = j.subs.find((s) => s.status === "ACTIVE"), card = p.card && !/canceled/.test(p.card), top = Math.max(1, ...j.use.map((x) => x.n)), auto = renew ? `PayPal, ${cashFull(renew.amount, renew.currency)} every ${renew.plan === "year" ? "year" : "month"}${renew.next_at ? ", next on " + day(renew.next_at) : ""}` : card ? "Stripe" + ({ ending: ", stops at the end of the paid time", past_due: ", the last payment failed" }[p.card] || ", renews by itself") : "None";
    const act = (what, label, red) => `<button type="button" class="btn small ${red ? "red" : "ghost"}" data-do="person" data-what="${what}">${label}</button>`;
    return { html: `<button type="button" class="ow-back" data-go="people/all">${svg(ICON.back)}Customers</button><h2>${E(p.name || p.email)}</h2><p class="ow-soft">${E(planOf(p))}${p.owner ? ". This is you." : ""}</p>
      <h3 style="margin-top:22px">What you can do</h3><div class="ow-bar">${p.status === "Suspended" ? act("restore", "Restore the account") : ""}${act("gift", "Give free Pro days")}${renew || card ? act("stop", "Stop the automatic payment") : ""}${act("note", "Write a note")}<button type="button" class="btn small ghost" data-do="personFile">Download what KC has</button></div>
      <details><summary>More actions</summary><div class="ow-bar">${act("signout", "Sign out everywhere")}${j.news && j.news.yes ? act("nonews", "Take off the news list") : ""}${p.pro && !p.owner ? act("endpro", "End Pro now", 1) : ""}${p.owner ? "" : (p.status === "Suspended" ? "" : act("pause", "Pause the account", 1)) + act("delete", "Delete the account", 1)}</div></details>
      <h3>Details</h3>${facts([["Customer number", copyable(p.id)], ["Email", copyable(p.email)], ["Email confirmed", p.verified ? "Yes, " + day(+p.verified || p.verified) : "Not confirmed"], ["Phone", "KC doesn't ask for it"], ["Country", E(p.country || NONE)], ["Language", E(p.lang || NONE)], ["Joined", clock(p.created_at)], ["Last here", clock(p.last_active)], ["Signs in with", E(p.signin || NONE) + (j.ways.passkeys ? ", " + s1(j.ways.passkeys, "fingerprint or face key") : "") + (j.ways.two ? ", two-step on" : "")], ["Signed in on", j.devices.length ? E(j.devices.map((d) => d.name + (d.country ? " (" + d.country + ")" : "") + ", " + ago(d.last)).join("; ")) : "Nowhere now"], ["Plan", E(planOf(p))], ["Automatic payment", auto], ["First payment", p.since ? day(+p.since) : "Never paid"], ["Paid in all", E(spent(p)) || "Nothing"], ["Money given back", p.backs ? num(p.backs) + " times" : "Never"], ["News and offers", j.news && j.news.yes ? "Agreed on " + day(+j.news.at) + ': "' + E(j.news.words) + '"' : "Did not agree. Don't send them advertising."]], 1)}
      <h3>Payments</h3>${j.payments.length ? `<div class="ow-rows">${j.payments.map((r) => payRow(Object.assign({ name: PLAN(r.plan) }, r))).join("")}</div>` : "<p>No transactions recorded.</p>"}
      <h3>Answers from KC, last 30 days</h3>${j.use.length ? `<ul class="ow-list">${j.use.slice(-10).map((x) => `<li><span>${day(x.day)}</span><span>${num(x.n)}</span><i style="width:${x.n / top * 100}%"></i></li>`).join("")}</ul><p class="ow-soft" style="margin-top:10px">Only how many. What they ask is never shown to you.</p>` : "<p>None. Answers with the customer's own key are not counted.</p>"}
      ${j.agreed.length ? `<h3>What they agreed to when buying</h3><div class="ow-rows">${j.agreed.map((a) => `<div class="ow-row"><b>${E(PLAN(a.plan))}</b><span>${clock(+a.at || a.at)}</span><span style="grid-column:1/-1;text-align:left">${E(a.words)}</span></div>`).join("")}</div>` : ""}
      ${j.asks.length ? `<h3>Asked for money back</h3><div class="ow-rows">${j.asks.map((a) => `<div class="ow-row"><b>${a.back != null ? cashFull(a.back, a.currency) : "By hand"}</b><span>${a.status === "done" ? "Done " + day(a.done_at) : "Open"}</span><span>${E(a.said || "")}, ${day(a.at)}</span></div>`).join("")}</div>` : ""}
      <h3>Notes and what was done</h3>${logRows(j.log)}` };
  }
  DO.person = async (d) => {
    const p = man.who, what = d.what, n = p.name || p.email, T = {
      pause: ["Pause this account?", E(n) + " is signed out everywhere and can't sign in until you restore it. A running payment is not stopped by this.", "Pause", 1],
      restore: ["Restore this account?", E(n) + " can sign in again.", "Restore"],
      signout: ["Sign them out everywhere?", "They can sign in again with their password.", "Sign out"],
      stop: ["Stop the automatic payment?", "They are not charged again. Pro stays until the paid days are over.", "Stop it", 1],
      endpro: ["End Pro now?", "Pro and the automatic payment stop at once. They don't get money back by this. Send it back under Payments if they should.", "End Pro", 1],
      nonews: ["Take them off the news list?", "Do this when they ask you to.", "Take off"],
      delete: ["Delete this account for good?", "Their account, code, saved chats on the server and sign-ins are deleted, and automatic payments stop. This can't be undone. Payments stay in your books because the tax law wants them.", "Delete for good", 1]
    }[what];
    let o = {};
    if (what === "note") {
      const v = await dialog(`<div class="ow-f"><label for="owNote">Note about ${E(n)}</label><textarea id="owNote" name="text" maxlength="380"></textarea><small>They may ask to read it, so write only what is true and needed.</small></div>`, { title: "Write a note", yes: "Save", check: (x) => {
        if (!x.text.trim()) throw new Error("Write the note first.");
        return x;
      } });
      if (!v) return;
      await ask("personDo", { who: p.email, what, text: v.text });
      return again();
    }
    if (what === "gift") {
      const v = await dialog(`<p>It costs them nothing and is not counted as income.</p><div class="ow-f"><label for="owDays">Days</label><input id="owDays" name="days" inputmode="numeric" value="30"></div>`, { title: "Give free Pro days", yes: "Give them", check: (x) => {
        const k = Math.round(+x.days);
        if (!(k >= 1 && k <= 366)) throw new Error("Choose between 1 and 366 days.");
        return { days: k };
      } });
      if (!v) return;
      o = v;
    } else if (!await sure(T[0], T[1], T[2], T[3])) return;
    await change("personDo", Object.assign({ who: p.email, what }, o));
    api.say("Done.");
    if (what === "delete") go("people", "all");
    else await again();
  };
  DO.personFile = async () => {
    give(JSON.stringify({ made: (/* @__PURE__ */ new Date()).toISOString(), what: "Everything KC's owner can see about this account", ...man, ok: void 0 }, null, 2), "kc-customer-" + man.who.id + ".json", "application/json");
  };
  VIEW["people/subs"] = async () => {
    const j = await ask("people", { show: "renews", limit: 100, sort: "new" });
    return { html: `<p style="margin-top:12px">These customers pay by themselves every month or year. Open one to stop the payment, send money back or give free days.</p>${j.rows.length ? `<div class="ow-rows">${j.rows.map((p) => `<button type="button" class="ow-row" data-go="people/all/${encodeURIComponent(p.email)}"><b>${who1(p)}</b><b>${E(spent(p))}</b><span>${E(p.plan)}, ${p.next_at || p.paypal === "ACTIVE" ? "PayPal" : "Stripe"}</span><span>${p.next_at ? "Next " + day(+p.next_at) : { past_due: "Last payment failed", ending: "Stops at the end" }[p.card] || (p.pro_until ? "Paid until " + day(p.pro_until) : "")}</span></button>`).join("")}</div>` : "<p>Nobody pays automatically yet. Payments through your link never renew by themselves.</p>"}` };
  };
  VIEW["people/back"] = async () => {
    const j = await ask("withdrawals");
    return { html: `<p style="margin-top:12px">In the EU a customer may change their mind within 14 days. They press a button in KC and it shows here. You then have 14 days to send the money back, the same way it was paid.</p>${j.rows.length ? j.rows.map((r) => {
      const done = r.status === "done", auto = r.known && r.back > 0 && ["paypal", "card"].includes(r.way);
      return `<section class="ow-way"><h3>${r.back != null ? cashFull(r.back, r.currency) : "Work it out by hand"}<small class="${done ? "on" : ""}">${done ? "Done on " + day(r.done_at) : "Answer before " + day(r.at + 14 * 864e5)}</small></h3><p>${E(r.name)}, ${E(r.email)}<br><small>${E(r.id)}, asked on ${day(r.at)}${r.said ? ": " + E(r.said) : ""}</small></p>${r.known ? "" : `<p class="ow-soft">This person was not signed in. Compare the email with your payments first.</p>`}${done ? "" : `<div class="ow-bar">${auto ? `<button type="button" class="btn small" data-do="wdSend" data-id="${E(r.id)}" data-sum="${E(cashFull(r.back, r.currency))}" data-way="${r.way}">Send it back through ${WAY[r.way]}</button>` : ""}<button type="button" class="btn small ghost" data-do="wdDone" data-id="${E(r.id)}">I sent it back myself</button></div>`}</section>`;
    }).join("") : "<p>Nobody has asked for money back.</p>"}` };
  };
  DO.wdSend = async (d) => {
    if (!await sure("Send " + d.sum + " back?", WAY[d.way] + " returns it the way it was paid. This can't be undone.", "Send it back", true)) return;
    await change("withdrawals", { send: d.id });
    api.say("Sent back.");
    await again();
  };
  DO.wdDone = async (d) => {
    if (!await sure("Did you send it back yourself?", "KC then marks it as done and takes it out of your earnings.", "Yes, it is done")) return;
    await ask("withdrawals", { done: d.id });
    await again();
  };
  let goods = null, draft = null;
  const CNAME = (c) => {
    try {
      return new Intl.DisplayNames(["en"], { type: "currency" }).of(c.toUpperCase());
    } catch (_) {
      return c.toUpperCase();
    }
  }, plain = (n, c) => /^(jpy|huf|twd|krw|vnd|clp)$/.test(c) ? String(Math.round(n / 100)) : (n / 100).toFixed(2);
  VIEW["price/plans"] = async () => {
    const j = goods = await ask("shopSet");
    draft = { month: Object.assign({}, j.month), year: Object.assign({}, j.year) };
    return { html: `<p style="margin-top:12px">${j.paying ? s1(j.paying, "customer") + (j.paying === 1 ? " pays" : " pay") + " automatically now. They keep the price they agreed to, whatever you change here." : "Whatever you change here is for new purchases only. Somebody who already pays automatically keeps the price they agreed to."}</p>
      ${onoff("saleM", j.on.month, "Sell the monthly plan")}${onoff("saleY", j.on.year, "Sell the yearly plan")}
      <h3>Prices</h3><form data-form="prices"><div id="owPrices">${priceTable()}</div><div class="ow-bar">${pick("addCur", [["", "Add a currency"], ...j.currencies.filter((c) => !j.month[c]).map((c) => [c, c.toUpperCase() + ", " + CNAME(c)])], "", "Add a currency")}</div><button type="submit" class="btn">Save prices</button></form>
      <p class="ow-soft" style="margin-top:14px">A customer sees the price in the currency of their country when there is one here, otherwise in US dollars. PayPal can't take ${E(and(j.currencies.filter((c) => !j.paypal.includes(c)).map((c) => c.toUpperCase())))}, so there it charges the dollar price and says so before paying.</p>
      <h3>The rules</h3>${facts([["Renewing", "PayPal and Stripe renew by themselves every month or year, at the agreed price. A customer can also buy once, without renewing."], ["Cancelling", "The customer stops it in KC under Plans, at any time. Pro stays until the paid days are over."], ["Money back", "14 days by EU law, less the days used if they asked to start at once. You can always give more under My earnings."], ["If something is off", "While KC's AI is switched off, KC sells nothing."]])}<div class="ow-bar"><button type="button" class="btn ghost" data-do="seePlans">See Plans as a customer</button></div>` };
  };
  const priceTable = () => `<table class="ow-prices"><thead><tr><th>Currency</th><th>A month</th><th>A year</th><th></th></tr></thead><tbody>${Object.keys(draft.month).map((c) => `<tr data-cur="${c}"><td>${c.toUpperCase()}</td><td><input inputmode="decimal" name="m-${c}" aria-label="${c.toUpperCase()} a month" value="${draft.month[c] ? plain(draft.month[c], c) : ""}"></td><td><input inputmode="decimal" name="y-${c}" aria-label="${c.toUpperCase()} a year" value="${draft.year[c] ? plain(draft.year[c], c) : ""}"></td><td>${c === "usd" ? "" : `<button type="button" class="ow-x" data-do="dropCur" data-cur="${c}" aria-label="Remove ${c.toUpperCase()}">\xD7</button>`}</td></tr>`).join("")}</tbody></table>`;
  const readPrices = () => {
    $$("#owPrices tr[data-cur]").forEach((r) => {
      const c = r.dataset.cur, n = (k) => Math.round(parseFloat(r.querySelector(`[name="${k}-${c}"]`).value.replace(",", ".")) * 100) || 0;
      draft.month[c] = n("m");
      draft.year[c] = n("y");
    });
  };
  PICK.addCur = (c) => {
    if (!c.value) return;
    readPrices();
    draft.month[c.value] = 0;
    draft.year[c.value] = 0;
    $("#owPrices").innerHTML = priceTable();
    const o = c.querySelector(`option[value="${c.value}"]`), v = c.value;
    o.remove();
    c.value = "";
    $(`[name="m-${v}"]`).focus();
  };
  DO.dropCur = async (d) => {
    readPrices();
    delete draft.month[d.cur];
    delete draft.year[d.cur];
    $("#owPrices").innerHTML = priceTable();
  };
  DO.prices = async () => {
    readPrices();
    const l = [];
    for (const [k, n] of [["month", "a month"], ["year", "a year"]]) for (const c of /* @__PURE__ */ new Set([...Object.keys(goods[k]), ...Object.keys(draft[k])])) if (goods[k][c] !== draft[k][c]) {
      if (c in draft[k] && !draft[k][c]) throw new Error("Write both prices in " + c.toUpperCase() + ".");
      l.push(`${c.toUpperCase()} ${n}: ${goods[k][c] ? cash(goods[k][c], c) : "none"} \u2192 ${draft[k][c] ? cash(draft[k][c], c) : "removed"}`);
    }
    if (!l.length) throw new Error("Nothing was changed.");
    if (!await sure("Save these prices?", l.map(E).join("<br>") + "<br><br>New customers see them within a minute. Nobody who already pays is charged more.", "Save prices")) return;
    await change("shopSet", { prices: JSON.stringify(draft) });
    api.say("Saved.");
    await again();
  };
  const sale = (plan) => async (d) => {
    if (!d.on && !await sure("Stop selling the " + plan + "ly plan?", "Nobody new can buy it. Customers who have it keep it, and it renews.", "Stop selling")) return;
    await change("shopSet", { sale: plan + ":" + (d.on ? "on" : "off") });
    await again();
  };
  DO.saleM = sale("month");
  DO.saleY = sale("year");
  DO.seePlans = async () => {
    box.classList.remove("show");
    api.plans();
  };
  VIEW["price/codes"] = async () => {
    const j = await ask("shopSet");
    return { html: `<p style="margin-top:12px">A code makes the first payment cheaper. After that the normal price counts, and KC says so before the customer pays. Each person can use a code once.</p><form data-form="code"><div class="ow-two"><div class="ow-f"><label for="owCode">Code</label><input id="owCode" name="code" maxlength="20" autocapitalize="characters" autocomplete="off" placeholder="WELCOME20"></div><div class="ow-f"><label for="owOff">Percent off</label><input id="owOff" name="offer" inputmode="numeric" placeholder="20"></div><div class="ow-f"><label for="owFor">For</label><select id="owFor" name="plan"><option value="">Both plans</option><option value="month">Monthly plan</option><option value="year">Yearly plan</option></select></div><div class="ow-f"><label for="owTill">Last day (you can leave it empty)</label><input id="owTill" name="until" type="date"></div></div><button type="submit" class="btn">Add code</button></form>
      <h3>Your codes</h3>${j.codes.length ? `<div class="ow-rows">${j.codes.map((c) => `<div class="ow-row"><b>${E(c.code)}</b><b>${c.off}% off</b><span>${{ month: "Monthly plan", year: "Yearly plan" }[c.plan] || "Both plans"}${c.until ? ", until " + day(c.until) : ""}. Used ${s1(j.used[c.code] || 0, "time")}</span><span><button type="button" class="btn small ghost" data-do="dropCode" data-code="${E(c.code)}">Delete</button></span></div>`).join("")}</div>` : "<p>No codes yet.</p>"}` };
  };
  DO.code = async (d, f) => {
    await change("shopSet", { code: field(f, "code"), offer: field(f, "offer"), plan: field(f, "plan"), until: field(f, "until") });
    api.say("The code works now.");
    await again();
  };
  DO.dropCode = async (d) => {
    await change("shopSet", { dropCode: d.code });
    await again();
  };
  const LIM = [["chats", "Messages", "A day, without Pro"], ["files", "Files (PDF, Word, Excel)", "A day, without Pro"], ["images", "Pictures", "A day, without Pro"], ["deep", "Deep answers", "A day, without Pro. KC 1 thinks first, which costs more"], ["next", "Things in Next up", "Kept at the same time, without Pro"], ["sets", "Card sets", "Kept at the same time, without Pro"], ["slips", "Receipt photos in My money", "A month, without Pro"], ["ways", "Saved in My ways", "Kept at the same time, without Pro"], ["pdf", "PDF tools: finished files", "A day, without Pro"], ["papers", "My papers", "Kept at the same time, without Pro"], ["invoices", "My invoices", "A month, without Pro"], ["reminders", "Reminders", "Waiting at the same time, without Pro. Medicine is never counted"], ["lists", "Shared lists", "At the same time, without Pro"], ["meals", "Meals for the week", "New plans in 7 days, without Pro. Swapping is free"], ["homepics", "Fridge and repair photos", "A month, without Pro"], ["homejobs", "Home jobs", "Kept at the same time, without Pro"], ["trial", "Free trial of Pro", "Days, once for each person. 0 switches it off for new people"], ["guest", "Without an account", "Answers a day"], ["free", "Free account", "Answers a day"], ["pro", "KC Pro", "Answers a day"], ["max", "KC 1 Max, Pro only", "Answers a day from the strongest model"]];
  VIEW["price/limits"] = async () => {
    const j = await ask("shopSet");
    return { html: `<form data-form="limits"><h3 style="margin-top:12px">The free plan</h3><p>Lower numbers give people a reason to buy Pro. Too low, and they leave before they like KC.</p>${LIM.map(([k, n, t]) => (k === "guest" ? `<h3>KC's own AI</h3><p>Every customer shares one free amount of AI a day. These limits stop one person from using it all. One message can need more than one answer.</p>` : "") + `<div class="ow-f"><label for="owL-${k}">${n}</label><input id="owL-${k}" name="${k}" inputmode="numeric" value="${j.limits[k]}"><small>${t}. Began with ${j.first.limits[k]}.</small></div>`).join("")}<button type="submit" class="btn">Save</button></form><h3>Parts of KC</h3><p>To take one part away from everybody, for example making pictures, use the switches under Application.</p><button type="button" class="btn ghost" data-go="app/parts">Open the switches</button>` };
  };
  DO.limits = async (d, f) => {
    const l = {};
    for (const [k] of LIM) l[k] = Number(field(f, k));
    await change("shopSet", { limits: JSON.stringify(l) });
    api.say("Saved. It works within a minute.");
    await again();
  };
  VIEW["app/now"] = async () => {
    const [o, m, e] = await Promise.all([ask("owner"), ask("money", { days: 7 }), ask("errors", { status: "open" })]), A = m.ai || {}, M = e.models;
    return { html: `<h2>${o.off.length ? "KC runs, but parts are switched off" : "KC runs"}</h2>${facts([["Server", `<span class="ow-yes">Answers</span>, version ${E(o.version)}`], ["Switched off", o.off.length ? E(o.off.join(", ")) : "Nothing"], ["Open errors", o.errors ? num(o.errors) + ', <button type="button" class="ow-back" style="margin:0" data-go="app/errors">look</button>' : "None"], ["Here in the last 7 days", o.people.active === 1 ? "1 customer" : num(o.people.active) + " customers"], ["Free AI used today", A.size ? "About " + num(A.used) + " of " + num(A.size) + " units" : NONE], ["AI models checked", M && M.at ? ago(M.at) : NONE]])}
      ${M ? `<details><summary>Which AI models KC uses now</summary><div>${Object.entries(M.team || {}).map((x) => `<p>${E(x[0])}: ${E(String(x[1]).split("/").pop())}</p>`).join("")}${(M.log || []).map((x) => `<p class="ow-soft">${day(x.at)}: ${E(x.t)}</p>`).join("")}</div></details>` : ""}<div class="ow-bar"><button type="button" class="btn ghost" data-do="earnDesk">Open your Earn desk</button></div>` };
  };
  DO.earnDesk = async () => {
    box.classList.remove("show");
    api.earn();
  };
  let errs = "open";
  const errRow = (r) => `<section class="ow-way"><h3 style="font-size:16px;overflow-wrap:anywhere">${E(r.message)}</h3><p class="ow-soft">${s1(r.count, "time")} on ${s1(r.users, "device")}, last ${ago(r.last_at)}, ${E(r.page || "")} v${E(r.app_ver || "?")}${r.steps ? "<br>Before it: " + E(r.steps) : ""}</p><details><summary>For a developer</summary><div style="font-size:12px;overflow-wrap:anywhere">${E(r.source || "")}<br>${E(r.ua || "")}<pre style="white-space:pre-wrap;font-size:12px">${E(r.stack || "")}</pre></div></details>${errs === "open" ? `<div class="ow-bar"><button type="button" class="btn small ghost" data-do="fixed" data-fp="${E(r.fp)}">Mark as fixed</button></div>` : ""}</section>`;
  DO.moreErrs = async (d, b) => {
    const box2 = $("#owErrs"), j = await ask("errors", { status: errs, offset: box2.children.length });
    box2.insertAdjacentHTML("beforeend", j.rows.map(errRow).join(""));
    if (!j.more) b.parentNode.remove();
  };
  VIEW["app/errors"] = async () => {
    const j = await ask("errors", { status: errs });
    return { html: `<div class="ow-bar">${pick("errs", [["open", "Open"], ["quiet", "Quiet"], ["fixed", "Fixed"]], errs, "Which errors")}</div><p>${errs === "open" ? j.rows.length ? "What went wrong for customers, newest first. Nobody had to report it." : "No open errors." : errs === "quiet" ? "Nobody ran into these for 14 days. If one comes back, it moves to Open again." : "Marked as fixed. If one comes back, it moves to Open again."}</p><div id="owErrs">${j.rows.map(errRow).join("")}</div>${j.more ? `<div class="ow-bar"><button type="button" class="btn ghost" data-do="moreErrs">Show more</button></div>` : ""}` };
  };
  PICK.errs = (c) => {
    errs = c.value;
    again();
  };
  DO.fixed = async (d) => {
    await ask("errorFixed", { fp: d.fp });
    await again();
  };
  const PARTS = [["ai", "Free AI answers", "While it is off, nobody can buy Pro"], ["images", "Making pictures"], ["looks", "Photo looks"], ["voice", "Voice"], ["read", "Reading web pages"], ["agent", "KC agent while KC is closed"]];
  VIEW["app/parts"] = async () => {
    const j = await ask("switches");
    return { html: `<p style="margin-top:12px">If something breaks, turn that part off here. It takes up to a minute. The rest of KC keeps working.</p>${PARTS.map(([k, n, t]) => onoff("part-" + k, !j.off.includes(k), n, t).replace(`data-do="part-${k}"`, `data-do="part" data-part="${k}"`).replace('class="kc-sw"', 'class="kc-sw ow-dial"').replace("<i></i>", '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="d" cx="24" cy="24" r="17"/><g transform="rotate(-90 24 24)"><circle class="t" cx="24" cy="24" r="21"/><circle class="r" cx="24" cy="24" r="21" pathLength="100"/></g><path class="p" d="M24 16.500v7M19.200 19.400a7 7 0 1 0 9.600 0"/></svg>')).join("")}` };
  };
  DO.part = async (d) => {
    await ask("switches", { part: d.part, on: !!d.on });
    await again();
  };
  VIEW["app/logins"] = async () => {
    const j = await ask("loginSetup", { origin: location.origin });
    api.logins(j);
    const row = (n, on, body) => `<section class="ow-way"><h3>${n}<small class="${on ? "on" : ""}">${on ? "On" : "Off"}</small></h3>${body}</section>`;
    const S = j.sms || {}, codes = (S.lands || []).map((c) => "+" + c).join(", ");
    return { html: `<p style="margin-top:12px">Customers see only the ways that work. What is still off comes quickest first.</p>${row("Email or phone number, with a password", true, "<p>Works for everyone. No message is sent.</p>")}${row("Fingerprint or face", true, "<p>Works for everyone whose device has it.</p>")}
      ${row("GitHub", j.github, j.github ? `<button type="button" class="btn small ghost" data-do="gitOff">Switch off</button>` : `<p>Free, one press. GitHub opens with everything filled in. Press its green button and you come back here.</p><button type="button" class="btn small" data-do="gitOn">Switch on GitHub</button>`)}
      ${row("Code to a phone number, through Telegram", !!j.telegram, j.telegram ? `<p>Your bot @${E(j.telegram)} sends the codes. It costs nothing. People can sign in with their number and set a new password when they forgot it.</p><button type="button" class="btn small ghost" data-do="teleOff">Switch off</button>` : `<p>Free, about 2 minutes, once. Telegram proves that the number belongs to the person.</p><ol class="ow-steps"><li>In Telegram, open ${copyable("@BotFather")} (the one with the blue tick) and press Start.</li><li>Send ${copyable("/newbot")}</li><li>Name: KC. Then a username that is still free and ends in bot, for example kc_codes_bot.</li><li>It answers with a token like 1234567890:AAE\u2026 Copy it and paste it here, nowhere else.</li></ol><form data-form="tele"><div class="ow-f"><label for="owTk">Bot token</label><input id="owTk" name="tk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></div><button type="submit" class="btn small">Check and switch on</button></form>`)}
      ${row("Code by email", !!j.mail, j.mail ? `<p>Sent from ${E(j.mail)}. People can sign in with a code and set a new password when they forgot it. You get a letter when a payment setting changes.</p><button type="button" class="btn small ghost" data-do="mailOff">Switch off</button>` : `<p>Free, about 5 minutes, once: 300 letters a day, no card. Then people who forgot their password can come back by themselves.</p><ol class="ow-steps"><li>Open ${copyable("app.brevo.com")} and make a free account with your email.</li><li>Under Settings, Senders, your email must say verified. Brevo sends you a link for it.</li><li>Under Settings, SMTP and API, API keys, make a new key. It starts with xkeysib-.</li><li>Paste it here. KC checks it and sends you one letter.</li></ol><form data-form="mail"><div class="ow-f"><label for="owMk">API key</label><input id="owMk" name="mk" type="password" autocomplete="off" autocapitalize="off" spellcheck="false"></div><button type="submit" class="btn small">Check and switch on</button></form><p class="ow-soft">Without your own web address the letters come from a brevosend.com address with the name KC. That works, but more of them land in spam.</p>`)}
      ${row("Google", !!j.google, `<p>Free, about 10 minutes, once. This is the Gmail button. Google wants the owner to do it.</p><ol class="ow-steps"><li>Open ${copyable("console.cloud.google.com/auth")} and sign in.</li><li>Get started: app name KC, your email, External.</li><li>Audience: press Publish app.</li><li>Clients, Create client, Web application. Add this JavaScript origin: ${copyable("https://kc-app.pages.dev")}</li><li>Copy the client ID and paste it here. Not the secret.</li></ol><form data-form="google"><div class="ow-f"><label for="owG">Client ID</label><input id="owG" name="gid" placeholder="\u2026apps.googleusercontent.com" autocomplete="off" autocapitalize="off" spellcheck="false" value="${E(j.google || "")}"></div><button type="submit" class="btn small">Save</button></form>`)}
      ${row("Code by text message (SMS)", !!codes, `<p><b>This costs you money for every message</b>, in each country a different price. You buy the messages at Brevo first. Telegram does the same for free.</p>${!j.mail ? "<p>Switch on Code by email first: the texts go through the same Brevo account.</p>" : `${codes ? `<p>On for ${E(codes)}, at most ${num(S.day)} a day. Sent today: ${num(S.sent)}.</p>` : ""}<form data-form="sms"><div class="ow-f"><label for="owSl">Country codes KC may text to</label><input id="owSl" name="lands" inputmode="tel" placeholder="36, 44, 91" autocomplete="off" value="${E((S.lands || []).join(", "))}"></div><div class="ow-f"><label for="owSd">At most this many a day, all customers together</label><input id="owSd" name="day" inputmode="numeric" autocomplete="off" value="${E(S.day || 20)}"></div><div class="ow-bar"><button type="submit" class="btn small">${codes ? "Save" : "Switch on, I pay for each text"}</button>${codes ? `<button type="button" class="btn small ghost" data-do="smsOff">Switch off</button>` : ""}</div></form>`}`)}
      ${row("Apple", !!j.apple, "<p>Apple gives this only with its paid developer account, 99 US dollars a year.</p>")}` };
  };
  DO.google = async (d, f) => {
    await change("loginSetup", { origin: location.origin, google: field(f, "gid") });
    api.say("Saved.");
    await again();
  };
  DO.mail = async (d, f) => {
    const k = field(f, "mk");
    await change("loginSetup", { origin: location.origin, mail: k });
    api.say("Emails are on. Look in your inbox.");
    await again();
  };
  DO.tele = async (d, f) => {
    await change("loginSetup", { origin: location.origin, telegram: field(f, "tk") });
    api.say("Phone codes are on.");
    await again();
  };
  DO.teleOff = async () => {
    await change("loginSetup", { origin: location.origin, off: "telegram" });
    await again();
  };
  DO.sms = async (d, f) => {
    await change("loginSetup", { origin: location.origin, sms: field(f, "lands"), day: field(f, "day") });
    api.say("Saved.");
    await again();
  };
  DO.smsOff = async () => {
    await change("loginSetup", { origin: location.origin, off: "sms" });
    await again();
  };
  DO.mailOff = async () => {
    await change("loginSetup", { origin: location.origin, off: "mail" });
    await again();
  };
  DO.gitOff = async () => {
    await change("loginSetup", { origin: location.origin, off: "github" });
    await again();
  };
  DO.gitOn = async () => api.github((await change("loginSetup", { origin: location.origin, make: true })).state);
  VIEW["app/copies"] = async () => {
    const j = await ask("copies");
    return { html: `<p style="margin-top:12px">${j.copies.length ? "Look at the address first: is it really KC? Then send the letter to the company that hosts it." : "No copy has been seen. If someone puts KC on another address, visitors there see a message and a button to the real KC, and the address appears here."}</p>${j.copies.map((c) => `<section class="ow-way"><h3><span style="overflow-wrap:anywhere">${E(c.host)}</span></h3><p class="ow-soft">Opened ${s1(c.hits, "time")}, last on ${day(c.last)}</p><div class="ow-bar"><button type="button" class="btn small" data-do="letter" data-host="${E(c.host)}">Copy the letter</button><button type="button" class="btn small ghost" data-do="dropCopy" data-host="${E(c.host)}">Done</button></div></section>`).join("")}` };
  };
  DO.letter = async (d) => {
    const me2 = api.user();
    await navigator.clipboard.writeText(`Subject: Copyright infringement notice, ${d.host}

I am the owner of the copyright in the software, texts and design of KC (https://kc-app.pages.dev/).

This address publishes a copy of it without my permission: https://${d.host}/
Please remove it, or disable access to it.

I have a good faith belief that this use is not authorised by the copyright owner, its agent or the law. The information in this notice is accurate and, under penalty of perjury, I am the owner of the copyright described above.

Name and signature: ${me2.name || ""}
Email: ${me2.email}
Date: ${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}`);
    api.say("Copied.");
  };
  DO.dropCopy = async (d) => {
    await ask("copies", { drop: d.host });
    await again();
  };
  VIEW.safe = async () => {
    const [o, d] = await Promise.all([ask("owner"), ask("devices").catch(() => ({ rows: [] }))]);
    return { html: `<h2>${o.safe.two ? "Your panel is well protected" : "Add a second step to your sign-in"}</h2><p>Whoever is signed in as you can see your business. To change money, prices or customers they also need your password${o.safe.two ? " and your second step" : ""}.</p>
      ${facts([["Password", o.safe.password ? '<span class="ow-yes">Set</span>' : '<span class="ow-half">None</span>. You sign in another way.'], ["Second step", o.safe.two ? '<span class="ow-yes">On</span>' : '<span class="ow-no">Off</span>. A stolen password would be enough.'], ["You are signed in on", d.rows.length ? E(d.rows.map((x) => x.name + (x.id === d.here ? " (this one)" : "")).join(", ")) : NONE], ["Your payment keys", "Locked on the server. Nobody can read them, not even you."]])}<div class="ow-bar"><button type="button" class="btn" data-do="account">Open my account</button></div>
      <h3>Everything that was changed</h3><div class="ow-bar">${pick("area", [["", "Everything"], ["pay", "Money"], ["price", "Prices"], ["customer", "Customers"], ["security", "Sign-in"], ["app", "Application"]], area, "Which changes")}</div>${await history(area)}` };
  };
  PICK.area = (c) => {
    area = c.value;
    again();
  };
  DO.account = async () => {
    box.classList.remove("show");
    api.account();
  };
  VIEW.help = async () => ({ html: `<h2>Where do I find it?</h2><div class="ow-rows">${[["earn/list", "What did customers pay?", "My earnings"], ["earn/bank", "Is the money in my bank?", "My earnings, Bank transfers"], ["paid/how", "How do I get paid?", "Get paid"], ["paid/set", "How do I connect or change PayPal?", "Get paid, Payment settings"], ["people/all", "Who are my customers?", "Customers"], ["people/subs", "Who pays every month?", "Customers, Subscriptions"], ["earn/list", "How do I send money back?", "My earnings, open the payment"], ["price/plans", "How do I change a price?", "Pricing"], ["price/codes", "How do I make a discount?", "Pricing, Discount codes"], ["earn/costs", "Where do I write what KC costs me?", "My earnings, Expenses"], ["earn/report", "Where is a report for my accountant?", "My earnings, Report"], ["app/errors", "Is something broken?", "Application, Errors"], ["safe", "Who changed something?", "Security"]].map(([g, q, w]) => `<button type="button" class="ow-row" data-go="${g}"><b style="white-space:normal">${q}</b><span>${svg(ICON.go)}</span><span>${w}</span></button>`).join("")}</div>
    <h3>What the words mean</h3>${[["Customer paid", "The customer finished the payment page."], ["Payment verified", "PayPal or Stripe itself told KC's server that the money came. With the Revolut link: you checked it."], ["Payment pending", "The company has the money but holds it, or you have not checked a Revolut payment yet."], ["Money available", "It is in your PayPal or Stripe balance and you can use it."], ["On its way to your bank", "A transfer was started."], ["Marked as sent", "The company says it sent the money. Your bank can still need a day."], ["In your account, confirmed", "You saw it in your bank and told KC."], ["Given back", "The money went back to the customer."], ["Disputed", "The customer asked their bank or PayPal to take the money back. Answer at the company before the date it names, or you lose it and pay a charge."], ["Failed", "The payment did not work. No money moved."]].map(([a, b]) => `<details><summary>${a}</summary><div><p>${b}</p></div></details>`).join("")}
    <h3>What only you can do</h3><p>Open the accounts at PayPal or Stripe, prove who you are there, add your bank, agree to their rules, answer disputes, and pay your taxes. KC never asks for your PayPal password, a bank PIN or a code from your bank. If a page or a person does, it is not KC.</p>` });
  function open(a, where) {
    api = a || api;
    const s = frame();
    s.classList.add("show");
    const [p, t, ...id] = String(where || "home").split("/");
    return go(VIEW[p] || TABS[p] ? p : "home", t || "", decodeURIComponent(id.join("/")));
  }
  window.addEventListener("kc-signed-out", () => {
    proof = "";
    earned = list = man = goods = null;
    if (box) {
      box.remove();
      box = null;
    }
  });
  window.kcOwner = { open, at: mine };
})();
