(function() {
  "use strict";
  if (window.kcSiteStarter) return;
  const html = `<!doctype html>
<html lang="en" data-theme="noir">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>Your Brand \xB7 Made with care</title>
<meta name="description" content="One line about what you do and who it is for.">
<meta property="og:title" content="Your Brand">
<meta property="og:description" content="One line about what you do and who it is for.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=Poppins:wght@500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="style.css">
</head>
<body>
<header class="nav" data-nav>
  <a class="brand" href="#top">Your Brand</a>
  <nav class="links" data-menu>
    <a href="#offer">What we do</a>
    <a href="#story">Our story</a>
    <a href="#gallery">Gallery</a>
    <a href="#contact">Contact</a>
  </nav>
  <div class="nav-actions">
    <button class="theme-toggle" type="button" aria-label="Day or night colours" data-theme-toggle>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4"/></g><path class="moon" d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" style="display:none"/></svg>
    </button>
    <a class="btn btn-glass nav-cta" href="#contact">Get in touch</a>
  </div>
  <button class="burger" type="button" aria-label="Open menu" data-burger><span></span><span></span></button>
</header>

<main id="top">
  <section class="hero">
    <div class="aurora" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="grain" aria-hidden="true"></div>
    <div class="hero-in">
      <p class="eyebrow reveal">Est. 2026 \xB7 Your city</p>
      <h1 class="display split">Crafted for people who notice the details</h1>
      <p class="lead reveal">One or two sentences that say what you offer, who it is for, and why it feels different.</p>
      <div class="cta reveal">
        <a class="btn btn-solid" href="#contact">Book now</a>
        <a class="btn btn-glass" href="#offer">See what we do</a>
      </div>
    </div>
    <a class="scroll-cue" href="#offer" aria-label="Scroll down"><span></span></a>
  </section>

  <div class="marquee" aria-hidden="true"><div class="track">
    <span>Quality</span><span>Made by hand</span><span>Local</span><span>Open daily</span><span>Fair prices</span>
    <span>Quality</span><span>Made by hand</span><span>Local</span><span>Open daily</span><span>Fair prices</span>
  </div></div>

  <section id="offer" class="section">
    <div class="head reveal">
      <p class="eyebrow">What we do</p>
      <h2 class="title">Three things we do best</h2>
    </div>
    <div class="cards">
      <article class="card glow reveal"><span class="num">01</span><h3>First offer</h3><p>A short, honest line about this service or product.</p><b class="price">Price on request</b></article>
      <article class="card glow reveal"><span class="num">02</span><h3>Second offer</h3><p>A short, honest line about this service or product.</p><b class="price">Price on request</b></article>
      <article class="card glow reveal"><span class="num">03</span><h3>Third offer</h3><p>A short, honest line about this service or product.</p><b class="price">Price on request</b></article>
    </div>
  </section>

  <section id="story" class="section split-row">
    <figure class="media reveal"><div class="ph" role="img" aria-label="Photo"></div></figure>
    <div class="copy reveal">
      <p class="eyebrow">Our story</p>
      <h2 class="title">Why we started</h2>
      <p>Tell the real story in two or three short sentences. People buy from people.</p>
      <ul class="ticks"><li>One real reason to choose you</li><li>Another real reason</li><li>A third real reason</li></ul>
    </div>
  </section>

  <section id="gallery" class="section">
    <div class="head reveal"><p class="eyebrow">Gallery</p><h2 class="title">A closer look</h2></div>
    <div class="gallery">
      <div class="ph tall reveal" role="img" aria-label="Photo"></div>
      <div class="ph reveal" role="img" aria-label="Photo"></div>
      <div class="ph reveal" role="img" aria-label="Photo"></div>
      <div class="ph wide reveal" role="img" aria-label="Photo"></div>
    </div>
  </section>

  <section id="contact" class="section band reveal">
    <h2 class="display sm">Ready when you are</h2>
    <p class="lead">Message us and we usually reply the same day.</p>
    <div class="cta">
      <a class="btn btn-solid" href="https://wa.me/" target="_blank" rel="noopener">Message on WhatsApp</a>
      <a class="btn btn-glass" href="mailto:hello@example.com">Send an email</a>
    </div>
  </section>
</main>

<footer class="foot"><span>\xA9 <span data-year></span> Your Brand</span><span>Your address \xB7 Opening hours</span></footer>
<script src="app.js"><\/script>
</body>
</html>
`;
  const css = `/* KC Motion: themes are plain colour tokens, so one line changes the whole mood. */
:root{--r:22px;--ease:cubic-bezier(.2,.7,.1,1);--display:"Fraunces",Georgia,serif;--body:"Inter",system-ui,-apple-system,sans-serif;--accent-font:"Poppins",system-ui,sans-serif}
[data-theme="noir"]{color-scheme:dark;--bg:#0d0e11;--bg2:#15171c;--ink:#f1ece2;--mute:#a39d92;--line:rgba(255,255,255,.10);--accent:#c9a35c;--accent2:#ead4a2;--glass:rgba(255,255,255,.06);--a1:#c9a35c;--a2:#5b4a8a;--a3:#1f5d63}
[data-theme="ivory"]{color-scheme:light;--bg:#f6f3ec;--bg2:#ece7dc;--ink:#18181b;--mute:#6b665d;--line:rgba(0,0,0,.10);--accent:#18181b;--accent2:#8a6a30;--glass:rgba(255,255,255,.55);--a1:#e8c98f;--a2:#c7b8e8;--a3:#a9d6cf}
[data-theme="ocean"]{color-scheme:dark;--bg:#06141c;--bg2:#0b1f2a;--ink:#e8f4f6;--mute:#93aab3;--line:rgba(255,255,255,.10);--accent:#5fd4c4;--accent2:#b8f2ea;--glass:rgba(255,255,255,.06);--a1:#1e8a8a;--a2:#2b4fa8;--a3:#5fd4c4}
[data-theme="dark"]{--bg:#0a0a0a;--bg2:#151515;--ink:#f5f5f5;--mute:#9a9a9a;--line:rgba(255,255,255,.08);--accent:#00d9ff;--accent2:#00f4ff;--glass:rgba(255,255,255,.04);--a1:#00d9ff;--a2:#8b5cf6;--a3:#ec4899}
*{box-sizing:border-box}
html{scroll-behavior:smooth;-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:400 16px/1.6 var(--body);-webkit-font-smoothing:antialiased;overflow-x:hidden}
a{color:inherit;text-decoration:none}
img,video{max-width:100%;display:block}
.eyebrow{font:600 12px/1 var(--body);letter-spacing:.18em;text-transform:uppercase;color:var(--accent);margin:0 0 18px}
/* Spaced capitals suit Latin letters only: spacing breaks joined scripts such as Hindi or Arabic. */
html:not([lang|="en"]) *{letter-spacing:normal!important}
html:not([lang|="en"]) .eyebrow{line-height:1.4}
/* words over a photo: a full, deeper veil, and the small line in the text colour */
.hero.has-img::after{height:100%;background:linear-gradient(transparent -45%,var(--bg) 88%)}
.hero.has-img .eyebrow{line-height:1.6;color:var(--ink)}.hero.has-img .lead{color:var(--ink)}
.display{font:400 clamp(44px,8.4vw,112px)/.98 var(--display);letter-spacing:-.03em;margin:0 0 22px;text-wrap:balance}
.display.sm{font-size:clamp(36px,5.6vw,72px)}
.title{font:400 clamp(32px,4.4vw,56px)/1.05 var(--display);letter-spacing:-.02em;margin:0;text-wrap:balance}
.lead{font-size:clamp(17px,1.6vw,20px);color:var(--mute);max-width:560px;margin:0 0 34px}

/* Navigation: a glass pill that firms up once you scroll. */
.nav{position:fixed;inset:14px 14px auto;z-index:50;display:flex;align-items:center;gap:20px;padding:10px 12px 10px 22px;border:1px solid var(--line);border-radius:999px;background:color-mix(in srgb,var(--bg) 40%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.3);backdrop-filter:blur(18px) saturate(1.3);transition:background .4s var(--ease),transform .5s var(--ease);max-width:1180px;margin:0 auto}
.nav.solid{background:color-mix(in srgb,var(--bg) 82%,transparent)}
.nav.hide{transform:translateY(-130%)}
.brand{font:600 19px/1 var(--display);letter-spacing:-.01em;margin-right:auto}
.links{display:flex;gap:26px;font-size:14px;color:var(--mute)}
.links a{transition:color .25s}.links a:hover{color:var(--ink)}
.nav-actions{display:flex;align-items:center;gap:14px}
.theme-toggle{width:38px;height:38px;border:1px solid var(--line);border-radius:50%;background:var(--glass);color:var(--ink);display:flex;align-items:center;justify-content:center;cursor:pointer;transition:background .3s,border-color .3s;padding:0}
.theme-toggle:hover{background:var(--glass);border-color:var(--accent)}
.theme-toggle svg{width:18px;height:18px}

.burger{display:none;width:44px;height:44px;border:0;border-radius:50%;background:var(--glass);color:var(--ink);position:relative}
.burger span{position:absolute;left:12px;right:12px;height:1.5px;background:currentColor;transition:transform .35s var(--ease)}
.burger span:first-child{top:17px}.burger span:last-child{top:24px}
.menu-open .burger span:first-child{transform:translateY(3.5px) rotate(45deg)}
.menu-open .burger span:last-child{transform:translateY(-3.5px) rotate(-45deg)}

/* Buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:0 26px;border-radius:999px;font:600 15px/1 var(--accent-font);transition:transform .35s var(--ease),box-shadow .35s,background .3s;will-change:transform;position:relative;overflow:hidden;cursor:pointer}
.btn::before{content:'';position:absolute;inset:0;background:rgba(255,255,255,.1);transform:translateX(-100%);transition:transform .4s var(--ease)}
.btn:hover::before{transform:translateX(0)}
@media (hover:hover){.btn:hover{transform:scale(1.03)}}
.btn:active{transform:scale(.96)}
.btn-solid{background:var(--accent);color:var(--bg);box-shadow:0 10px 40px -10px var(--accent);font-weight:700}
.btn-solid:hover{box-shadow:0 16px 50px -8px var(--accent);background:var(--accent2)}
.btn-glass{border:1px solid var(--line);background:var(--glass);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.btn-glass:hover{border-color:var(--accent);background:color-mix(in srgb,var(--glass) 60%,var(--accent))}
.nav-cta{height:44px;padding:0 18px;font-size:14px}

/* Hero: drifting colour light, fine grain, words rising one by one. */
.hero{position:relative;min-height:100svh;display:grid;place-items:end start;padding:140px 6vw 12vh;overflow:hidden;isolation:isolate}
.hero video,.hero .hero-img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;z-index:-3;opacity:.55}
.aurora{position:absolute;inset:-20%;z-index:-2;filter:blur(70px) saturate(1.2);opacity:.75}
.aurora i{position:absolute;width:52vmax;height:52vmax;border-radius:50%;mix-blend-mode:screen;animation:drift 22s var(--ease) infinite alternate}
.aurora i:nth-child(1){background:radial-gradient(circle,var(--a1),transparent 62%);left:-6%;top:6%}
.aurora i:nth-child(2){background:radial-gradient(circle,var(--a2),transparent 62%);right:-10%;top:-12%;animation-duration:28s}
.aurora i:nth-child(3){background:radial-gradient(circle,var(--a3),transparent 62%);left:30%;bottom:-30%;animation-duration:34s}
[data-theme="ivory"] .aurora i{mix-blend-mode:multiply}
@keyframes drift{to{transform:translate3d(8vw,6vh,0) scale(1.15)}}
.hero::after{content:"";position:absolute;inset:auto 0 0;height:40%;background:linear-gradient(transparent,var(--bg));z-index:-1}
.grain{position:absolute;inset:0;z-index:-1;opacity:.08;pointer-events:none;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence baseFrequency='.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.hero-in{max-width:1100px}
.split .w{display:inline-block;overflow:hidden;vertical-align:bottom;padding-bottom:.06em}
.split .w>span{display:inline-block;transform:translateY(105%);transition:transform 1.1s var(--ease)}
.split.in .w>span{transform:none}
.cta{display:flex;flex-wrap:wrap;gap:12px}
.scroll-cue{position:absolute;right:6vw;bottom:5vh;width:28px;height:46px;border:1px solid var(--line);border-radius:999px}
.scroll-cue span{position:absolute;left:50%;top:9px;width:3px;height:8px;margin-left:-1.5px;border-radius:3px;background:var(--ink);animation:cue 2s infinite}
@keyframes cue{60%{transform:translateY(14px);opacity:0}}

/* Moving word strip */
.marquee{border-block:1px solid var(--line);overflow:hidden;padding:22px 0;background:var(--bg2)}
.track{display:flex;gap:56px;width:max-content;animation:slide 30s linear infinite;font:400 clamp(22px,3vw,34px)/1 var(--display);color:var(--mute)}
.track span::after{content:"\u2726";margin-left:56px;color:var(--accent);font-size:.6em;vertical-align:middle}
@keyframes slide{to{transform:translateX(-50%)}}

/* Sections */
.section{padding:clamp(80px,12vw,150px) 6vw;max-width:1280px;margin:0 auto}
.head{margin-bottom:48px}
.cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px}
.card{position:relative;padding:32px 28px;border:1px solid var(--line);border-radius:var(--r);background:var(--bg2);overflow:hidden;transition:transform .5s var(--ease),border-color .4s}
.card:hover{transform:translateY(-6px);border-color:color-mix(in srgb,var(--accent) 45%,transparent)}
.card h3{font:400 28px/1.1 var(--display);margin:42px 0 10px}
.card p{color:var(--mute);margin:0 0 22px}
.num{font:600 12px/1 var(--body);letter-spacing:.14em;color:var(--accent)}
.price{font-weight:600}
.glow::before{content:"";position:absolute;inset:0;background:radial-gradient(380px circle at var(--mx,50%) var(--my,0%),color-mix(in srgb,var(--accent) 18%,transparent),transparent 60%);opacity:0;transition:opacity .4s;pointer-events:none}
.glow:hover::before{opacity:1}
.split-row{display:grid;grid-template-columns:1.1fr 1fr;gap:clamp(32px,6vw,90px);align-items:center}
.copy p{color:var(--mute);font-size:18px}
.ticks{list-style:none;padding:0;margin:26px 0 0;display:grid;gap:12px}
.ticks li{padding-left:30px;position:relative}
.ticks li::before{content:"";position:absolute;left:0;top:.55em;width:14px;height:1.5px;background:var(--accent)}
.media{margin:0}
.ph{border-radius:var(--r);background:linear-gradient(135deg,var(--a1),var(--a2) 55%,var(--a3));background-size:cover;background-position:center;aspect-ratio:4/5;position:relative;overflow:hidden}
.ph::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 55%,rgba(0,0,0,.25))}
.gallery{display:grid;grid-template-columns:repeat(3,1fr);grid-auto-rows:220px;gap:14px}
.gallery .ph{aspect-ratio:auto;height:100%}
.gallery .tall{grid-row:span 2}.gallery .wide{grid-column:span 2}
.gallery .solo{grid-column:1/-1;grid-row:span 2}
.band{text-align:center;border:1px solid var(--line);border-radius:calc(var(--r)*1.6);background:radial-gradient(120% 140% at 50% 0%,color-mix(in srgb,var(--accent) 16%,var(--bg2)),var(--bg2));margin:0 6vw 90px;max-width:none}
.band .lead{margin-inline:auto}.band .cta{justify-content:center}
.foot{display:flex;justify-content:space-between;flex-wrap:wrap;gap:12px;padding:30px 6vw 40px;border-top:1px solid var(--line);color:var(--mute);font-size:14px}

/* Layouts */
.btn-sm{height:44px;padding:0 18px;font-size:14px}
.menu{display:grid;grid-template-columns:1fr 1fr;gap:6px 64px}
.mrow{display:flex;align-items:baseline;gap:14px;padding:20px 0;border-bottom:1px solid var(--line)}
.mrow h3{font:400 24px/1.2 var(--display);margin:0}.mrow p{margin:6px 0 0;color:var(--mute);font-size:15px}
.mname{flex:0 1 auto;min-width:0}.dots{flex:1;min-width:24px;border-bottom:1px dotted color-mix(in srgb,var(--ink) 35%,transparent);transform:translateY(-6px)}
.mrow .price{flex:none;font:600 18px/1 var(--body);color:var(--accent)}
.plist{display:grid;gap:12px}
.prow{position:relative;display:flex;align-items:center;justify-content:space-between;gap:20px;padding:24px 26px;border:1px solid var(--line);border-radius:var(--r);background:var(--bg2);overflow:hidden}
.prow h3{font:400 26px/1.15 var(--display);margin:0}.prow p{margin:6px 0 0;color:var(--mute)}
.pend{display:flex;align-items:center;gap:18px;flex:none}.pend .price{font-size:18px}
.prods{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:18px}
.prod{position:relative;display:flex;flex-direction:column;gap:12px;padding:12px 12px 18px;border:1px solid var(--line);border-radius:var(--r);background:var(--bg2);overflow:hidden}
.prod .ph{aspect-ratio:1/1;border-radius:calc(var(--r) - 8px)}
.pinfo{display:flex;justify-content:space-between;align-items:baseline;gap:10px;padding:4px 8px 0}.pinfo .price{text-align:end;max-width:45%}
.prod h3{font:400 22px/1.2 var(--display);margin:0}.prod p{margin:0 8px;color:var(--mute);font-size:15px}
.prod .btn{margin:auto 8px 0}
.index{list-style:none;margin:0;padding:0;border-top:1px solid var(--line)}
.irow{display:grid;grid-template-columns:64px 1fr auto;align-items:baseline;gap:20px;padding:30px 0;border-bottom:1px solid var(--line);transition:padding .5s var(--ease)}
.irow:hover{padding-left:14px}
.irow h3{font:400 clamp(34px,5vw,64px)/1 var(--display);margin:0;letter-spacing:-.02em}.irow p{margin:10px 0 0;color:var(--mute)}
.hero.has-img .aurora{opacity:.35}
.hero .hero-img{animation:kenburns 24s var(--ease) infinite alternate}
@keyframes kenburns{to{transform:scale(1.08)}}

/* Scroll reveal with spring physics */
.reveal{opacity:0;transform:translateY(28px);transition:opacity 1s var(--ease),transform 1s var(--ease)}
.reveal.in{opacity:1;transform:none}

@media (max-width:820px){
  .links,.nav-cta{display:none}.burger{display:block}
  .menu-open .links{display:flex;position:fixed;top:76px;left:14px;right:14px;flex-direction:column;gap:6px;padding:14px;border:1px solid var(--line);border-radius:24px;background:var(--bg2);font-size:20px}
  .menu-open .links a{padding:12px 10px;color:var(--ink)}
  .split-row{grid-template-columns:1fr}
  .gallery{grid-template-columns:1fr 1fr;grid-auto-rows:160px}
  .menu{grid-template-columns:1fr;gap:0}
  .prow{flex-direction:column;align-items:flex-start}.pend{width:100%;justify-content:space-between}
  .irow{grid-template-columns:44px 1fr}.irow .price{grid-column:2}
  .hero{padding-bottom:16vh}
}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{animation:none!important;transition:none!important}
  .reveal,.split .w>span{opacity:1;transform:none}
}
`;
  const js = `/* KC Motion: soft reveals, day and night, respects reduce motion. */
(function(){
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-year]").forEach(function(e){ e.textContent=new Date().getFullYear(); });

/* Day and night: the page always opens in its own design. The button switches to the other one, and only a tap is remembered. */
var themeToggle=document.querySelector("[data-theme-toggle]"), root=document.documentElement, own=root.getAttribute("data-theme")||"noir", other=own==="ivory"?"noir":"ivory";
function kept(v){ try{ if(v===undefined) return localStorage.getItem("kcDayNight"); localStorage.setItem("kcDayNight",v); }catch(e){} return null; }
function theme(t){ root.setAttribute("data-theme",t); if(!themeToggle) return; var sun=themeToggle.querySelector(".sun"), moon=themeToggle.querySelector(".moon"); if(sun) sun.style.display=t==="ivory"?"none":""; if(moon) moon.style.display=t==="ivory"?"":"none"; }
if(themeToggle){
  theme(kept()==="other"?other:own);
  themeToggle.addEventListener("click",function(){ var t=root.getAttribute("data-theme")===own?other:own; theme(t); kept(t===own?"own":"other"); });
}

/* Headline words rise one after another. */
document.querySelectorAll(".split").forEach(function(h){
  var words=h.textContent.trim().split(/\\s+/);
  h.setAttribute("aria-label",h.textContent.trim());
  h.innerHTML=words.map(function(w,i){ return '<span class="w" aria-hidden="true"><span style="transition-delay:'+(i*70)+'ms">'+w.replace(/</g,"&lt;")+'</span></span>'; }).join(" ");
  requestAnimationFrame(function(){ setTimeout(function(){ h.classList.add("in"); },120); });
});

/* Sections fade up as they scroll into view. */
var items=document.querySelectorAll(".reveal");
if(reduce||!("IntersectionObserver" in window)){ items.forEach(function(e){ e.classList.add("in"); }); }
else{
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); },{threshold:.12,rootMargin:"99999px 0px -6% 0px"});
  items.forEach(function(e,i){ e.style.transitionDelay=(i%3)*90+"ms"; io.observe(e); });
}

/* Nav: firms up after the hero, hides while scrolling down, returns on scroll up. */
var nav=document.querySelector("[data-nav]"), last=0;
addEventListener("scroll",function(){
  var y=scrollY; if(!nav) return;
  nav.classList.toggle("solid",y>40);
  nav.classList.toggle("hide",y>last&&y>400&&!document.body.classList.contains("menu-open"));
  last=y;
},{passive:true});

/* Phone menu */
var burger=document.querySelector("[data-burger]");
if(burger){
  burger.addEventListener("click",function(){ var o=document.body.classList.toggle("menu-open"); burger.setAttribute("aria-expanded",o); });
  document.querySelectorAll("[data-menu] a").forEach(function(a){ a.addEventListener("click",function(){ document.body.classList.remove("menu-open"); }); });
}

/* Cards: a soft light follows the pointer or finger. */
document.querySelectorAll(".glow").forEach(function(c){
  c.addEventListener("pointermove",function(e){ var r=c.getBoundingClientRect(); c.style.setProperty("--mx",(e.clientX-r.left)+"px"); c.style.setProperty("--my",(e.clientY-r.top)+"px"); });
});
})();
`;
  const brief = `WEBSITE QUALITY BAR (every website you build must meet it):
- New websites start from the KC Motion starter already in the project: index.html, style.css and app.js. Keep style.css and app.js (they hold the look and the motion). Rewrite index.html with the user's real content using the same classes: .nav, .hero with .display.split headline, .marquee, .section, .cards/.card.glow, .split-row, .gallery, .band, .foot, and .reveal on blocks that should fade in. Add or remove sections to fit the business. Only edit style.css to change the theme tokens or add a few rules; never replace it with a plain stylesheet.
- Pick the theme on <html data-theme="...">: "noir" (dark, gold; luxury, restaurants, salons, events), "ivory" (light, calm; clinics, studios, portfolios, shops), "ocean" (dark, teal; tech, travel, fitness). To use brand colours, change --accent, --a1, --a2 and --a3 in that theme.
- Copy: short, specific and human. A headline of 4 to 9 words. No lorem ipsum, no "Welcome to our website", no invented reviews, ratings, awards or numbers. Write "Price on request" if you do not know a price, and say so in your summary.
- Photos: use only photos the user gave (as files in the project) on .ph blocks with style="background-image:url(file)", or an <img class="hero-img"> as the first child of .hero. Never link to image.pollinations.ai or any free image generator: visitors would see a "limit reached" picture. Without photos, keep the designed colour blocks.
- Contact: real links only. WhatsApp as https://wa.me/<number with country code>, phone as tel:, email as mailto:. Ask for details you do not have instead of inventing them.
- It must work on a phone first: test the menu, nothing wider than the screen, buttons at least 44px tall.`;
  const ASK = `You write the content for a small business website. Reply with ONLY one JSON object, no other text:
{"lang":"two-letter code of the user's language","kind":"kind of business, 1 to 4 words","theme":"noir|ivory|ocean","brand":"the business name exactly as written, or empty","eyebrow":"the trade in 2 to 4 words, then a comma and the town only if a town is written","headline":"4 to 9 words, specific and vivid, never 'Welcome to'","lead":"one or two sentences: what, who for, why different","cta":"main button text, 1 to 3 words; the button phones or writes to the business, so say call, book, order or write, never visit","offerTitle":"section title","offers":[{"title":"a product or service that is named, in their words","text":"one honest line","price":"only a price that is written, otherwise empty"}],"storyTitle":"","story":"two or three sentences","reasons":["","",""],"marquee":["4 to 6 short words or phrases"],"photos":{"hero":"precise photo description","story":"","gallery":["",""]},"contactTitle":"","contactText":"","whatsapp":"digits with country code or empty","phone":"","email":"","address":"main address or empty","hours":"opening hours or empty","since":"founding year if written, or empty","places":[{"name":"branch name","address":"","hours":""}],"seoDescription":"under 155 characters","ui":{"price":"'Price on request' in the user's language","whatsapp":"'Message on WhatsApp' in the user's language","call":"'Call' in the user's language","email":"'Send an email' in the user's language","story":"'Our story' in the user's language","contact":"'Contact' in the user's language","places":"'Where to find us' in the user's language","map":"'Open in Maps' in the user's language"}}
Rules: if a page was read, this website is for THAT business: take its name, products, history, branches and hours from the page text, never from imagination. offers are products or services that are named, one per item ("weddings and portraits" means two offers; up to 8); on a shop's page pick its best-known products, not menu categories; if none are named, return []. places only when branches are written, otherwise []. Always write a story and three short reasons from what is said. Every line must tell a customer something they can use: the first price, the days and hours, the town, what is included. Each of the three reasons says something different (days and hours together in one reason, not in two), how something is made (by hand, homemade, fresh every morning) only if they said so, and no adjective comes twice on the page. Good: "Open on Sundays too", "Beard trims from \xA310". Weak: "Expert service", "Precision and style". A price goes with its currency sign as written, hours as they were said. Never make up products, sales, prices or a business name, and never claim anything that is not written (a town, a year, delivery, online booking, free places, years in business, family-run, awards, who it is for). Leave unknown fields empty. Never invent reviews, ratings, awards or numbers. Plain, warm, concrete words; no "elevate", "curated", "experience the", "journey". Theme: noir for food, luxury, salons, events; ivory for clinics, studios, portfolios, shops; ocean for tech, travel, fitness. Photo descriptions: subject, setting, light, mood, "editorial photograph". Write in the user's language.`;
  const CHECK = `Read a request for a website. Reply with ONLY one JSON object, no other text:
{"kind":"the kind of business or website the user said (e.g. barber shop, cafe, wedding photographer), or empty","brand":"the name exactly as the user wrote it, or empty","offers":["each product or service the user named, in their words"],"contact":"phone, WhatsApp or email the user gave, or empty","city":"town or area the user gave, or empty","intro":"one short friendly line in the user's language saying you have a few questions before you design it","outro":"one short line in the user's language: answer in one message, or tell you to build it now with what they gave","questions":["short friendly questions, in the user's language, ONLY for what is missing: what kind of business it is, its name, what it sells or offers (with prices if they want prices shown), how customers should contact them, and where it is"]}
Never guess or fill in anything the user did not write.`;
  const TRUE = `You protect a small business from false claims on its website. You get the FACTS its owner gave and the numbered LINES somebody wrote from them, each with its place on the page. A line is wrong when it tells a reader something about this business that the facts do not say: how or when something is made, what is in it, its quality, taste or freshness, tradition or experience, who works there or who comes, more days, more services. A line is fine when it only repeats the facts, greets, or asks the reader to call, order or come.
Write every wrong line again so that it says only what is in the facts, in the language of the line, warm and about as long:
- headline: inviting, 4 to 9 words, what is sold and where, not just the business name, no price, no list of hours.
- intro and story: one full sentence from the products, the town, the days and hours, how to order.
- product: what it is in plain words, without its price; "" when only its name or price would be left.
- title, point, short words: a fact the other lines do not say yet, otherwise "".
Example. Facts: "Flower shop Rosa in Leeds. Tulips \xA36, roses \xA39. Open Monday to Friday, 9 to 5." headline "Fresh blooms picked at dawn" \u2192 "Tulips and roses in the middle of your week, in Leeds". product "Tulips: Hand-picked by our family" \u2192 "". story "We have loved flowers for generations." \u2192 "Rosa sells tulips and roses in Leeds, Monday to Friday from 9 to 5." point "Loved by all of Leeds" \u2192 "".
Reply with ONLY one JSON object, the line number and the new line: {"2":"...","5":""}. Nothing wrong: {}.`;
  function told(c) {
    const L = [], sent = (t) => lines(t).filter((x) => x.trim()), one = (o, k, as) => {
      if (typeof o[k] === "string" && o[k].trim()) L.push({ as, t: o[k].trim(), set: (v) => {
        o[k] = v;
      } });
    }, many = (o, k, as) => {
      if (typeof o[k] !== "string" || !o[k].trim()) return;
      const P = sent(o[k]);
      P.forEach((t, i) => L.push({ as, t, set: (v) => {
        P[i] = v;
        o[k] = P.filter(Boolean).join(" ");
      } }));
    }, list = (k, as) => {
      if (!Array.isArray(c[k])) return;
      const P = c[k] = c[k].map((x) => typeof x === "string" ? x : "");
      P.forEach((t, i) => {
        if (t.trim()) L.push({ as, t, set: (v) => {
          P[i] = v;
        } });
      });
    };
    one(c, "headline", "headline");
    many(c, "lead", "intro");
    if (Array.isArray(c.offers)) c.offers.forEach((o) => {
      if (o && typeof o.text === "string" && o.text.trim()) L.push({ as: "product", name: String(o.title || ""), price: (/\d+(?:[.,]\d+)?/.exec(o.price || "") || [""])[0], t: o.text.trim(), set: (v) => {
        o.text = v;
      } });
    });
    one(c, "offerTitle", "title");
    one(c, "storyTitle", "title");
    many(c, "story", "story");
    list("reasons", "point");
    list("marquee", "short words");
    many(c, "contactText", "intro");
    many(c, "seoDescription", "intro");
    return L;
  }
  const toldText = (L, facts) => "FACTS:\n" + facts + "\n\nLINES:\n" + L.map((l, i) => `${i + 1}. ${l.as}: ${l.name ? l.name + ": " : ""}${l.t}`).join("\n");
  function truthful(L, o, said) {
    let n = 0;
    const same = (t) => words(t).join(" "), used = /* @__PURE__ */ new Set(), had = [];
    L.forEach((l, i) => {
      let v = o && o[i + 1];
      if (typeof v !== "string") {
        used.add(same(l.t));
        return;
      }
      v = v.replace(/\s+/g, " ").trim().replace(/^(headline|intro|story|product|title|point|short words):\s*/i, "");
      if (l.name && v.toLowerCase().startsWith(l.name.toLowerCase())) v = v.slice(l.name.length).replace(/^[\s:–—-]+/, "").replace(/^(for|für|por|pour|per|voor|untuk)\s+(?=\d)/i, "").replace(/^\p{Ll}/u, (x) => x.toUpperCase());
      if (same(v) === same(l.t)) {
        used.add(same(v));
        return;
      }
      n++;
      const bare = !/\p{L}{3}/u.test(v.replace(MONEY_WORD, "")) || l.as === "product" && !!l.price && v.includes(l.price) && words(v.replace(/[\d.,]+/g, "")).length < 3, head = l.as === "headline" && (words(v).length < 2 && v.length < 8 || v.length > 90);
      if (!v || bare || head || v.length > l.t.length * 2 + 80 || !honest(v, said) || !/^(headline|product)$/.test(l.as) && used.has(same(v))) v = "";
      else if (l.as === "story" && words(v).filter((w) => had.includes(w)).length >= words(v).length * 0.75) v = "";
      else {
        used.add(same(v));
        if (l.as === "intro") had.push(...words(v));
      }
      l.set(v);
    });
    return n;
  }
  const words = (t) => String(t || "").toLowerCase().match(/[\p{L}\p{M}\p{N}]{3,}/gu) || [];
  const grounded = (v, said) => {
    const w = words(v), s = String(said || "").toLowerCase();
    return !!w.length && w.some((x) => s.includes(x));
  };
  function check(o, said) {
    o = o && typeof o === "object" ? o : {};
    said = String(said || "");
    let brand = o.brand && said.toLowerCase().includes(String(o.brand).toLowerCase().trim()) ? String(o.brand).trim() : "";
    if (/^(my|our|the|a|an|your)\s/i.test(brand) || brand.toLowerCase() === String(o.kind || "").toLowerCase().trim()) brand = "";
    const offers = (Array.isArray(o.offers) ? o.offers : []).map(String).filter((x) => grounded(x, said));
    const kind = String(o.kind || "").trim();
    const onFile = /\+\d[\d\s().-]{7,}\d|\b\d{10}\b|[\w.+-]+@[\w-]+\.[a-z]{2,}/i.test(said);
    const missing = [!kind && "kind", !brand && "name", !offers.length && "offers", !o.contact && !onFile && "contact"].filter(Boolean);
    const qs = (Array.isArray(o.questions) ? o.questions : []).map(String).map((q) => q.trim()).filter((q) => q.length > 3 && q.length < 200).slice(0, 5);
    const T = window.kcI18n && window.kcI18n.t || ((x) => x), line = (v) => typeof v === "string" && v.trim().length > 3 && v.length < 240 ? v.trim() : "";
    const base = { kind: "What kind of business or website is it? For example a cafe, salon, shop or portfolio.", name: "What is it called?", offers: "What do you sell or offer? Add prices if you want them on the site.", contact: "How should customers reach you: WhatsApp, phone or email?" };
    return {
      kind,
      brand,
      offers,
      ask: !kind || !brand || !offers.length,
      missing,
      questions: qs.length ? qs : missing.map((m) => T(base[m])),
      intro: qs.length && line(o.intro) || T("Before I design it, a few quick questions so the site is about your business, not guesses:"),
      outro: qs.length && line(o.outro) || T("Answer in one message, or tell me to build it now with what you have told me.")
    };
  }
  const esc = (v) => String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  function json(text) {
    const t = String(text || ""), i = t.indexOf("{");
    if (i < 0) return null;
    const ok = (x) => {
      x = x.replace(/,\s*([}\]])/g, "$1");
      for (const y of [x, x.replace(/([{,]\s*"[^"]*")\s*(,(?=\s*"[^"]*"\s*:)|\})/g, (q, k, z) => k + ':""' + z)]) {
        try {
          const o = JSON.parse(y);
          if (o && typeof o === "object") return o;
        } catch (e) {
        }
      }
      return null;
    };
    const j = t.lastIndexOf("}");
    const whole = j > i && ok(t.slice(i, j + 1));
    if (whole) return whole;
    const cuts = [];
    let inS = false, skip = false;
    const open = [];
    for (let k = i; k < t.length; k++) {
      const ch = t[k];
      if (skip) {
        skip = false;
        continue;
      }
      if (ch === "\\" && inS) {
        skip = true;
        continue;
      }
      if (ch === '"') {
        inS = !inS;
        continue;
      }
      if (inS) continue;
      if (ch === "{" || ch === "[") open.push(ch === "{" ? "}" : "]");
      else if (ch === "}" || ch === "]") {
        open.pop();
        cuts.push([k + 1, open.slice().reverse().join("")]);
      } else if (ch === ",") cuts.push([k, open.slice().reverse().join("")]);
    }
    for (let k = cuts.length - 1, n = 0; k >= 0 && n < 40; k--, n++) {
      const o = ok(t.slice(i, cuts[k][0]) + cuts[k][1]);
      if (o) return o;
    }
    return null;
  }
  function parse(text) {
    const o = json(text);
    return o && (o.headline || o.brand || o.offers) ? o : null;
  }
  function fallback(review, said) {
    said = String(said || "");
    const kind = String(review.kind || "").trim(), brand = String(review.brand || "").trim();
    const offers = (review.offers || []).slice(0, 6).map(function(name) {
      name = String(name);
      const cap = name.replace(/^./, function(x) {
        return x.toUpperCase();
      });
      const esc2 = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const pm = new RegExp(esc2 + "[^\\n]{0,30}?((?:\\$|\xA3|\u20AC|\u20B9|\u20A8|Rs\\.?|AED|SAR)\\s*\\d[\\d,]*\\d(?:\\.\\d{1,2})?)", "i").exec(said);
      const pm1 = !pm ? new RegExp(esc2 + "[^\\n]{0,30}?((?:\\$|\xA3|\u20AC|\u20B9|\u20A8|Rs\\.?|AED|SAR)\\s*\\d(?:\\.\\d{1,2})?)", "i").exec(said) : null;
      const pm2 = new RegExp("((?:\\$|\xA3|\u20AC|\u20B9|\u20A8|Rs\\.?|AED|SAR)\\s*\\d[\\d,]*\\d(?:\\.\\d{1,2})?)[^\\n]{0,30}?" + esc2, "i").exec(said);
      const pm2b = !pm2 ? new RegExp("((?:\\$|\xA3|\u20AC|\u20B9|\u20A8|Rs\\.?|AED|SAR)\\s*\\d(?:\\.\\d{1,2})?)[^\\n]{0,30}?" + esc2, "i").exec(said) : null;
      return { title: cap, text: "", price: pm && pm[1] || pm1 && pm1[1] || pm2 && pm2[1] || pm2b && pm2b[1] || "" };
    });
    const th = /caf|coffee|restaurant|bakery|food|sweet|bar\b|pub\b|grill|kitchen|dhaba|pizza/i.test(kind + " " + said) ? "noir" : /salon|spa|clinic|dentist|beauty|nail|parlou?r/i.test(kind + " " + said) ? "ivory" : "noir";
    return { theme: th, brand: brand || (kind ? kind.replace(/^./, function(x) {
      return x.toUpperCase();
    }) : ""), eyebrow: "", headline: brand || (kind ? kind.replace(/^./, function(x) {
      return x.toUpperCase();
    }) : "Your business"), lead: String(review.about || "").slice(0, 240), cta: "Get in touch", offerTitle: "", offers, storyTitle: "", story: "", reasons: [], marquee: brand ? [brand] : kind ? [kind] : [], photos: {}, contactTitle: "", contactText: "", whatsapp: String(review.contact || "").replace(/\D/g, "").length >= 7 ? String(review.contact || "").replace(/\D/g, "") : "", phone: "", email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(review.contact || "") ? review.contact : "", address: review.city || "", hours: "", seoDescription: "", ui: {}, kind, named: review.offers || [] };
  }
  const LBL = {
    en: { places: "Where to find us", map: "Open in Maps", price: "Price on request", whatsapp: "Message on WhatsApp", call: "Call", email: "Send an email", story: "Our story", contact: "Contact", gallery: "Gallery", book: "Book", order: "Order", menu: "Menu", services: "Services and prices", products: "Products", work: "Work", look: "A closer look" },
    hi: { places: "\u0939\u092E\u093E\u0930\u0940 \u0926\u0941\u0915\u093E\u0928\u0947\u0902", map: "\u092E\u0948\u092A \u092E\u0947\u0902 \u0916\u094B\u0932\u0947\u0902", price: "\u0915\u0940\u092E\u0924 \u092A\u0942\u091B\u0947\u0902", whatsapp: "WhatsApp \u092A\u0930 \u0938\u0902\u0926\u0947\u0936 \u092D\u0947\u091C\u0947\u0902", call: "\u0915\u0949\u0932 \u0915\u0930\u0947\u0902", email: "\u0908\u092E\u0947\u0932 \u092D\u0947\u091C\u0947\u0902", story: "\u0939\u092E\u093E\u0930\u0940 \u0915\u0939\u093E\u0928\u0940", contact: "\u0938\u0902\u092A\u0930\u094D\u0915", gallery: "\u0917\u0948\u0932\u0930\u0940", book: "\u092C\u0941\u0915 \u0915\u0930\u0947\u0902", order: "\u0911\u0930\u094D\u0921\u0930 \u0915\u0930\u0947\u0902", menu: "\u092E\u0947\u0928\u094D\u092F\u0942", services: "\u0938\u0947\u0935\u093E\u090F\u0901 \u0914\u0930 \u0926\u093E\u092E", products: "\u092A\u094D\u0930\u094B\u0921\u0915\u094D\u091F", work: "\u0915\u093E\u092E", look: "\u0915\u0930\u0940\u092C \u0938\u0947 \u0926\u0947\u0916\u0947\u0902" },
    ur: { places: "\u06C1\u0645\u0627\u0631\u06CC \u062F\u06A9\u0627\u0646\u06CC\u06BA", map: "\u0646\u0642\u0634\u06D2 \u0645\u06CC\u06BA \u06A9\u06BE\u0648\u0644\u06CC\u06BA", price: "\u0642\u06CC\u0645\u062A \u06A9\u06D2 \u0644\u06CC\u06D2 \u0631\u0627\u0628\u0637\u06C1 \u06A9\u0631\u06CC\u06BA", whatsapp: "WhatsApp \u067E\u0631 \u067E\u06CC\u063A\u0627\u0645 \u0628\u06BE\u06CC\u062C\u06CC\u06BA", call: "\u06A9\u0627\u0644 \u06A9\u0631\u06CC\u06BA", email: "\u0627\u06CC \u0645\u06CC\u0644 \u0628\u06BE\u06CC\u062C\u06CC\u06BA", story: "\u06C1\u0645\u0627\u0631\u06CC \u06A9\u06C1\u0627\u0646\u06CC", contact: "\u0631\u0627\u0628\u0637\u06C1", gallery: "\u06AF\u06CC\u0644\u0631\u06CC", book: "\u0628\u06A9 \u06A9\u0631\u06CC\u06BA", order: "\u0622\u0631\u0688\u0631 \u06A9\u0631\u06CC\u06BA", menu: "\u0645\u06CC\u0646\u0648", services: "\u0633\u0631\u0648\u0633\u0632 \u0627\u0648\u0631 \u0642\u06CC\u0645\u062A\u06CC\u06BA", products: "\u067E\u0631\u0648\u0688\u06A9\u0679\u0633", work: "\u06A9\u0627\u0645", look: "\u0642\u0631\u06CC\u0628 \u0633\u06D2 \u062F\u06CC\u06A9\u06BE\u06CC\u06BA" },
    ar: { places: "\u0623\u064A\u0646 \u062A\u062C\u062F\u0646\u0627", map: "\u0627\u0641\u062A\u062D \u0641\u064A \u0627\u0644\u062E\u0631\u0627\u0626\u0637", price: "\u0627\u0644\u0633\u0639\u0631 \u0639\u0646\u062F \u0627\u0644\u0637\u0644\u0628", whatsapp: "\u0631\u0627\u0633\u0644\u0646\u0627 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628", call: "\u0627\u062A\u0635\u0644", email: "\u0623\u0631\u0633\u0644 \u0628\u0631\u064A\u062F\u064B\u0627", story: "\u0642\u0635\u062A\u0646\u0627", contact: "\u062A\u0648\u0627\u0635\u0644", gallery: "\u0627\u0644\u0645\u0639\u0631\u0636", book: "\u0627\u062D\u062C\u0632", order: "\u0627\u0637\u0644\u0628", menu: "\u0627\u0644\u0642\u0627\u0626\u0645\u0629", services: "\u0627\u0644\u062E\u062F\u0645\u0627\u062A \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631", products: "\u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A", work: "\u0623\u0639\u0645\u0627\u0644\u0646\u0627", look: "\u0646\u0638\u0631\u0629 \u0623\u0642\u0631\u0628" },
    pa: { places: "\u0A38\u0A3E\u0A21\u0A40\u0A06\u0A02 \u0A26\u0A41\u0A15\u0A3E\u0A28\u0A3E\u0A02", map: "\u0A28\u0A15\u0A38\u0A3C\u0A47 \u0A35\u0A3F\u0A71\u0A1A \u0A16\u0A4B\u0A32\u0A4D\u0A39\u0A4B", price: "\u0A15\u0A40\u0A2E\u0A24 \u0A2A\u0A41\u0A71\u0A1B\u0A4B", whatsapp: "WhatsApp '\u0A24\u0A47 \u0A38\u0A41\u0A28\u0A47\u0A39\u0A3E \u0A2D\u0A47\u0A1C\u0A4B", call: "\u0A15\u0A3E\u0A32 \u0A15\u0A30\u0A4B", email: "\u0A08\u0A2E\u0A47\u0A32 \u0A2D\u0A47\u0A1C\u0A4B", story: "\u0A38\u0A3E\u0A21\u0A40 \u0A15\u0A39\u0A3E\u0A23\u0A40", contact: "\u0A38\u0A70\u0A2A\u0A30\u0A15", gallery: "\u0A17\u0A48\u0A32\u0A30\u0A40", book: "\u0A2C\u0A41\u0A71\u0A15 \u0A15\u0A30\u0A4B", order: "\u0A06\u0A30\u0A21\u0A30 \u0A15\u0A30\u0A4B", menu: "\u0A2E\u0A40\u0A28\u0A42", services: "\u0A38\u0A47\u0A35\u0A3E\u0A35\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A15\u0A40\u0A2E\u0A24\u0A3E\u0A02", products: "\u0A09\u0A24\u0A2A\u0A3E\u0A26", work: "\u0A15\u0A70\u0A2E", look: "\u0A28\u0A47\u0A5C\u0A3F\u0A13\u0A02 \u0A26\u0A47\u0A16\u0A4B" },
    bn: { places: "\u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE", map: "\u09AE\u09CD\u09AF\u09BE\u09AA\u09C7 \u0996\u09C1\u09B2\u09C1\u09A8", price: "\u09A6\u09BE\u09AE \u099C\u09BE\u09A8\u09A4\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8", whatsapp: "WhatsApp-\u098F \u09AE\u09C7\u09B8\u09C7\u099C \u0995\u09B0\u09C1\u09A8", call: "\u0995\u09B2 \u0995\u09B0\u09C1\u09A8", email: "\u0987\u09AE\u09C7\u09B2 \u09AA\u09BE\u09A0\u09BE\u09A8", story: "\u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u0997\u09B2\u09CD\u09AA", contact: "\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997", gallery: "\u0997\u09CD\u09AF\u09BE\u09B2\u09BE\u09B0\u09BF", book: "\u09AC\u09C1\u0995 \u0995\u09B0\u09C1\u09A8", order: "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8", menu: "\u09AE\u09C7\u09A8\u09C1", services: "\u09B8\u09C7\u09AC\u09BE \u0993 \u09A6\u09BE\u09AE", products: "\u09AA\u09A3\u09CD\u09AF", work: "\u0995\u09BE\u099C", look: "\u0995\u09BE\u099B \u09A5\u09C7\u0995\u09C7 \u09A6\u09C7\u0996\u09C1\u09A8" },
    ja: { places: "\u5E97\u8217\u306E\u3054\u6848\u5185", map: "\u5730\u56F3\u3067\u898B\u308B", price: "\u4FA1\u683C\u306F\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044", whatsapp: "WhatsApp\u3067\u30E1\u30C3\u30BB\u30FC\u30B8", call: "\u96FB\u8A71\u3059\u308B", email: "\u30E1\u30FC\u30EB\u3092\u9001\u308B", story: "\u79C1\u305F\u3061\u306E\u30B9\u30C8\u30FC\u30EA\u30FC", contact: "\u304A\u554F\u3044\u5408\u308F\u305B", gallery: "\u30AE\u30E3\u30E9\u30EA\u30FC", book: "\u4E88\u7D04\u3059\u308B", order: "\u6CE8\u6587\u3059\u308B", menu: "\u30E1\u30CB\u30E5\u30FC", services: "\u30B5\u30FC\u30D3\u30B9\u3068\u6599\u91D1", products: "\u5546\u54C1", work: "\u4F5C\u54C1", look: "\u30AE\u30E3\u30E9\u30EA\u30FC" },
    zh: { places: "\u95E8\u5E97\u5730\u5740", map: "\u5728\u5730\u56FE\u4E2D\u6253\u5F00", price: "\u4EF7\u683C\u8BF7\u54A8\u8BE2", whatsapp: "WhatsApp \u7559\u8A00", call: "\u81F4\u7535", email: "\u53D1\u9001\u90AE\u4EF6", story: "\u6211\u4EEC\u7684\u6545\u4E8B", contact: "\u8054\u7CFB", gallery: "\u56FE\u5E93", book: "\u9884\u7EA6", order: "\u4E0B\u5355", menu: "\u83DC\u5355", services: "\u670D\u52A1\u4E0E\u4EF7\u683C", products: "\u5546\u54C1", work: "\u4F5C\u54C1", look: "\u7EC6\u8282\u4E00\u89C8" },
    ru: { places: "\u0413\u0434\u0435 \u043D\u0430\u0441 \u043D\u0430\u0439\u0442\u0438", map: "\u041E\u0442\u043A\u0440\u044B\u0442\u044C \u043D\u0430 \u043A\u0430\u0440\u0442\u0435", price: "\u0426\u0435\u043D\u0430 \u043F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443", whatsapp: "\u041D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0432 WhatsApp", call: "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C", email: "\u041D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043D\u0430 email", story: "\u041D\u0430\u0448\u0430 \u0438\u0441\u0442\u043E\u0440\u0438\u044F", contact: "\u041A\u043E\u043D\u0442\u0430\u043A\u0442\u044B", gallery: "\u0413\u0430\u043B\u0435\u0440\u0435\u044F", book: "\u0417\u0430\u043F\u0438\u0441\u0430\u0442\u044C\u0441\u044F", order: "\u0417\u0430\u043A\u0430\u0437\u0430\u0442\u044C", menu: "\u041C\u0435\u043D\u044E", services: "\u0423\u0441\u043B\u0443\u0433\u0438 \u0438 \u0446\u0435\u043D\u044B", products: "\u0422\u043E\u0432\u0430\u0440\u044B", work: "\u0420\u0430\u0431\u043E\u0442\u044B", look: "\u041F\u043E\u0434\u0440\u043E\u0431\u043D\u0435\u0435" }
  };
  const LBL2 = {
    es: { places: "D\xF3nde estamos", map: "Abrir en Maps", price: "Precio a consultar", whatsapp: "Escr\xEDbenos por WhatsApp", call: "Llamar", email: "Enviar un correo", story: "Nuestra historia", contact: "Contacto", gallery: "Galer\xEDa", book: "Reservar", order: "Pedir", menu: "Carta", services: "Servicios y precios", products: "Productos", work: "Trabajos", look: "De cerca" },
    fr: { places: "O\xF9 nous trouver", map: "Ouvrir dans Maps", price: "Prix sur demande", whatsapp: "\xC9crire sur WhatsApp", call: "Appeler", email: "Envoyer un e-mail", story: "Notre histoire", contact: "Contact", gallery: "Galerie", book: "R\xE9server", order: "Commander", menu: "Carte", services: "Services et tarifs", products: "Produits", work: "R\xE9alisations", look: "De plus pr\xE8s" },
    de: { places: "So finden Sie uns", map: "In Maps \xF6ffnen", price: "Preis auf Anfrage", whatsapp: "Nachricht per WhatsApp", call: "Anrufen", email: "E-Mail senden", story: "\xDCber uns", contact: "Kontakt", gallery: "Galerie", book: "Termin buchen", order: "Bestellen", menu: "Speisekarte", services: "Leistungen und Preise", products: "Produkte", work: "Arbeiten", look: "Aus der N\xE4he" },
    pt: { places: "Onde estamos", map: "Abrir no Maps", price: "Pre\xE7o sob consulta", whatsapp: "Mensagem no WhatsApp", call: "Ligar", email: "Enviar e-mail", story: "Nossa hist\xF3ria", contact: "Contato", gallery: "Galeria", book: "Reservar", order: "Pedir", menu: "Card\xE1pio", services: "Servi\xE7os e pre\xE7os", products: "Produtos", work: "Trabalhos", look: "De perto" },
    it: { places: "Dove siamo", map: "Apri in Maps", price: "Prezzo su richiesta", whatsapp: "Scrivici su WhatsApp", call: "Chiama", email: "Invia un'e-mail", story: "La nostra storia", contact: "Contatti", gallery: "Galleria", book: "Prenota", order: "Ordina", menu: "Men\xF9", services: "Servizi e prezzi", products: "Prodotti", work: "Lavori", look: "Da vicino" },
    nl: { places: "Waar je ons vindt", map: "Openen in Maps", price: "Prijs op aanvraag", whatsapp: "Bericht via WhatsApp", call: "Bellen", email: "E-mail sturen", story: "Ons verhaal", contact: "Contact", gallery: "Galerij", book: "Reserveren", order: "Bestellen", menu: "Menukaart", services: "Diensten en prijzen", products: "Producten", work: "Werk", look: "Van dichtbij" },
    tr: { places: "Bizi nerede bulursunuz", map: "Haritada a\xE7", price: "Fiyat i\xE7in sorun", whatsapp: "WhatsApp'tan yaz\u0131n", call: "Ara", email: "E-posta g\xF6nder", story: "Hik\xE2yemiz", contact: "\u0130leti\u015Fim", gallery: "Galeri", book: "Randevu al", order: "Sipari\u015F ver", menu: "Men\xFC", services: "Hizmetler ve fiyatlar", products: "\xDCr\xFCnler", work: "\xC7al\u0131\u015Fmalar", look: "Yak\u0131ndan bak\u0131\u015F" },
    id: { places: "Lokasi kami", map: "Buka di Maps", price: "Tanyakan harga", whatsapp: "Pesan lewat WhatsApp", call: "Telepon", email: "Kirim email", story: "Cerita kami", contact: "Kontak", gallery: "Galeri", book: "Pesan jadwal", order: "Pesan", menu: "Menu", services: "Layanan dan harga", products: "Produk", work: "Karya", look: "Lihat lebih dekat" }
  };
  function labels(lang, ui) {
    const own = LBL[lang] && lang !== "en";
    const fromModel = Object.fromEntries(Object.entries(ui && typeof ui === "object" ? ui : {}).filter(([k, v]) => typeof v === "string" && v.trim() && v.length < 40 && !/language/i.test(v) && !(own && /^[\x00-\x7F]*$/.test(v))));
    return Object.assign({}, LBL.en, own ? LBL[lang] : LBL2[lang] || {}, fromModel);
  }
  function langOf(t) {
    t = String(t || "");
    const all = (t.match(/\p{L}/gu) || []).length || 1, has = (re) => (t.match(re) || []).length / all > 0.2;
    if (has(/[\u0600-\u06FF]/g)) return /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t) ? "ur" : "ar";
    if (has(/[\u0900-\u097F]/g)) return "hi";
    if (has(/[\u0A00-\u0A7F]/g)) return "pa";
    if (has(/[\u0980-\u09FF]/g)) return "bn";
    if (has(/[\u3040-\u30FF]/g)) return "ja";
    if (has(/[\u4E00-\u9FFF]/g)) return /[\u3040-\u30FF]/.test(t) ? "ja" : "zh";
    if (has(/[\u0400-\u04FF]/g)) return "ru";
    return "en";
  }
  function layoutFor(kind, said) {
    const k = layoutOf(kind);
    return k === "classic" ? layoutOf(said) : k;
  }
  function layoutOf(said) {
    const t = String(said || "").toLowerCase();
    if (/barber|salon|spa\b|clinic|dentist|dental|gym|fitness|yoga|pilates|tutor|tuition|coach|repair|plumb|electrician|cleaning|nail|beauty|massage|physio|therap|lawyer|solicitor|accountant|mechanic|garage|tattoo|groom|parlou?r|सैलून|पार्लर|ਸੈਲੂਨ|سیلون|پارلر|صالون/.test(t)) return "services";
    if (/caf[eé]|coffee|restaurant|bakery|bakehouse|mithai|halwai|confection|dessert|ice cream|chocolat|\bbar\b|\bpub\b|food|kitchen|dhaba|pizza|sweets?\b|bistro|\btea\b|juice|burger|grill|catering|diner|eatery|बेकरी|ढाबा|रेस्टोरेंट|रेस्तरां|कैफ़े|कैफे|मिठाई|کیفے|ریسٹورنٹ|بیکری|ڈھابہ|مٹھائی|ਬੇਕਰੀ|ਢਾਬਾ|ਰੈਸਟੋਰੈਂਟ|ਮਿਠਾਈ|مطعم|مقهى|ресторан|кафе|пекарн|餐|咖啡|面包|カフェ|レストラン|パン/.test(t)) return "menu";
    if (/portfolio|photograph|artist|designer|illustrat|architect|wedding|film ?maker|videograph|musician|creative|freelanc|फ़ोटोग्राफ|फोटोग्राफ|فوٹوگراف|ਫੋਟੋਗ੍ਰਾਫ/.test(t)) return "portfolio";
    if (/shop|store|boutique|cloth|fashion|jewel|product|\bsell|market|दुकान|बुटीक|دکان|بوتیک|ਦੁਕਾਨ|ਬੁਟੀਕ|متجر|магазин|店/.test(t)) return "shop";
    return "classic";
  }
  const CLAIMS = [/deliver(y|ed|s|ing)?\b|\benv[ií]os?\b|domicilio|livraison|lieferung|liefern|entrega|consegna|доставк|توصيل|ڈیلیوری|डिलीवरी|ਡਿਲੀਵਰੀ/i, /\b(since|est\.?|established|founded|desde|depuis|seit|dal|fundad[oa]|fondé\w*|gegründet)\s*(in |en |im jahr )?(19|20)\d\d/i, /award|prize|premiad|galardonad|récompens|\bprimé|preisgekrönt|ausgezeichnet|premiat|ödüllü|наград|पुरस्कार|انعام|جائز|جوائز/i, /certifi|zertifi|licen[sc]ed|insured|accredited|sertifika|сертифи|प्रमाणित|معتمد/i, /\borganic\b|\bbio\b|ecol[oó]gic|biologi(que|co|sch)|org[aâ]nic|органич|जैविक|عضوي/i, /\bhalal\b|حلال|हलाल|ਹਲਾਲ/i, /\bvegan|vegetarian|gluten|\bvegetariano|végan|vegetarisch/i, /guarante|garant|гарант|गारंटी|ضمان|گارنٹی/i, /24\/7|24 hours|24 horas|24 heures|24 stunden/i, /#1|number one|no\. ?1|\bbest in\b|\bleading\b|\bel mejor\b|\bla mejor\b|meilleur|\bbeste[rn]?\b|лучш/i, /free (shipping|consultation|quote|trial|parking|wi-?fi)/i, /(years?|decades?) (of|in)\b|decades|generation|años de|ans d'expérience|jahre\w* erfahrung|jahrzehnt|generaci|génération|поколени|पीढ़ि|پشت|نسل/i, /five[- ]star|5[- ]star/i, /family[- ](run|owned|business)|\bfamiliar\b|familial|familien(betrieb|geführt)|a conduzione familiare|семейн|पारिवारिक|خاندانی|عائلي/i, /(currently|now) (booking|accepting|open|taking|hiring|available)|limited (spots|places|availability|time)|book(ed|ing) up|fully booked|plazas limitadas|places limitées/i, /trusted by|thousands of|hundreds of|(many|countless|our) (happy|satisfied) (customers|clients)/i, /same[- ]day|next[- ]day|within the hour|every day of the week|seven days|7 days/i, /\b(home|hand)[- ]?(made|baked|crafted|picked)|\bby hand\b|\bartisan|\bartesan|\bcaser[oa]s?\b|hech[oa]s? a mano|fatt[oaie] (in casa|a mano)|artigian|fait(e|es|s)? (maison|(à|a) la main)|hausgemacht|handgemacht|handwerklich|feito à mão|caseir[oa]|el yapımı|ev yapımı|домашн|ручной работы|घर (का|की|के) बन|हाथ से बन|ਹੱਥੀਂ|گھر کا بنا|ہاتھ سے بن|صنع يدوي|منزلي/i, /\btradi[ct][a-z]*|geleneksel|традици|पारंपरिक|परंपरा|ਰਵਾਇਤੀ|روایتی|تقليدي/i, /(every|each) (single )?(morning|day)|\bdaily\b|7 days|seven days|cada (mañana|día)|todos (los|os) d[ií]as|chaque (matin|jour)|tous les (matins|jours)|jeden (morgen|tag)|täglich|ogni (mattina|giorno)|her (sabah|gün)|cada manhã|каждое утро|каждый день|ежедневно|हर (सुबह|दिन|रोज़?)|ਹਰ (ਸਵੇਰ|ਰੋਜ਼)|ہر (صبح|روز)|كل (صباح|يوم)/i, /locally[- ]sourced|local (farm|ingredient|supplier|produce)|farm[- ]fresh|fair[- ]trade|eco[- ]friendly|sustainab/i];
  const latin = (v) => String(v || "").replace(/[\u0660-\u0669\u06F0-\u06F9\u0966-\u096F\u0A66-\u0A6F\u09E6-\u09EF]/g, (d) => String((d.charCodeAt(0) & 15) - (/[\u0966-\u096F\u0A66-\u0A6F\u09E6-\u09EF]/.test(d) ? 6 : 0)));
  const counted = (v, said) => (latin(v).match(/\d+(?:[.,]\d+)*/g) || []).every((n) => hasNumber(latin(said), n));
  function placed(v, said) {
    v = String(v || "");
    const w = v.split(/\s+/).filter((x) => /^\p{L}/u.test(x)), big = w.filter((x) => /^\p{Lu}/u.test(x)).length, low = String(said || "").toLowerCase();
    if (/\b(und|der|die|das|mit|für|wir|ihr|ihre|aus|von|zum|zur)\b/.test(v)) return true;
    const known = (n) => n.toLowerCase().split(/[\s,]+/).filter((x) => x.length > 2).every((x) => low.includes(x)), end = /^[^.!?]*,\s*(\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*)$/u.exec(v.trim());
    if (end && !known(end[1])) return false;
    if (w.length > 3 && big / w.length > 0.6) return true;
    const re = /(?:^|[\s,(])(?:[Ii]n|[Nn]ear|[Aa]cross|[Aa]round|[Ff]rom|[Ee]n|à|[Ee]m|[Dd]esde|[Dd]i|[Dd]a|[Aa])\s+(?:the\s+)?(\p{Lu}[\p{L}'’-]+(?:\s+\p{Lu}[\p{L}'’-]+)*)/gu;
    let m;
    while (m = re.exec(v)) if (!known(m[1])) return false;
    return true;
  }
  const honest = (v, said) => CLAIMS.every((re) => !re.test(v) || re.test(said)) && counted(v, said) && placed(v, said);
  const lines = (v) => String(v || "").replace(/([.!?।])\s+/g, "$1\n").replace(/([。！？])(?=\S)/g, "$1\n").split("\n");
  const CLOCK = /(\d{1,2})(?:[:.h](\d{2}))?(?:\s*([ap])\.?m\b)?/gi, clocks = (t) => [...String(t || "").matchAll(CLOCK)].map((m) => [+m[1] % 12, +(m[2] || 0), +m[1]]).filter((x) => x[2] <= 24 && x[1] < 60);
  function sameHours(v, said) {
    const A = clocks(v), B = clocks(said);
    return A.length > 0 && A.length <= 14 && A.every((a) => B.some((b) => a[0] === b[0] && a[1] === b[1]));
  }
  function spots(t, n) {
    const out = [];
    let i = -1;
    while ((i = t.indexOf(n, i + 1)) >= 0) {
      const b = t[i - 1] || "", a = t[i + n.length] || "";
      if (!/\d/.test(b) && !/\d/.test(a) && !(/[.,]/.test(b) && /\d/.test(t[i - 2] || "")) && !(/[.,]/.test(a) && /\d/.test(t[i + n.length + 1] || ""))) out.push(i);
    }
    return out;
  }
  const hasNumber = (t, n) => spots(String(t || ""), n).length > 0;
  const MONEY_WORD = /\b(rs|inr|usd|eur|gbp|aed|sar|pkr|euros?)\b/gi;
  const MONEY = /[$€£¥₹₩₺₽₦₴₫฿]|\b(rs|inr|usd|eur|gbp|aed|sar|pkr|bdt|huf|ft|kr|pln|zł|chf|cad|aud|brl|try|tl|rub|idr|rp|ngn|zar|jpy|cny|rmb)\b|रु|ਰੁ|روپے|টাকা|درهم|ريال|руб|円|元/i;
  function asWritten(p, t) {
    const n = (/\d+(?:[.,]\d+)*/.exec(p) || [])[0];
    if (!n) return p;
    const near = spots(t, n).map((i) => {
      const b = /(?:[$€£¥₹₩₺₽₦₴₫฿]|\b(?:rs\.?|inr|usd|eur|gbp|aed|sar|pkr))\s?$/i.exec(t.slice(Math.max(0, i - 6), i)), a = /^\s?(?:[$€£¥₹₩₺₽₦₴₫฿]|(?:rs|inr|usd|eur|gbp|aed|sar|pkr|huf|ft|kr|zł|руб|円|元)(?![a-z]))?(?:\s?(?:\/|per |a |each)\s?(?:[a-z]{1,8})?)?/i.exec(t.slice(i + n.length, i + n.length + 24));
      const x = ((b ? b[0] : "") + n + (a ? a[0] : "")).trim();
      return MONEY.test(x) ? x : "";
    }).filter(Boolean);
    return near.length ? near[near.length - 1] : p;
  }
  function priced(t, title, p) {
    const low = t.toLowerCase(), w = String(title || "").toLowerCase().split(/\s+/).filter((x) => x.length > 2)[0] || String(title || "").toLowerCase();
    return (p.match(/\d+(?:[.,]\d+)*/g) || []).every((n) => spots(t, n).some((i) => MONEY.test(t.slice(Math.max(0, i - 5), i)) || MONEY.test(t.slice(i + n.length, i + n.length + 6)) || w && low.slice(Math.max(0, i - 90), i).includes(w) && !/^\s*(am|pm|:|o'?clock|years?|st|nd|rd|th)\b/i.test(t.slice(i + n.length, i + n.length + 8))));
  }
  function onlyNew(c) {
    const stem = (w) => w.slice(0, 5), seen = new Set(words([c.brand, c.kind, c.eyebrow, c.headline, c.lead, c.hours, c.address, ...(c.offers || []).flatMap((o) => o ? [o.title, o.text] : [])].join(" ")).map(stem)), fresh = (t) => {
      const w = [...new Set(words(t).map(stem))], k = w.filter((x) => !seen.has(x)).length;
      return k > 1 || k === w.length;
    };
    c.story = lines(c.story).filter((x) => x.trim() && fresh(x)).join(" ");
    c.reasons = (Array.isArray(c.reasons) ? c.reasons : []).filter((x) => typeof x === "string" && x.trim() && fresh(x));
    if (!c.story && c.reasons.length < 2) c.reasons = [];
  }
  function given(said) {
    const t = String(said || ""), o = { phone: "", hours: "" }, re = /(?:\+|\b00)?\(?\d[\d\s().\/-]{6,18}\d/g;
    let m;
    while ((m = re.exec(t)) && !o.phone) {
      const n = m[0].trim(), d = n.replace(/\D/g, ""), near = t.slice(Math.max(0, m.index - 3), m.index) + "|" + t.slice(m.index + m[0].length, m.index + m[0].length + 5);
      if (d.length >= 8 && d.length <= 15 && !/\d{1,2}[.:]\d{2}\s*-\s*\d/.test(n) && !/^(19|20)\d\d[-\/.]/.test(n) && !MONEY.test(near) && (/^[+(0]/.test(n) || /\D/.test(n) || /(tel|phone|call|fon|fono|número|numero|number|whatsapp|फ़?ोन|ਫ਼?ੋਨ|فون|هاتف|тел|电话|電話)[^\d]{0,14}$/i.test(t.slice(0, m.index)))) o.phone = n;
    }
    const part = t.split(/\n|[.!?;।。](?=\s|$)/).map((x) => x.trim()).find((x) => x.length > 6 && x.length < 90 && !/pound|dollar|rupee|euro|peso|lira/i.test(x) && clocks(x.replace(o.phone || "\n", "")).length === 2 && !MONEY.test(x) && /\p{L}{2}/u.test(x) && (/\d\s*(to|till|until|bis|a|à|as|às|-|–|—|до|से|ਤੋਂ|سے|إلى|til|tot|do)\s*(las |les )?\d/i.test(x) || /\d[:.h]\d\d|[ap]m\b|\buhr\b|बजे|ਵਜੇ|بجے/i.test(x)) && /open|hours|mon|tue|wed|thu|fri|sat|sun|abr|abier|horario|lun|mar|mi[eé]|jue|vie|s[aá]b|dom|öffn|geöffn|mo\b|di\b|do\b|fr\b|sa\b|so\b|tag|ouver|lundi|aberto|seg|apert|aç[ıi]k|откры|пн|खुल|ਖੁੱਲ|کھل|مفتوح|daily|every day/i.test(x));
    if (part) o.hours = part.replace(o.phone || "\n", "").replace(/[\s,;]+$/, "").replace(/^.{0,30}?\b(?=(open|abrimos|abierto|geöffnet|ouvert|aperto|aberto)\b)/i, "").replace(/^(we('| a)re |it's |estamos |wir haben |nous sommes |siamo |our )?(open(ing hours)?|hours|abrimos|abiertos?|horario|geöffnet|öffnungszeiten|ouvert|horaires|aperti?|orari[oi]?|aberto|horário)( are| from| de| von| du)?\s*:?\s+/i, "").trim();
    return o;
  }
  function clean(c, said, own) {
    c = Object.assign({}, c);
    said = String(said || "");
    const low = said.toLowerCase(), about = String(own == null ? said : own);
    const byScript = langOf(said), lang = c.forceLang ? c.forceLang : byScript !== "en" ? byScript : /^[a-z]{2}$/.test(c.lang || "") && !LBL[c.lang] ? c.lang : "en";
    if (lang === "ur" || lang === "ar") {
      const M2 = { "\u093E": "\u0627", "\u0A3E": "\u0627", "\u09BE": "\u0627", "\u0928": "\u0646", "\u0A28": "\u0646", "\u09A8": "\u0646", "\u092E": "\u0645", "\u0A2E": "\u0645", "\u0930": "\u0631", "\u0A30": "\u0631", "\u0932": "\u0644", "\u0A32": "\u0644" };
      const fix = (v) => typeof v === "string" ? v.replace(/[\u0900-\u0DFF]/g, (ch) => M2[ch] || "") : Array.isArray(v) ? v.map(fix) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
      c = fix(c);
    }
    if (own == null || about === said || said.startsWith(about)) {
      const g = given(about);
      if (g.phone && (!c.phone && !c.whatsapp || String(c.phone || "").replace(/\D/g, "") === g.phone.replace(/\D/g, ""))) c.phone = g.phone;
      if (!c.hours && g.hours && !(Array.isArray(c.places) && c.places.length)) c.hours = g.hours;
    }
    const str = (v, n) => typeof v === "string" || typeof v === "number" ? String(v).replace(/\s+/g, " ").trim().slice(0, n || 400) : "";
    const layout = layoutFor(c.kind, about), U = labels(lang, c.ui), true_ = (v, n) => lines(str(v, n)).filter((x) => honest(x, said)).join(" ");
    let offers = (Array.isArray(c.offers) ? c.offers : []).filter((o) => o && (grounded(o.title, said) || c.forceLang)).slice(0, 24);
    if (!offers.length && Array.isArray(c.named)) offers = c.named.slice(0, 8).map((n) => ({ title: String(n), text: "", price: "" }));
    offers = offers.filter((o) => !/^(an? |the |our )?(menu|products?|services?|items?|prices?|shop|store|gallery)$/i.test(str(o.title)));
    const okPrice = (p, title2) => {
      p = str(p, 60);
      return p && (/\d/.test(p) ? priced(said, title2, p) : grounded(p, said) && !/request/i.test(p)) ? p : "";
    };
    const seen = /* @__PURE__ */ new Set();
    offers = offers.map((o) => ({ title: str(o.title, 80).replace(/^./, (x) => x.toUpperCase()), text: true_(o.text, 220), price: okPrice(o.price, o.title) })).filter((o) => {
      const k = o.title.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
    let brand = str(c.brand, 60);
    if (!brand || !low.includes(brand.toLowerCase())) brand = c.kind ? str(c.kind, 40).replace(/^./, (x) => x.toUpperCase()) : "Your business";
    const wa = str(c.whatsapp).replace(/\D/g, ""), phone = str(c.phone, 24), tel = phone.replace(/[^\d+]/g, ""), mail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || "") ? str(c.email, 120) : "";
    const digits = said.replace(/\D/g, ""), real = (n) => {
      n = String(n).replace(/\D/g, "");
      return n.length >= 7 && (digits.includes(n) || digits.includes(n.slice(-10)));
    };
    const W = real(wa) ? wa : "", P = real(tel) ? tel : "", M = mail && low.includes(mail.toLowerCase()) ? mail : "", order = /^https:\/\/[^\s"'<>]+$/.test(c.order || "") ? c.order : "";
    const links = [order && { href: order, text: str(c.orderText, 30) || U.order }, W && { href: "https://wa.me/" + W, text: U.whatsapp }, P && { href: "tel:" + P, text: U.call + " " + phone }, M && { href: "mailto:" + M, text: U.email }].filter(Boolean);
    const cta0 = str(c.cta, 28), cta = links.length && !order && /visit|visít|besuch|vieni a|viens|venez|ziyaret|uğra|посет|приход|आएँ|आइए|ਆਓ|تشریف|زور|زيار/i.test(cta0) ? links[0].text.replace(/ [+\d][\d\s().+-]*$/, "") : cta0, title = str(c.offerTitle, 60), word = (lang === "en" || LBL[lang] || LBL2[lang] || !title ? { menu: U.menu, services: U.services, shop: U.products, portfolio: U.work }[layout] : title) || title || "What we do";
    const places = (Array.isArray(c.places) ? c.places : []).filter((p) => p && (grounded(p.name || p.address, said) || c.forceLang)).slice(0, 9).map((p) => ({ name: str(p.name, 60) || brand, address: grounded(p.address, said) ? str(p.address, 140) : "", hours: grounded(p.hours, said) || /\d/.test(p.hours || "") && (String(p.hours).match(/\d+/g) || []).every((n) => said.includes(n)) || sameHours(p.hours, said) ? str(p.hours, 60) : "" }));
    const sure = (v) => {
      v = str(v, 120);
      return v && (v.match(/\d+/g) || []).every((n) => said.includes(n)) && (/\d/.test(v) || grounded(v, said)) ? v : "";
    };
    const hours = sure(c.hours) || (sameHours(c.hours, said) ? str(c.hours, 120) : "");
    const onlyHours = (r) => {
      const x = clocks(r), h = clocks(hours);
      return x.length > 1 && x.length >= h.length && r.length <= hours.length + 26 && sameHours(r, hours);
    };
    const headline = [str(c.headline, 90), title, brand].find((x) => x && honest(x, said)) || brand;
    return {
      lang,
      layout,
      U,
      brand,
      kind: str(c.kind, 40),
      headline,
      eyebrow: honest(str(c.eyebrow), said) ? str(c.eyebrow, 60).replace(/^\p{Ll}/u, (x) => x.toUpperCase()) : "",
      lead: true_(c.lead, 320),
      offers,
      offerTitle: title || word,
      offerWord: word,
      storyTitle: str(c.storyTitle, 70) || U.story,
      story: true_(c.story, 700),
      reasons: (Array.isArray(c.reasons) ? c.reasons : []).map((r) => str(r, 120)).filter((r) => r && honest(r, said) && !onlyHours(r)).slice(0, 4),
      marquee: (Array.isArray(c.marquee) && c.marquee.length ? c.marquee : [brand]).map((x) => str(x, 40)).filter((x) => x && honest(x, said)).slice(0, 6),
      contactTitle: str(c.contactTitle, 60),
      contactText: true_(c.contactText, 240),
      wa: W,
      tel: P,
      phone,
      mail: M,
      order,
      links,
      priced: offers.some((o) => o.price),
      main: { href: links.length ? links[0].href : "#contact", text: cta.replace(/^\p{Ll}/u, (x) => x.toUpperCase()) || (order || W ? U.order : U.contact) },
      address: sure(c.address),
      hours: hours.replace(/^\p{Ll}/u, (x) => x.toUpperCase()),
      since: /^(1[6-9]|20)\d\d$/.test(str(c.since)) && said.includes(str(c.since)) ? str(c.since) : "",
      places,
      seo: true_(c.seoDescription, 155) || true_(c.lead, 155) || brand,
      theme: ["noir", "ivory", "ocean"].includes(c.theme) ? c.theme : "noir",
      photos: c.photos && typeof c.photos === "object" ? c.photos : {}
    };
  }
  function build(raw, said, own) {
    const c = raw.U ? raw : clean(raw, said, own), th = c.theme, lang = c.lang, layout = c.layout, U = c.U, offers = c.offers, reasons = c.reasons, links = c.links.map((l, i) => `<a class="btn ${i ? "btn-glass" : "btn-solid"}" href="${esc(l.href)}"${/^https?:/.test(l.href) ? ' target="_blank" rel="noopener"' : ""}>${esc(l.text)}</a>`);
    const words2 = (c.marquee.length ? c.marquee : [c.brand]).map(esc), ph = c.photos, main = c.main.href, tgt0 = /^https?:/.test(main) ? ' target="_blank" rel="noopener"' : "";
    let h = html.replace('<html lang="en" data-theme="noir">', () => `<html lang="${lang}"${lang === "ar" || lang === "ur" ? ' dir="rtl"' : ""} data-theme="${th}">`).replace(/<title>[^<]*<\/title>/, () => `<title>${esc(c.brand)}${c.eyebrow ? " \xB7 " + esc(c.eyebrow) : ""}</title>`).replace(/(name="description" content=")[^"]*/, (m, a) => a + esc(c.seo)).replace(/(property="og:title" content=")[^"]*/, (m, a) => a + esc(c.brand)).replace(/(property="og:description" content=")[^"]*/, (m, a) => a + esc(c.seo)).replace('<a class="brand" href="#top">Your Brand</a>', () => `<a class="brand" href="#top">${esc(c.brand)}</a>`).replace('<a href="#story">Our story</a>', () => `<a href="#story">${esc(U.story)}</a>`).replace('<a href="#contact">Contact</a>', () => `<a href="#contact">${esc(U.contact)}</a>`).replace('<a class="btn btn-glass nav-cta" href="#contact">Get in touch</a>', () => `<a class="btn btn-glass nav-cta" href="${esc(main)}"${tgt0}>${esc(c.main.text)}</a>`).replace("Est. 2026 \xB7 Your city", () => esc(c.eyebrow || "")).replace("Crafted for people who notice the details", () => esc(c.headline)).replace("One or two sentences that say what you offer, who it is for, and why it feels different.", () => esc(c.lead)).replace('<a class="btn btn-solid" href="#contact">Book now</a>', () => `<a class="btn btn-solid" href="${esc(main)}"${tgt0}>${esc(c.main.text)}</a>`).replace('<a class="btn btn-glass" href="#offer">See what we do</a>', () => `<a class="btn btn-glass" href="#offer">${esc(c.offerWord)}</a>`);
    h = h.replace(/<div class="track">[\s\S]*?<\/div><\/div>/, () => `<div class="track">
    ${[...words2, ...words2].map((w) => `<span>${w}</span>`).join("")}
  </div></div>`);
    const okPrice = (o) => o.price, ask4 = (o) => o.price || c.priced ? `<b class="price">${esc(o.price || U.price)}</b>` : "", wa = c.wa, tel = c.tel, mail = c.mail;
    const ask = (verb, o) => c.order ? c.order : wa ? `https://wa.me/${wa}?text=${encodeURIComponent(verb + ": " + o.title)}` : tel ? `tel:${tel}` : mail ? `mailto:${mail}?subject=${encodeURIComponent(verb + ": " + o.title)}` : "#contact";
    const tgt = c.order || wa ? ' target="_blank" rel="noopener"' : "", title = c.offerWord;
    const n2 = (i) => String(i + 1).padStart(2, "0");
    const body = {
      classic: () => `<div class="cards">
${offers.map((o, i) => `      <article class="card glow reveal"><span class="num">${n2(i)}</span><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}${ask4(o)}</article>`).join("\n")}
    </div>`,
      menu: () => `<div class="menu">
${offers.map((o) => {
        const pr = okPrice(o);
        return `      <div class="mrow reveal"><div class="mname"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div>${pr ? `<i class="dots"></i><b class="price">${esc(pr)}</b>` : ""}</div>`;
      }).join("\n")}
    </div>`,
      services: () => `<div class="plist">
${offers.map((o) => `      <div class="prow glow reveal"><div class="pname"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div><div class="pend">${ask4(o)}<a class="btn btn-glass btn-sm" href="${esc(ask(U.book, o))}"${tgt}>${esc(U.book)}</a></div></div>`).join("\n")}
    </div>`,
      shop: () => `<div class="prods">
${offers.map((o) => `      <article class="prod glow reveal"><div class="ph prod-ph" role="img" aria-label="${esc(o.title)}"></div><div class="pinfo"><h3>${esc(o.title)}</h3>${ask4(o)}</div>${o.text ? `<p>${esc(o.text)}</p>` : ""}<a class="btn btn-solid btn-sm" href="${esc(ask(U.order, o))}"${tgt}>${esc(U.order)}</a></article>`).join("\n")}
    </div>`,
      portfolio: () => `<ol class="index">
${offers.map((o, i) => {
        const pr = okPrice(o);
        return `      <li class="irow reveal"><span class="num">${n2(i)}</span><div><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div>${pr ? `<b class="price">${esc(pr)}</b>` : ""}</li>`;
      }).join("\n")}
    </ol>`
    }[layout]();
    h = h.replace(/<div class="head reveal">\s*<p class="eyebrow">What we do<\/p>\s*<h2 class="title">[^<]*<\/h2>\s*<\/div>\s*<div class="cards">[\s\S]*?<\/div>\s*<\/section>/, () => `<div class="head reveal">
      <p class="eyebrow">${esc(c.brand || title)}</p>
      <h2 class="title">${esc(c.storyTitle !== c.offerTitle ? c.offerTitle : title)}</h2>
    </div>
    ${body}
  </section>`).replace('<section id="offer" class="section">', () => `<section id="offer" class="section" data-layout="${layout}">`).replace('<a href="#offer">What we do</a>', () => `<a href="#offer">${esc(title)}</a>`);
    if (!offers.length) h = h.replace(/\s*<section id="offer"[\s\S]*?<\/section>/, "").replace(/\s*<a href="#offer">[^<]*<\/a>/, "").replace(/\s*<a class="btn btn-glass" href="#offer">[^<]*<\/a>/, "").replace('href="#offer" aria-label="Scroll down"', 'href="#story" aria-label="Scroll down"');
    h = h.replace('<figure class="media reveal"><div class="ph" role="img" aria-label="Photo"></div></figure>', () => `<figure class="media reveal"><div class="ph" role="img" aria-label="${esc(ph.story || c.brand)}"></div></figure>`).replace('<p class="eyebrow">Our story</p>\n      <h2 class="title">Why we started</h2>\n      <p>Tell the real story in two or three short sentences. People buy from people.</p>', () => `<p class="eyebrow">${esc(U.story)}</p>
      <h2 class="title">${esc(c.storyTitle)}</h2>${c.story ? `
      <p>${esc(c.story)}</p>` : ""}`).replace(/<ul class="ticks">[\s\S]*?<\/ul>/, () => reasons.length ? `<ul class="ticks">${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "");
    h = h.replace(/\s*<section id="gallery"[\s\S]*?<\/section>/, "").replace(/\s*<a href="#gallery">Gallery<\/a>/, "");
    h = h.replace('<h2 class="display sm">Ready when you are</h2>\n    <p class="lead">Message us and we usually reply the same day.</p>', () => `<h2 class="display sm">${esc(c.contactTitle || U.contact)}</h2>
    <p class="lead">${esc(c.contactText || [c.hours, c.address].filter(Boolean).join(" \xB7 "))}</p>${c.contactText && (c.hours || c.address) ? `
    <p class="lead">${esc([c.hours, c.address].filter(Boolean).join(" \xB7 "))}</p>` : ""}`).replace(/<div class="cta">\s*<a class="btn btn-solid" href="https:\/\/wa\.me\/"[\s\S]*?<\/div>/, () => links.length ? `<div class="cta">
      ${links.join("\n      ")}
    </div>` : "").replace("<span>Your address \xB7 Opening hours</span>", () => `<span>${[c.address, c.hours].filter(Boolean).map(esc).join(" \xB7 ")}</span>`).replace("<span data-year></span> Your Brand</span>", () => `<span data-year></span> ${esc(c.brand)}</span>`);
    if (c.places.length) {
      const sec = `<section id="places" class="section">
    <div class="head reveal"><h2 class="title">${esc(U.places)}</h2></div>
    <div class="cards">
${c.places.map((p) => `      <article class="card glow reveal"><h3>${esc(p.name)}</h3>${p.address ? `<p>${esc(p.address)}</p>` : ""}${p.hours ? `<b class="price">${esc(p.hours)}</b>` : ""}</article>`).join("\n")}
    </div>
  </section>

  `;
      h = h.replace('<section id="contact"', () => sec + '<section id="contact"').replace('    <a href="#contact">', () => `    <a href="#places">${esc(U.places)}</a>
    <a href="#contact">`);
    }
    return { "index.html": h, "style.css": css, "app.js": js };
  }
  function place(h, paths) {
    h = String(h || "");
    const used = { hero: 0, products: 0, story: 0, gallery: 0 }, left = (paths || []).slice();
    const U = labels(((/<html[^>]*lang="([^"]+)"/.exec(h) || [])[1] || "en").slice(0, 2));
    const bg = (p) => `style="background-image:url('${p}')"`;
    if (left.length && !/class="hero-img"/.test(h) && /<section class="hero">/.test(h)) {
      h = h.replace('<section class="hero">', `<section class="hero has-img">
    <img class="hero-img" src="${left.shift()}" alt="">`);
      used.hero = 1;
    }
    h = h.replace(/<div class="ph prod-ph" role="img"/g, (m) => left.length ? (used.products++, `<div class="ph prod-ph" ${bg(left.shift())} role="img"`) : m);
    if (left.length) h = h.replace(/<figure class="media reveal"><div class="ph" role="img"/, (m) => (used.story = 1, `<figure class="media reveal"><div class="ph" ${bg(left.shift())} role="img"`));
    if (left.length) {
      const solo = left.length === 1 && !/<div class="gallery">/.test(h), tiles = left.map((p, i) => `      <div class="ph reveal${solo ? " solo" : i % 4 === 0 ? " tall" : i % 4 === 3 ? " wide" : ""}" ${bg(p)} role="img" aria-label="${esc(U.gallery)}"></div>`).join("\n");
      used.gallery = left.length;
      if (/<div class="gallery">/.test(h)) h = h.replace(/(<div class="gallery">[\s\S]*?)(\n?\s*<\/div>\s*<\/section>)/, (m, a, b) => a + "\n" + tiles + b);
      else {
        const sec = `<section id="gallery" class="section">
    <div class="head reveal"><p class="eyebrow">${esc(U.gallery)}</p><h2 class="title">${esc(U.look)}</h2></div>
    <div class="gallery">
${tiles}
    </div>
  </section>

  `;
        h = /<section id="contact"/.test(h) ? h.replace(/<section id="contact"/, sec + '<section id="contact"') : h.replace("</main>", sec + "</main>");
        if (!/href="#gallery"/.test(h)) h = h.replace(/(<nav class="links"[^>]*>[\s\S]*?)(\s*<a href="#contact">)/, (m, a, b) => a + `
    <a href="#gallery">${esc(U.gallery)}</a>` + b);
      }
    }
    return { html: h, used };
  }
  function mend(F) {
    let j = F && F["app.js"], h = F && F["index.html"], done = false;
    if (typeof j !== "string" || !/^\/\* KC Motion/.test(j)) return false;
    if (/var themes=\["noir","ivory","ocean","dark"\]/.test(j)) {
      const a = j.indexOf("/* Dark mode toggle */"), b = j.indexOf("/* Headline words");
      if (a >= 0 && b > a) {
        j = j.slice(0, a) + js.slice(js.indexOf("/* Day and night:"), js.indexOf("/* Headline words")) + j.slice(b);
        done = true;
        const icon = /<svg width="20" height="20" viewBox="0 0 20 20"[\s\S]*?<\/svg>/, now = /<svg width="20" height="20" viewBox="0 0 24 24"[\s\S]*?<\/svg>/.exec(html);
        if (typeof h === "string" && now) h = h.replace(icon, () => now[0]);
      }
    }
    const g = j.indexOf("/* GSAP smooth button interactions");
    if (g >= 0 && /gsap\.from\(card,/.test(j)) {
      const own = /kinetic|stagger-reveal|morph|touch-target|illustration/.test(h || ""), end = j.lastIndexOf("})();");
      if (own || end < g) j = j.replace(/document\.querySelectorAll\("\.card"\)\.forEach\(function\(card,i\)\{\s*gsap\.from\(card,\{[\s\S]*?\}\);\s*\}\);/, "");
      else j = j.slice(0, g).trimEnd() + "\n" + j.slice(end);
      done = true;
      if (typeof h === "string" && !/gsap/.test(j) && !/gsap\./.test(h.replace(/<script src="[^"]*"><\/script>/g, ""))) h = h.replace(/<script src="https:\/\/cdnjs\.cloudflare\.com\/ajax\/libs\/gsap\/[^"]*"><\/script>\n?/g, "");
    }
    if (done) {
      F["app.js"] = j;
      if (typeof h === "string") F["index.html"] = h;
    }
    return done;
  }
  window.kcSiteStarter = {
    esc,
    clean,
    honest,
    hasNumber,
    priced,
    asWritten,
    mend,
    words,
    LBL,
    labels,
    langOf,
    files: function() {
      return { "index.html": html, "style.css": css, "app.js": js };
    },
    brief,
    ask: ASK,
    check: CHECK,
    truth: TRUE,
    told,
    toldText,
    truthful,
    given,
    onlyNew,
    review: check,
    parse,
    build,
    fallback,
    place,
    layoutFor,
    isMotion: function(F) {
      return /^\/\* KC Motion/.test(F && F["style.css"] || "");
    },
    json,
    /* A website request: the words people use when they want a site, page or shop online. */
    /* a website, or a page for a business. "A stock app for my shop" is an app: a shop, a cafe or a salon alone does not make it a website */
    wants: function(t) {
      t = String(t || "");
      if (/\b(game|quiz|to-?do|calculator|app that|web ?app)\b/i.test(t)) return false;
      if (/\b(juegos?|cuestionario|jeu|jeux|spiel|rätsel|jogo|oyun\w*|permainan|kuis|calculadora|calculatrice|rechner|hesap makinesi|kalkulator)\b/i.test(t) || /(игр[ауы]|викторин|калькулятор|游戏|遊戲|测验|計算機|计算器|ゲーム|クイズ|電卓|गेम|क्विज़?|कैलकुलेटर|ਗੇਮ|ਕੁਇਜ਼|گیم|کوئز|کیلکولیٹر|لعبة|حاسبة|গেম|কুইজ|ক্যালকুলেটর)/.test(t)) return false;
      if (/\b(web ?site|site|landing|home ?page|web ?page|portfolio|online (shop|store)|page for my|business page|rebuild my|sitio|p[aá]gina web|(una|la|mi|tu|nueva) web|web (para|de) (mi|un|una|el|la)|portafolios?|portofolio|portfolyo|portf[oó]lio|web ?seite|internetseite|homepage|web ?auftritt|page web|vitrine en ligne|(web|internet) sayfas\w*|(web|internet) sitesi\w*|sitesi|situs|laman|halaman web|loja virtual|tienda online|boutique en ligne|onlineshop)\b/i.test(t) || /(portf[oó]lio|сайт|лендинг|портфолио|интернет-магазин|веб-?страниц|वेब ?साइट|वेब ?पेज|पोर्टफ़?ोलियो|ویب ?سائٹ|ویب ?پیج|پورٹ ?فولیو|ਵੈੱ?ਬ ?ਸਾਈਟ|ਪੋਰਟਫ਼?ੋਲੀਓ|ওয়েব ?সাইট|ওয়েব ?পেজ|পোর্টফোলিও|موقع|صفحة ويب|بورتفوليو|ملف أعمال|معرض أعمال|متجر إلكتروني|网站|網站|网页|網頁|官网|官網|作品集|主页|サイト|ホームページ|ウェブページ|ポートフォリオ)/i.test(t)) return true;
      return /\b(restaurant|cafe|salon|shop|redesign)\b/i.test(t) && !/\b(apps?|application|tool|tracker|manager|management|system|software|program|script|bot|dashboard|stock|inventory|pos|billing|invoices?|receipts?|planner|scheduler|list|log|database|spreadsheet|counter|timer|generator|python|code)\b/i.test(t);
    }
  };
})();
