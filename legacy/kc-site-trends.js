(function() {
  "use strict";
  const LK = window.kcSiteLooks, SST = window.kcSiteStarter;
  if (!LK || !SST || LK.LOOKS.archive) return;
  const esc = SST.esc, { hsl, contrast, LOOKS } = LK, { img, btn, heroText, price, words, offer, reasons, gallery, places, facts, contact, mix, readable, inkOn, uri } = LK.part;
  const hueOf = (h) => Array.isArray(h) ? h : LK.HUES[h] || LK.HUES.green;
  const pal = (t, o) => {
    Object.keys(o).forEach((k) => {
      t[k] = o[k];
    });
    t.line = o.line || mix(t.bg, t.ink, 0.18);
  };
  LK.LATIN.archive = ["Courier Prime", "400;700", "Libre Caslon Text", "400;700"];
  LK.WIDE.archive = 0.62;
  LOOKS.archive = {
    name: "Archive",
    since: "2026-12-25",
    mode: "light",
    br: "0",
    r: "3px",
    colours: (t, hue) => {
      const [h, s] = hueOf(hue), dark = t.bg && contrast(t.bg, "#ffffff") > 8, card = dark ? hsl(h, 12, 17) : "#fffefa", bg = dark ? hsl(h, 16, 9) : hsl(h, Math.min(s, 30), 82), ink = dark ? "#f2efe6" : hsl(h, 20, 9);
      pal(t, { bg, bg2: card, ink, mute: mix(ink, dark ? card : bg, 0.24), accent: readable(h, Math.max(s, 46), dark ? 66 : 38, dark ? 2 : -1.5, dark ? card : bg, 5), card });
      t.btn = ink;
      t.btnink = dark ? "#14130f" : "#ffffff";
    },
    page: (c) => {
      const P = c.pics, named = c.offers.filter((o) => o.pic), three = [[P.hero, c.brand], ...named.map((o) => [o.pic, o.title]), [P.story, c.storyTitle], ...P.gallery.map((p) => [p, ""])].filter((x, i, l) => x[0] && l.findIndex((y) => y[0] === x[0]) === i).slice(0, 3);
      return `<section class="hero"><div class="wrap ar${three.length ? "" : " nopic"}"><div class="ar-t">${heroText(c)}</div>${three.length ? `<div class="ar-p n${three.length}">${three.map(([p, t], i) => `<figure class="sp s${i}">${img(p, t || c.brand, "", true)}${t ? `<figcaption>${esc(t)}</figcaption>` : ""}</figure>`).join("")}</div>` : ""}</div></section>
 ${offer(c, `<ol class="drawer n${Math.min(c.offers.length, 9)}">${c.offers.map((o, i) => `<li style="--i:${i % 6};--x:${o.title.length > 16 ? 0 : i % 4}"><h3 class="tab${o.title.length > 30 ? " tight" : ""}">${esc(o.title)}</h3><div class="card-in${o.pic ? "" : " bare"}"><div>${words(o)}${price(c, o)}</div>${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : ""}</div></li>`).join("")}</ol>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec file"><div class="wrap"><div class="sheet"><h2 class="display">${esc(c.storyTitle)}</h2><div class="file-g${P.story ? "" : " solo"}"><div><p class="lead">${esc(c.story)}</p>${reasons(c)}</div>${P.story ? `<figure class="sp rv">${img(P.story, c.brand)}</figure>` : ""}</div></div></div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`;
    },
    css: (t) => `.latin .display,.latin .brand,.latin .sec h3{letter-spacing:-.055em}
.nav{border-bottom:1.5px solid var(--ink)}
.hero{padding:clamp(28px,5vw,72px) 0 clamp(56px,8vw,110px)}
.ar{display:grid;grid-template-columns:1.15fr 1fr;gap:clamp(28px,5vw,80px);align-items:center}.ar.nopic{grid-template-columns:1fr;max-width:1000px}
.hero h1{font-size:clamp(44px,6.8vw,104px);line-height:.95;margin-bottom:26px}.hero h1.long{font-size:clamp(38px,5.2vw,76px)}
.kick{display:inline-block;border:1.5px solid var(--accent);color:var(--accent);padding:7px 12px 4px;margin-bottom:26px;font:700 16px/1.2 var(--display);transform:rotate(-1.6deg)}.hero .lead{margin-bottom:32px}
.sp{position:relative;background:${t.card};padding:12px 12px 0;box-shadow:0 1px 0 ${mix(t.card, t.ink, 0.24)},0 14px 26px -16px rgba(0,0,0,.55)}
.sp img{width:100%;height:100%;object-fit:cover;aspect-ratio:var(--a,4/5);height:auto}.sp figcaption{font:400 16px/1.3 var(--display);padding:12px 2px 14px;overflow-wrap:anywhere}.sp:not(:has(figcaption)){padding-bottom:12px}
.sp::before{content:"";position:absolute;z-index:2;top:-13px;left:50%;width:96px;height:28px;margin-left:-48px;background:${mix(t.accent, t.card, 0.42)};opacity:.86;transform:rotate(-2deg)}
.ar-p{display:grid;grid-template-columns:repeat(12,1fr);align-items:start}.s0{grid-area:1/1/2/9;transform:rotate(-1.4deg);z-index:1}.s1{grid-area:1/7/2/13;transform:rotate(2deg);margin-top:52%;z-index:2;--a:1}.s2{grid-area:2/2/3/8;transform:rotate(-2.4deg);margin-top:-12%;z-index:3;--a:5/4}.n1 .s0{grid-column:1/12}
.offer{background:var(--ink);color:${t.bg};--mute:${mix(t.bg, t.ink, 0.16)}}
.drawer{list-style:none;margin:0;padding:0 0 28px;color:${t.ink}}
.drawer li{position:sticky;top:calc(26px + var(--i)*48px);padding-top:46px;margin-bottom:26px}
.sec .tab{position:absolute;top:0;inset-inline-start:calc(var(--x)*17%);height:47px;max-width:100%;padding:13px 22px 0;background:${t.card};border-radius:9px 9px 0 0;font:700 21px/1.2 var(--display);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;box-shadow:inset 0 3px 0 var(--accent)}.sec .tab.tight{position:relative;inset-inline-start:0;display:inline-block;vertical-align:bottom;height:auto;margin-top:-46px;padding-bottom:11px;font-size:18px;white-space:normal}
.card-in{display:grid;grid-template-columns:1fr minmax(180px,.55fr);gap:clamp(18px,3vw,44px);min-height:clamp(230px,30vw,340px);padding:84px clamp(20px,3vw,40px) clamp(20px,3vw,40px);background:${t.card} linear-gradient(${mix(t.card, t.accent, 0.5)},${mix(t.card, t.accent, 0.5)}) 0 52px/100% 1.5px no-repeat;border-radius:0 3px 3px 3px;box-shadow:0 -10px 24px -16px rgba(0,0,0,.6)}.card-in.bare{grid-template-columns:1fr;min-height:200px}
.card-in>div:first-child{display:flex;flex-direction:column;align-items:flex-start}.card-in p{color:${mix(t.ink, t.card, 0.16)};max-width:28em;font-size:clamp(19px,1.8vw,24px);line-height:1.5}
.card-in .price{margin-top:auto;padding-top:20px;font:700 clamp(30px,3.6vw,52px)/1 var(--display)}.card-in .price.ask{font:400 17px/1.3 var(--body);color:${mix(t.ink, t.card, 0.16)}}.card-in .pic{min-height:100%}.card-in .pic img{aspect-ratio:1;height:100%}
.sheet{background:${t.card};padding:clamp(24px,5vw,72px);box-shadow:0 18px 34px -24px rgba(0,0,0,.5)}.file-g{display:grid;grid-template-columns:1.3fr .8fr;gap:clamp(28px,5vw,80px);align-items:start}.file-g.solo{grid-template-columns:1fr}
.file .lead{color:var(--ink);font-size:clamp(19px,1.8vw,24px);line-height:1.6}.file .sp{transform:rotate(1.6deg);background:var(--bg)}
.why{margin-top:34px;gap:0}.why li{padding:13px 0 10px;border-top:1.5px solid ${mix(t.card, t.accent, 0.5)};font:400 18px/1.35 var(--display)}
.shot-g>div{border:10px solid ${t.card};border-radius:0}.spots li{background:${t.card};padding:24px;border-top:3px solid var(--accent)}
.band{border-top:1.5px solid var(--ink)}.band h2{font-size:clamp(44px,7.6vw,112px);line-height:.95;margin-bottom:22px}.band .cta{margin-top:28px}
@media (max-width:820px){.ar,.file-g{grid-template-columns:1fr}.ar-p{max-width:480px}.drawer li{margin-bottom:18px}.sec .tab{inset-inline-start:calc(var(--x)*11%);font-size:19px;padding-inline:16px}.sec .tab.tight{inset-inline-start:0}.card-in{grid-template-columns:1fr;gap:20px}.card-in .pic img{aspect-ratio:3/2;height:auto}}
@media (max-height:640px){.drawer li{position:relative;top:auto}}`
  };
  const steps = (s) => {
    const a = s + "px", b = 2 * s + "px", x = (v) => `calc(100% - ${v})`;
    return `polygon(0 ${b},${a} ${b},${a} ${a},${b} ${a},${b} 0,${x(b)} 0,${x(b)} ${a},${x(a)} ${a},${x(a)} ${b},100% ${b},100% ${x(b)},${x(a)} ${x(b)},${x(a)} ${x(a)},${x(b)} ${x(a)},${x(b)} 100%,${b} 100%,${b} ${x(a)},${a} ${x(a)},${a} ${x(b)},0 ${x(b)})`;
  };
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
  function dither(c) {
    let d = "";
    for (let y = 0; y < 16; y++) for (let x = 0; x < 8; x++) if (BAYER[y % 8 * 8 + x] < (16 - y) * 4) d += `M${x} ${y}h1v1h-1z`;
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 8 16" shape-rendering="crispEdges"><path fill="${c}" d="${d}"/></svg>`);
  }
  LK.LATIN.pixel = ["Pixelify Sans", "500;600", "Chivo", "400;500;600"];
  LK.WIDE.pixel = 0.6;
  LOOKS.pixel = {
    name: "Pixel",
    since: "2026-12-25",
    mode: "light",
    br: "0",
    r: "0",
    colours: (t, hue) => {
      const [h, s] = hueOf(hue), dark = contrast(t.bg, "#ffffff") > 8, v = Math.max(s, 72), solid = s < 12 ? hsl(h, 8, dark ? 20 : 12) : readable(h, v, 46, -1.5, "#ffffff", 5.2);
      pal(t, dark ? { bg: hsl(h, 40, 7), bg2: hsl(h, 36, 13), ink: "#f4f5f2", mute: hsl(h, 14, 74), solid, on: "#ffffff" } : { bg: "#ffffff", bg2: hsl(h, 60, 94), ink: hsl(h, 40, 8), mute: hsl(h, 14, 34), solid, on: "#ffffff" });
      t.accent = readable(h, v, dark ? 66 : 44, dark ? 2 : -1.5, t.bg2, 5);
      t.pop = h >= 30 && h <= 95 ? hsl(326, 92, 72) : hsl(66, 96, 58);
      t.popink = "#141410";
      t.btn = t.pop;
      t.btnink = t.popink;
    },
    tint: (t) => t.solid,
    page: (c) => `<section class="hero"><div class="wrap px${c.pics.hero ? "" : " nopic"}"><div>${heroText(c)}</div>${c.pics.hero ? `<figure class="win" data-px>${img(c.pics.hero, c.brand, "", true)}</figure>` : ""}</div><i class="fade" aria-hidden="true"></i></section>
 ${facts(c).length ? `<div class="wrap"><p class="stat">${facts(c).map((f) => `<span>${esc(f)}</span>`).join("")}</p></div>` : ""}
 ${offer(c, `<ul class="slots n${Math.min(c.offers.length, 9)}${c.offers.some((o) => o.pic) ? "" : " plain"}">${c.offers.map((o) => `<li>${o.pic ? `<div class="pic" data-px>${img(o.pic, o.title)}</div>` : ""}<div class="slot"><h3>${esc(o.title)}</h3>${words(o)}${price(c, o)}</div></li>`).join("")}</ul>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec lore"><div class="wrap lore-g${c.pics.story ? "" : " solo"}">${c.pics.story ? `<figure class="win" data-px>${img(c.pics.story, c.brand)}</figure>` : ""}<div><h2 class="display">${esc(c.storyTitle)}</h2><p class="lead">${esc(c.story)}</p>${reasons(c)}</div></div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`,
    css: (t) => `.nav{background:var(--solid);color:#fff;--ink:#fff;--accent:var(--pop)}.menu-open .links{background:var(--solid)!important;--line:rgba(255,255,255,.3)}
.btn{clip-path:${steps(4)}}.btn.alt{box-shadow:none;background:${mix(t.solid, "#000000", 0.34)};color:#fff}
.hero{background:var(--solid);color:#fff;--ink:#fff;position:relative;padding:clamp(24px,4vw,56px) 0 calc(clamp(40px,5vw,72px) + 96px)}
.fade{position:absolute;inset:auto 0 -1px;height:96px;background:var(--bg);transform:scaleY(-1);-webkit-mask:${dither("#000")} 0 0/48px 96px repeat-x;mask:${dither("#000")} 0 0/48px 96px repeat-x}
.px{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(28px,5vw,76px);align-items:center}.px.nopic{grid-template-columns:1fr}
.hero h1{font-size:clamp(50px,7.6vw,118px);line-height:.92;margin-bottom:22px}.hero h1.long{font-size:clamp(42px,5.6vw,84px)}.hero .lead{color:${mix("#ffffff", t.solid, 0.1)};margin-bottom:30px}
.kick{display:table;background:var(--pop);color:var(--popink);font:600 20px/1 var(--display);padding:9px 14px;margin-bottom:24px}
.win{clip-path:${steps(10)};position:relative;aspect-ratio:1/1.02;background:var(--bg2)}.win img,.win canvas,.slots .pic img,.slots .pic canvas{width:100%;height:100%;object-fit:cover;display:block}[data-px]{position:relative}[data-px] canvas{position:absolute;inset:0;image-rendering:pixelated}
.stat{display:flex;flex-wrap:wrap;gap:10px;font-weight:600}.stat span{background:var(--bg2);padding:12px 18px;clip-path:${steps(3)}}
.slots{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.slots.n3,.slots.n5,.slots.n6,.slots.n9{grid-template-columns:repeat(3,1fr)}.slots.n2{grid-template-columns:1fr 1fr}.slots.n1{grid-template-columns:minmax(0,560px)}
.slots li{background:var(--bg2);clip-path:${steps(6)};display:flex;flex-direction:column}.slots .pic{aspect-ratio:1}.slot{padding:18px 20px 22px;flex:1;display:flex;flex-direction:column;align-items:flex-start}.slots h3{font-size:27px;line-height:1.05;margin-bottom:6px}.slots p{color:var(--mute);margin-bottom:16px}
.slots .price{margin-top:auto;background:var(--ink);color:var(--bg);font:600 21px/1 var(--body);padding:9px 12px}.slots .price.ask{background:none;color:var(--mute);font:500 16px/1.3 var(--body);padding:0}.slots.plain li{min-height:190px}
.lore{background:var(--ink);color:var(--bg)}.lore .lead{color:${mix(t.bg, t.ink, 0.14)}}.lore-g{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(28px,6vw,90px);align-items:center}.lore-g.solo{grid-template-columns:1fr;max-width:860px}
.why li{padding-inline-start:30px;position:relative}.why li::before{content:"";position:absolute;inset-inline-start:0;top:.42em;width:14px;height:14px;background:var(--pop)}
.shot-g>div{clip-path:${steps(6)}}.spots li{background:var(--bg2);clip-path:${steps(6)};padding:26px}
.band{background:var(--solid);color:#fff;--ink:#fff;--mute:${mix("#ffffff", t.solid, 0.1)}}.band h2{font-size:clamp(52px,9vw,136px);line-height:.9;margin-bottom:20px}.band .cta{margin-top:28px}.foot{background:var(--solid);color:#fff}
@media (max-width:820px){.px,.lore-g{grid-template-columns:1fr}.slots,.slots.n3,.slots.n5,.slots.n6,.slots.n9,.slots.n2{grid-template-columns:1fr 1fr;gap:10px}.slot{padding:14px 14px 16px}.slots h3{font-size:22px}.slots p{font-size:15px}.slots.n3 li:last-child,.slots.n5 li:last-child,.slots.n9 li:last-child{grid-column:1/-1}.slots.n3 li:last-child .pic,.slots.n5 li:last-child .pic,.slots.n9 li:last-child .pic{aspect-ratio:2/1}.slots.plain{grid-template-columns:1fr}.slots.plain li{min-height:0}}`,
    js: `/* photos come into focus block by block, once, when they are first seen */
(function(){
if(matchMedia("(prefers-reduced-motion: reduce)").matches||!("IntersectionObserver" in window)) return;
function focus(box){ var im=box.querySelector("img"), w=box.clientWidth, h=box.clientHeight; if(!im||!im.naturalWidth||!w) return;
  var c=document.createElement("canvas"), g, i=0, cells=[9,18,36,72], r=Math.max(w/im.naturalWidth,h/im.naturalHeight), sw=w/r, sh=h/r;
  function draw(){ var n=cells[i++]; if(!n){ c.remove(); return; } c.width=n; c.height=Math.max(1,Math.round(n*h/w)); g=c.getContext("2d"); try{ g.drawImage(im,(im.naturalWidth-sw)/2,(im.naturalHeight-sh)/2,sw,sh,0,0,c.width,c.height); }catch(e){ c.remove(); return; } if(!c.parentNode) box.appendChild(c); setTimeout(draw,170); }
  draw(); }
var io=new IntersectionObserver(function(es){ es.forEach(function(e){ if(!e.isIntersecting) return; io.unobserve(e.target); var im=e.target.querySelector("img"); if(!im) return; if(im.complete) focus(e.target); else im.addEventListener("load",function(){ focus(e.target); }); }); },{rootMargin:"0px 0px -8% 0px"});
document.querySelectorAll("[data-px]").forEach(function(b){ io.observe(b); });
})();
`
  };
  function fibres(c) {
    let d = "", s = 7;
    const r = () => (s = s * 16807 % 2147483647) / 2147483647;
    for (let i = 0; i < 90; i++) {
      const x = r() * 240, y = r() * 240, a = r() * 6.28, l = 3 + r() * 9;
      d += `M${x.toFixed(1)} ${y.toFixed(1)}q${(Math.cos(a) * l * 0.5 + r() * 2).toFixed(1)} ${(Math.sin(a) * l * 0.5).toFixed(1)} ${(Math.cos(a) * l).toFixed(1)} ${(Math.sin(a) * l).toFixed(1)}`;
    }
    return uri(`<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240"><path d="${d}" fill="none" stroke="${c}" stroke-width=".7" stroke-linecap="round"/></svg>`);
  }
  const thread = (c) => uri(`<svg xmlns="http://www.w3.org/2000/svg" width="180" height="22"><path d="M0 11C22 2 40 2 60 11S98 20 120 11 158 2 180 11" fill="none" stroke="${c}" stroke-width="3.4" stroke-dasharray="13 8" stroke-linecap="round"/></svg>`);
  LK.LATIN.craft = ["Caprasimo", "400", "Nunito Sans", "400;600;700"];
  LK.WIDE.craft = 0.66;
  LOOKS.craft = {
    name: "Craft",
    since: "2026-12-25",
    mode: "light",
    br: "16px",
    r: "26px",
    colours: (t, hue) => {
      const [h, s] = hueOf(hue), dark = contrast(t.bg, "#ffffff") > 8, bg = dark ? hsl(h, 24, 13) : hsl(34, 38, 80), bg2 = dark ? hsl(h, 22, 20) : hsl(36, 44, 88), ink = dark ? "#f6efe2" : hsl(24, 34, 12), v = Math.min(Math.max(s, 44), 66), felt = readable(h, v, 36, -1.5, "#fff8ea", 5.6);
      pal(t, { bg, bg2, ink, mute: mix(ink, bg, 0.2), solid: felt, on: "#fff8ea", accent: readable(h, v, dark ? 70 : 36, dark ? 2 : -1.5, dark ? bg2 : bg, 5) });
      t.pop = h >= 20 && h <= 70 ? hsl(168, 42, 36) : hsl(38, 86, 60);
      t.popink = inkOn(t.pop);
      t.btn = felt;
      t.btnink = "#fff8ea";
    },
    page: (c) => `<section class="hero"><div class="wrap cr${c.pics.hero ? "" : " nopic"}"><div>${heroText(c)}</div>${c.pics.hero ? `<figure class="patch">${img(c.pics.hero, c.brand, "", true)}</figure>` : ""}</div></section>
 <i class="thread" aria-hidden="true"></i>
 ${offer(c, `<ul class="tags n${Math.min(c.offers.length, 9)}">${c.offers.map((o, i) => `<li style="--t:${[-1.6, 1.1, -0.7, 1.8][i % 4]}deg">${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : ""}<h3>${esc(o.title)}</h3>${words(o)}${price(c, o)}</li>`).join("")}</ul>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec felt"><div class="wrap felt-g${c.pics.story ? "" : " solo"}">${c.pics.story ? `<figure class="patch rv">${img(c.pics.story, c.brand)}</figure>` : ""}<div><h2 class="display">${esc(c.storyTitle)}</h2><p class="lead">${esc(c.story)}</p>${reasons(c)}</div></div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`,
    css: (t) => `body{background:${fibres(mix(t.bg, t.ink, 0.24))} var(--bg)}.nav{background:${fibres(mix(t.bg, t.ink, 0.24))} var(--bg)}
.display{letter-spacing:-.015em}
.btn{outline:2px dashed ${mix(t.on, t.solid, 0.3)};outline-offset:-8px;min-height:58px;padding:0 30px;box-shadow:0 3px 0 ${mix(t.solid, "#000000", 0.35)}}.btn:active{transform:translateY(3px);box-shadow:none}.btn:focus-visible{outline:3px solid var(--accent);outline-offset:3px}
.nav-cta{min-height:46px;padding:0 22px;outline-offset:-6px;box-shadow:none}.btn.alt{background:var(--bg2);color:var(--ink);outline-color:${mix(t.bg2, t.ink, 0.42)};box-shadow:0 3px 0 ${mix(t.bg2, t.ink, 0.3)}}
.hero{padding:clamp(24px,4vw,60px) 0 clamp(44px,6vw,84px)}.cr{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(30px,5vw,84px);align-items:center}.cr.nopic{grid-template-columns:1fr;max-width:980px}
.hero h1{font-size:clamp(46px,6.8vw,104px);line-height:.98;margin-bottom:24px;color:var(--accent)}.hero h1.long{font-size:clamp(40px,5.2vw,76px)}.hero .lead{margin-bottom:34px}.kick{font-weight:700;margin-bottom:18px}
.patch{position:relative;border-radius:38px;padding:16px;background:var(--pop);box-shadow:0 4px 0 ${mix(t.pop, "#000000", 0.3)};transform:rotate(1.2deg)}.patch img{width:100%;aspect-ratio:1/1.04;object-fit:cover;border-radius:24px}
.patch::after{content:"";position:absolute;inset:6px;border:2.5px dashed ${mix(t.pop, t.popink, 0.55)};border-radius:32px;pointer-events:none}
.thread{display:block;height:22px;background:${thread(t.accent)} center/180px 22px repeat-x}
.tags{display:grid;grid-template-columns:repeat(4,1fr);gap:30px clamp(14px,2vw,28px);background:linear-gradient(${t.accent},${t.accent}) 0 10px/100% 3px no-repeat;padding-top:34px}.tags.n3,.tags.n5,.tags.n6,.tags.n9{grid-template-columns:repeat(3,1fr)}.tags.n2{grid-template-columns:1fr 1fr}.tags.n5,.tags.n6,.tags.n7,.tags.n8,.tags.n9{background-size:100% 3px}
.tags li{position:relative;background:var(--bg2);border-radius:26px 26px 14px 14px;padding:46px 18px 22px;transform:rotate(var(--t));transform-origin:50% -24px;transition:transform .5s cubic-bezier(.3,1.6,.5,1);box-shadow:0 3px 0 ${mix(t.bg2, t.ink, 0.22)}}.tags li:hover{transform:rotate(calc(var(--t)*-1))}
.tags li::before{content:"";position:absolute;top:16px;left:50%;width:16px;height:16px;margin-left:-8px;border-radius:50%;background:var(--bg);box-shadow:inset 0 2px 3px rgba(0,0,0,.45),0 0 0 4px ${mix(t.bg2, t.pop, 0.75)}}
.tags li::after{content:"";position:absolute;top:-24px;left:50%;width:3px;height:44px;margin-left:-1.5px;background:var(--accent);border-radius:2px}
.tags .pic{aspect-ratio:1;border-radius:16px;margin-bottom:16px}.tags h3{font-size:24px;line-height:1.12}.tags p{color:var(--mute);margin-top:6px}.tags .price{display:inline-block;margin-top:14px;font:var(--dw) 25px/1.1 var(--display);color:var(--accent)}.tags .price.ask{font:600 16px/1.3 var(--body);color:var(--mute)}
.felt{background:${fibres(mix(t.solid, "#ffffff", 0.16))} var(--solid);color:var(--on);--line:${mix(t.solid, t.on, 0.4)}}.felt .lead{color:${mix(t.on, t.solid, 0.08)};font-size:clamp(18px,1.7vw,22px)}.felt-g{display:grid;grid-template-columns:.9fr 1.1fr;gap:clamp(30px,6vw,96px);align-items:center}.felt-g.solo{grid-template-columns:1fr;max-width:840px}.felt .patch{transform:rotate(-1.4deg)}
.why li{padding:13px 0;border-top:2.5px dashed ${mix(t.solid, t.on, 0.45)};font-weight:600}.why{gap:0}
.shot-g>div{border:9px solid var(--bg2);border-radius:26px}.spots li{background:var(--bg2);border-radius:22px;padding:26px;outline:2px dashed ${mix(t.bg2, t.ink, 0.36)};outline-offset:-9px}
.band{text-align:center}.band .wrap{border:3px dashed var(--accent);border-radius:40px;padding:clamp(34px,6vw,84px) clamp(20px,4vw,60px)}.band h2{font-size:clamp(42px,7vw,100px);line-height:.98;margin-bottom:18px;color:var(--accent)}.band .lead{margin-inline:auto}.band .cta,.band .facts{justify-content:center}.band .cta{margin-top:26px}
@media (max-width:820px){.cr,.felt-g{grid-template-columns:1fr}.tags,.tags.n3,.tags.n5,.tags.n6,.tags.n9,.tags.n2{grid-template-columns:1fr 1fr;gap:30px 12px}.tags li{padding:42px 12px 18px}.tags h3{font-size:20px}.tags p{font-size:15px}.tags.n3 li:last-child,.tags.n5 li:last-child,.tags.n9 li:last-child{grid-column:1/-1}.tags.n3 li:last-child .pic,.tags.n5 li:last-child .pic,.tags.n9 li:last-child .pic{aspect-ratio:2/1}}`
  };
  const burst = (n) => `polygon(${Array.from({ length: n * 2 }, (_, i) => {
    const a = Math.PI * i / n, r = i % 2 ? 39 : 50;
    return (50 + r * Math.sin(a)).toFixed(1) + "% " + (50 - r * Math.cos(a)).toFixed(1) + "%";
  }).join(",")})`;
  LK.LATIN.riot = ["Dela Gothic One", "400", "Familjen Grotesk", "400;500;700"];
  LK.WIDE.riot = 0.86;
  const strips = (t) => {
    const w = String(t).split(/\s+/).filter(Boolean), out = [];
    w.forEach((x) => {
      const l = out[out.length - 1];
      if (l && (l + " " + x).length <= 9) out[out.length - 1] = l + " " + x;
      else out.push(x);
    });
    return out.map((x) => `<span>${esc(x)}</span>`).join(" ");
  };
  LOOKS.riot = {
    name: "Riot",
    since: "2026-12-25",
    mode: "light",
    br: "0",
    r: "0",
    colours: (t, hue) => {
      const [h] = hueOf(hue), grey = hueOf(hue)[1] < 12, k = "#0e0d10", main = grey ? hsl(326, 94, 68) : readable(h, 94, 60, 1, k, 6.6), warm = !grey && h >= 38 && h <= 170;
      pal(t, { bg: main, bg2: "#ffffff", ink: k, mute: "#1c1a20", solid: k, on: "#ffffff", accent: k, line: k });
      t.pop = warm ? hsl(326, 94, 72) : hsl(74, 98, 56);
      t.popink = k;
      t.btn = k;
      t.btnink = "#ffffff";
    },
    page: (c) => {
      const run = [.../* @__PURE__ */ new Set([c.brand, ...c.offers.map((o) => o.title)])].slice(0, 6), half = [];
      while (half.join("").length + half.length * 4 < 110) half.push(...run);
      const tape = half.map((w) => `<span>${esc(w)}</span>`).join("");
      return `<section class="hero"><div class="wrap rt${c.pics.hero ? "" : " nopic"}"><h1 class="display${c.headline.length > 40 ? " long" : ""}">${strips(c.headline)}</h1>${c.pics.hero ? `<figure class="cut">${img(c.pics.hero, c.brand, "", true)}</figure>` : ""}<div class="rt-s">${c.eyebrow ? `<p class="kick">${esc(c.eyebrow)}</p>` : ""}${c.lead ? `<p class="lead">${esc(c.lead)}</p>` : ""}<div class="cta">${btn(c.main)}${c.offers.length ? btn({ href: "#offer", text: c.offerWord }, "alt") : ""}</div></div></div></section>
 <div class="tapes" aria-hidden="true"><div class="tape"><div>${tape}${tape}</div></div></div>
 ${offer(c, `<ul class="stick n${Math.min(c.offers.length, 9)}">${c.offers.map((o, i) => `<li style="--t:${[-1.8, 1.4, -0.9, 2.1, -1.3][i % 5]}deg">${o.pic ? `<div class="pic">${img(o.pic, o.title)}</div>` : ""}<div class="st-t"><h3>${esc(o.title)}</h3>${words(o)}</div>${price(c, o)}</li>`).join("")}</ul>`)}
 ${c.story || c.reasons.length ? `<section id="story" class="sec loud"><div class="wrap loud-g${c.pics.story ? "" : " solo"}"><div><h2 class="display">${esc(c.storyTitle)}</h2><p class="lead">${esc(c.story)}</p>${reasons(c)}</div>${c.pics.story ? `<figure class="cut">${img(c.pics.story, c.brand)}</figure>` : ""}</div></section>` : ""}
 ${gallery(c)}${places(c)}${contact(c)}`;
    },
    css: (t) => `body{overflow-x:clip}.latin .display,.latin .brand,.latin .sec h3{letter-spacing:-.045em}.nav{border-bottom:3px solid var(--ink)}
.btn{border:3px solid var(--ink);box-shadow:6px 6px 0 var(--pop);transition:transform .15s,box-shadow .15s}.btn:hover{transform:translate(3px,3px);box-shadow:3px 3px 0 var(--pop);filter:none}.btn:active{transform:translate(6px,6px);box-shadow:none}.btn.alt{background:#fff;color:var(--ink);box-shadow:6px 6px 0 var(--ink)}.nav-cta{box-shadow:none;min-height:44px}
.hero{padding:clamp(24px,4vw,56px) 0 clamp(56px,8vw,120px)}.rt{display:grid;grid-template-columns:1.25fr 1fr;grid-template-rows:auto 1fr;gap:clamp(24px,3vw,44px) clamp(24px,4vw,64px)}.rt.nopic{grid-template-columns:1fr}
.hero h1{font-size:clamp(42px,6.6vw,104px);line-height:1;display:flex;flex-wrap:wrap;gap:0 .12em;align-content:start}.hero h1.long{font-size:clamp(34px,4.8vw,72px)}
.hero h1 span{padding:.13em .22em .19em;background:var(--ink);color:#fff;transform:rotate(-1.8deg);margin-bottom:.04em}.hero h1 span:nth-child(3n+2){background:#fff;color:var(--ink);transform:rotate(1.4deg)}.hero h1 span:nth-child(3n){background:var(--pop);color:var(--popink);transform:rotate(-.7deg)}
.cut{position:relative;grid-row:1/3;grid-column:2;align-self:start;border:3px solid var(--ink);background:#fff;padding:12px;transform:rotate(1.8deg);box-shadow:12px 12px 0 var(--ink)}.cut img{width:100%;aspect-ratio:4/5;object-fit:cover}.cut::after,.stick .pic::after{content:"";position:absolute;inset:12px;background:radial-gradient(${t.ink} 24%,transparent 27%) 0 0/6px 6px;mix-blend-mode:soft-light;opacity:.55;pointer-events:none}
.kick{font-weight:700;font-size:20px;margin-bottom:12px}.rt-s .cta{gap:18px}.rt-s .lead{color:var(--ink);font-weight:500;margin-bottom:28px;font-size:clamp(19px,1.8vw,24px)}
.tapes{overflow:hidden;padding:26px 0;margin:-26px 0}.tape{background:var(--pop);color:var(--popink);border-block:3px solid var(--ink);transform:rotate(-1.6deg) scale(1.03)}.tape>div{display:flex;width:max-content;animation:kc-tape 38s linear infinite}.tape span{font:var(--dw) 26px/1 var(--display);padding:16px 26px;white-space:nowrap}@keyframes kc-tape{to{transform:translateX(-50%)}}[dir=rtl] .tape>div{animation-name:kc-tape-r}@keyframes kc-tape-r{to{transform:translateX(50%)}}
.sec h2{line-height:1}
.stick{display:grid;grid-template-columns:repeat(4,1fr);gap:clamp(20px,2.6vw,38px)}.stick.n3,.stick.n5,.stick.n6,.stick.n9{grid-template-columns:repeat(3,1fr)}.stick.n2{grid-template-columns:1fr 1fr}
.stick li{position:relative;background:#fff;border:3px solid var(--ink);padding:12px;transform:rotate(var(--t));transition:transform .25s}.stick li:hover{transform:none;z-index:2}.stick .pic{position:relative;overflow:visible;aspect-ratio:1}.stick .pic::after{inset:0}.st-t{padding:16px 6px 8px}.stick h3{font-size:24px;line-height:1.05;margin-bottom:8px}
.stick .price{display:grid;place-items:center;position:absolute;top:-20px;inset-inline-end:-18px;min-width:96px;aspect-ratio:1;padding:12px;background:var(--pop);color:var(--popink);clip-path:${burst(14)};font:var(--dw) 19px/1 var(--display);transform:rotate(9deg)}.stick .price.ask{position:static;clip-path:none;transform:none;background:none;aspect-ratio:auto;display:block;padding:0 6px 10px;font:700 16px/1.3 var(--body)}.stick li:not(:has(.pic)){padding-top:30px;min-height:170px}
.loud{background:var(--ink);color:#fff}.loud .lead{color:#fff;font-size:clamp(19px,1.9vw,25px)}.loud h2{color:var(--pop)}.loud .cut{grid-row:auto;border-color:#fff;box-shadow:12px 12px 0 var(--pop)}.loud-g{display:grid;grid-template-columns:1.3fr .8fr;gap:clamp(30px,6vw,96px);align-items:center}.loud-g.solo{grid-template-columns:1fr;max-width:900px}
.why{gap:10px}.why li{justify-self:start;background:#fff;color:${t.ink};font-weight:700;padding:10px 14px}.why li:nth-child(2n){background:${t.bg};transform:rotate(-.8deg)}.why li:nth-child(3n){background:var(--pop)}
.shot-g>div{border:3px solid var(--ink)}.spots li{background:#fff;border:3px solid var(--ink);padding:24px}
.band{background:var(--pop);color:var(--popink);border-top:3px solid var(--ink)}.band h2{font-size:clamp(46px,8.6vw,132px);line-height:.98;margin-bottom:22px}.band .lead,.band .facts{font-weight:500;color:var(--popink)}.band .btn{box-shadow:6px 6px 0 ${t.bg}}.band .btn.alt{box-shadow:6px 6px 0 var(--ink)}.band .cta{margin-top:30px;gap:18px}.foot{background:var(--ink);color:#fff}
@media (max-width:820px){.rt,.loud-g{grid-template-columns:1fr;grid-template-rows:none}.cut{grid-column:auto;grid-row:auto;margin-inline-end:12px}.stick,.stick.n3,.stick.n5,.stick.n6,.stick.n9,.stick.n2{grid-template-columns:1fr 1fr;gap:26px 14px}.stick li{padding:8px}.stick h3{font-size:19px}.stick p{font-size:15px}.stick .price{min-width:78px;font-size:16px;top:-16px;inset-inline-end:-8px}.stick.n3 li:last-child,.stick.n5 li:last-child,.stick.n9 li:last-child{grid-column:1/-1}.stick.n3 li:last-child .pic,.stick.n5 li:last-child .pic,.stick.n9 li:last-child .pic{aspect-ratio:2/1}.tape span{font-size:21px;padding:13px 18px}}`
  };
})();
