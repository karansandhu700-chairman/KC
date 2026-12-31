(function() {
  "use strict";
  const SST = window.kcSiteStarter;
  if (!SST || window.kcSiteLooks) return;
  const esc = SST.esc;
  const HUES = { green: [160, 46], red: [2, 66], burgundy: [344, 58], orange: [17, 80], saffron: [31, 86], gold: [41, 64], yellow: [47, 88], teal: [183, 54], blue: [218, 66], purple: [268, 42], magenta: [321, 62], pink: [338, 64], brown: [24, 36], black: [36, 5] };
  const COLOUR_WORDS = [["burgundy", /\b(burgundy|maroon|wine|bordeaux)\b|ਮਰੂਨ|मरून/i], ["magenta", /\b(magenta|fuchsia|plum)\b/i], ["green", /\b(green|emerald|verde|vert|grün|sage|olive|mint)\b|हरा|ਹਰਾ|سبز|أخضر|зел[её]н|绿|緑/i], ["orange", /\b(orange|naranja|terracotta|coral)\b|नारंगी|ਸੰਤਰੀ|برتقالي|оранж|橙/i], ["saffron", /\b(saffron|kesari|kesar colou?r|amber)\b|केसरिया|ਕੇਸਰੀ/i], ["gold", /\b(gold|golden|dorado|doré)\b|सुनहरा|ਸੁਨਹਿਰੀ|سنہری|ذهبي|золот|金/i], ["yellow", /\b(yellow|amarillo|jaune|gelb)\b|पीला|ਪੀਲਾ|پیلا|أصفر|ж[её]лт|黄/i], ["teal", /\b(teal|turquoise|aqua|cyan)\b/i], ["blue", /\b(blue|navy|azul|bleu|blau|royal blue)\b|नीला|ਨੀਲਾ|نیلا|أزرق|син[ие]|蓝|青/i], ["purple", /\b(purple|violet|lila|morado|lavender)\b|बैंगनी|ਜਾਮਨੀ|جامنی|بنفسجي|фиолет|紫/i], ["pink", /\b(pink|rosa|rose)\b|गुलाबी|ਗੁਲਾਬੀ|گلابی|وردي|розов|粉|ピンク/i], ["red", /\b(red|rojo|rouge|rot|crimson)\b|लाल|ਲਾਲ|سرخ|أحمر|красн|红|赤/i], ["brown", /\b(brown|chocolate colou?r|marr[oó]n|braun)\b|भूरा|ਭੂਰਾ/i], ["black", /\b(black|monochrome|black and white|gr[ae]y)\b|काला|ਕਾਲਾ|کالا|أسود|ч[её]рн|黑|黒/i]];
  function hsl(h, s, l) {
    h = (h % 360 + 360) % 360;
    s = Math.max(0, Math.min(100, s)) / 100;
    l = Math.max(0, Math.min(100, l)) / 100;
    const a = s * Math.min(l, 1 - l), f = (n) => {
      const k = (n + h / 30) % 12;
      return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, "0");
    };
    return "#" + f(0) + f(8) + f(4);
  }
  const rgb = (x) => [1, 3, 5].map((i) => parseInt(x.slice(i, i + 2), 16));
  const lum = (x) => {
    const [r, g, b] = rgb(x).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b;
  };
  const contrast = (a, b) => {
    const x = lum(a), y = lum(b);
    return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05);
  };
  const mix = (a, b, t) => {
    const x = rgb(a), y = rgb(b);
    return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("");
  };
  function readable(h, s, from, step, on, need) {
    let l = from, c = hsl(h, s, l);
    for (let i = 0; i < 60 && contrast(c, on) < need; i++) {
      l += step;
      if (l < 2 || l > 98) break;
      c = hsl(h, s, l);
    }
    return c;
  }
  function inkOn(c) {
    return contrast("#ffffff", c) >= 4.5 ? "#ffffff" : contrast("#17120c", c) >= contrast("#ffffff", c) ? "#17120c" : "#ffffff";
  }
  function tokens(hue, mode) {
    const [h, s] = Array.isArray(hue) ? hue : HUES[hue] || HUES.green, warm = h < 75 || h > 300, grey = s < 12;
    const t = {};
    const d = h > 40 && h < 82 ? 28 : h;
    if (mode === "dark") {
      t.bg = hsl(d, s * 0.72, 9.5);
      t.bg2 = hsl(d, s * 0.62, 14.5);
      t.ink = hsl(warm ? 40 : h, grey ? 8 : 30, 95);
      t.mute = mix(t.ink, t.bg, 0.3);
      t.line = mix(t.bg, t.ink, 0.2);
      t.accent = readable(h, Math.min(s + 10, 80), 64, 2, t.bg2, 5.2);
    } else {
      t.bg = hsl(h, grey ? 6 : 32, 98);
      t.bg2 = hsl(h, grey ? 6 : 38, 93.5);
      t.ink = hsl(h, grey ? 6 : 34, 10);
      t.mute = mix(t.ink, t.bg, 0.3);
      t.line = mix(t.bg, t.ink, 0.16);
      t.accent = grey ? hsl(h, s, 16) : readable(h, s, 46, -1.5, t.bg2, 4.7);
    }
    t.solid = grey ? hsl(h, s, mode === "dark" ? 19 : 11) : readable(h, s, 40, -1.5, "#ffffff", 5.2);
    t.on = "#ffffff";
    t.pop = h >= 12 && h <= 62 && !grey ? hsl(352, 70, 42) : h >= 195 && h <= 250 ? hsl(14, 88, 66) : hsl(43, 94, 62);
    t.popink = inkOn(t.pop);
    t.gold = h >= 30 && h <= 62 && !grey ? hsl(40, 40, 90) : hsl(41, 58, 64);
    t.btn = t.accent;
    t.btnink = inkOn(t.accent);
    return t;
  }
  const vars = (t) => Object.keys(t).map((k) => `--${k}:${t[k]}`).join(";");
  const LATIN = { heritage: ["Rozha One", "400", "Mukta", "400;500;600"], market: ["Bricolage Grotesque", "700;800", "Bricolage Grotesque", "400;500;600"], journal: ["Newsreader", "400;500", "Figtree", "400;500;600"], mosaic: ["Sora", "600;700", "Sora", "400;500;600"], pulse: ["Anton", "400", "Barlow", "400;500;600"] };
  const SCRIPT = { hi: ["Rozha One", "400", "Mukta", "400;600"], pa: ["Noto Serif Gurmukhi", "600;700", "Mukta Mahee", "400;600"], bn: ["Noto Serif Bengali", "600;700", "Hind Siliguri", "400;600"], ur: ["Noto Nastaliq Urdu", "600", "Noto Naskh Arabic", "400;600"], ar: ["Amiri", "700", "Cairo", "400;600"], ja: ["Shippori Mincho", "600;700", "Zen Kaku Gothic New", "400;500;700"], zh: ["Noto Serif SC", "600;700", "Noto Sans SC", "400;500;700"], ru: ["Playfair Display", "600;700", "Golos Text", "400;500;600"] };
  const FONT_OK = (f) => Array.isArray(f) && [f[0], f[2]].every((n) => /^[A-Za-z][A-Za-z0-9 ]{1,40}$/.test(n)) && [f[1], f[3]].every((w) => /^[1-9]00(;[1-9]00)*$/.test(w));
  function fonts(look, lang, own) {
    const f = SCRIPT[lang] || (FONT_OK(own) ? own : LATIN[look]), fam = (n, w) => "family=" + n.replace(/ /g, "+") + ":wght@" + w;
    const one = (n) => /^(Rozha One|Anton|Caprasimo|Dela Gothic One)$/.test(n), q = [one(f[0]) ? "family=" + f[0].replace(/ /g, "+") : fam(f[0], f[0] === f[2] ? [...new Set((f[1] + ";" + f[3]).split(";"))].sort().join(";") : f[1]), ...f[0] === f[2] ? [] : [fam(f[2], f[3])]];
    return { link: `https://fonts.googleapis.com/css2?${q.join("&")}&display=swap`, display: `"${f[0]}",${f[4] === "sans" ? 'system-ui,-apple-system,"Segoe UI",sans-serif' : "Georgia,serif"}`, body: `"${f[2]}",system-ui,-apple-system,"Segoe UI",sans-serif`, weight: f[1].split(";").pop(), latin: !SCRIPT[lang] || lang === "ru" };
  }
  const WIDE = { heritage: 0.63, market: 0.64, journal: 0.56, mosaic: 0.68, pulse: 0.51, cinema: 0.61 };
  const reach = (t) => Math.max(4, ...String(t || "").split(/[\s\u2010-\u2015-]+/).map((w) => [...w].reduce((n, c) => n + (/[iljtfI.,:;'’!|]/.test(c) ? 0.5 : /[rs]/.test(c) ? 0.76 : /[mwMW@]/.test(c) ? 1.5 : 1), 0)));
  const BOXES = ".hero>.wrap,.hero-g>div:first-child,.b-main,.t-text,.band>.wrap";
  const fitted = (css) => `${BOXES}{container-type:inline-size}.wrap>*,.wrap>*>*{min-width:0}.sec h2,.sec h3{hyphens:auto}
.sec>.wrap{container-type:inline-size}.sec h2{font-size:min(clamp(34px,5vw,64px),var(--room,100cqi)/var(--reach,6))}
.story-g:not(.solo),.tell-g,.say-g,.st-g:not(.solo){--room:44cqi}.essay-g{--room:33cqi}
@media (max-width:820px){.sec>.wrap{--room:100cqi!important}}
` + css.replace(".essay h2{margin:0;font-size:clamp(30px,3.4vw,46px)}", ".essay h2{margin:0;font-size:min(clamp(30px,3.4vw,46px),var(--room)/var(--reach))}").replace(/((?:h1(?:\.long)?|\.band h2)\{(?:[^{}]*;)?)font-size:(clamp\([^()]*\))/g, (m, sel, size) => `${sel}font-size:${size};font-size:min(${size},100cqi/var(--reach))`);
  let DIM = /* @__PURE__ */ new Set();
  const img = (p, alt, cls, eager) => `<img${cls || DIM.has(p) ? ` class="${[cls, DIM.has(p) && "lift"].filter(Boolean).join(" ")}"` : ""} src="${esc(p)}" alt="${esc(alt || "")}"${eager ? "" : ' loading="lazy"'}>`;
  const ext = (h) => /^https?:/.test(h) ? ' target="_blank" rel="noopener"' : "";
  const btn = (l, cls) => `<a class="btn${cls ? " " + cls : ""}" href="${esc(l.href)}"${ext(l.href)}>${esc(l.text)}</a>`;
  function nav(c) {
    const L = [c.offers.length && ["#offer", c.offerWord], (c.story || c.reasons.length) && ["#story", c.U.story], c.places.length && ["#places", c.U.places], ["#contact", c.U.contact]].filter(Boolean);
    return `<header class="nav" data-nav><div class="wrap nav-in">
  <a class="brand" href="#top">${c.pics.logo ? img(c.pics.logo, "", "", true) : ""}<span>${esc(c.brand)}</span></a>
  <nav class="links" data-menu>${L.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join("")}</nav>
  ${btn(c.main, "nav-cta")}
  <button class="burger" type="button" aria-label="Menu" aria-expanded="false" data-burger><span></span><span></span></button>
</div></header>`;
  }
  const heroText = (c, extra) => `${c.eyebrow ? `<p class="kick">${esc(c.eyebrow)}</p>` : ""}<h1 class="display${c.headline.length > 44 ? " long" : ""}">${esc(c.headline)}</h1>${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ""}<div class="cta">${btn(c.main)}${c.offers.length ? btn({ href: "#offer", text: c.offerWord }, "alt") : ""}</div>${extra || ""}`;
  const price = (c, o) => o.price ? `<b class="price">${esc(o.price)}</b>` : c.priced ? `<b class="price ask">${esc(c.U.price)}</b>` : "";
  const words = (o) => o.text ? `<p>${esc(o.text)}</p>` : "";
  const list = (c) => `<ul class="list">${c.offers.map((o) => `<li><div><h3>${esc(o.title)}</h3>${words(o)}</div>${price(c, o)}</li>`).join("")}</ul>`;
  const cards = (c) => `<ul class="cards n${Math.min(c.offers.length, 6)}">${c.offers.map((o) => `<li class="rv">${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : `<div class="pic none" aria-hidden="true">${esc(o.title.slice(0, 1))}</div>`}<h3>${esc(o.title)}</h3>${words(o)}${price(c, o)}</li>`).join("")}</ul>`;
  const pictured = (c) => c.offers.filter((o) => o.pic).length >= Math.max(2, c.offers.length * 0.6);
  const offer = (c, sub) => c.offers.length ? `<section id="offer" class="sec offer${pictured(c) ? " pictured" : ""}" data-layout="${c.layout}"><div class="wrap"><h2 class="display">${esc(c.offerTitle)}</h2>${sub || (pictured(c) ? cards(c) : list(c))}</div></section>` : "";
  const reasons = (c) => c.reasons.length ? `<ul class="why">${c.reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "";
  const gallery = (c) => c.pics.gallery.length ? `<section id="gallery" class="sec shots"><div class="wrap"><div class="shot-g g${Math.min(c.pics.gallery.length, 6)}">${c.pics.gallery.slice(0, 6).map((p) => `<div class="rv">${img(p, c.brand)}</div>`).join("")}</div></div></section>` : "";
  const places = (c) => c.places.length ? `<section id="places" class="sec places"><div class="wrap"><h2 class="display">${esc(c.U.places)}</h2><ul class="spots">${c.places.map((p) => `<li><h3>${esc(p.name)}</h3>${p.address ? `<p>${esc(p.address)}</p>` : ""}${p.hours ? `<p class="hrs">${esc(p.hours)}</p>` : ""}${p.address ? `<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.name + ", " + p.address)}" target="_blank" rel="noopener">${esc(c.U.map)}</a>` : ""}</li>`).join("")}</ul></div></section>` : "";
  const facts = (c) => [c.hours, c.address].filter(Boolean);
  const ICON = { tel: "M6 3h3l2 5-2.5 1.5a12 12 0 0 0 6 6L16 13l5 2v3a3 3 0 0 1-3 3A15 15 0 0 1 3 6a3 3 0 0 1 3-3Z", time: "M12 7v5l3.5 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z", place: "M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" };
  const fact = (k, x) => `<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>${x}</span>`;
  const nums = (v) => (String(v || "").match(/\d+/g) || []).join(" ");
  const contact = (c) => {
    const f = [c.tel && fact("tel", `<a href="tel:${esc(c.tel)}" dir="ltr">${esc(c.phone)}</a>`), c.hours && fact("time", esc(c.hours)), c.address && fact("place", /\d/.test(c.address) ? `<a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(c.brand + ", " + c.address)}" target="_blank" rel="noopener">${esc(c.address)}</a>` : esc(c.address))].filter(Boolean), L = c.links.map((l, i) => i ? l : { href: l.href, text: c.main.href === l.href ? c.main.text : l.text });
    return `<section id="contact" class="sec band"><div class="wrap"><h2 class="display">${esc(c.contactTitle || c.U.contact)}</h2>${c.contactText ? `<p class="lead">${esc(c.contactText)}</p>` : ""}${f.length ? `<p class="facts">${f.join("")}</p>` : ""}${L.length ? `<div class="cta">${L.map((l, i) => btn(l, i ? "alt" : "")).join("")}</div>` : ""}</div></section>`;
  };
  const foot = (c) => `<footer class="foot"><div class="wrap"><span>\xA9 <span data-year></span> ${esc(c.brand)}</span>${c.mail ? `<a href="mailto:${esc(c.mail)}">${esc(c.mail)}</a>` : ""}</div></footer>`;
  const year = (c) => c.since && !(c.storyTitle + " " + c.story).includes(c.since) ? `<p class="since display" aria-label="${esc(c.since)}">${esc(c.since)}</p>` : "";
  const BASE = `*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:88px;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 17px/1.6 var(--body);-webkit-font-smoothing:antialiased;overflow-x:hidden}
h1,h2,h3,p,ul,figure{margin:0;padding:0}ul{list-style:none}a{color:inherit;text-decoration:none}img{display:block;max-width:100%}.lift{filter:brightness(1.4)}
a:focus-visible,button:focus-visible{outline:3px solid var(--accent);outline-offset:3px;border-radius:6px}
.wrap{width:min(1200px,100% - 40px);margin-inline:auto}
.display{font-family:var(--display);font-weight:var(--dw);text-wrap:balance;overflow-wrap:break-word}
.lead{color:var(--mute);font-size:clamp(17px,1.5vw,20px);max-width:34em;text-wrap:pretty}
.cta{display:flex;flex-wrap:wrap;gap:12px}
.btn{display:inline-flex;align-items:center;justify-content:center;min-height:52px;padding:0 26px;border-radius:var(--br);background:var(--btn);color:var(--btnink);font-weight:600;line-height:1.2;text-align:center;transition:transform .2s,filter .2s}
.btn:hover{filter:brightness(1.07)}.btn:active{transform:scale(.97)}
.btn.alt{background:none;color:var(--ink);box-shadow:inset 0 0 0 1.5px var(--line)}
.nav{position:sticky;top:0;z-index:40;background:var(--bg);transition:transform .35s}
.nav.hide{transform:translateY(-101%)}
.nav-in{display:flex;align-items:center;gap:28px;min-height:76px}
.brand{display:flex;align-items:center;gap:12px;font:var(--dw) 22px/1.1 var(--display);margin-inline-end:auto;min-width:0}
.brand img{height:48px;width:auto;max-width:120px;object-fit:contain}
.links{display:flex;gap:26px;font-size:16px}.links a{padding:10px 0}.links a:hover{color:var(--accent)}
.nav-cta{min-height:44px;padding:0 20px;font-size:16px}
.burger{display:none;width:46px;height:46px;border:0;background:none;color:var(--ink);position:relative;flex:none;cursor:pointer}
.burger span{position:absolute;left:11px;right:11px;height:2px;background:currentColor;transition:transform .25s}
.burger span:first-child{top:18px}.burger span:last-child{top:27px}
.menu-open .burger span:first-child{transform:translateY(4.5px) rotate(45deg)}.menu-open .burger span:last-child{transform:translateY(-4.5px) rotate(-45deg)}
.sec{padding:clamp(64px,9vw,128px) 0}
.sec h2{font-size:clamp(34px,5vw,64px);line-height:1.05;margin-bottom:clamp(28px,4vw,52px)}
.sec h3{font:var(--dw) 24px/1.2 var(--display)}
.cards p,.list p,.spots p{color:var(--mute)}
.pic{overflow:hidden}.pic img,.shot-g img{width:100%;height:100%;object-fit:cover}
.price{white-space:nowrap;font-weight:600}.price.ask{font-weight:500;color:var(--mute);white-space:normal}
.why{display:grid;gap:12px;margin-top:28px}
.facts{display:flex;flex-wrap:wrap;gap:10px 34px;margin:26px 0;font-size:clamp(18px,1.6vw,22px);font-weight:500;line-height:1.35}.facts span{display:inline-flex;align-items:center;gap:12px}.facts svg{width:24px;height:24px;flex:none;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.facts a{padding:8px 0;text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:5px}
.shot-g{display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:clamp(150px,20vw,260px);gap:var(--gap,14px)}
.shot-g>div{overflow:hidden;border-radius:var(--r)}
.shot-g.g1{grid-template-columns:1fr;grid-auto-rows:clamp(240px,44vw,520px)}.shot-g.g2{grid-template-columns:1fr 1fr;grid-auto-rows:clamp(200px,34vw,420px)}
.shot-g.g3>div:first-child,.shot-g.g5>div:first-child,.shot-g.g6>div:first-child{grid-column:span 2;grid-row:span 2}
.shot-g.g3>div:nth-child(n+2){grid-column:span 2}
.shot-g.g6>div:last-child{grid-column:span 2}.shot-g.g6>div:nth-child(5){grid-column:span 2}
.shots+.places{padding-top:0}
.spots{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:28px}
.spots a{display:inline-block;padding:8px 0;color:var(--accent);font-weight:600;text-decoration:underline;text-underline-offset:4px}
.foot{padding:30px 0 40px;font-size:15px;color:var(--mute)}.foot .wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:10px 24px}
html.js .rv{opacity:0;transform:translateY(20px)}html.js .rv.in{opacity:1;transform:none;transition:opacity .7s,transform .7s cubic-bezier(.2,.7,.1,1)}
@media (max-width:820px){
 .links,.nav-cta{display:none}.facts{flex-direction:column}.facts span{max-width:100%}.burger{display:block}.nav-in{min-height:66px;gap:12px}.brand{font-size:19px}.brand img{height:40px}
 .menu-open .nav{transform:none}
 .menu-open .links{display:grid;gap:0;position:absolute;inset:100% 0 auto;padding:6px 20px 22px;background:var(--bg);border-bottom:1px solid var(--line);font-size:21px}
 .menu-open .links a{padding:13px 0;border-bottom:1px solid var(--line)}
 .shot-g,.shot-g.g2{grid-template-columns:1fr 1fr;grid-auto-rows:44vw}.shot-g.g4>div:first-child{grid-column:auto}
}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}html.js .rv{opacity:1;transform:none}html{scroll-behavior:auto}}
`;
  const JS = `/* KC Motion: menu, gentle reveals and the year. No outside library. */
(function(){
var d=document, still=matchMedia("(prefers-reduced-motion: reduce)").matches;
d.querySelectorAll("[data-year]").forEach(function(e){ e.textContent=new Date().getFullYear(); });
var b=d.querySelector("[data-burger]"), n=d.querySelector("[data-nav]"), last=0;
function menu(o){ d.body.classList.toggle("menu-open",o); b.setAttribute("aria-expanded",o); }
if(b){ b.addEventListener("click",function(){ menu(!d.body.classList.contains("menu-open")); }); d.querySelectorAll("[data-menu] a").forEach(function(a){ a.addEventListener("click",function(){ menu(false); }); }); }
addEventListener("scroll",function(){ var y=scrollY; if(n) n.classList.toggle("hide",y>last&&y>500&&!d.body.classList.contains("menu-open")); last=y; },{passive:true});
var r=d.querySelectorAll(".rv");
if(still||!("IntersectionObserver" in window)) return;
d.documentElement.classList.add("js");
var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add("in"); io.unobserve(e.target); } }); },{rootMargin:"99999px 0px -4% 0px"});
r.forEach(function(e){ io.observe(e); });
})();
`;
  const ARCH = "M0 130V50A13 13 0 0 1 9 35A15 15 0 0 1 24 19A15 15 0 0 1 39 9Q47 7 50 0Q53 7 61 9A15 15 0 0 1 76 19A15 15 0 0 1 91 35A13 13 0 0 1 100 50V130Z";
  const uri = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
  const archMask = uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 130" preserveAspectRatio="none"><path d="${ARCH}"/></svg>`);
  const archLine = (c) => uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-1 -1 102 132" preserveAspectRatio="none"><path d="${ARCH}" fill="none" stroke="${c}" stroke-width=".7"/></svg>`);
  const lattice = (c) => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="56"><g fill="none" stroke="${c}" stroke-width="1"><path d="M28 0 56 28 28 56 0 28Z"/><path d="M28 14 42 28 28 42 14 28Z"/><circle cx="28" cy="28" r="4"/><circle cx="0" cy="0" r="8"/><circle cx="56" cy="0" r="8"/><circle cx="0" cy="56" r="8"/><circle cx="56" cy="56" r="8"/></g></svg>`);
  const LOOKS = {
    /* Heritage: a deep room, gilt lines, photos in haveli arches. For mithai, jewellery, weddings, fine food. */
    heritage: {
      name: "Heritage",
      mode: "dark",
      br: "2px",
      r: "2px",
      page: (c) => `<section class="hero"><div class="wrap hero-g"><div>${heroText(c)}</div>
  <figure class="arch"><div class="arch-in">${c.pics.hero ? img(c.pics.hero, c.brand, "", true) : `<span class="mono display" aria-hidden="true">${esc(c.brand.slice(0, 1))}</span>`}</div></figure></div></section>
 ${offer(c)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec inv"><div class="wrap story-g${c.pics.story || year(c) ? "" : " solo"}">${c.pics.story ? `<figure class="arch small rv"><div class="arch-in">${img(c.pics.story, c.brand)}</div></figure>` : year(c)}<div><h2 class="display">${esc(c.storyTitle)}</h2>${c.pics.story ? year(c) : ""}<p class="lead">${esc(c.story)}</p>${reasons(c)}</div></div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`,
      css: (t, o) => `.nav{border-bottom:1px solid ${mix(t.bg, t.gold, 0.35)}}
.nav .btn,.hero .btn:not(.alt),.band .btn:not(.alt){background:${t.gold};color:${inkOn(t.gold)}}
.links a:hover{color:${t.gold}}
.hero{position:relative;background:${lattice(mix(t.bg, t.gold, 0.13))} center/56px;padding:clamp(36px,6vw,84px) 0 clamp(48px,7vw,96px)}
.hero-g{display:grid;grid-template-columns:1.15fr .85fr;gap:clamp(32px,6vw,96px);align-items:center}
.hero h1{font-size:clamp(44px,6.6vw,96px);line-height:1.02;margin-bottom:24px}.hero h1.long{font-size:clamp(38px,5.2vw,74px)}
.kick{color:${t.gold};font-size:18px;margin-bottom:18px}.hero .lead{margin-bottom:34px}
.arch{position:relative;aspect-ratio:100/126;padding:18px 16px 0;background:${archLine(t.gold)} center/100% 100% no-repeat;width:100%;max-width:470px;justify-self:end}
.arch-in{height:100%;background:${t.bg2};-webkit-mask:${archMask} center/100% 100% no-repeat;mask:${archMask} center/100% 100% no-repeat;display:grid;place-items:center}
.arch-in img{width:100%;height:100%;object-fit:cover;min-height:0}.mono{font-size:200px;line-height:1;color:${t.gold}}
.offer h2{text-align:center}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(18px,3vw,40px);text-align:center}.cards.n3,.cards.n5,.cards.n6{grid-template-columns:repeat(3,1fr)}.cards.n2{grid-template-columns:repeat(2,minmax(0,340px));justify-content:center}
.cards .pic{aspect-ratio:100/126;margin-bottom:20px;-webkit-mask:${archMask} center/100% 100% no-repeat;mask:${archMask} center/100% 100% no-repeat;background:${t.bg2}}
.pic.none{display:grid;place-items:center;font:400 90px/1 var(--display);color:${t.gold}}
.cards h3{margin-bottom:6px}.price{color:${t.gold};display:block;margin-top:8px;font-size:19px}
.list{display:grid;grid-template-columns:1fr 1fr;gap:0 72px}.list li{display:flex;justify-content:space-between;gap:20px;align-items:baseline;padding:22px 0;border-bottom:1px solid ${mix(t.bg, t.gold, 0.35)}}.list h3{font-size:27px}.list .price{margin:0}
.inv{${vars(o)};background:var(--bg);color:var(--ink)}
.story-g{display:grid;grid-template-columns:.8fr 1.2fr;gap:clamp(32px,7vw,110px);align-items:center}.story-g.solo{grid-template-columns:1fr;max-width:820px}
.inv .arch{background-image:${archLine(o.accent)};justify-self:start;max-width:400px}
.since{font-size:clamp(80px,13vw,190px);line-height:.9;color:var(--accent)}.story-g div .since{font-size:clamp(54px,7vw,96px);margin:-10px 0 18px}
.why li{padding-inline-start:26px;position:relative}.why li::before{content:"";position:absolute;inset-inline-start:2px;top:.55em;width:9px;height:9px;background:var(--accent);transform:rotate(45deg)}
.spots li{border-top:1px solid ${mix(t.bg, t.gold, 0.35)};padding-top:18px}.spots a{color:${t.gold}}
.band{background:${lattice(mix(t.bg2, t.gold, 0.14))} center/56px ${t.bg2};text-align:center}.band .cta,.band .facts{justify-content:center}.band .lead{margin-inline:auto}.band h2{margin-bottom:18px}.band .cta{margin-top:28px}
@media (max-width:820px){.hero-g,.story-g{grid-template-columns:1fr}.arch{justify-self:center;max-width:320px}.inv .arch{justify-self:center;max-width:280px}.cards,.cards.n3,.cards.n5,.cards.n6,.cards.n2{grid-template-columns:1fr 1fr;gap:30px 18px}.cards h3{font-size:21px}.cards.n3 li:last-child,.cards.n5 li:last-child{grid-column:1/-1;width:calc(50% - 9px);justify-self:center}.list{grid-template-columns:1fr}}`
    },
    /* Market: blocks of colour and big friendly type. For shops, cafés, bakeries, anything sold over a counter. */
    market: {
      name: "Market",
      mode: "light",
      br: "999px",
      r: "28px",
      page: (c) => {
        const bits = c.pics.hero || !c.tel || !c.hours ? facts(c) : [c.hours, c.phone];
        return `<section class="hero"><div class="wrap blocks${c.pics.hero ? "" : " nopic"}${bits.length ? bits.length === 1 ? " one" : "" : " nobits"}"><div class="b-main">${heroText(c)}</div>
  ${c.pics.hero ? `<div class="b-pic">${img(c.pics.hero, c.brand, "", true)}</div>` : ""}
  ${bits.map((b, i) => `<p class="b-bit b${i}">${c.tel && b === c.phone ? `<a href="tel:${esc(c.tel)}" dir="ltr">${esc(b)}</a>` : esc(b)}</p>`).join("")}</div></section>
 ${offer(c)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec tell"><div class="wrap${c.pics.story ? " tell-g" : ""}">${c.pics.story ? `<figure class="rv">${img(c.pics.story, c.brand)}</figure>` : ""}<div><h2 class="display">${esc(c.storyTitle)}</h2><p class="lead">${esc(c.story)}</p>${reasons(c)}</div></div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`;
      },
      css: (t) => `.display,.brand{letter-spacing:-.035em}
.blocks{display:grid;grid-template-columns:1.25fr 1fr;grid-template-rows:1fr auto;gap:14px;padding:8px 0 0;min-height:min(760px,calc(100svh - 96px))}
.b-main{background:var(--solid);color:var(--on);border-radius:var(--r);padding:clamp(28px,4.4vw,64px);display:flex;flex-direction:column;justify-content:flex-end;grid-row:1/3}
.blocks.nobits .b-pic{grid-row:1/3}.blocks.nopic{grid-template-columns:2fr 1fr}.blocks.nopic.nobits{grid-template-columns:1fr}
.b-main h1{font-size:clamp(46px,6.4vw,98px);line-height:.94;margin-bottom:22px}.b-main h1.long{font-size:clamp(40px,5vw,74px)}
.b-main .lead{color:${mix(t.on, t.solid, 0.12)};margin-bottom:30px}.kick{font-weight:600;font-size:18px;margin-bottom:auto;padding-bottom:36px}
.b-main .btn{background:var(--pop);color:var(--popink)}.b-main .btn.alt{background:none;color:var(--on);box-shadow:inset 0 0 0 1.5px ${mix(t.solid, t.on, 0.5)}}
.b-pic{border-radius:var(--r);overflow:hidden;min-height:300px;position:relative}.b-pic img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.b-bit{border-radius:var(--r);padding:24px 28px;font-weight:600;font-size:20px;line-height:1.3;background:var(--pop);color:var(--popink)}
.b-pic+.b-bit{grid-column:2}.b1{background:var(--bg2);color:var(--ink);grid-column:1/-1}
.nopic .b-bit{display:grid;align-content:end;font-size:clamp(22px,2.4vw,34px)}.nopic .b1{grid-column:2}.blocks.nopic{grid-template-rows:1fr 1fr}.blocks.nopic.one{grid-template-columns:1fr;grid-template-rows:1fr auto}.nopic.one .b-main{grid-row:auto}.nopic .b-bit{font-family:var(--display);font-weight:var(--dw);font-size:clamp(28px,3.1vw,46px);line-height:1.08;letter-spacing:-.03em;overflow-wrap:anywhere}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.cards.n3,.cards.n5,.cards.n6{grid-template-columns:repeat(3,1fr)}.cards.n2{grid-template-columns:1fr 1fr}
.cards li{background:var(--bg2);border-radius:var(--r);padding:12px 12px 22px}.cards .pic{aspect-ratio:1;border-radius:20px;margin-bottom:16px}
.pic.none{display:grid;place-items:center;font:800 96px/1 var(--display);background:var(--solid);color:var(--on)}
.cards h3,.cards p{padding-inline:10px}.cards .price{display:inline-block;margin:12px 10px 0;padding:6px 14px;border-radius:999px;background:var(--pop);color:var(--popink)}.cards .price.ask{background:none;padding:0;color:var(--mute)}
.list{display:grid;grid-template-columns:repeat(auto-fit,minmax(280px,1fr));gap:14px}.list li{background:var(--bg2);border-radius:var(--r);padding:26px;min-height:170px;display:flex;flex-direction:column;justify-content:space-between;gap:20px}.list h3{font-size:30px;letter-spacing:-.03em}
.list .price{align-self:flex-start;padding:6px 16px;border-radius:999px;background:var(--pop);color:var(--popink);font-size:18px}.list .price.ask{background:none;padding:0;color:var(--mute);font-size:16px}
.tell{background:var(--bg2)}.tell-g{display:grid;grid-template-columns:1fr 1.1fr;gap:clamp(28px,6vw,90px);align-items:center}.tell figure img{border-radius:var(--r);width:100%;aspect-ratio:1/1.05;object-fit:cover}
.tell .why{grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr))}.why li{padding:20px 22px;border-radius:18px;background:var(--bg);font-weight:600;font-size:19px;line-height:1.3}
.spots{gap:14px}.spots li{background:var(--bg2);border-radius:var(--r);padding:26px}
.band .wrap{background:var(--solid);color:var(--on);border-radius:calc(var(--r)*1.3);padding:clamp(36px,7vw,96px)}.band h2{font-size:clamp(42px,7.4vw,108px);line-height:.94;margin-bottom:20px}.band .lead{color:${mix(t.on, t.solid, 0.12)}}
.band .btn{background:var(--pop);color:var(--popink)}.band .btn.alt{background:none;color:var(--on);box-shadow:inset 0 0 0 1.5px ${mix(t.solid, t.on, 0.5)}}.band .cta{margin-top:28px}
@media (max-width:820px){.blocks,.blocks.nopic{display:flex;flex-direction:column;min-height:0}.b-main{order:0}.kick{padding-bottom:72px}.b-pic{order:1;min-height:78vw}.b-bit{order:2;padding:20px 24px}.cards,.cards.n3,.cards.n5,.cards.n6,.cards.n2{grid-template-columns:1fr 1fr;gap:10px}.cards li{border-radius:22px;padding:8px 8px 18px}.cards .pic{border-radius:16px}.cards h3{font-size:19px}.cards p{font-size:15px}.cards.n3 li:last-child,.cards.n5 li:last-child{grid-column:1/-1}.cards.n3 li:last-child .pic,.cards.n5 li:last-child .pic{aspect-ratio:2/1}.tell-g{grid-template-columns:1fr}}`
    },
    /* Journal: white space, a book face, one tall photo. For studios, clinics, salons, advisers, portfolios. */
    journal: {
      name: "Journal",
      mode: "light",
      br: "0",
      r: "0",
      page: (c) => `<section class="hero"><div class="wrap jr${c.pics.hero ? "" : " nopic"}"><h1 class="display${c.headline.length > 44 ? " long" : ""}">${esc(c.headline)}</h1>
  ${c.pics.hero ? `<figure>${img(c.pics.hero, c.brand, "", true)}</figure>` : ""}
  <div class="side">${c.eyebrow ? `<p class="kick">${esc(c.eyebrow)}</p>` : ""}${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ""}<div class="cta">${btn(c.main)}${c.offers.length ? btn({ href: "#offer", text: c.offerWord }, "alt") : ""}</div></div></div></section>
 ${offer(c, `<ul class="rows">${c.offers.map((o) => `<li${o.pic ? "" : ' class="bare"'}>${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : ""}<h3>${esc(o.title)}</h3><div class="say">${words(o)}</div>${price(c, o)}</li>`).join("")}</ul>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec essay"><div class="wrap essay-g"><h2 class="display">${esc(c.storyTitle)}</h2><div><p class="big display">${esc(c.story)}</p>${reasons(c)}</div>${c.pics.story ? `<figure class="rv">${img(c.pics.story, c.brand)}</figure>` : ""}</div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`,
      css: (t) => `.display{letter-spacing:-.025em}
.btn.alt{box-shadow:none;padding-inline:4px;text-decoration:underline;text-underline-offset:6px;text-decoration-thickness:1.5px}
.hero{padding:clamp(20px,3vw,40px) 0 0}
.jr{display:grid;grid-template-columns:1fr 1fr 1.05fr;gap:clamp(24px,3vw,44px) clamp(24px,4vw,56px);align-items:start}
.jr h1{grid-column:1/-1;font-size:clamp(50px,9vw,136px);line-height:.94;padding-bottom:clamp(8px,2vw,28px)}.jr h1.long{font-size:clamp(42px,6.6vw,96px)}
.jr figure{grid-column:1/3}.jr figure img{width:100%;height:clamp(320px,44vw,620px);object-fit:cover}
.jr.nopic .side{grid-column:3}.jr.nopic{padding-bottom:8vw}
.kick{color:var(--accent);font-weight:600;margin-bottom:14px}.side .lead{margin-bottom:28px;color:var(--ink)}
.rows{border-top:1.5px solid var(--ink)}.rows li{display:grid;grid-template-columns:132px 1.1fr 1.2fr auto;gap:clamp(18px,3vw,44px);align-items:center;padding:20px 0;border-bottom:1px solid var(--line)}.rows li.bare{grid-template-columns:1.1fr 1.2fr auto}
.rows .pic{aspect-ratio:1}.rows h3{font-size:clamp(26px,3vw,40px);line-height:1.08;letter-spacing:-.02em}.rows .say p{color:var(--mute)}.rows .price{font-size:20px}
.essay{background:var(--bg2)}.essay-g{display:grid;grid-template-columns:.8fr 1.4fr;gap:clamp(28px,6vw,100px)}.essay h2{margin:0;font-size:clamp(30px,3.4vw,46px)}.big{font-size:clamp(24px,2.7vw,38px);line-height:1.3;letter-spacing:-.01em}.essay figure{grid-column:1/-1}.essay figure img{width:100%;height:clamp(260px,46vw,600px);object-fit:cover}
.why{grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:20px 32px;margin-top:40px}.why li{border-top:1.5px solid var(--accent);padding-top:12px}
.shot-g{--gap:8px}.spots li{border-top:1.5px solid var(--ink);padding-top:16px}
.band{border-top:1.5px solid var(--ink)}.band h2{font-size:clamp(48px,8.6vw,128px);line-height:.94;margin-bottom:22px}.band .cta{margin-top:28px}
@media (max-width:820px){.jr{display:flex;flex-direction:column;align-items:stretch;gap:24px}.jr figure{margin-inline:-20px}.jr figure img{height:108vw}.jr.nopic{padding-bottom:16vw}.rows li,.rows li.bare{grid-template-columns:92px 1fr;gap:4px 18px;align-items:start}.rows li.bare{grid-template-columns:1fr auto}.rows .pic{grid-row:1/4}.rows li.bare .say{grid-column:1/-1;grid-row:2}.rows .price{align-self:center}.essay-g{grid-template-columns:1fr}}`
    },
    /* Mosaic: the photos are the design. Needs at least three. For food, travel, events, makers with good pictures. */
    mosaic: {
      name: "Mosaic",
      mode: "light",
      br: "14px",
      r: "18px",
      needs: 3,
      page: (c) => {
        const all = c.pics.all.slice(0, 5);
        return `<section class="hero"><div class="wrap tiles t${all.length}"><div class="t-text">${heroText(c)}</div>${all.map((p, i) => `<div class="t-p p${i}">${img(p, c.brand, "", i < 3)}</div>`).join("")}</div></section>
 ${offer(c)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec say2"><div class="wrap say-g"><div>${year(c)}<h2 class="display">${esc(c.storyTitle)}</h2></div><div><p class="lead">${esc(c.story)}</p>${reasons(c)}</div></div></section>` : ""}
 ${places(c)}${contact(c)}`;
      },
      css: (t) => `.display{letter-spacing:-.045em}
.tiles{display:grid;grid-template-columns:repeat(6,1fr);grid-auto-rows:clamp(96px,11.6vw,150px);gap:12px;padding:6px 0 0}
.t-text{grid-column:1/4;grid-row:1/5;display:flex;flex-direction:column;justify-content:center;padding-inline-end:clamp(12px,3vw,48px)}
.t-text h1{font-size:clamp(40px,4.9vw,74px);line-height:1;margin-bottom:20px}.t-text h1.long{font-size:clamp(34px,3.9vw,56px)}.t-text .lead{margin-bottom:28px}.kick{color:var(--accent);font-weight:600;margin-bottom:16px}
.t-p{border-radius:var(--r);overflow:hidden}.t-p img{width:100%;height:100%;object-fit:cover}
.p0{grid-column:4/6;grid-row:1/4}.p1{grid-column:6/7;grid-row:1/3}.p2{grid-column:6/7;grid-row:3/5}.p3{grid-column:4/6;grid-row:4/5}.t3 .p0{grid-row:1/5}
.p4{grid-column:1/7;grid-row:5/7}
.cards{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}.cards.n3,.cards.n5,.cards.n6{grid-template-columns:repeat(3,1fr)}.cards.n2{grid-template-columns:1fr 1fr}
.cards li{position:relative;border-radius:var(--r);overflow:hidden;color:#fff;display:flex;flex-direction:column;justify-content:flex-end;aspect-ratio:3/4;padding:22px;isolation:isolate;background:var(--solid)}
.cards .pic{position:absolute;inset:0;z-index:-1}.cards .pic::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 30%,rgba(0,0,0,.82))}.cards .pic img{transition:transform .6s}.cards li:hover .pic img{transform:scale(1.04)}.pic.none{font-size:0}
.cards p{color:rgba(255,255,255,.88);font-size:16px;margin-top:4px}.cards .price{margin-top:8px}.cards .price.ask{color:rgba(255,255,255,.88)}
.list{display:grid;grid-template-columns:1fr 1fr;gap:0 48px}.list li{display:flex;justify-content:space-between;gap:20px;padding:20px 0;border-bottom:1px solid var(--line)}
.say2{background:var(--solid);color:var(--on)}.say2 .lead{color:var(--on);font-size:clamp(19px,1.9vw,25px);line-height:1.5}.say-g{display:grid;grid-template-columns:1fr 1.2fr;gap:clamp(24px,6vw,90px)}.since{font-size:clamp(72px,10vw,150px);line-height:.95;color:var(--pop);margin-bottom:14px}
.why{grid-template-columns:1fr 1fr;gap:18px 28px}.why li{border-top:1.5px solid ${mix(t.solid, t.on, 0.45)};padding-top:12px}
.spots li{background:var(--bg2);border-radius:var(--r);padding:24px}
.band{text-align:center;background:var(--bg2)}.band h2{margin-bottom:16px}.band .lead{margin-inline:auto}.band .cta,.band .facts{justify-content:center}.band .cta{margin-top:26px}
@media (max-width:820px){.tiles{grid-template-columns:repeat(4,1fr);grid-auto-rows:22vw;gap:8px}.t-text{grid-column:1/-1;grid-row:auto/span 1;display:block;padding:18px 0 20px}.tiles{grid-template-rows:auto}.p0{grid-column:1/4;grid-row:2/5}.p1{grid-column:4/5;grid-row:2/3}.p2{grid-column:4/5;grid-row:3/5}.p3{grid-column:1/3;grid-row:5/7}.p4{grid-column:3/5;grid-row:5/7}.t3 .p0{grid-row:2/5}.t4 .p3{grid-column:1/5}.cards,.cards.n3,.cards.n5,.cards.n6,.cards.n2{grid-template-columns:1fr 1fr;gap:8px}.cards li{padding:16px}.cards h3{font-size:20px}.cards p{display:none}.cards.n3 li:last-child,.cards.n5 li:last-child{grid-column:1/-1;aspect-ratio:3/2}.list,.say-g,.why{grid-template-columns:1fr}}`
    },
    /* Pulse: poster type on one strong colour. For gyms, barbers, garages, events, anything with energy. */
    pulse: {
      name: "Pulse",
      mode: "dark",
      br: "6px",
      r: "6px",
      page: (c) => `<section class="hero"><div class="wrap"><h1 class="display${c.headline.length > 34 ? " long" : ""}">${esc(c.headline)}</h1><div class="under"><div>${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ""}<div class="cta">${btn(c.main)}${c.offers.length ? btn({ href: "#offer", text: c.offerWord }, "alt") : ""}</div></div>${facts(c).length || c.eyebrow ? `<p class="bits">${[c.eyebrow, ...facts(c)].filter(Boolean).slice(0, 3).map((f) => `<span>${esc(f)}</span>`).join("")}</p>` : ""}</div></div>
  ${c.pics.hero ? `<figure>${img(c.pics.hero, c.brand, "", true)}</figure>` : ""}</section>
 ${offer(c, `<ul class="big-l">${c.offers.map((o) => `<li>${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : ""}<h3>${esc(o.title)}</h3><div class="say">${words(o)}</div>${price(c, o)}</li>`).join("")}</ul>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec inv"><div class="wrap st-g${c.pics.story ? "" : " solo"}"><div><h2 class="display">${esc(c.storyTitle)}</h2><p class="lead">${esc(c.story)}</p>${reasons(c)}</div>${c.pics.story ? `<figure class="rv">${img(c.pics.story, c.brand)}</figure>` : ""}</div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`,
      css: (t, o) => `body{--bg:${t.solid};--pop:${t.pop};--popink:${t.popink};--bg2:${mix(t.solid, "#000000", 0.16)};--ink:#ffffff;--mute:${mix("#ffffff", t.solid, 0.1)};--line:${mix(t.solid, "#ffffff", 0.38)};--accent:${t.pop};--btn:${t.pop};--btnink:${t.popink};background:var(--bg);color:var(--ink)}
.latin .display,.latin .brand,.latin .sec h3{text-transform:uppercase}.latin .display{letter-spacing:.002em}
.hero{padding-top:clamp(14px,2.4vw,34px)}.hero h1{font-size:clamp(66px,14.2vw,212px);line-height:.93;text-wrap:wrap}.hero h1.long{font-size:clamp(52px,9.6vw,146px)}
.under{display:flex;justify-content:space-between;align-items:flex-end;gap:30px;margin:clamp(20px,3vw,40px) 0 clamp(28px,4vw,56px)}.under .lead{margin-bottom:26px;color:var(--ink)}
.bits{display:grid;gap:8px;text-align:end;font-weight:600;max-width:20em}
.hero figure img{width:100%;height:clamp(300px,50vw,720px);object-fit:cover}
.big-l{border-top:3px solid var(--ink)}.big-l li{display:grid;grid-template-columns:auto 1.2fr 1fr auto;gap:clamp(16px,3vw,44px);align-items:center;padding:20px 0;border-bottom:3px solid var(--ink)}.big-l li>h3:first-child{grid-column:1/3}
.big-l .pic{width:clamp(72px,10vw,140px);aspect-ratio:1}.big-l h3{font-size:clamp(34px,5.6vw,84px);line-height:1}.big-l .price{font:var(--dw) clamp(26px,3.4vw,50px)/1 var(--display);color:var(--accent)}.big-l .price.ask{font:500 17px/1.3 var(--body);color:var(--mute)}
.inv{${vars(o)};--btn:${o.accent};--btnink:${inkOn(o.accent)};background:var(--bg);color:var(--ink)}.st-g{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(28px,6vw,90px);align-items:center}.st-g.solo{grid-template-columns:1fr;max-width:900px}.st-g figure img{width:100%;aspect-ratio:4/5;object-fit:cover}
.why li{font-weight:600;font-size:19px;border-top:3px solid var(--ink);padding-top:12px}
.spots li{border-top:3px solid var(--ink);padding-top:16px}
.band{background:var(--accent);color:${t.popink};--ink:${t.popink};--mute:${t.popink};--line:${t.popink}}.band h2{font-size:clamp(64px,13vw,196px);line-height:.93;margin-bottom:22px}.band .btn{background:${t.popink};color:${inkOn(t.popink)}}.band .btn.alt{background:none;color:${t.popink}}.band .cta{margin-top:26px}
.foot{color:var(--ink)}
@media (max-width:820px){.under{display:block}.bits{text-align:start;margin-top:28px}.hero figure img{height:92vw}.big-l li,.big-l li>h3:first-child{grid-column:auto}.big-l li{grid-template-columns:auto 1fr;gap:6px 16px}.big-l .pic{grid-row:1/4}.big-l li:not(:has(.pic)){grid-template-columns:1fr auto}.big-l li:not(:has(.pic)) .say{grid-column:1/-1;grid-row:2}.st-g{grid-template-columns:1fr}}`
    }
  };
  const FRAME = ".shot-g>div,.cards .pic,.sec figure:not(.arch)", PHOTO = ".shot-g>div>img,.cards .pic>img,.sec figure:not(.arch)>img,.arch-in>img";
  const moving = (k, sel, frames, range) => `
@supports (animation-timeline:view()){.sec figure:not(.arch){overflow:hidden;border-radius:var(--r)}
${sel}{animation:kc-${k} linear both;animation-timeline:view();animation-range:${range}}
@keyframes kc-${k}{${frames}}}`;
  const MOVES = {
    still: "",
    drift: moving("drift", PHOTO, "from{transform:translateY(-6%) scale(1.15)}to{transform:translateY(6%) scale(1.15)}", "cover 0% cover 100%"),
    zoom: moving("zoom", PHOTO, "from{transform:scale(1.32)}to{transform:scale(1)}", "entry 0% cover 48%"),
    open: moving("open", FRAME, "from{clip-path:inset(16% 13% 16% 13% round 26px)}to{clip-path:inset(0 round var(--r))}", "entry 0% cover 42%")
  };
  function page(c, look, hue, mode, x) {
    DIM = new Set(c.pics.dim || []);
    const L = LOOKS[look], m = mode || L.mode, t = tokens(hue, m), o = tokens(hue, m === "dark" ? "light" : "dark"), f = fonts(look, c.lang, x && x.font), rtl = c.lang === "ar" || c.lang === "ur";
    const w = x && x.font && x.font[5] > 0.3 && x.font[5] < 1.2 ? x.font[5] : WIDE[look], big = (v) => +(reach(look === "pulse" ? String(v).toUpperCase() : v) * w).toFixed(2);
    if (look === "pulse") {
      t.pop = contrast(hsl(47, 96, 66), t.solid) >= 4 ? hsl(47, 96, 66) : hsl(44, 100, 92);
      t.popink = "#17120c";
    }
    if (L.colours) L.colours(t, hue);
    const css = `/* KC Motion: the "${L.name}" look. Colours are the tokens on the next line; change them to change the mood. */
:root{${vars(t)};--display:${f.display};--body:${f.body};--dw:${f.weight};--br:${L.br};--r:${L.r};color-scheme:${lum(t.bg) < 0.2 ? "dark" : "light"}}
${BASE}${f.latin ? `.hero h1{--reach:${big(c.headline)}}.band h2{--reach:${big(c.contactTitle || c.U.contact)}}#story h2{--reach:${big(c.storyTitle)}}#offer h2{--reach:${big(c.offerTitle)}}#places h2{--reach:${big(c.U.places)}}${fitted(L.css(t, o))}` : L.css(t, o)}${MOVES[x && x.move] || ""}
${c.lang === "ur" ? ".display,.brand,.sec h3{line-height:1.9!important;letter-spacing:0!important}.sec h2,.hero h1{padding-bottom:.22em}" : f.latin ? "" : ".display,.brand,.sec h3{letter-spacing:0!important;line-height:1.25!important}"}
`;
    const html = `<!doctype html>
<html lang="${c.lang}"${rtl ? ' dir="rtl"' : ""} class="look-${look}${f.latin ? " latin" : ""}" data-look="${look}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(c.brand)}${c.eyebrow ? " \xB7 " + esc(c.eyebrow) : ""}</title>
<meta name="description" content="${esc(c.seo)}">
<meta property="og:title" content="${esc(c.brand)}">
<meta property="og:description" content="${esc(c.seo)}">
<meta name="theme-color" content="${look === "pulse" ? t.solid : L.tint ? L.tint(t) : t.bg}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${esc(f.link)}" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body>
${nav(c)}
<main id="top">
 ${L.page(c)}
</main>
${foot(c)}
<script src="app.js"><\/script>
</body>
</html>
`;
    return { "index.html": html, "style.css": css, "app.js": JS + (L.js || "") };
  }
  window.kcSiteLooks = {
    LOOKS,
    LATIN,
    WIDE,
    reach,
    MOVES,
    FONT_OK,
    HUES,
    COLOUR_WORDS,
    page,
    tokens,
    contrast,
    hsl,
    part: { img, ext, btn, heroText, price, words, offer, reasons, gallery, places, facts, contact, mix, readable, inkOn, uri, vars }
  };
})();
