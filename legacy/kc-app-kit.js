(function() {
  "use strict";
  if (window.kcAppKit) return;
  const MARK = "/* App kit:";
  const HUES = { ink: [222, 14, 20], blue: [222, 84, 54], sky: [204, 90, 42], teal: [178, 82, 28], green: [152, 72, 30], olive: [78, 52, 30], amber: [36, 92, 38], orange: [20, 88, 45], red: [356, 74, 48], rose: [338, 76, 47], plum: [292, 52, 42], violet: [258, 72, 57] };
  const SHAPES = { soft: { r: 22, b: 14, p: 18 }, round: { r: 28, b: 999, p: 18 }, crisp: { r: 12, b: 9, p: 16 }, flat: { r: 4, b: 3, p: 16 } };
  const FACES = { plain: ["", "ui-sans-serif,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif", -0.02], outfit: ["Outfit:wght@400;600;700", "Outfit", -0.02], grotesk: ["Bricolage+Grotesque:wght@400;600;700", "'Bricolage Grotesque'", -0.025], sora: ["Sora:wght@400;600;700", "Sora", -0.035], figtree: ["Figtree:wght@400;600;800", "Figtree", -0.02], serif: ["Fraunces:opsz,wght@9..144,400;9..144,600", "Fraunces", -0.02] };
  const ABOUT = [
    [/expens|budget|money|invoice|bill|bank|saving|loan|salary|tax|finance|price|khata|cash|sales|shop|stock|inventory/i, ["green", "teal", "blue", "ink"], ["soft", "crisp"], ["figtree", "outfit", "sora"]],
    [/gym|workout|fitness|run(ning)?\b|sport|step|calorie|training|football|cricket/i, ["orange", "red", "violet", "ink"], ["crisp", "round"], ["sora", "grotesk"]],
    [/water|sleep|medit|yoga|health|medicine|pill|period|mood|breath|habit/i, ["teal", "violet", "sky", "green"], ["round", "soft"], ["figtree", "outfit"]],
    [/recipe|food|cook|meal|restaurant|menu|grocery|bakery|sweet/i, ["orange", "red", "olive", "amber"], ["soft", "round"], ["serif", "grotesk", "outfit"]],
    [/game|quiz|snake|memory|puzzle|tic|chess|guess|kids?\b|play|trivia|cards?\b/i, ["violet", "rose", "blue", "orange"], ["round", "soft"], ["outfit", "sora"]],
    [/study|flash|learn|school|exam|vocab|book|read|note|journal|diary|writ/i, ["ink", "plum", "olive", "blue"], ["soft", "crisp", "flat"], ["serif", "figtree"]],
    [/travel|trip|weather|map|flight|hotel|pack/i, ["sky", "teal", "amber"], ["soft", "round"], ["grotesk", "outfit"]],
    [/wedding|birthday|love|baby|beauty|salon|nail/i, ["rose", "plum", "amber"], ["round", "soft"], ["serif", "outfit"]]
  ];
  const pick = (l, n) => l[Math.abs(n) % l.length], num = (s) => {
    let h = 7;
    for (const c of String(s)) h = h * 31 + c.charCodeAt(0) | 0;
    return Math.abs(h);
  };
  const SAID = { blue: "blue", navy: "ink", black: "ink", grey: "ink", gray: "ink", green: "green", emerald: "green", olive: "olive", teal: "teal", turquoise: "teal", purple: "violet", violet: "violet", pink: "rose", red: "red", orange: "orange", yellow: "amber", gold: "amber", brown: "amber", sky: "sky" };
  function look(text, seed) {
    const n = num(seed || text), a = ABOUT.find((x) => x[0].test(text)) || [0, ["blue", "violet", "teal", "ink", "rose", "orange"], ["soft", "round", "crisp"], ["figtree", "outfit", "sora", "grotesk"]];
    const said = Object.keys(SAID).find((w) => new RegExp("\\b" + w + "\\b", "i").test(text));
    return { hue: said ? SAID[said] : pick(a[1], n), shape: pick(a[2], n >> 3), face: pick(a[3], n >> 6) };
  }
  const hsl = (h, s, l) => {
    s /= 100;
    l /= 100;
    const f = (n) => {
      const k = (n + h / 30) % 12, c = l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
      return Math.round(255 * c).toString(16).padStart(2, "0");
    };
    return "#" + f(0) + f(8) + f(4);
  };
  const lum = (x) => {
    const v = [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16) / 255).map((c) => c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2];
  }, con = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  function shade(h, s, l, on, want, step) {
    let x = hsl(h, s, l);
    for (let i = 0; i < 60 && con(x, on) < want; i++) {
      l += step;
      if (l < 2 || l > 98) break;
      x = hsl(h, s, l);
    }
    return x;
  }
  const faceOf = (L) => Array.isArray(L.face) ? L.face : FACES[L.face] || FACES.plain, fontLink = (F) => `<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=${F[0]}&display=swap">
`;
  function tokens(L) {
    const [h, s, l] = Array.isArray(L.hue) ? L.hue : HUES[L.hue] || HUES.blue, q = Math.min(s, 34), lb = hsl(h, Math.min(q, 26), 96.5), db = hsl(h, Math.min(q, 18), 8), ds = hsl(h, Math.min(q, 16), 12.5);
    const a = shade(h, s, l, "#ffffff", 4.6, -1.5), da = shade(h, Math.min(s, 78), 70, ds, 7, 1.5);
    const chart = (k, dark) => [0, 1, 2, 3, 4, 5].map((i) => i === 0 ? dark ? da : a : shade((h + [0, 48, 150, 205, 265, 310][i]) % 360, dark ? 62 : 66, dark ? 66 : [0, 50, 38, 48, 44, 52][i], dark ? ds : "#ffffff", 3.05, dark ? 1 : -1));
    return {
      light: { bg: lb, card: "#ffffff", sunk: hsl(h, Math.min(q, 24), 94), ink: hsl(h, Math.min(q, 30), 11), mut: shade(h, Math.min(q, 12), 40, lb, 5, -1), line: hsl(h, Math.min(q, 20), 88), accent: a, on: "#ffffff", tint: hsl(h, Math.min(s, 70), 93), deep: shade(h, s, Math.min(l, 34), hsl(h, Math.min(s, 70), 93), 5, -1), good: "#0b7a4b", warn: "#8f5600", bad: "#c22b35", c: chart(0) },
      dark: { bg: db, card: ds, sunk: hsl(h, Math.min(q, 16), 17), ink: hsl(h, 14, 95), mut: shade(h, Math.min(q, 12), 66, ds, 5.2, 1), line: hsl(h, Math.min(q, 14), 23), accent: da, on: hsl(h, 40, 9), tint: hsl(h, Math.min(q, 30), 20), deep: shade(h, Math.min(s, 70), 78, hsl(h, Math.min(q, 30), 20), 6, 1), good: "#5fd39b", warn: "#f0b455", bad: "#ff8f93", c: chart(0, 1) }
    };
  }
  function css(L) {
    const t = tokens(L), S = SHAPES[L.shape] || SHAPES.soft, F = faceOf(L), vars = (x) => Object.keys(x).filter((k) => k !== "c").map((k) => `--${k}:${x[k]}`).join(";") + ";" + x.c.map((c, i) => `--c${i + 1}:${c}`).join(";"), up = F[0] ? F[1] + "," + FACES.plain[1] : FACES.plain[1];
    return `${MARK} the design of this app. Colours, corners and letters are set here; add your own rules at the end of the file. */
:root{${vars(t.light)};--r:${S.r}px;--rb:${S.b}px;--pad:${S.p}px;--font:${up};--tight:${F[2]}em;color-scheme:light}
[data-theme=dark]{${vars(t.dark)};color-scheme:dark}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.5 var(--font);-webkit-font-smoothing:antialiased;-webkit-tap-highlight-color:transparent;overflow-wrap:break-word}
button,input,select,textarea{font:inherit;color:inherit}
h1,h2,h3,p,ul,ol,figure{margin:0;padding:0}
img,svg,canvas,video{max-width:100%}
[hidden],.view:not(.on){display:none!important}
.app{max-width:640px;margin:0 auto;padding:max(14px,env(safe-area-inset-top)) 16px calc(40px + env(safe-area-inset-bottom));display:grid;gap:14px;align-content:start;min-height:100dvh}
.app>*,.view>*,.card>*{min-width:0}
.view{display:grid;gap:14px;align-content:start}
.app.wide{max-width:1040px}
body:has(.dock) .app{padding-bottom:calc(104px + env(safe-area-inset-bottom))}
body>:is(.bar,.card,.tabs,.stats,.actions,.note,footer,h1,p){width:min(100% - 32px,608px);margin-inline:auto;margin-top:10px}
.bar{display:flex;align-items:center;gap:10px;min-height:52px}
.bar h1,.bar>div{flex:1;min-width:0}
h1{font-size:clamp(25px,7vw,32px);font-weight:700;line-height:1.12;letter-spacing:var(--tight);text-wrap:balance}
h2{font-size:19px;font-weight:650;line-height:1.25;letter-spacing:calc(var(--tight)/2)}
h3{font-size:16px;font-weight:650;line-height:1.3}
small,.muted{color:var(--mut);font-size:14px}
a{color:var(--deep)}
.card{background:var(--card);border:1px solid var(--line);border-radius:var(--r);padding:var(--pad);display:grid;gap:14px}
.card.hero{background:var(--accent);color:var(--on);border-color:transparent}
.card.hero{--mut:currentColor}
.card.hero :is(small,.muted,.stat span){opacity:.86}
.card.hero a:not(.btn){color:inherit}
.head{display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
.big{font-size:clamp(38px,12vw,56px);font-weight:700;line-height:1;letter-spacing:-.04em;font-variant-numeric:tabular-nums}
.center{text-align:center;justify-items:center}
.stats{display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:10px}
.stat{background:var(--card);border:1px solid var(--line);border-radius:calc(var(--r)*.75);padding:14px 16px;display:grid;gap:2px}
.card .stat{background:var(--sunk);border-color:transparent}
.stat b{font-size:23px;font-weight:700;line-height:1.15;letter-spacing:-.02em;font-variant-numeric:tabular-nums}
.stat span{color:var(--mut);font-size:14px}
.btn,button.btn{appearance:none;border:1px solid transparent;background:var(--accent);color:var(--on);min-height:48px;padding:10px 20px;border-radius:var(--rb);font-weight:650;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:8px;text-decoration:none;text-align:center;transition:transform .12s,filter .12s}
.btn:active,.icon:active,.chip:active{transform:scale(.97)}
.btn.soft{background:var(--tint);color:var(--deep)}
.btn.ghost{background:transparent;border-color:var(--line);color:var(--ink)}
.btn.danger{background:transparent;border-color:var(--line);color:var(--bad)}
.card.hero .btn{background:var(--on);color:var(--accent)}
[data-theme=dark] .card.hero .btn{color:var(--accent)}
.btn.wide{width:100%}
.btn:disabled{opacity:.45;cursor:default}
.actions{display:flex;gap:10px;flex-wrap:wrap}
.actions>.btn{flex:1 1 140px}
.icon{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--ink);width:46px;height:46px;flex:none;border-radius:var(--rb);display:grid;place-items:center;cursor:pointer;padding:0;font-size:20px;line-height:1}
.icon svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.icon:empty::before{content:"+";font-size:27px;font-weight:500}
.icon[aria-label*=dit]:empty::before{content:"\\270e\\fe0e";font-size:20px}
.icon:is([aria-label*=elete],[aria-label*=emove],[aria-label*=lose]):empty::before{content:"\\d7"}
.icon:is([aria-label*=rev],[aria-label*=ack]):empty::before{content:"\\2039"}
.icon[aria-label*=ext]:empty::before{content:"\\203a"}
.icon[data-theme-toggle]:empty::before{content:"\\25d0"}
.x{appearance:none;border:0;background:transparent;color:var(--mut);width:44px;height:44px;margin:-6px -10px -6px 0;flex:none;border-radius:var(--rb);cursor:pointer;font-size:0;display:grid;place-items:center}
.x::before{content:"";width:16px;height:16px;background:currentColor;clip-path:polygon(12% 0,50% 38%,88% 0,100% 12%,62% 50%,100% 88%,88% 100%,50% 62%,12% 100%,0 88%,38% 50%,0 12%)}
:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.form{display:grid;gap:12px}
label{display:grid;gap:6px;font-size:14px;font-weight:600;color:var(--mut)}
label.check{display:flex;align-items:center;gap:12px;min-height:44px;font-size:16px;font-weight:500;color:var(--ink);cursor:pointer}
input:not([type=checkbox],[type=radio],[type=range],[type=color],[type=file]),select,textarea{width:100%;min-width:0;min-height:48px;padding:11px 14px;border:1px solid var(--line);border-radius:min(var(--rb),16px);background:var(--sunk);color:var(--ink);font-size:16px;font-weight:500;appearance:none;-webkit-appearance:none}
input::placeholder,textarea::placeholder{color:var(--mut);opacity:.85}
select{padding-right:38px;background-image:linear-gradient(45deg,transparent 50%,var(--mut) 50%),linear-gradient(-45deg,transparent 50%,var(--mut) 50%);background-size:6px 6px;background-position:calc(100% - 21px) 21px,calc(100% - 15px) 21px;background-repeat:no-repeat}
textarea{min-height:108px;resize:vertical}
input:focus,select:focus,textarea:focus{outline:2px solid var(--accent);outline-offset:-1px;background-color:var(--card)}
input[type=checkbox],input[type=radio]{width:24px;height:24px;accent-color:var(--accent);margin:0;flex:none}
input[type=range]{width:100%;accent-color:var(--accent);min-height:44px}
input[type=color]{width:64px;height:44px;padding:4px;border:1px solid var(--line);border-radius:12px;background:var(--card)}
.two{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.list{list-style:none;display:grid}
.row{display:flex;align-items:center;gap:12px;min-height:60px;padding:10px 0;border-top:1px solid var(--line)}
.row:first-child{border-top:0}
.row .grow,.grow{flex:1;min-width:0;display:grid;gap:1px}
.row b{font-weight:600}
.row .end{font-weight:650;font-variant-numeric:tabular-nums;white-space:nowrap}
.row.done b{text-decoration:line-through;color:var(--mut)}
.lead{width:min-content;min-width:40px;min-height:40px;padding:2px 5px;text-align:center;line-height:1.15;flex:none;border-radius:min(var(--rb),14px);background:var(--tint);color:var(--deep);display:grid;place-items:center;font-weight:700;font-size:15px}
.kpick{display:grid;gap:6px}
.kpick>div,.kpick>button{display:flex;align-items:center;gap:10px;min-height:48px;padding:4px 6px 4px 14px;border:1px solid var(--line);border-radius:min(var(--rb),16px);background:var(--sunk);color:var(--ink);font-size:16px;font-weight:500;text-align:start}
.kpick>button{appearance:none;cursor:pointer;width:100%}
.kpick .on,.kpick>.on{background:var(--tint);border-color:var(--accent)}
.kpick span{flex:1;min-width:0;overflow-wrap:anywhere}
.kpick b{min-width:22px;text-align:center;color:var(--ink);font-variant-numeric:tabular-nums}
.kpick i{width:26px;text-align:center;font-style:normal;font-weight:700;color:var(--deep)}
.kpick div button{appearance:none;width:44px;height:44px;border:0;border-radius:min(var(--rb),14px);background:var(--card);color:var(--ink);font-size:22px;line-height:1;cursor:pointer}
.kpick div button:disabled{opacity:.35}
select[data-kpick]{position:absolute!important;width:1px!important;height:1px!important;min-height:0!important;padding:0!important;border:0!important;opacity:0;pointer-events:none}
.chips{display:flex;gap:8px;flex-wrap:wrap}
.chip{appearance:none;border:1px solid var(--line);background:var(--card);color:var(--ink);min-height:44px;padding:8px 16px;border-radius:var(--rb);font-weight:550;cursor:pointer}
.chip.on{background:var(--accent);color:var(--on);border-color:transparent}
.tag{display:inline-flex;align-items:center;padding:3px 10px;border-radius:999px;background:var(--tint);color:var(--deep);font-size:13px;font-weight:600;white-space:nowrap}
.tabs{display:flex;gap:4px;padding:4px;background:var(--sunk);border:1px solid var(--line);border-radius:calc(var(--rb) + 4px)}
.tabs button{appearance:none;flex:1;min-width:0;min-height:42px;border:0;border-radius:var(--rb);background:transparent;color:var(--mut);font-weight:600;cursor:pointer;padding:6px 8px}
.tabs button.on{background:var(--card);color:var(--ink);box-shadow:0 1px 3px rgb(0 0 0/.14)}
.dock{position:fixed;z-index:5;left:50%;translate:-50% 0;bottom:calc(12px + env(safe-area-inset-bottom));width:min(608px,calc(100% - 24px));display:flex;gap:4px;padding:6px;background:var(--card);border:1px solid var(--line);border-radius:calc(var(--rb) + 6px);box-shadow:0 10px 30px rgb(0 0 0/.16)}
.dock button{appearance:none;flex:1;min-width:0;min-height:50px;border:0;border-radius:var(--rb);background:transparent;color:var(--mut);font-size:14px;font-weight:600;cursor:pointer;display:grid;place-items:center;align-content:center;gap:2px;padding:4px}
.dock button.on{background:var(--tint);color:var(--deep)}
.dock svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.8}
meter,progress{width:100%;height:14px;accent-color:var(--accent)}
.meter{height:12px;border-radius:99px;background:var(--sunk);overflow:hidden}
.meter i{display:block;height:100%;width:0;border-radius:inherit;background:var(--accent);transition:width .35s}
.meter.warn i{background:var(--warn)}
.meter.bad i{background:var(--bad)}
.note{padding:12px 14px;border-radius:calc(var(--r)*.6);background:var(--tint);color:var(--deep);font-weight:550}
.note.good{background:color-mix(in srgb,var(--good) 14%,var(--card));color:var(--good)}
.note.warn{background:color-mix(in srgb,var(--warn) 15%,var(--card));color:var(--warn)}
.note.bad{background:color-mix(in srgb,var(--bad) 13%,var(--card));color:var(--bad)}
.good{color:var(--good)}.warn{color:var(--warn)}.bad{color:var(--bad)}
.meter.good,.meter.warn,.meter.bad{color:inherit}
.empty{padding:26px 12px;text-align:center;color:var(--mut);text-wrap:balance}
.table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
.table th,.table td{padding:11px 8px;text-align:left;border-bottom:1px solid var(--line)}
.table th{font-size:13px;color:var(--mut);font-weight:600}
.table :is(th,td):first-child{padding-left:0}
.table :is(th,td):last-child{padding-right:0;text-align:right}
.scroll{overflow-x:auto}
.board{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;width:min(100%,440px);margin-inline:auto}
.cell{appearance:none;aspect-ratio:1;border:1px solid var(--line);border-radius:calc(var(--r)*.6)!important;background:var(--card);color:var(--ink);font-size:clamp(20px,8vw,38px);font-weight:700;display:grid;place-items:center;cursor:pointer;padding:0;user-select:none;touch-action:manipulation}
.cell.on{background:var(--accent);color:var(--on)}
.answers{display:grid;gap:10px}
.answer{appearance:none;width:100%;min-height:56px;padding:12px 18px;text-align:left;border:1px solid var(--line);border-radius:calc(var(--r)*.7);background:var(--card);color:var(--ink);font-weight:600;cursor:pointer}
.answer.right{background:var(--good);border-color:var(--good);color:var(--card)}
.answer.wrong{background:var(--bad);border-color:var(--bad);color:var(--card)}
.chart{display:grid;gap:12px}
.chart svg{display:block;width:100%;height:auto}
.kbar{display:grid;grid-template-columns:minmax(64px,30%) 1fr auto;align-items:center;gap:10px;font-size:14px}
.kbar>span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.kbar i{height:14px;border-radius:99px;background:var(--c1);min-width:4px}
.kbar b{font-variant-numeric:tabular-nums}
.kring{display:flex;align-items:center;gap:20px;flex-wrap:wrap;justify-content:center}
.kring svg{width:168px;flex:none}
.kring ul{list-style:none;display:grid;gap:8px;flex:1 1 150px;font-size:14px}
.kring li{display:flex;align-items:center;gap:9px}
.kring li i{width:11px;height:11px;border-radius:4px;flex:none}
.kring li span{flex:1}
.kring li b{font-variant-numeric:tabular-nums}
dialog.sheet{border:0;padding:0;margin:auto auto 0;width:min(640px,100%);max-width:100%;max-height:88dvh;background:var(--card);color:var(--ink);border-radius:calc(var(--r) + 4px) calc(var(--r) + 4px) 0 0;overflow:auto}
dialog.sheet>*{margin:22px 18px;display:grid;gap:14px}
dialog.sheet::backdrop{background:rgb(0 0 0/.5)}
@media (min-width:700px){dialog.sheet{margin:auto;border-radius:calc(var(--r) + 4px)}}
.ktoast{position:fixed;z-index:99;left:50%;translate:-50% 0;bottom:calc(24px + env(safe-area-inset-bottom));width:max-content;max-width:calc(100% - 32px);background:var(--ink);color:var(--bg);padding:13px 18px;border-radius:min(var(--rb),18px);font-weight:600;display:flex;gap:14px;align-items:center;box-shadow:0 8px 28px rgb(0 0 0/.25)}
body:has(.dock) .ktoast{bottom:calc(92px + env(safe-area-inset-bottom))}
.ktoast button{border:0;background:transparent;color:inherit;font-weight:750;text-decoration:underline;min-height:32px;cursor:pointer}
@media (min-width:900px){.app.wide .cols{display:grid;grid-template-columns:1fr 1fr;gap:14px;align-items:start}}
@media (prefers-reduced-motion:reduce){*{transition:none!important}}
@media print{body{background:#fff;color:#000}.app{max-width:none;padding:0}.card,.stat{border-color:#ccc;break-inside:avoid}.no-print,.dock,.btn,.icon,.x,.ktoast{display:none!important}}
/* ---------- this app's own rules ---------- */
`;
  }
  function runtime() {
    var D = document, root = D.documentElement, K = {};
    K.load = function(key, start) {
      try {
        var v = localStorage.getItem(key);
        return v == null ? start : JSON.parse(v);
      } catch (e) {
        return start;
      }
    };
    K.words = {};
    var word = function(k, en) {
      return K.words[k] || en;
    };
    K.save = function(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (e) {
        return false;
      }
    };
    K.id = function() {
      return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
    };
    K.esc = function(s) {
      return String(s == null ? "" : s).replace(/[&<>"']/g, function(c) {
        return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
      });
    };
    var two = function(n) {
      return (n < 10 ? "0" : "") + n;
    };
    K.today = function() {
      var d = /* @__PURE__ */ new Date();
      return d.getFullYear() + "-" + two(d.getMonth() + 1) + "-" + two(d.getDate());
    };
    K.month = function() {
      return K.today().slice(0, 7);
    };
    K.date = function(iso) {
      var p = String(iso || "").slice(0, 10).split("-"), d = p.length === 3 ? new Date(+p[0], p[1] - 1, +p[2]) : new Date(iso);
      return isNaN(d) ? "" : d.toLocaleDateString(K.lang, { day: "numeric", month: "short", year: d.getFullYear() === (/* @__PURE__ */ new Date()).getFullYear() ? void 0 : "numeric" });
    };
    K.number = function(n, places) {
      return (+n || 0).toLocaleString(K.lang, { maximumFractionDigits: places == null ? 2 : places });
    };
    var LAND = { US: "USD", GB: "GBP", IN: "INR", CA: "CAD", AU: "AUD", NZ: "NZD", AE: "AED", SA: "SAR", PK: "PKR", BD: "BDT", ID: "IDR", JP: "JPY", CN: "CNY", BR: "BRL", RU: "RUB", TR: "TRY", CH: "CHF", SE: "SEK", NO: "NOK", DK: "DKK", PL: "PLN", HU: "HUF", CZ: "CZK", RO: "RON", MX: "MXN", ZA: "ZAR", NG: "NGN", KE: "KES", SG: "SGD", MY: "MYR", PH: "PHP", TH: "THB", VN: "VND", KR: "KRW" }, EU = "AT BE CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES HR BG".split(" ");
    var land = ((navigator.language || "").split("-").pop() || "").toUpperCase(), cur = K.load("kit-currency", LAND[land] || (EU.indexOf(land) >= 0 || /^(de|fr|es|it|nl|pt|el|fi)$/i.test(navigator.language || "") ? "EUR" : "USD"));
    K.currency = function(code) {
      if (code) {
        cur = String(code).toUpperCase();
        K.save("kit-currency", cur);
      }
      return cur;
    };
    K.money = function(n, code) {
      n = +n || 0;
      try {
        return n.toLocaleString(K.lang, { style: "currency", currency: code || cur });
      } catch (e) {
        return n.toFixed(2) + " " + (code || cur);
      }
    };
    var tm;
    K.toast = function(text, undo) {
      var t = D.querySelector(".ktoast");
      if (t) t.remove();
      t = D.createElement("div");
      t.className = "ktoast";
      t.setAttribute("role", "status");
      t.textContent = text;
      if (typeof undo === "function") {
        var b = D.createElement("button");
        b.type = "button";
        b.textContent = word("undo", "Undo");
        b.onclick = function() {
          t.remove();
          undo();
        };
        t.appendChild(b);
      }
      D.body.appendChild(t);
      clearTimeout(tm);
      tm = setTimeout(function() {
        t.remove();
      }, undo ? 5e3 : 2600);
    };
    var lastEv = null, lastD = null;
    K.open = function(d) {
      d = typeof d === "string" ? D.getElementById(d.replace(/^#/, "")) : d;
      var ev = window.event;
      if (ev && ev === lastEv && lastD !== d && lastD.open) return d;
      lastEv = ev || null;
      lastD = d;
      if (d && !d.open) d.showModal ? d.showModal() : d.setAttribute("open", "");
      return d;
    };
    K.close = function(d) {
      d = typeof d === "string" ? D.getElementById(d.replace(/^#/, "")) : d;
      if (d && d.open) d.close ? d.close() : d.removeAttribute("open");
    };
    var often = function(s, o) {
      return !o.selected ? 0 : s.hasAttribute("data-count") ? Math.max(1, o.kn || 1) : 1;
    };
    var chosen = function(s) {
      var l = [];
      [].forEach.call(s.options, function(o) {
        for (var i = often(s, o); i > 0; i--) l.push(o.value);
      });
      return l;
    };
    var choose = function(s, list) {
      list = [].concat(list == null ? [] : list).map(String);
      [].forEach.call(s.options, function(o) {
        o.kn = list.filter(function(x) {
          return x === o.value;
        }).length;
        o.selected = o.kn > 0;
      });
    };
    var pick2 = function(s) {
      var p = s.nextElementSibling, many = s.hasAttribute("data-count");
      if (!p || p.className !== "kpick") {
        p = D.createElement("div");
        p.className = "kpick";
        s.parentNode.insertBefore(p, s.nextSibling);
        s.setAttribute("data-kpick", "");
        s.tabIndex = -1;
        s.addEventListener("change", function() {
          pick2(s);
        });
        if (window.MutationObserver) new MutationObserver(function() {
          pick2(s);
        }).observe(s, { childList: true });
        p.addEventListener("click", function(e) {
          e.preventDefault();
          var b = e.target.closest("button"), o = b && s.options[+b.getAttribute("data-i")];
          if (!o) return;
          var n = often(s, o);
          n = s.hasAttribute("data-count") ? Math.max(0, n + +b.getAttribute("data-by")) : n ? 0 : 1;
          o.kn = n;
          o.selected = n > 0;
          s.dispatchEvent(new Event("change", { bubbles: true }));
          var again = p.querySelector('[data-i="' + b.getAttribute("data-i") + '"][data-by="' + b.getAttribute("data-by") + '"]');
          if (again) (again.disabled ? again.parentNode.lastChild : again).focus();
        });
      }
      p.innerHTML = [].map.call(s.options, function(o, i) {
        var n = often(s, o), t = K.esc(o.text), at = ' data-i="' + i + '" type="button"';
        return !o.value || o.disabled ? "" : many ? '<div class="' + (n ? "on" : "") + '"><span>' + t + "</span><button" + at + ' data-by="-1" aria-label="' + t + ' \u22121"' + (n ? "" : " disabled") + '>\u2212</button><b aria-live="polite">' + n + "</b><button" + at + ' data-by="1" aria-label="' + t + ' +1">+</button></div>' : "<button" + at + ' data-by="0" class="' + (n ? "on" : "") + '" aria-pressed="' + !!n + '"><span>' + t + "</span><i>" + (n ? "\u2713" : "") + "</i></button>";
      }).join("");
    };
    var picks = function(f) {
      [].forEach.call(f.querySelectorAll("select[multiple]"), pick2);
    };
    K.read = function(f) {
      var v = {};
      f = typeof f === "string" ? D.getElementById(f.replace(/^#/, "")) : f;
      if (f && f.tagName !== "FORM") f = f.querySelector("form");
      [].forEach.call(f ? f.elements : [], function(x) {
        var k = x.name || x.id;
        if (!k || /^(button|submit|reset|file)$/.test(x.type)) return;
        if (x.type === "checkbox") {
          if (x.hasAttribute("value")) {
            v[k] = v[k] || [];
            if (x.checked) v[k].push(x.value);
          } else v[k] = x.checked;
        } else if (x.type === "radio") {
          if (x.checked) v[k] = x.value;
          else if (!(k in v)) v[k] = "";
        } else if (x.multiple && x.options) v[k] = chosen(x);
        else v[k] = /^(number|range)$/.test(x.type) ? x.value === "" ? "" : +x.value : x.value;
      });
      return v;
    };
    K.edit = function(d, entry, save) {
      d = typeof d === "string" ? D.getElementById(d.replace(/^#/, "")) : d;
      var f = d && (d.tagName === "FORM" ? d : d.querySelector("form"));
      if (!f) return;
      if (d.tagName !== "DIALOG" && f.closest("dialog")) d = f.closest("dialog");
      f.reset();
      d.dispatchEvent(new CustomEvent("open", { detail: entry || null }));
      if (entry) [].forEach.call(f.elements, function(x) {
        var k = x.name || x.id, e = entry[k];
        if (!k || e == null || /^(button|submit|reset|file)$/.test(x.type)) return;
        if (x.type === "checkbox") x.checked = x.hasAttribute("value") ? [].concat(e).map(String).indexOf(x.value) >= 0 : !!e;
        else if (x.type === "radio") x.checked = String(e) === x.value;
        else if (x.multiple && x.options) choose(x, e);
        else x.value = e;
      });
      picks(f);
      f.onsubmit = function(e) {
        e.preventDefault();
        var v = K.read(f);
        if (d.tagName === "DIALOG") K.close(d);
        else f.reset();
        if (typeof save === "function") save(v);
      };
      if (d.tagName === "DIALOG") K.open(d);
      return d;
    };
    K.options = function(s, list, first) {
      s = typeof s === "string" ? D.getElementById(s.replace(/^#/, "")) || D.querySelector('select[name="' + s.replace(/[^\w-]/g, "") + '"]') : s;
      if (!s) return;
      var was = s.multiple ? chosen(s) : s.value;
      s.innerHTML = (first ? '<option value="">' + K.esc(first) + "</option>" : "") + (list || []).map(function(x) {
        var v = typeof x !== "object" ? x : Array.isArray(x) ? x[0] : x.value != null ? x.value : x.id, l = typeof x !== "object" ? x : Array.isArray(x) ? x[1] : x.label != null ? x.label : x.name;
        return '<option value="' + K.esc(v) + '">' + K.esc(l) + "</option>";
      }).join("");
      if (s.multiple) {
        choose(s, was);
        pick2(s);
        return;
      }
      s.value = was;
      if (s.selectedIndex < 0) s.selectedIndex = 0;
    };
    K.ask = function(text, yes, then, no) {
      if (typeof then === "string") {
        no = then;
        then = null;
      }
      return new Promise(function(done) {
        var d = D.createElement("dialog");
        d.className = "sheet";
        d.innerHTML = '<div><h2></h2><div class="actions"><button type="button" class="btn ghost"></button><button type="button" class="btn"></button></div></div>';
        d.querySelector("h2").textContent = text;
        var b = d.querySelectorAll("button");
        b[0].textContent = no || word("cancel", "Cancel");
        b[1].textContent = yes || word("yes", "Yes");
        var end = function(v) {
          K.close(d);
          d.remove();
          if (v && typeof then === "function") then();
          done(v);
        };
        b[0].onclick = function() {
          end(false);
        };
        b[1].onclick = function() {
          end(true);
        };
        d.addEventListener("cancel", function() {
          end(false);
        });
        D.body.appendChild(d);
        K.open(d);
      });
    };
    var box = function(el) {
      el = typeof el === "string" ? D.getElementById(el.replace(/^#/, "")) : el;
      if (el) el.classList.add("chart");
      return el;
    }, clean = function(l) {
      return (l || []).map(function(x) {
        return Array.isArray(x) ? { label: x[0], value: +x[1] || 0 } : { label: x.label, value: +x.value || 0, color: x.color };
      });
    }, tint = function(x, i) {
      return x.color || "var(--c" + (i % 6 + 1) + ")";
    }, none = function(el, t) {
      el.innerHTML = '<p class="empty">' + K.esc(t || word("empty", "Nothing to show yet.")) + "</p>";
    };
    K.bars = function(el, list, format, empty) {
      el = box(el);
      if (!el) return;
      list = clean(list);
      var top = Math.max.apply(null, list.map(function(x) {
        return x.value;
      }).concat(0));
      if (!(top > 0)) return none(el, empty);
      format = format || K.number;
      el.innerHTML = list.map(function(x, i) {
        return '<div class="kbar"><span>' + K.esc(x.label) + '</span><i style="width:' + Math.max(1, x.value / top * 100) + "%;background:" + tint(x, i) + '"></i><b>' + K.esc(format(x.value)) + "</b></div>";
      }).join("");
    };
    K.donut = function(el, list, format, empty) {
      el = box(el);
      if (!el) return;
      list = clean(list).filter(function(x) {
        return x.value > 0;
      });
      var sum = list.reduce(function(a, x) {
        return a + x.value;
      }, 0);
      if (!sum) return none(el, empty);
      format = format || K.number;
      var R = 42, C = 2 * Math.PI * R, at = 0, gap = list.length > 1 ? 2.4 : 0;
      el.innerHTML = '<div class="kring"><svg viewBox="0 0 108 108" role="img" aria-label="' + K.esc(list.map(function(x) {
        return x.label + " " + format(x.value);
      }).join(", ")) + '">' + list.map(function(x, i) {
        var len = x.value / sum * C, s = '<circle cx="54" cy="54" r="' + R + '" fill="none" stroke="' + tint(x, i) + '" stroke-width="15" stroke-dasharray="' + Math.max(0.5, len - gap) + " " + C + '" stroke-dashoffset="' + -at + '" transform="rotate(-90 54 54)"/>';
        at += len;
        return s;
      }).join("") + '<text x="54" y="58.5" text-anchor="middle" font-size="' + Math.max(7, Math.min(14, 78 / String(format(sum)).length * 1.35)) + '" font-weight="700" fill="currentColor">' + K.esc(format(sum)) + "</text></svg><ul>" + list.map(function(x, i) {
        return '<li><i style="background:' + tint(x, i) + '"></i><span>' + K.esc(x.label) + "</span><b>" + K.esc(format(x.value)) + "</b></li>";
      }).join("") + "</ul></div>";
    };
    K.line = function(el, list, format, empty) {
      el = box(el);
      if (!el) return;
      list = clean(list);
      if (!list.length) return none(el, empty);
      format = format || K.number;
      var W = 340, H = 170, L = 8, B = 24, T = 22, v = list.map(function(x) {
        return x.value;
      }), lo = Math.min.apply(null, v), hi = Math.max.apply(null, v);
      if (lo === hi) {
        lo -= 1;
        hi += 1;
      }
      var X = function(i) {
        return list.length > 1 ? L + i * (W - 2 * L) / (list.length - 1) : W / 2;
      }, Y = function(n) {
        return T + (1 - (n - lo) / (hi - lo)) * (H - T - B);
      }, p = list.map(function(x, i) {
        return X(i).toFixed(1) + " " + Y(x.value).toFixed(1);
      }), last = list.length - 1;
      el.innerHTML = '<svg viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="' + K.esc(list.map(function(x) {
        return x.label + " " + format(x.value);
      }).join(", ")) + '"><path d="M' + p.join("L") + "L" + X(last) + " " + (H - B) + "L" + X(0) + " " + (H - B) + 'Z" fill="var(--c1)" opacity=".13"/><path d="M' + p.join("L") + '" fill="none" stroke="var(--c1)" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round"/>' + (list.length < 16 ? p.map(function(q) {
        return '<circle cx="' + q.split(" ")[0] + '" cy="' + q.split(" ")[1] + '" r="3.4" fill="var(--card)" stroke="var(--c1)" stroke-width="2.2"/>';
      }).join("") : "") + '<text x="' + X(last) + '" y="' + Math.max(12, Y(v[last]) - 10) + '" text-anchor="' + (last ? "end" : "middle") + '" font-size="13" font-weight="700" fill="currentColor">' + K.esc(format(v[last])) + '</text><text x="' + L + '" y="' + (H - 6) + '" font-size="11" fill="var(--mut)">' + K.esc(last ? list[0].label : "") + '</text><text x="' + (last ? W - L : W / 2) + '" y="' + (H - 6) + '" text-anchor="' + (last ? "end" : "middle") + '" font-size="11" fill="var(--mut)">' + K.esc(list[last].label) + "</text></svg>";
    };
    K.meter = function(el, value, max) {
      el = typeof el === "string" ? D.getElementById(el.replace(/^#/, "")) : el;
      if (!el) return 0;
      var p = max > 0 ? value / max * 100 : 0;
      el.classList.add("meter");
      if (!el.firstElementChild) el.innerHTML = "<i></i>";
      el.firstElementChild.style.width = Math.max(0, Math.min(100, p)) + "%";
      el.classList.toggle("warn", p >= 80 && p <= 100);
      el.classList.toggle("bad", p > 100);
      el.setAttribute("role", "progressbar");
      el.setAttribute("aria-valuenow", Math.round(p));
      return p;
    };
    K.download = function(name, text, type) {
      var a = D.createElement("a");
      a.href = URL.createObjectURL(new Blob([text], { type: type || "text/plain;charset=utf-8" }));
      a.download = name;
      D.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function() {
        URL.revokeObjectURL(a.href);
      }, 4e3);
    };
    K.csv = function(name, rows) {
      K.download(name, "\uFEFF" + rows.map(function(r) {
        return r.map(function(c) {
          c = String(c == null ? "" : c);
          if (/^[=+\-@]/.test(c) && isNaN(c)) c = "'" + c;
          return /[",\n;]/.test(c) ? '"' + c.replace(/"/g, '""') + '"' : c;
        }).join(",");
      }).join("\r\n"), "text/csv;charset=utf-8");
    };
    var ac;
    K.sound = function(kind) {
      try {
        ac = ac || new (window.AudioContext || window.webkitAudioContext)();
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime;
        o.type = "triangle";
        o.frequency.setValueAtTime(kind === "bad" ? 210 : kind === "good" ? 620 : 440, t);
        if (kind === "good") o.frequency.setValueAtTime(930, t + 0.09);
        if (kind === "bad") o.frequency.setValueAtTime(150, t + 0.1);
        g.gain.setValueAtTime(0.11, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        o.connect(g);
        g.connect(ac.destination);
        o.start(t);
        o.stop(t + 0.25);
      } catch (e) {
      }
    };
    var SUN = '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.4 5.4 7 7M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"/></svg>', MOON = '<svg viewBox="0 0 24 24"><path d="M20 14.2A8.2 8.2 0 0 1 9.8 4 8.2 8.2 0 1 0 20 14.2Z"/></svg>';
    var set = function(m) {
      root.setAttribute("data-theme", m);
      [].forEach.call(D.querySelectorAll("[data-theme-toggle]"), function(b) {
        b.innerHTML = m === "dark" ? SUN : MOON;
        b.setAttribute("aria-label", m === "dark" ? word("light", "Light mode") : word("dark", "Dark mode"));
      });
    };
    K.theme = function(m) {
      if (m !== "dark" && m !== "light") m = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      K.save("kit-theme", m);
      set(m);
      return m;
    };
    var say = K.load("kit-theme", ""), sys = window.matchMedia ? matchMedia("(prefers-color-scheme: dark)") : null;
    set(say || (sys && sys.matches ? "dark" : "light"));
    if (sys && sys.addEventListener) sys.addEventListener("change", function(e) {
      if (!K.load("kit-theme", "")) set(e.matches ? "dark" : "light");
    });
    K.show = function(id) {
      var v = D.getElementById(id);
      if (!v) return;
      v.hidden = false;
      [].forEach.call(D.querySelectorAll(".view"), function(x) {
        x.classList.toggle("on", x === v);
      });
      [].forEach.call(D.querySelectorAll("[data-tab]"), function(b) {
        var on = b.getAttribute("data-tab") === id;
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on);
      });
      window.scrollTo(0, 0);
      D.dispatchEvent(new CustomEvent("show", { detail: id }));
    };
    D.addEventListener("click", function(e) {
      var t = e.target.closest && e.target.closest("[data-theme-toggle],[data-tab],[data-open],[data-close]");
      if (!t) return;
      if (t.hasAttribute("data-theme-toggle")) K.theme();
      else if (t.hasAttribute("data-tab")) K.show(t.getAttribute("data-tab"));
      else if (t.hasAttribute("data-open")) K.open(t.getAttribute("data-open"));
      else K.close(t.closest("dialog"));
    });
    var ready = function() {
      set(root.getAttribute("data-theme") || "light");
      if (D.querySelector(".view") && !D.querySelector(".view.on")) {
        var b = D.querySelector("[data-tab].on") || D.querySelector("[data-tab]");
        K.show(b ? b.getAttribute("data-tab") : D.querySelector(".view").id);
        if (!D.querySelector(".view.on")) D.querySelector(".view").classList.add("on");
      }
      [].forEach.call(D.querySelectorAll("input[type=date]"), function(i) {
        if (!i.value && !i.hasAttribute("data-empty")) i.value = K.today();
      });
      picks(D);
    };
    D.readyState === "loading" ? D.addEventListener("DOMContentLoaded", ready) : ready();
    D.addEventListener("reset", function(e) {
      setTimeout(ready, 0);
    });
    window.kit = K;
  }
  const js = () => MARK + " small helpers for this app: saving, money, dates, charts, messages, light and dark. Plain JavaScript, works without internet. */\n(" + runtime + ")();\n";
  const isKit = (a) => String(a.files["style.css"] || "").startsWith(MARK);
  const BRIEF = `THE APP KIT. For an app, a tool or a game in the browser KC adds two finished files by itself: style.css (the whole design, light and dark) and kit.js (helpers). Do NOT write those two. Write only index.html and script.js, and link them like this: <link rel="stylesheet" href="style.css"> in the head, <script src="kit.js"><\/script><script src="script.js"><\/script> at the end of the body.
Build the page only from these parts (no style attributes, no other class names, no colours of your own):
<main class="app"> holds everything (class="app wide" for a dashboard). <header class="bar"><h1>Name</h1><button class="icon" data-theme-toggle></button></header>
.card (a block, with an <h2>), .card.hero (one coloured block for the most important number), .head (title and button on one line), .big (a huge number), .center
.stats > .stat with <b>12</b><span>Meals</span>
<form class="form"> with <label>Amount <input type="number" step="any" required></label>, .two (two fields side by side), <label class="check"><input type="checkbox"> Text</label>
.btn, .btn.soft, .btn.ghost, .btn.danger, .btn.wide, .actions (buttons in a row), .icon (round button with a small inline SVG), .x (delete button in a row, give it an aria-label)
<ul class="list"><li class="row"><span class="lead">F</span><div class="grow"><b>Title</b><small>details</small></div><span class="end">12.00</span><button class="x" aria-label="Delete"></button></li></ul>, .row.done
.chips > button.chip (.on when chosen), .tag, .note (.good .warn .bad), .empty (what to do while there is nothing yet), .table, .muted
The thing people do most (add an entry, start the game) is on the first screen: its form, or a big .btn with words such as "Add expense". Use .icon only for the light/dark button and small extras.
Screens: <nav class="tabs"> or a bottom bar <nav class="dock"> with <button data-tab="history">History</button>, and <section class="view" id="history">. kit.js switches them, so no view gets the hidden attribute.
Pop-ups: <dialog class="sheet" id="itemForm"><form class="form"><h2>Item</h2>\u2026 <div class="actions"><button type="button" class="btn ghost" data-close>Cancel</button><button class="btn">Save</button></div></form></dialog>. Every field has a name. kit.edit opens it (see below); data-open="info" on a button only for a pop-up without a form.
Under every list stands <p class="empty" id="noItems">one sentence: what this is for and what to tap first</p>, shown while the list is empty. Clear the old list or table first, then look whether it is empty: after the last entry is deleted nothing of it may stay.
Quiz: .answers > button.answer (.right .wrong), never .board. Board games: .board (set its columns in script.js with style.gridTemplateColumns), button.cell (.on). Other games: a <canvas> in a .card.
In script.js use these helpers. What each gives back is after the arrow; all dates and money are TEXT, never a Date or a number:
kit.load("key", startValue) \u2192 the saved value; kit.save("key", value) for everything that must be remembered
kit.today() \u2192 "2026-01-31"; kit.month() \u2192 "2026-01"; kit.date("2026-01-31") \u2192 "31 Jan", only to show it
kit.money(12.5) \u2192 "$12.50"; kit.number(1234.5) \u2192 "1,234.5", both only to show it. kit.money is for money and nothing else: goals, points, minutes and pieces are plain numbers; kit.id() \u2192 a new id; kit.esc(text) \u2192 safe text, for everything a person typed
kit.edit("itemForm", null, v => {\u2026}) opens the pop-up empty; kit.edit("itemForm", item, v => {\u2026}) opens it filled in with that item. v has every field by its name ({name:"Ana", number:7}); numbers are numbers; several checkboxes with the same name and a value each give a list of values. The pop-up closes by itself, so no submit listener.
Fill the lists of a form each time before you open it: const open = it => { kit.options(\u2026); kit.edit("itemForm", it, \u2026); }; and open no pop-up when the app starts.
kit.options("playerId", [[p.id, p.name], \u2026], "Choose a player") fills <select name="playerId">. To pick several: <select name="playerIds" multiple>, and v.playerIds is a list of ids. When one choice can count more than once (a player who scored two goals, three of the same dish): <select name="scorers" multiple data-count> gives \u2212 and + for each, and the id stands in the list as often as it was counted
kit.toast("Saved"); kit.toast("Deleted", undoFunction); kit.ask("Delete all entries?", "Delete", () => {\u2026}) asks first and runs the function after a yes (do not use await)
kit.bars("chartId", [{label:"Food", value:12}], kit.money); kit.donut(\u2026) and kit.line(\u2026) work the same way; they draw into <div id="chartId"></div> and show their own text while empty
kit.meter("meterId", spent, budget) \u2192 percent (0 to 100 and more), draws into <div id="meterId"></div>
kit.csv("name.csv", [["Date","Amount"],["2026-01-31",12]]); kit.sound("good"); kit.sound("bad")
Save a date as the text of its input ("2026-01-31") and an amount as a number (+input.value). This month: list.filter(e => e.date.startsWith(kit.month())). Sort by date: a.date < b.date ? 1 : -1. For counting days make a real date: new Date(e.date + "T12:00"). Style elements with classes; show and hide with the hidden attribute.
Keep the data in ONE list in script.js, change the list, save it, and draw the page again from the list with one render() function. Never read data back out of the page. Handle taps with one listener on the list (event.target.closest), not with onclick text. Every entry can be changed by tapping it, with the same pop-up that adds one. Work like this for every list:
let items = kit.load("items", []);
const keep = () => { kit.save("items", items); render(); };
document.getElementById("add").onclick = () => kit.edit("itemForm", null, v => { items.push({ id: kit.id(), ...v }); keep(); });
document.getElementById("list").addEventListener("click", e => {
  const row = e.target.closest("[data-id]"); if (!row) return; const it = items.find(x => x.id === row.dataset.id);
  if (e.target.closest(".x")) kit.ask("Delete " + it.name + "?", "Delete", () => { items = items.filter(x => x !== it); keep(); });
  else kit.edit("itemForm", it, v => { Object.assign(it, v); keep(); });
});
When an entry belongs to something the person has already typed in (who scored, which customer, which category), they pick it from that list with a <select> or checkboxes and never type it again: save its id, so a changed name is right everywhere. Results the app can work out itself (totals, who leads, won or lost) are worked out, not typed in.
An entry says which one it is, so that it is clear among twenty others: a match has the opponent and our goals and theirs as two numbers, a visit has the customer, a payment has what it was for.
For a rule the kit does not have, add it with <append path="style.css">, using var(--accent), var(--card), var(--ink), var(--mut), var(--line), var(--tint).`;
  const LATER = `This project uses KC's app kit: style.css (the design) and kit.js (helpers) are finished. Never rewrite them; add rules at the end with <append path="style.css">. To change the colour of the whole app append :root{--accent:#\u2026;--tint:#\u2026;--deep:#\u2026} and the same for [data-theme=dark].
` + BRIEF.slice(BRIEF.indexOf("Build the page only"));
  const NOT = /\b(python|django|flask|java\b|kotlin|swift|c\+\+|c#|rust|golang|php|laravel|ruby|sql|bash|shell|powershell|excel|macro|vba|regex|arduino|node\.?js|express|react|next\.?js|vue|angular|svelte|tailwind|bootstrap|typescript|flutter|dart|unity|discord bot|telegram bot|chrome extension|wordpress)\b/i;
  const wants = (text) => !NOT.test(text);
  const LOOSE = /^\s*(:root|body|html|\*|h1|h2|h3|button|input|select|textarea)[^{]*\{[^}]*\}\s*/gm, CUT = "/* ---------- this app's own rules ---------- */\n";
  function link(h, L) {
    let x = h.replace(/(<header class="bar">[\s\S]{0,600}?<\/header>)\s*(<main class="app[^"]*">)/, "$2\n$1");
    if (!/<link[^>]+href=["']style\.css/i.test(x)) x = x.replace(/<\/head>/i, '<link rel="stylesheet" href="style.css">\n</head>');
    if (!/<script[^>]+src=["']kit\.js/i.test(x)) x = /<script[^>]+src=["']script\.js/i.test(x) ? x.replace(/<script[^>]+src=["']script\.js/i, (m) => '<script src="kit.js"><\/script>\n' + m) : x.replace(/<\/body>/i, '<script src="kit.js"><\/script>\n</body>');
    const F = faceOf(L);
    if (F[0] && !/fonts\.googleapis/.test(x)) x = x.replace(/<link[^>]+href=["']style\.css/i, (m) => fontLink(F) + m);
    if (!/name=["']viewport/i.test(x)) x = x.replace(/<head[^>]*>/i, (m) => m + '\n<meta name="viewport" content="width=device-width,initial-scale=1">');
    return x;
  }
  function relink(a) {
    const h = a.files["index.html"];
    if (typeof h !== "string" || !isKit(a)) return false;
    const x = link(h, a.look || (a.look = look("", a.id)));
    if (x === h) return false;
    a.files["index.html"] = x;
    return true;
  }
  function adopt(a, text, own) {
    const h = a.files["index.html"], mine = typeof own === "string" && own.trim() && !own.startsWith(MARK);
    if (typeof h !== "string" || mine && !/class=["'][^"']*\b(app|card|btn|bar)\b/.test(h)) return false;
    const L = a.look || (a.look = look(text + " " + (/<title>([^<]*)/i.exec(h) || ["", ""])[1], a.id || text)), extra = mine ? own.replace(LOOSE, "").trim() : "";
    a.files["style.css"] = css(L) + (extra ? extra + "\n" : "");
    a.files["kit.js"] = js();
    a.files["index.html"] = link(h, L);
    return true;
  }
  const restore = (a, own) => {
    a.files["style.css"] = css(a.look || (a.look = look("", a.id))) + String(own || "").replace(LOOSE, "").trim() + "\n";
  };
  function relook(a, L) {
    const s = String(a.files["style.css"] || ""), cut = CUT, i = s.indexOf(cut);
    if (!isKit(a)) return false;
    a.look = Object.assign({}, a.look, L);
    a.files["style.css"] = css(a.look) + (i >= 0 ? s.slice(i + cut.length) : "");
    const F = faceOf(a.look);
    a.files["index.html"] = String(a.files["index.html"]).replace(/<link[^>]+fonts\.googleapis[^>]*>\n?/i, "").replace(/<link[^>]+href=["']style\.css/i, (m) => (F[0] ? fontLink(F) : "") + m);
    return true;
  }
  window.kcAppKit = { HUES, SHAPES, FACES, look, tokens, css, js, BRIEF, LATER, wants, adopt, relink, restore, relook, isKit, con };
})();
