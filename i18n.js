/* KC screen language. The app is written in English; this swaps the words on screen for the
   user's language, picked from the phone (or chosen in Settings, General). Chat messages, code
   and anything the user types are never touched. Arabic also turns the layout right to left.
   Words live in lang/<code>.js, one file per language, and only the chosen one is downloaded (English needs none).
   Add a language with a new file there plus a line in LANGS: keys are the exact English on screen, and a key
   with {1} matches a sentence with a value in it, such as a price. */
(function(){
"use strict";
if(window.kcI18n) return;

const LANGS={en:"English",ar:"العربية",es:"Español",hi:"हिन्दी",fr:"Français",pt:"Português",de:"Deutsch",id:"Bahasa Indonesia",tr:"Türkçe",ru:"Русский",ur:"اردو",pa:"ਪੰਜਾਬੀ",bn:"বাংলা",zh:"中文",ja:"日本語"};
const RTL={ar:true,ur:true};
/* What voice typing listens for in each screen language. */
const SPEECH={en:"en-US",ar:"ar-SA",es:"es-ES",hi:"hi-IN",fr:"fr-FR",pt:"pt-BR",de:"de-DE",id:"id-ID",tr:"tr-TR",ru:"ru-RU",ur:"ur-PK",pa:"pa-IN",bn:"bn-IN",zh:"zh-CN",ja:"ja-JP"};

const D=window.kcLang=window.kcLang||{};
/* Keys with {1}: compiled once into a regex per language. */
const PAT={};
function patterns(l){ return PAT[l]||(PAT[l]=Object.keys(D[l]).filter(k=>k.includes("{1}")).sort((x,y)=>y.length-x.length).map(k=>{
  const [a,b]=k.split("{1}"); const esc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
  /* "Save {1}" was made for a price. A short pattern takes only a number or a file name, or it would also turn "Save a branch" into half a sentence. */
  const f=a+b, short=f.replace(/[^A-Za-z]/g,"").length<20&&!/[:.?!…]/.test(f);
  return {re:new RegExp("^"+esc(a)+(short?"([^\\d.]{0,6}[\\d.].*?)":"(.+?)")+esc(b)+"$"), to:D[l][k]}; })); }

const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
function pick(){
  /* ?lang=xx from a landing page picks the language and remembers it */
  try{ const q=new URLSearchParams(location.search).get("lang"); if(q&&own(LANGS,q)){ localStorage.setItem("kc-lang",q); return q; } }catch(e){}
  try{ const s=localStorage.getItem("kc-lang"); if(s&&own(LANGS,s)) return s; }catch(e){}
  const langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||"en"];
  for(const l of langs){ const c=String(l).slice(0,2).toLowerCase(); if(own(LANGS,c)) return c; }
  return "en";
}
let lang=pick(), want="";
/* While the page is being read, the word file runs right after this one, so every script below already speaks the
   language. Later (someone picks another language) it is fetched and the screen changes when it arrives. */
const VER=((document.currentScript&&document.currentScript.src||"").split("?")[1])||"";
function fetchWords(l){
  const src="lang/"+l+".js"+(VER?"?"+VER:"");
  if(document.readyState==="loading"&&document.currentScript){ document.write('<script src="'+src+'"><\/script>'); return; }
  const s=document.createElement("script"); s.src=src; s.onerror=()=>{ s.remove(); if(want===l){ want=""; renderRow(); chips(true); if(typeof window.toast==="function") toast(t("You're offline. Connect to the internet and try again.")); } };
  document.head.appendChild(s);
}
function ready(l){ if(want===l) set(l); else if(lang===l&&document.readyState!=="loading") apply(); }
if(lang!=="en"&&!D[lang]) fetchWords(lang);
/* On a first visit the words arrive before the offline copy exists: ask once more when it does, so KC opens in this language offline too. */
if(lang!=="en") try{ navigator.serviceWorker.ready.then(()=>setTimeout(()=>fetch("lang/"+lang+".js"+(VER?"?"+VER:"")).catch(()=>{}),2000)); }catch(_){}

function look(en){
  if(lang==="en"||!en||!D[lang]) return null;
  const d=D[lang]; const k=en.trim();
  if(d[k]!=null) return en.replace(k,d[k]);
  for(const p of patterns(lang)){ const m=p.re.exec(k); if(m) return en.replace(k,p.to.replace("{1}",m[1])); }
  return null;
}
/* t() for sentences built in code: t("Pay {1} with Revolut", amount). */
function t(key,...args){
  const d=lang!=="en"&&D[lang]&&D[lang][key]; let s=d||key;
  args.forEach((a,i)=>{ s=s.replace("{"+(i+1)+"}",a); });
  return s;
}

/* Never translate what people wrote: chat bubbles, code, inputs, the user's own files. */
const SKIP="#thread .b, .msg.user, pre, code, textarea, [contenteditable], [data-noi18n], .genimg, .art-body";
const SKIP_ATTR="#thread .b, .msg.user, pre, code, [data-noi18n], .genimg, .art-body";
const ATTRS=["placeholder","aria-label","title"];
const orig=new WeakMap(), hits=new WeakMap();
/* If another script keeps writing English back into the same spot, stop after a few rounds
   instead of fighting it forever (that would freeze the page). */
/* Counts only rapid repeats in the same language. A fight is many rewrites within a second; a user changing
   language, or toggling a mode, later than that starts a fresh count (a lifetime count stopped translating
   after 12 language changes in one session). */
function tooMany(o){ const now=Date.now(), h=hits.get(o)||{n:0,t:0,l:null}; if(now-h.t>1000||h.l!==lang) h.n=0; h.n++; h.t=now; h.l=lang; hits.set(o,h); if(h.n===12&&window.kcI18nDebug) console.log("kc-i18n gave up on",o.nodeValue||o.outerHTML?.slice(0,80)); return h.n>12; }

function doText(n){
  const el=n.parentElement; if(!el||el.closest(SKIP)||/^(SCRIPT|STYLE)$/.test(el.tagName)) return;
  let en=orig.get(n);
  if(en==null||(n.nodeValue!==en&&n.nodeValue!==n.__kcTo)){ en=n.nodeValue; orig.set(n,en); }
  const to=look(en)||en;
  if(n.nodeValue!==to){ if(tooMany(n)) return; n.__kcTo=to; n.nodeValue=to; }
}
function doAttrs(el){
  if(el.closest&&el.closest(SKIP_ATTR)) return;
  for(const a of ATTRS){ if(!el.hasAttribute(a)) continue;
    const key="__kcEn_"+a, cur=el.getAttribute(a);
    if(el[key]==null||(cur!==el[key]&&cur!==el["__kcTo_"+a])) el[key]=cur;
    const to=look(el[key])||el[key];
    if(cur!==to){ if(tooMany(el)) return; el["__kcTo_"+a]=to; el.setAttribute(a,to); } }
}
function walk(root){
  if(!root) return;
  if(root.nodeType===3){ doText(root); return; }
  if(root.nodeType!==1) return;
  doAttrs(root);
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT|NodeFilter.SHOW_ELEMENT);
  let n; while((n=w.nextNode())){ if(n.nodeType===3){ if(n.nodeValue.trim()) doText(n); } else doAttrs(n); }
}

let busy=false;
const mo=new MutationObserver(list=>{
  if(busy) return; busy=true;
  try{ for(const m of list){
    if(m.type==="characterData") doText(m.target);
    else if(m.type==="attributes") doAttrs(m.target);
    else m.addedNodes.forEach(walk); }
    chips(false); }
  finally{ busy=false; }
});

function setDir(){
  document.documentElement.lang=lang;
  document.documentElement.dir=RTL[lang]?"rtl":"ltr";
}
function apply(){ setDir(); walk(document.body); }
function set(l){
  if(!own(LANGS,l)) return;
  if(l!=="en"&&!D[l]){ if(want!==l){ want=l; fetchWords(l); } return; }
  want="";
  lang=l; try{ localStorage.setItem("kc-lang",l); }catch(e){}
  apply(); renderRow(); chips(true);
}

/* A language button on the home and welcome screens, so nobody has to dig through Settings.
   It is the phone's own picker (a <select>) dressed as a button, with each language in its
   own script. The line above it says what matters most: typing works in any language anyway. */
const GLOBE='<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg>';
function chipHtml(){
  return `<p class="kc-anylang">${t("Type or speak in any language. KC answers in yours.")}</p>`+
    `<label class="kc-langbtn" data-noi18n>${GLOBE}<span>${LANGS[lang]}</span><svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>`+
    `<select aria-label="Language">${Object.keys(LANGS).map(k=>`<option value="${k}"${k===lang?" selected":""}>${LANGS[k]}</option>`).join("")}</select></label>`;
}
function chips(redraw){
  for(const [sel,after] of [["#thread .empty",":scope > :last-child"],["#welcome .wcard",":scope > p:last-of-type"]]){
    const host=document.querySelector(sel); if(!host) continue;
    let bar=host.querySelector(":scope > .kc-langbar");
    if(bar&&!redraw) continue;
    if(!bar){ bar=document.createElement("div"); bar.className="kc-langbar";
      const ref=host.querySelector(after); ref?ref.after(bar):host.appendChild(bar); }
    bar.innerHTML=chipHtml();
    bar.querySelector("select").addEventListener("change",e=>set(e.target.value));
  }
}

/* Voice typing listens for one language at a time: the one picked here, or the phone's own. */
function speechLang(){
  const phone=navigator.language||"en-US";
  let chosen=null; try{ chosen=localStorage.getItem("kc-lang"); }catch(e){}
  if(!chosen||phone.slice(0,2).toLowerCase()===lang) return phone;
  return SPEECH[lang]||phone;
}
/* Read aloud picks a voice by the script of the text itself, so a Hindi answer is not read
   by an English voice. Latin-script text uses the screen language. */
function textLang(text){
  const t=String(text||"");
  if(/[\u0600-\u06FF]/.test(t)) return /[\u0679\u0688\u0691\u06BA\u06BE\u06C1\u06D2]/.test(t)?"ur-PK":"ar-SA";
  if(/[\u0900-\u097F]/.test(t)) return "hi-IN";
  if(/[\u0980-\u09FF]/.test(t)) return "bn-IN";
  if(/[\u0A00-\u0A7F]/.test(t)) return "pa-IN";
  if(/[\u3040-\u30FF]/.test(t)) return "ja-JP";
  if(/[\uAC00-\uD7AF]/.test(t)) return "ko-KR";
  if(/[\u4E00-\u9FFF]/.test(t)) return "zh-CN";
  if(/[\u0400-\u04FF]/.test(t)) return "ru-RU";
  if(/[\u0590-\u05FF]/.test(t)) return "he-IL";
  if(/[\u0E00-\u0E7F]/.test(t)) return "th-TH";
  if(/[\u0370-\u03FF]/.test(t)) return "el-GR";
  if(/[\u0B80-\u0BFF]/.test(t)) return "ta-IN";
  return SPEECH[lang]||navigator.language||"en-US";
}

/* Settings, General: a Language row with the phone's native picker. */
function renderRow(){
  const page=document.querySelector('.spage[data-page="general"] .sgrp'); if(!page) return;
  let row=document.getElementById("kcLangRow");
  if(!row){
    row=document.createElement("label"); row.className="srow"; row.id="kcLangRow";
    row.innerHTML=`<i class="sic"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9s-1.3 6.3-3.8 9c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z"/></svg></i><span>Language</span><select id="kcLangSel" data-noi18n aria-label="Language" style="margin-inline-start:auto;font:inherit;color:inherit;background:none;border:0;max-width:50%"></select>`;
    page.insertBefore(row,page.firstChild);
    row.querySelector("select").addEventListener("change",e=>set(e.target.value));
  }
  const sel=row.querySelector("select");
  sel.innerHTML=Object.keys(LANGS).map(k=>`<option value="${k}"${k===lang?" selected":""}>${LANGS[k]}</option>`).join("");
}

const css=document.createElement("style");
css.textContent=`html[dir=rtl] .srow>svg:last-child,html[dir=rtl] .srow>svg:last-of-type{transform:scaleX(-1)}
html[dir=rtl] #thread .msg .b{unicode-bidi:plaintext;text-align:start}
.kc-langbar{display:flex;flex-direction:column;align-items:center;gap:8px;margin:6px auto 14px}
.kc-anylang{margin:0;font-size:14px;color:var(--muted,#777);text-align:center;line-height:1.4}
.kc-langbtn{position:relative;display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border:1px solid var(--line,#ddd);border-radius:999px;font-size:14px;cursor:pointer;color:inherit;background:var(--bg,transparent)}
.kc-langbtn select{position:absolute;inset:0;width:100%;height:100%;opacity:0;cursor:pointer;font-size:16px}
.kc-langbtn:focus-within{outline:2px solid var(--accent,#2563eb);outline-offset:2px}`;
document.head.appendChild(css);

function start(){
  apply(); renderRow(); chips(false);
  mo.observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRS});
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",start); else start();

window.kcI18n={t, set, ready, get lang(){ return lang; }, langs:LANGS, look, speechLang, textLang};
})();
