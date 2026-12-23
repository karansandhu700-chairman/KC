/* KC polish: the details that make an app feel expensive (Apple / Stripe / Linear level).
   - Skeleton rows for anything that loads (window.kcSkeleton)
   - Blur-up pictures: a soft blurred placeholder that sharpens as the real picture arrives
   - Pre-render: the 3 screens this person opens most are built in idle time, so they open instantly
   - Interruptible sheets: closing animates, and opening again mid-close reverses smoothly from where it is
   - Page transitions between chats (View Transitions where the browser has them, a light slide otherwise)
   - Type: balanced headlines, "pretty" paragraphs, tabular numbers, continuous (squircle) corners
   Plain JS and CSS like the rest of KC (no framework to download). Motion is off for people who ask for reduced motion. */
(function(){
"use strict";
if(window.__kcPolish) return; window.__kcPolish=true;
const $=(s,r)=>(r||document).querySelector(s);
const calm=()=>matchMedia("(prefers-reduced-motion: reduce)").matches;
const tr=k=>{ try{ if(window.kcI18n) return window.kcI18n.t(k); }catch(_){} return k; };

const css=document.createElement("style");
css.textContent=`
/* skeleton rows */
.kc-sk{display:grid;gap:10px;padding:6px 0}
.kc-sk div{height:34px;border-radius:12px;background:linear-gradient(90deg,var(--raise2,rgba(127,127,127,.12)) 25%,rgba(127,127,127,.22) 50%,var(--raise2,rgba(127,127,127,.12)) 75%);background-size:300% 100%;animation:kcSk 1.3s ease-in-out infinite}
.kc-sk div:first-child{width:45%;height:26px}
.kc-sk div:nth-child(3n){width:82%}
@keyframes kcSk{from{background-position:100% 0}to{background-position:0 0}}
/* blur-up pictures */
.msg img.genimg,.msg .atts img{transition:filter .5s ease,transform .5s ease,opacity .5s ease}
.msg img.kc-blur{filter:blur(18px) saturate(1.25);transform:scale(1.02);opacity:.9}
.msg img.genimg.kc-blur{min-height:240px;width:100%;max-width:440px;aspect-ratio:1;border-radius:16px;
  background:radial-gradient(60% 60% at 30% 30%,color-mix(in srgb,var(--kc-gold,#d6b46a) 55%,transparent),transparent 70%),
             radial-gradient(60% 60% at 75% 70%,color-mix(in srgb,var(--accent,#7aa2ff) 45%,transparent),transparent 70%),var(--raise2,#222)}
/* a sheet that is closing stays drawn while it animates, and lets touches through */
.sheet.kc-closing{display:flex!important;pointer-events:none}
/* page transitions */
#thread{view-transition-name:kc-thread}
::view-transition-group(*){animation-duration:.24s;animation-timing-function:cubic-bezier(.2,.8,.2,1)}
::view-transition-old(kc-thread){animation:.14s ease-in both kcVtOut}
::view-transition-new(kc-thread){animation:.26s cubic-bezier(.2,.8,.2,1) both kcVtIn}
@keyframes kcVtOut{to{opacity:0;transform:translateY(-6px)}}
@keyframes kcVtIn{from{opacity:0;transform:translateY(10px)}}
/* type */
h1,h2,h3,h4,.card .hd b,.card .hd h3,.pw-hero h2,figcaption,.wtitle{text-wrap:balance}
.msg .b p,.msg .b li,.hint,.sub,.g-sub,.card p{text-wrap:pretty}
.kc-num,time,[class*=price],[class*=amount],[class*=count],[class*=badge],[class*=usage],[class*=stat],[class*=timer],.pw-hero,#plans b,#plans strong,.meta,.tok{font-variant-numeric:tabular-nums}
/* touch areas: small icons keep their look; an invisible layer makes the tap area 48 x 48 (above Apple 44pt, at Android 48dp) */
.kc-hit-rel{position:relative}
.kc-hit::after{content:"";position:absolute;inset:min(0px,calc((100% - 48px) / 2));border-radius:inherit}
#voiceBtn,#sendBtn{min-width:44px;min-height:44px}
#archiveView{min-height:44px}
#helpBtn{display:inline-block}
/* landscape iPhones and Android: keep content clear of the notch and the rounded sides */
.app,.sheet{padding-left:env(safe-area-inset-left,0px);padding-right:env(safe-area-inset-right,0px)}
/* continuous corners */
@supports (corner-shape:squircle){.sheet>.card,.btn,.msg .b,.msg img.genimg,.composer,.kc-sk div,#kcUndo,#kcCmd .kcm-box{corner-shape:squircle}}
@media (prefers-reduced-motion:reduce){.kc-sk div{animation:none}.msg img.genimg,.msg .atts img{transition:none}
  ::view-transition-group(*),::view-transition-old(*),::view-transition-new(*){animation:none!important}}
`;
document.head.appendChild(css);

/* ---------- skeleton ---------- */
window.kcSkeleton=function(n){ return `<div class="kc-sk" role="status" aria-busy="true" aria-label="${tr("Loading…").replace(/"/g,"&quot;")}">${"<div></div>".repeat(n||6)}</div>`; };

/* ---------- blur-up pictures ---------- */
function blurUp(img){
  if(img.dataset.kcBlur) return; img.dataset.kcBlur=1;
  if(img.complete&&img.naturalWidth) return; /* already here (a photo from this phone): no effect needed */
  img.classList.add("kc-blur");
  const done=()=>requestAnimationFrame(()=>img.classList.remove("kc-blur"));
  img.addEventListener("load",()=>{ (img.decode?img.decode():Promise.resolve()).catch(()=>{}).then(done); },{once:true});
  img.addEventListener("error",done,{once:true});
}
function scanImgs(root){ (root||document).querySelectorAll(".msg img.genimg,.msg .atts img").forEach(blurUp); }

/* ---------- interruptible sheets ---------- */
const running=new WeakMap();
function closeAnim(sheet){
  if(calm()||!sheet.animate) return;
  const card=sheet.querySelector(":scope>.card"); if(!card||card.style.transform) return; /* a swipe already moved it away */
  const phone=innerWidth<=820;
  sheet.classList.add("kc-closing");
  const a=[card.animate([{},{opacity:0,transform:phone?"translateY(56px)":"translateY(10px) scale(.98)"}],{duration:phone?220:170,easing:"cubic-bezier(.4,0,1,1)",fill:"forwards"}),
           sheet.animate([{},{backgroundColor:"rgba(0,0,0,0)"}],{duration:phone?220:170,easing:"linear",fill:"forwards"})];
  const st={a}; running.set(sheet,st);
  a[0].onfinish=()=>{ if(running.get(sheet)!==st) return; running.delete(sheet); sheet.classList.remove("kc-closing"); a.forEach(x=>x.cancel()); };
}
function reopen(sheet){
  const st=running.get(sheet); if(!st) return; running.delete(sheet);
  sheet.classList.remove("kc-closing");
  /* reverse from exactly where it is: no jump back, no restart */
  st.a.forEach(x=>{ x.onfinish=()=>x.cancel(); x.reverse(); });
}

/* ---------- pre-render the 3 most used screens ---------- */
const OPENS="kc-opens";
const counts=()=>{ try{ return JSON.parse(localStorage.getItem(OPENS)||"{}"); }catch(_){ return {}; } };
function opened(id){ if(!id) return; const c=counts(); c[id]=(c[id]||0)+1; try{ localStorage.setItem(OPENS,JSON.stringify(c)); }catch(_){} }
const WARM={
  plans:()=>window.kcPlan&&window.kcPlan.warm&&window.kcPlan.warm(),
  kcResourceCentre:()=>window.kcWarmSkills&&window.kcWarmSkills(),
  routing:()=>typeof window.renderRouting==="function"&&window.renderRouting(),
  kcResume:()=>window.kcResume&&window.kcResume.warm&&window.kcResume.warm(),
};
const DEFAULT=["plans","routing","kcResume","kcResourceCentre"];
/* The skills list is half a megabyte: made ready ahead of time only for people who open it */
function topThree(){ const c=counts(); return Object.keys(WARM).filter(k=>k!=="kcResourceCentre"||c[k]).sort((a,b)=>(c[b]||0)-(c[a]||0)||DEFAULT.indexOf(a)-DEFAULT.indexOf(b)).slice(0,3); }
function prerender(){
  /* the sign-in screen is up: nobody needs these yet, and the phone is busy enough */
  if(document.getElementById("kcGate")){ setTimeout(prerender,3000); return; }
  const ids=topThree(); window.__kcPrerendered=ids;
  const idle=window.requestIdleCallback||(f=>setTimeout(()=>f({timeRemaining:()=>10}),600));
  ids.forEach((id,i)=>idle(()=>{ const s=document.getElementById(id); if(s&&s.classList.contains("show")) return; try{ WARM[id](); }catch(e){ console.warn("prerender",id,e); } },{timeout:4000+i*800}));
}
window.kcPrerender={top:topThree,run:prerender};

/* ---------- 44px touch areas ---------- */
const HIT='button,a[href],[role=button],summary';
function hitAreas(){
  for(const e of document.querySelectorAll(HIT)){
    if(e.dataset.kcHit) continue;
    const r=e.getBoundingClientRect(); if(!r.width||!r.height) continue; /* hidden now: look again later */
    e.dataset.kcHit=1;
    if(r.width>=44&&r.height>=44) continue;
    const cs=getComputedStyle(e);
    if(cs.overflow!=="visible"||getComputedStyle(e,"::after").content!=="none"||cs.display==="inline") continue; /* clipped, layer in use, or a text link inside a sentence */
    e.classList.add("kc-hit"); if(cs.position==="static") e.classList.add("kc-hit-rel");
  }
}
let hitQ=0; const hitSoon=()=>{ if(hitQ) return; hitQ=setTimeout(()=>{ hitQ=0; (window.requestIdleCallback||(f=>f()))(hitAreas); },400); };
window.kcHitAreas=hitAreas;

/* ---------- page transitions ---------- */
window.kcPageSwap=function(fn){
  const th=$("#thread");
  if(calm()||!th) return fn();
  /* the phone's chat list slides away by itself; a whole-page snapshot would freeze that, so phones get a light slide of the thread */
  if(document.startViewTransition&&!($("#app")&&$("#app").classList.contains("open")&&innerWidth<=820)){ try{ document.startViewTransition(fn); return; }catch(_){ } }
  fn();
  if(th.animate) th.animate([{opacity:0,transform:"translateY(10px)"},{opacity:1,transform:"none"}],{duration:240,easing:"cubic-bezier(.2,.8,.2,1)"});
};

/* ---------- watch the page ---------- */
new MutationObserver(list=>{
  for(const m of list){
    if(m.type==="attributes"){
      const t=m.target; if(!t.classList||!t.classList.contains("sheet")) continue;
      const was=/(^|\s)show(\s|$)/.test(m.oldValue||""), is=t.classList.contains("show");
      if(was&&!is) closeAnim(t);
      else if(!was&&is){ if(running.has(t)) reopen(t); opened(t.id); hitSoon(); }
    } else { if(m.addedNodes.length) hitSoon(); for(const n of m.addedNodes){ if(n.nodeType===1){ if(n.matches&&n.matches(".msg img.genimg,.msg .atts img")) blurUp(n); else if(n.querySelector&&n.querySelector("img")) scanImgs(n); } } }
  }
}).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:["class"],attributeOldValue:true});

function boot(){ scanImgs(); hitSoon(); addEventListener("resize",()=>{ document.querySelectorAll("[data-kc-hit]").forEach(e=>{ if(!e.classList.contains("kc-hit")) delete e.dataset.kcHit; }); hitSoon(); }); setTimeout(prerender,1200); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();
})();
