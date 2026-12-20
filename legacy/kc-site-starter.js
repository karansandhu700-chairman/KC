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
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/gsap.min.js"><\/script>
<script src="https://cdnjs.cloudflare.com/ajax/libs/gsap/3.12.2/ScrollTrigger.min.js"><\/script>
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
    <button class="theme-toggle" type="button" aria-label="Toggle dark mode" data-theme-toggle>
      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
        <circle class="sun" cx="10" cy="10" r="4" opacity="1" style="transition: opacity .3s"/>
        <path class="moon" d="M12 2a8 8 0 1 0 8 8 8 8 0 0 1-8-8z" opacity="0" style="transition: opacity .3s"/>
      </svg>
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
[data-theme="noir"]{--bg:#0d0e11;--bg2:#15171c;--ink:#f1ece2;--mute:#a39d92;--line:rgba(255,255,255,.10);--accent:#c9a35c;--accent2:#ead4a2;--glass:rgba(255,255,255,.06);--a1:#c9a35c;--a2:#5b4a8a;--a3:#1f5d63}
[data-theme="ivory"]{--bg:#f6f3ec;--bg2:#ece7dc;--ink:#18181b;--mute:#6b665d;--line:rgba(0,0,0,.10);--accent:#18181b;--accent2:#8a6a30;--glass:rgba(255,255,255,.55);--a1:#e8c98f;--a2:#c7b8e8;--a3:#a9d6cf}
[data-theme="ocean"]{--bg:#06141c;--bg2:#0b1f2a;--ink:#e8f4f6;--mute:#93aab3;--line:rgba(255,255,255,.10);--accent:#5fd4c4;--accent2:#b8f2ea;--glass:rgba(255,255,255,.06);--a1:#1e8a8a;--a2:#2b4fa8;--a3:#5fd4c4}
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

.burger{display:none;width:42px;height:42px;border:0;border-radius:50%;background:var(--glass);color:var(--ink);position:relative}
.burger span{position:absolute;left:12px;right:12px;height:1.5px;background:currentColor;transition:transform .35s var(--ease)}
.burger span:first-child{top:17px}.burger span:last-child{top:24px}
.menu-open .burger span:first-child{transform:translateY(3.5px) rotate(45deg)}
.menu-open .burger span:last-child{transform:translateY(-3.5px) rotate(-45deg)}

/* Buttons with smooth GSAP interactions */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;height:52px;padding:0 26px;border-radius:999px;font:600 15px/1 var(--accent-font);transition:transform .35s var(--ease),box-shadow .35s,background .3s;will-change:transform;position:relative;overflow:hidden;cursor:pointer}
.btn::before{content:'';position:absolute;inset:0;background:rgba(255,255,255,.1);transform:translateX(-100%);transition:transform .4s var(--ease)}
.btn:hover::before{transform:translateX(0)}
.btn:active{transform:scale(.96)}
.btn-solid{background:var(--accent);color:var(--bg);box-shadow:0 10px 40px -10px var(--accent);font-weight:700}
.btn-solid:hover{box-shadow:0 16px 50px -8px var(--accent);background:var(--accent2)}
.btn-glass{border:1px solid var(--line);background:var(--glass);-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}
.btn-glass:hover{border-color:var(--accent);background:color-mix(in srgb,var(--glass) 60%,var(--accent))}
.nav-cta{height:42px;padding:0 18px;font-size:14px}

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
.btn-sm{height:42px;padding:0 18px;font-size:14px}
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

/* Phase 2: Kinetic typography */
.kinetic{display:inline-block;overflow:hidden;line-height:1.1}
.kinetic span{display:block;opacity:0;transform:translateY(100%);transition:opacity .6s cubic-bezier(.34,1.56,.64,1),transform .6s cubic-bezier(.34,1.56,.64,1)}
.kinetic.active span{opacity:1;transform:translateY(0)}

/* Staggered reveal for lists and grids */
.stagger-reveal{opacity:0;transform:translateY(32px)}
.stagger-reveal.in{opacity:1;transform:translateY(0);transition:opacity .8s var(--ease),transform .8s var(--ease)}

/* Phase 3: SVG morphing shapes */
.morph{position:relative;width:100%;max-width:280px;margin:0 auto}
.morph svg{width:100%;height:auto;display:block}
.morph-path{fill:none;stroke:var(--accent);stroke-width:2;stroke-linecap:round;stroke-linejoin:round;transition:stroke-dasharray 2s var(--ease),stroke 1s;stroke-dasharray:1000;stroke-dashoffset:1000}
.morph.active .morph-path{stroke-dashoffset:0;stroke:var(--accent2)}

/* Gesture swipe hint */
.swipe-hint{position:absolute;bottom:20px;left:50%;transform:translateX(-50%);font:12px var(--body);color:var(--mute);opacity:.6;animation:float 2s ease-in-out infinite}
@keyframes float{0%,100%{transform:translateX(-50%) translateY(0)},50%{transform:translateX(-50%) translateY(-8px)}}

/* Touch interaction feedback */
.touch-target{cursor:grab;user-select:none;transition:opacity .3s}
.touch-target:active{opacity:.8;cursor:grabbing}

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
  const js = `/* KC Motion: smooth animations with GSAP, dark mode toggle, respects reduce motion. */
(function(){
var reduce=matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll("[data-year]").forEach(function(e){ e.textContent=new Date().getFullYear(); });

/* Dark mode toggle */
var themeToggle=document.querySelector("[data-theme-toggle]");
if(themeToggle){
  var saved=localStorage.getItem("kcTheme")||"noir";
  var themes=["noir","ivory","ocean","dark"];
  var current=themes.indexOf(saved)>=0?saved:"noir";
  document.documentElement.setAttribute("data-theme",current);

  var updateTheme=function(){
    var idx=(themes.indexOf(current)+1)%themes.length;
    current=themes[idx];
    document.documentElement.setAttribute("data-theme",current);
    localStorage.setItem("kcTheme",current);
    var sun=themeToggle.querySelector(".sun");
    var moon=themeToggle.querySelector(".moon");
    if(sun) sun.style.opacity=current==="dark"?0:1;
    if(moon) moon.style.opacity=current==="dark"?1:0;
  };

  updateTheme();
  themeToggle.addEventListener("click",updateTheme);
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
  var io=new IntersectionObserver(function(es){ es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add("in"); io.unobserve(en.target); } }); },{threshold:.12,rootMargin:"0px 0px -6% 0px"});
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

/* GSAP smooth button interactions if library is loaded */
if(typeof gsap!=="undefined"&&!reduce){
  document.querySelectorAll(".btn").forEach(function(btn){
    btn.addEventListener("mouseenter",function(){
      gsap.to(btn,{duration:.3,scale:1.05,ease:"power2.out"});
    });
    btn.addEventListener("mouseleave",function(){
      gsap.to(btn,{duration:.3,scale:1,ease:"power2.out"});
    });
  });

  /* Phase 2: Scroll-triggered animations with spring physics */
  if(typeof ScrollTrigger!=="undefined"){
    gsap.registerPlugin(ScrollTrigger);
    document.querySelectorAll(".card").forEach(function(card,i){
      gsap.from(card,{
        scrollTrigger:{trigger:card,start:"top 85%",toggleActions:"play none none none"},
        y:60,opacity:0,duration:1.2,delay:i*0.08,ease:"back.out"
      });
    });

    /* Staggered list reveals */
    document.querySelectorAll(".stagger-reveal").forEach(function(el,i){
      gsap.from(el,{
        scrollTrigger:{trigger:el.parentElement,start:"top 80%"},
        y:40,opacity:0,duration:.8,delay:i*0.1,ease:"power2.out"
      });
    });
  }

  /* Phase 2: Kinetic typography - word by word reveal */
  document.querySelectorAll(".kinetic").forEach(function(el){
    var words=el.textContent.trim().split(/s+/);
    el.innerHTML=words.map(function(w){return '<span>'+w.replace(/</g,"&lt;")+'</span>';}).join(" ");

    setTimeout(function(){
      el.classList.add("active");
      var spans=el.querySelectorAll("span");
      spans.forEach(function(sp,i){
        sp.style.transitionDelay=(i*80)+"ms";
      });
    },100);
  });

  /* Phase 3: SVG morphing shapes on scroll */
  if(typeof ScrollTrigger!=="undefined"){
    document.querySelectorAll(".morph").forEach(function(morph){
      gsap.to(morph,{
        scrollTrigger:{trigger:morph,start:"top 70%",toggleActions:"play none none none"},
        duration:1.5,onStart:function(){
          morph.classList.add("active");
        }
      });
    });
  }

  /* Phase 3: Gesture interactions (swipe, drag) */
  document.querySelectorAll(".touch-target").forEach(function(el){
    var startX=0,startY=0;

    el.addEventListener("touchstart",function(e){
      startX=e.touches[0].clientX;
      startY=e.touches[0].clientY;
    });

    el.addEventListener("touchmove",function(e){
      var deltaX=e.touches[0].clientX-startX;
      var deltaY=e.touches[0].clientY-startY;

      if(Math.abs(deltaX)>Math.abs(deltaY)&&Math.abs(deltaX)>50){
        el.style.opacity=.7;
        if(typeof gsap!=="undefined"){
          gsap.to(el,{x:deltaX*0.1,duration:.2,overwrite:"auto"});
        }
      }
    });

    el.addEventListener("touchend",function(){
      el.style.opacity=1;
      if(typeof gsap!=="undefined"){
        gsap.to(el,{x:0,duration:.4,ease:"back.out"});
      }
    });
  });

  /* Phase 3: Illustration reveal (SVG path animation) */
  document.querySelectorAll("svg.illustration").forEach(function(svg){
    var paths=svg.querySelectorAll("path");
    paths.forEach(function(p,i){
      var len=p.getTotalLength();
      p.style.strokeDasharray=len;
      p.style.strokeDashoffset=len;

      if(typeof gsap!=="undefined"&&typeof ScrollTrigger!=="undefined"){
        gsap.to(p,{
          strokeDashoffset:0,
          duration:2,
          delay:i*0.1,
          scrollTrigger:{trigger:svg,start:"top 70%"},
          ease:"power2.inOut"
        });
      }
    });
  });
}
})();
`;
  const brief = `PHASE 3 FEATURES (now live): SVG morphing shapes, gesture swipe/drag interactions, illustration reveals, touch feedback.
PHASE 2 FEATURES: Spring physics on scroll reveals, kinetic typography (word-by-word reveals), staggered sequences.
PHASE 1 FEATURES: Dark mode, variable fonts, GSAP smooth buttons, ScrollTrigger, theme persistence.

WEBSITE QUALITY BAR (every website you build must meet it):
- New websites start from the KC Motion starter already in the project: index.html, style.css and app.js. Keep style.css and app.js (they hold the look and the motion). Rewrite index.html with the user's real content using the same classes: .nav, .hero with .display.split headline, .marquee, .section, .cards/.card.glow, .split-row, .gallery, .band, .foot, and .reveal on blocks that should fade in. Add or remove sections to fit the business. Only edit style.css to change the theme tokens or add a few rules; never replace it with a plain stylesheet.
- Pick the theme on <html data-theme="...">: "noir" (dark, gold; luxury, restaurants, salons, events), "ivory" (light, calm; clinics, studios, portfolios, shops), "ocean" (dark, teal; tech, travel, fitness). To use brand colours, change --accent, --a1, --a2 and --a3 in that theme.
- Copy: short, specific and human. A headline of 4 to 9 words. No lorem ipsum, no "Welcome to our website", no invented reviews, ratings, awards or numbers. Write "Price on request" if you do not know a price, and say so in your summary.
- Photos: use only photos the user gave (as files in the project) on .ph blocks with style="background-image:url(file)", or an <img class="hero-img"> as the first child of .hero. Never link to image.pollinations.ai or any free image generator: visitors would see a "limit reached" picture. Without photos, keep the designed colour blocks.
- Contact: real links only. WhatsApp as https://wa.me/<number with country code>, phone as tel:, email as mailto:. Ask for details you do not have instead of inventing them.
- It must work on a phone first: test the menu, nothing wider than the screen, buttons at least 44px tall.`;
  const ASK = `You write the content for a small business website. Reply with ONLY one JSON object, no other text:
{"theme":"noir|ivory|ocean","brand":"the business name exactly as the user wrote it, or empty","eyebrow":"short line, e.g. Specialty coffee \xB7 Leeds","headline":"4 to 9 words, specific and vivid, never 'Welcome to'","lead":"one or two sentences: what, who for, why different","cta":"main button text, 1 to 3 words","offerTitle":"section title","offers":[{"title":"a product or service the user named, in their words","text":"one honest line","price":"only a price the user wrote, otherwise exactly 'Price on request'"}],"storyTitle":"","story":"two or three sentences","reasons":["","",""],"marquee":["4 to 6 short words or phrases"],"photos":{"hero":"precise photo description","story":"","gallery":["","","",""]},"contactTitle":"","contactText":"","whatsapp":"digits with country code or empty","phone":"","email":"","address":"","hours":"","seoDescription":"under 155 characters","ui":{"price":"'Price on request' in the user's language","whatsapp":"'Message on WhatsApp' in the user's language","call":"'Call' in the user's language","email":"'Send an email' in the user's language","story":"'Our story' in the user's language","contact":"'Contact' in the user's language"}}
Rules: offers are the products or services the user named, one per item ("weddings and portraits" means two offers; up to 6); if they named none, return []. Always write a story and three reasons from what the user said. Never make up products, sales, prices or a business name, and never claim anything the user did not say (delivery, online booking, years in business, awards, who it is for). Use only facts the user gave; leave unknown contact fields empty and never invent reviews, ratings, awards or numbers. Theme: noir for food, luxury, salons, events; ivory for clinics, studios, portfolios, shops; ocean for tech, travel, fitness. Photo descriptions: subject, setting, light, mood, "editorial photograph". Write in the user's language.`;
  const CHECK = `Read a request for a website. Reply with ONLY one JSON object, no other text:
{"kind":"the kind of business or website the user said (e.g. barber shop, cafe, wedding photographer), or empty","brand":"the name exactly as the user wrote it, or empty","offers":["each product or service the user named, in their words"],"contact":"phone, WhatsApp or email the user gave, or empty","city":"town or area the user gave, or empty","intro":"one short friendly line in the user's language saying you have a few questions before you design it","outro":"one short line in the user's language: answer in one message, or tell you to build it now with what they gave","questions":["short friendly questions, in the user's language, ONLY for what is missing: what kind of business it is, its name, what it sells or offers (with prices if they want prices shown), how customers should contact them, and where it is"]}
Never guess or fill in anything the user did not write.`;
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
  function parse(text) {
    let t = String(text || "");
    t = t.replace(/^```(?:json)?\s*\n?/i, "").replace(/\n?```\s*$/, "");
    const i = t.indexOf("{"), j = t.lastIndexOf("}");
    if (i < 0 || j <= i) return null;
    let raw = t.slice(i, j + 1);
    raw = raw.replace(/,\s*([}\]])/g, "$1");
    try {
      const o = JSON.parse(raw);
      return o && typeof o === "object" && (o.headline || o.brand || o.offers) ? o : null;
    } catch (e) {
      return null;
    }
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
    }) : ""), eyebrow: "", headline: brand || kind ? "Welcome to " + (brand || kind) : "Your business", lead: "", cta: "Get in touch", offerTitle: "", offers, storyTitle: "", story: "", reasons: [], marquee: brand ? [brand] : kind ? [kind] : [], photos: {}, contactTitle: "", contactText: "", whatsapp: String(review.contact || "").replace(/\D/g, "").length >= 7 ? String(review.contact || "").replace(/\D/g, "") : "", phone: "", email: /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(review.contact || "") ? review.contact : "", address: review.city || "", hours: "", seoDescription: "", ui: {}, kind, named: review.offers || [] };
  }
  const LBL = {
    en: { price: "Price on request", whatsapp: "Message on WhatsApp", call: "Call", email: "Send an email", story: "Our story", contact: "Contact", gallery: "Gallery", book: "Book", order: "Order", menu: "Menu", services: "Services and prices", products: "Products", work: "Work", look: "A closer look" },
    hi: { price: "\u0915\u0940\u092E\u0924 \u092A\u0942\u091B\u0947\u0902", whatsapp: "WhatsApp \u092A\u0930 \u0938\u0902\u0926\u0947\u0936 \u092D\u0947\u091C\u0947\u0902", call: "\u0915\u0949\u0932 \u0915\u0930\u0947\u0902", email: "\u0908\u092E\u0947\u0932 \u092D\u0947\u091C\u0947\u0902", story: "\u0939\u092E\u093E\u0930\u0940 \u0915\u0939\u093E\u0928\u0940", contact: "\u0938\u0902\u092A\u0930\u094D\u0915", gallery: "\u0917\u0948\u0932\u0930\u0940", book: "\u092C\u0941\u0915 \u0915\u0930\u0947\u0902", order: "\u0911\u0930\u094D\u0921\u0930 \u0915\u0930\u0947\u0902", menu: "\u092E\u0947\u0928\u094D\u092F\u0942", services: "\u0938\u0947\u0935\u093E\u090F\u0901 \u0914\u0930 \u0926\u093E\u092E", products: "\u092A\u094D\u0930\u094B\u0921\u0915\u094D\u091F", work: "\u0915\u093E\u092E", look: "\u0915\u0930\u0940\u092C \u0938\u0947 \u0926\u0947\u0916\u0947\u0902" },
    ur: { price: "\u0642\u06CC\u0645\u062A \u06A9\u06D2 \u0644\u06CC\u06D2 \u0631\u0627\u0628\u0637\u06C1 \u06A9\u0631\u06CC\u06BA", whatsapp: "WhatsApp \u067E\u0631 \u067E\u06CC\u063A\u0627\u0645 \u0628\u06BE\u06CC\u062C\u06CC\u06BA", call: "\u06A9\u0627\u0644 \u06A9\u0631\u06CC\u06BA", email: "\u0627\u06CC \u0645\u06CC\u0644 \u0628\u06BE\u06CC\u062C\u06CC\u06BA", story: "\u06C1\u0645\u0627\u0631\u06CC \u06A9\u06C1\u0627\u0646\u06CC", contact: "\u0631\u0627\u0628\u0637\u06C1", gallery: "\u06AF\u06CC\u0644\u0631\u06CC", book: "\u0628\u06A9 \u06A9\u0631\u06CC\u06BA", order: "\u0622\u0631\u0688\u0631 \u06A9\u0631\u06CC\u06BA", menu: "\u0645\u06CC\u0646\u0648", services: "\u0633\u0631\u0648\u0633\u0632 \u0627\u0648\u0631 \u0642\u06CC\u0645\u062A\u06CC\u06BA", products: "\u067E\u0631\u0648\u0688\u06A9\u0679\u0633", work: "\u06A9\u0627\u0645", look: "\u0642\u0631\u06CC\u0628 \u0633\u06D2 \u062F\u06CC\u06A9\u06BE\u06CC\u06BA" },
    ar: { price: "\u0627\u0644\u0633\u0639\u0631 \u0639\u0646\u062F \u0627\u0644\u0637\u0644\u0628", whatsapp: "\u0631\u0627\u0633\u0644\u0646\u0627 \u0639\u0644\u0649 \u0648\u0627\u062A\u0633\u0627\u0628", call: "\u0627\u062A\u0635\u0644", email: "\u0623\u0631\u0633\u0644 \u0628\u0631\u064A\u062F\u064B\u0627", story: "\u0642\u0635\u062A\u0646\u0627", contact: "\u062A\u0648\u0627\u0635\u0644", gallery: "\u0627\u0644\u0645\u0639\u0631\u0636", book: "\u0627\u062D\u062C\u0632", order: "\u0627\u0637\u0644\u0628", menu: "\u0627\u0644\u0642\u0627\u0626\u0645\u0629", services: "\u0627\u0644\u062E\u062F\u0645\u0627\u062A \u0648\u0627\u0644\u0623\u0633\u0639\u0627\u0631", products: "\u0627\u0644\u0645\u0646\u062A\u062C\u0627\u062A", work: "\u0623\u0639\u0645\u0627\u0644\u0646\u0627", look: "\u0646\u0638\u0631\u0629 \u0623\u0642\u0631\u0628" },
    pa: { price: "\u0A15\u0A40\u0A2E\u0A24 \u0A2A\u0A41\u0A71\u0A1B\u0A4B", whatsapp: "WhatsApp '\u0A24\u0A47 \u0A38\u0A41\u0A28\u0A47\u0A39\u0A3E \u0A2D\u0A47\u0A1C\u0A4B", call: "\u0A15\u0A3E\u0A32 \u0A15\u0A30\u0A4B", email: "\u0A08\u0A2E\u0A47\u0A32 \u0A2D\u0A47\u0A1C\u0A4B", story: "\u0A38\u0A3E\u0A21\u0A40 \u0A15\u0A39\u0A3E\u0A23\u0A40", contact: "\u0A38\u0A70\u0A2A\u0A30\u0A15", gallery: "\u0A17\u0A48\u0A32\u0A30\u0A40", book: "\u0A2C\u0A41\u0A71\u0A15 \u0A15\u0A30\u0A4B", order: "\u0A06\u0A30\u0A21\u0A30 \u0A15\u0A30\u0A4B", menu: "\u0A2E\u0A40\u0A28\u0A42", services: "\u0A38\u0A47\u0A35\u0A3E\u0A35\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A15\u0A40\u0A2E\u0A24\u0A3E\u0A02", products: "\u0A09\u0A24\u0A2A\u0A3E\u0A26", work: "\u0A15\u0A70\u0A2E", look: "\u0A28\u0A47\u0A5C\u0A3F\u0A13\u0A02 \u0A26\u0A47\u0A16\u0A4B" },
    bn: { price: "\u09A6\u09BE\u09AE \u099C\u09BE\u09A8\u09A4\u09C7 \u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8", whatsapp: "WhatsApp-\u098F \u09AE\u09C7\u09B8\u09C7\u099C \u0995\u09B0\u09C1\u09A8", call: "\u0995\u09B2 \u0995\u09B0\u09C1\u09A8", email: "\u0987\u09AE\u09C7\u09B2 \u09AA\u09BE\u09A0\u09BE\u09A8", story: "\u0986\u09AE\u09BE\u09A6\u09C7\u09B0 \u0997\u09B2\u09CD\u09AA", contact: "\u09AF\u09CB\u0997\u09BE\u09AF\u09CB\u0997", gallery: "\u0997\u09CD\u09AF\u09BE\u09B2\u09BE\u09B0\u09BF", book: "\u09AC\u09C1\u0995 \u0995\u09B0\u09C1\u09A8", order: "\u0985\u09B0\u09CD\u09A1\u09BE\u09B0 \u0995\u09B0\u09C1\u09A8", menu: "\u09AE\u09C7\u09A8\u09C1", services: "\u09B8\u09C7\u09AC\u09BE \u0993 \u09A6\u09BE\u09AE", products: "\u09AA\u09A3\u09CD\u09AF", work: "\u0995\u09BE\u099C", look: "\u0995\u09BE\u099B \u09A5\u09C7\u0995\u09C7 \u09A6\u09C7\u0996\u09C1\u09A8" },
    ja: { price: "\u4FA1\u683C\u306F\u304A\u554F\u3044\u5408\u308F\u305B\u304F\u3060\u3055\u3044", whatsapp: "WhatsApp\u3067\u30E1\u30C3\u30BB\u30FC\u30B8", call: "\u96FB\u8A71\u3059\u308B", email: "\u30E1\u30FC\u30EB\u3092\u9001\u308B", story: "\u79C1\u305F\u3061\u306E\u30B9\u30C8\u30FC\u30EA\u30FC", contact: "\u304A\u554F\u3044\u5408\u308F\u305B", gallery: "\u30AE\u30E3\u30E9\u30EA\u30FC", book: "\u4E88\u7D04\u3059\u308B", order: "\u6CE8\u6587\u3059\u308B", menu: "\u30E1\u30CB\u30E5\u30FC", services: "\u30B5\u30FC\u30D3\u30B9\u3068\u6599\u91D1", products: "\u5546\u54C1", work: "\u4F5C\u54C1", look: "\u30AE\u30E3\u30E9\u30EA\u30FC" },
    zh: { price: "\u4EF7\u683C\u8BF7\u54A8\u8BE2", whatsapp: "WhatsApp \u7559\u8A00", call: "\u81F4\u7535", email: "\u53D1\u9001\u90AE\u4EF6", story: "\u6211\u4EEC\u7684\u6545\u4E8B", contact: "\u8054\u7CFB", gallery: "\u56FE\u5E93", book: "\u9884\u7EA6", order: "\u4E0B\u5355", menu: "\u83DC\u5355", services: "\u670D\u52A1\u4E0E\u4EF7\u683C", products: "\u5546\u54C1", work: "\u4F5C\u54C1", look: "\u7EC6\u8282\u4E00\u89C8" },
    ru: { price: "\u0426\u0435\u043D\u0430 \u043F\u043E \u0437\u0430\u043F\u0440\u043E\u0441\u0443", whatsapp: "\u041D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u0432 WhatsApp", call: "\u041F\u043E\u0437\u0432\u043E\u043D\u0438\u0442\u044C", email: "\u041D\u0430\u043F\u0438\u0441\u0430\u0442\u044C \u043D\u0430 email", story: "\u041D\u0430\u0448\u0430 \u0438\u0441\u0442\u043E\u0440\u0438\u044F", contact: "\u041A\u043E\u043D\u0442\u0430\u043A\u0442\u044B", gallery: "\u0413\u0430\u043B\u0435\u0440\u0435\u044F", book: "\u0417\u0430\u043F\u0438\u0441\u0430\u0442\u044C\u0441\u044F", order: "\u0417\u0430\u043A\u0430\u0437\u0430\u0442\u044C", menu: "\u041C\u0435\u043D\u044E", services: "\u0423\u0441\u043B\u0443\u0433\u0438 \u0438 \u0446\u0435\u043D\u044B", products: "\u0422\u043E\u0432\u0430\u0440\u044B", work: "\u0420\u0430\u0431\u043E\u0442\u044B", look: "\u041F\u043E\u0434\u0440\u043E\u0431\u043D\u0435\u0435" }
  };
  function labels(lang, ui) {
    const own = LBL[lang] && lang !== "en";
    const fromModel = Object.fromEntries(Object.entries(ui && typeof ui === "object" ? ui : {}).filter(([k, v]) => typeof v === "string" && v.trim() && v.length < 40 && !/language/i.test(v) && !(own && /^[\x00-\x7F]*$/.test(v))));
    return Object.assign({}, LBL.en, own ? LBL[lang] : {}, fromModel);
  }
  function langOf(t) {
    t = String(t || "");
    return /[\u0600-\u06FF]/.test(t) ? /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t) ? "ur" : "ar" : /[\u0900-\u097F]/.test(t) ? "hi" : /[\u0A00-\u0A7F]/.test(t) ? "pa" : /[\u0980-\u09FF]/.test(t) ? "bn" : /[\u3040-\u30FF]/.test(t) ? "ja" : /[\u4E00-\u9FFF]/.test(t) ? "zh" : /[\u0400-\u04FF]/.test(t) ? "ru" : "en";
  }
  function layoutFor(kind, said) {
    const t = (String(kind || "") + " " + String(said || "")).toLowerCase();
    if (/barber|salon|spa\b|clinic|dentist|dental|gym|fitness|yoga|pilates|tutor|tuition|coach|repair|plumb|electrician|cleaning|nail|beauty|massage|physio|therap|lawyer|solicitor|accountant|mechanic|garage|tattoo|groom|parlou?r|सैलून|पार्लर|ਸੈਲੂਨ|سیلون|پارلر|صالون/.test(t)) return "services";
    if (/caf[eé]|coffee|restaurant|bakery|bakehouse|\bbar\b|\bpub\b|food|kitchen|dhaba|pizza|sweets?\b|bistro|\btea\b|juice|burger|grill|catering|diner|eatery|बेकरी|ढाबा|रेस्टोरेंट|रेस्तरां|कैफ़े|कैफे|मिठाई|کیفے|ریسٹورنٹ|بیکری|ڈھابہ|مٹھائی|ਬੇਕਰੀ|ਢਾਬਾ|ਰੈਸਟੋਰੈਂਟ|ਮਿਠਾਈ|مطعم|مقهى|ресторан|кафе|пекарн|餐|咖啡|面包|カフェ|レストラン|パン/.test(t)) return "menu";
    if (/portfolio|photograph|artist|designer|illustrat|architect|wedding|film ?maker|videograph|musician|creative|freelanc|फ़ोटोग्राफ|फोटोग्राफ|فوٹوگراف|ਫੋਟੋਗ੍ਰਾਫ/.test(t)) return "portfolio";
    if (/shop|store|boutique|cloth|fashion|jewel|product|\bsell|market|दुकान|बुटीक|دکان|بوتیک|ਦੁਕਾਨ|ਬੁਟੀਕ|متجر|магазин|店/.test(t)) return "shop";
    return "classic";
  }
  function build(c, said) {
    said = String(said || "");
    const th = ["noir", "ivory", "ocean"].includes(c.theme) ? c.theme : "noir";
    const lang = langOf(said), layout = layoutFor(c.kind, said);
    if (lang === "ur" || lang === "ar") {
      const M = { "\u093E": "\u0627", "\u0A3E": "\u0627", "\u09BE": "\u0627", "\u0928": "\u0646", "\u0A28": "\u0646", "\u09A8": "\u09A8", "\u092E": "\u0645", "\u0A2E": "\u0645", "\u0930": "\u0631", "\u0A30": "\u0631", "\u0932": "\u0644", "\u0A32": "\u0644" };
      M["\u09A8"] = "\u0646";
      const fix = (v) => typeof v === "string" ? v.replace(/[\u0900-\u0DFF]/g, (ch) => M[ch] || "") : Array.isArray(v) ? v.map(fix) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, fix(x)])) : v;
      c = fix(c);
    }
    const U = labels(lang, c.ui);
    let offers = (Array.isArray(c.offers) ? c.offers : []).filter((o) => o && grounded(o.title, said)).slice(0, 6);
    if (!offers.length && Array.isArray(c.named)) offers = c.named.slice(0, 6).map((n) => ({ title: String(n).replace(/^./, (x) => x.toUpperCase()), text: "", price: "" }));
    if (!c.brand || !said.toLowerCase().includes(String(c.brand).toLowerCase())) c.brand = c.kind ? String(c.kind).replace(/^./, (x) => x.toUpperCase()) : "Your business";
    const reasons = (Array.isArray(c.reasons) ? c.reasons : []).filter(Boolean).slice(0, 4);
    const words2 = (Array.isArray(c.marquee) && c.marquee.length ? c.marquee : [c.brand]).slice(0, 6).map(esc);
    const ph = c.photos || {};
    const wa = String(c.whatsapp || "").replace(/\D/g, ""), tel = String(c.phone || "").replace(/[^\d+]/g, ""), mail = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.email || "") ? c.email : "";
    const links = [
      wa && `<a class="btn btn-solid" href="https://wa.me/${wa}" target="_blank" rel="noopener">${esc(U.whatsapp)}</a>`,
      tel && `<a class="btn ${wa ? "btn-glass" : "btn-solid"}" href="tel:${tel}">${esc(U.call)} ${esc(c.phone)}</a>`,
      mail && `<a class="btn ${wa || tel ? "btn-glass" : "btn-solid"}" href="mailto:${esc(mail)}">${esc(U.email)}</a>`
    ].filter(Boolean);
    const main = links.length ? wa ? `https://wa.me/${wa}` : tel ? `tel:${tel}` : `mailto:${mail}` : "#contact";
    let h = html.replace('<html lang="en" data-theme="noir">', `<html lang="${lang}"${lang === "ar" || lang === "ur" ? ' dir="rtl"' : ""} data-theme="${th}">`).replace(/<title>[^<]*<\/title>/, `<title>${esc(c.brand)}${c.eyebrow ? " \xB7 " + esc(c.eyebrow) : ""}</title>`).replace(/(name="description" content=")[^"]*/, "$1" + esc(c.seoDescription || c.lead)).replace(/(property="og:title" content=")[^"]*/, "$1" + esc(c.brand)).replace(/(property="og:description" content=")[^"]*/, "$1" + esc(c.seoDescription || c.lead)).replace('<a class="brand" href="#top">Your Brand</a>', `<a class="brand" href="#top">${esc(c.brand)}</a>`).replace('<a href="#story">Our story</a>', `<a href="#story">${esc(U.story)}</a>`).replace('<a href="#contact">Contact</a>', `<a href="#contact">${esc(U.contact)}</a>`).replace('<a class="btn btn-glass nav-cta" href="#contact">Get in touch</a>', `<a class="btn btn-glass nav-cta" href="#contact">${esc(c.cta || "Get in touch")}</a>`).replace("Est. 2026 \xB7 Your city", esc(c.eyebrow || "")).replace("Crafted for people who notice the details", esc(c.headline)).replace("One or two sentences that say what you offer, who it is for, and why it feels different.", esc(c.lead)).replace('<a class="btn btn-solid" href="#contact">Book now</a>', `<a class="btn btn-solid" href="${main}"${wa ? ' target="_blank" rel="noopener"' : ""}>${esc(c.cta || "Get in touch")}</a>`).replace('<a class="btn btn-glass" href="#offer">See what we do</a>', `<a class="btn btn-glass" href="#offer">${esc(c.offerTitle || { menu: U.menu, services: U.services, shop: U.products, portfolio: U.work }[layout] || "See more")}</a>`);
    h = h.replace(/<div class="track">[\s\S]*?<\/div><\/div>/, `<div class="track">
    ${[...words2, ...words2].map((w) => `<span>${w}</span>`).join("")}
  </div></div>`);
    const okPrice = (o) => o.price && (/\d/.test(o.price) ? (o.price.match(/\d+(?:[.,]\d+)?/g) || []).every((n) => said.includes(n)) : grounded(o.price, said)) ? o.price : "";
    const ask = (verb, o) => wa ? `https://wa.me/${wa}?text=${encodeURIComponent(verb + ": " + o.title)}` : tel ? `tel:${tel}` : mail ? `mailto:${mail}?subject=${encodeURIComponent(verb + ": " + o.title)}` : "#contact";
    const tgt = wa ? ' target="_blank" rel="noopener"' : "";
    const title = c.offerTitle || { menu: U.menu, services: U.services, shop: U.products, portfolio: U.work }[layout] || "What we do";
    const n2 = (i) => String(i + 1).padStart(2, "0");
    const body = {
      classic: () => `<div class="cards">
${offers.map((o, i) => `      <article class="card glow reveal"><span class="num">${n2(i)}</span><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}<b class="price">${esc(okPrice(o) || U.price)}</b></article>`).join("\n")}
    </div>`,
      menu: () => `<div class="menu">
${offers.map((o) => {
        const pr = okPrice(o);
        return `      <div class="mrow reveal"><div class="mname"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div>${pr ? `<i class="dots"></i><b class="price">${esc(pr)}</b>` : ""}</div>`;
      }).join("\n")}
    </div>`,
      services: () => `<div class="plist">
${offers.map((o) => `      <div class="prow glow reveal"><div class="pname"><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div><div class="pend"><b class="price">${esc(okPrice(o) || U.price)}</b><a class="btn btn-glass btn-sm" href="${esc(ask(U.book, o))}"${tgt}>${esc(U.book)}</a></div></div>`).join("\n")}
    </div>`,
      shop: () => `<div class="prods">
${offers.map((o) => `      <article class="prod glow reveal"><div class="ph prod-ph" role="img" aria-label="${esc(o.title)}"></div><div class="pinfo"><h3>${esc(o.title)}</h3><b class="price">${esc(okPrice(o) || U.price)}</b></div>${o.text ? `<p>${esc(o.text)}</p>` : ""}<a class="btn btn-solid btn-sm" href="${esc(ask(U.order, o))}"${tgt}>${esc(U.order)}</a></article>`).join("\n")}
    </div>`,
      portfolio: () => `<ol class="index">
${offers.map((o, i) => {
        const pr = okPrice(o);
        return `      <li class="irow reveal"><span class="num">${n2(i)}</span><div><h3>${esc(o.title)}</h3>${o.text ? `<p>${esc(o.text)}</p>` : ""}</div>${pr ? `<b class="price">${esc(pr)}</b>` : ""}</li>`;
      }).join("\n")}
    </ol>`
    }[layout]();
    h = h.replace(
      /<div class="head reveal">\s*<p class="eyebrow">What we do<\/p>\s*<h2 class="title">[^<]*<\/h2>\s*<\/div>\s*<div class="cards">[\s\S]*?<\/div>\s*<\/section>/,
      `<div class="head reveal">
      <p class="eyebrow">${esc(c.brand || title)}</p>
      <h2 class="title">${esc(c.offerTitle && c.storyTitle !== c.offerTitle ? c.offerTitle : title)}</h2>
    </div>
    ${body}
  </section>`
    ).replace('<section id="offer" class="section">', `<section id="offer" class="section" data-layout="${layout}">`).replace('<a href="#offer">What we do</a>', `<a href="#offer">${esc(title)}</a>`);
    if (!offers.length) h = h.replace(/\s*<section id="offer"[\s\S]*?<\/section>/, "").replace(/\s*<a href="#offer">[^<]*<\/a>/, "").replace(/\s*<a class="btn btn-glass" href="#offer">[^<]*<\/a>/, "").replace('href="#offer" aria-label="Scroll down"', 'href="#story" aria-label="Scroll down"');
    h = h.replace('<figure class="media reveal"><div class="ph" role="img" aria-label="Photo"></div></figure>', `<figure class="media reveal"><div class="ph" role="img" aria-label="${esc(ph.story || c.brand)}"></div></figure>`).replace('<p class="eyebrow">Our story</p>\n      <h2 class="title">Why we started</h2>\n      <p>Tell the real story in two or three short sentences. People buy from people.</p>', `<p class="eyebrow">${esc(U.story)}</p>
      <h2 class="title">${esc(c.storyTitle || U.story)}</h2>${c.story ? `
      <p>${esc(c.story)}</p>` : ""}`).replace(/<ul class="ticks">[\s\S]*?<\/ul>/, reasons.length ? `<ul class="ticks">${reasons.map((r) => `<li>${esc(r)}</li>`).join("")}</ul>` : "");
    h = h.replace(/\s*<section id="gallery"[\s\S]*?<\/section>/, "").replace(/\s*<a href="#gallery">Gallery<\/a>/, "");
    h = h.replace('<h2 class="display sm">Ready when you are</h2>\n    <p class="lead">Message us and we usually reply the same day.</p>', `<h2 class="display sm">${esc(c.contactTitle || "Get in touch")}</h2>
    <p class="lead">${esc(c.contactText || "")}</p>`).replace(/<div class="cta">\s*<a class="btn btn-solid" href="https:\/\/wa\.me\/"[\s\S]*?<\/div>/, links.length ? `<div class="cta">
      ${links.join("\n      ")}
    </div>` : "").replace("<span>Your address \xB7 Opening hours</span>", `<span>${[c.address, c.hours].filter(Boolean).map(esc).join(" \xB7 ")}</span>`).replace("<span data-year></span> Your Brand</span>", `<span data-year></span> ${esc(c.brand)}</span>`);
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
  window.kcSiteStarter = {
    files: function() {
      return { "index.html": html, "style.css": css, "app.js": js };
    },
    brief,
    ask: ASK,
    check: CHECK,
    review: check,
    parse,
    build,
    fallback,
    place,
    layoutFor,
    isMotion: function(F) {
      return /^\/\* KC Motion/.test(F && F["style.css"] || "");
    },
    json: function(t) {
      t = String(t || "");
      let i = t.indexOf("{"), j = t.lastIndexOf("}");
      if (i < 0 || j <= i) return null;
      let raw = t.slice(i, j + 1).replace(/,\s*([}\]])/g, "$1");
      try {
        return JSON.parse(raw);
      } catch (e) {
        return null;
      }
    },
    /* A website request: the words people use when they want a site, page or shop online. */
    wants: function(t) {
      return (/\b(web ?site|site|landing|home ?page|web ?page|portfolio|online (shop|store)|page for my|business page|restaurant|cafe|salon|shop|redesign|rebuild my|sitio web|página web|site web|webseite|situs)\b/i.test(t || "") || /(сайт|вебсайт|वेबसाइट|ویب ?سائٹ|ਵੈੱਬਸਾਈਟ|ওয়েবসাইট|موقع|网站|網站|ウェブサイト|ホームページ)/.test(t || "")) && !/\b(game|quiz|to-?do|calculator|app that)\b/i.test(t || "");
    }
  };
})();
