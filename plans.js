/* KC subscriptions. Web checkout supports Stripe and provisional Revolut claims.
   The native clients display account status only. */
(function(){
"use strict";
if(window.__kcPlans) return; window.__kcPlans=true;

const KEY="kc-plan-v1";
const nativeApp=!!(window.KCNative || window.ReactNativeWebView || /KCApp\//.test(navigator.userAgent));
const TIERS=[
 {id:"free",price:{usd:0,inr:0,eur:0,gbp:0,aed:0}},
 {id:"pro",price:{usd:5,inr:299,eur:5,gbp:4,aed:19},kind:"month"},
 {id:"proyear",price:{usd:49,inr:2999,eur:49,gbp:39,aed:179},kind:"year"}
];

/* Currency: what the buyer chose, else a guess from the phone's region. Prices are set per
   currency at round local price points, not converted daily. */
const CURS={USD:{k:"usd",sym:"$",loc:"en-US"},EUR:{k:"eur",sym:"€",loc:"de-DE"},GBP:{k:"gbp",sym:"£",loc:"en-GB"},INR:{k:"inr",sym:"₹",loc:"en-IN"},AED:{k:"aed",sym:"AED ",loc:"en-AE"}};
const EURO=/^(AT|BE|CY|DE|EE|ES|FI|FR|GR|HR|IE|IT|LT|LU|LV|MT|NL|PT|SI|SK)$/;
function guessCur(){ try{ const langs=navigator.languages&&navigator.languages.length?navigator.languages:[navigator.language||""];
  for(const l of langs){ const r=(String(l).split("-")[1]||"").toUpperCase(); if(!r) continue;
    if(r==="IN") return "INR"; if(r==="GB") return "GBP"; if(r==="AE") return "AED"; if(EURO.test(r)) return "EUR"; return "USD"; } }catch(e){}
  return "USD"; }
function load(){ try{ const d=JSON.parse(localStorage.getItem(KEY)||"null"); if(d&&typeof d==="object"){ const o=Object.assign({pro:false,sync:false,used:{}},d); if(!CURS[o.cur]||!o.curSet) o.cur=guessCur(); return o; } }catch(e){}
  return {pro:false,sync:false,cur:guessCur(),used:{}}; }
let D=load();
/* Licence check. Public key only: the matching private key never enters this repository. */
const LIC_PUB={kty:"EC",crv:"P-256",x:"RW8W4T6wRp0ye1j511iMS05SH_MT6j92iXo8F5pjCTk",y:"CJDC-ipz4Ld6nEzlY9QoZ0sfXn8TuRFNqQQeFwAhQ2Q"};
const b64u=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
async function verify(code){
  try{
    const m=/^KC-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(String(code||"").replace(/\s+/g,""));
    if(!m||!(window.crypto&&crypto.subtle)) return null;
    const key=await crypto.subtle.importKey("jwk",LIC_PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
    const ok=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,b64u(m[2]),new TextEncoder().encode(m[1]));
    if(!ok) return null;
    const p=JSON.parse(new TextDecoder().decode(b64u(m[1])));
    if(!p||p.t!=="pro") return null;
    /* x is the last day the code works; no x means a lifetime licence */
    if(p.x&&new Date().toISOString().slice(0,10)>p.x) p.expired=true;
    return p;
  }catch(e){ return null; }
}
const today=()=>new Date().toISOString().slice(0,10);
/* 3-day free trial: on first launch, D.trialStart is set. Pro is true during the trial. */
if(!D.trialStart&&!D.lic) { D.trialStart=today(); save(); }
function trialDaysLeft(){
  if(!D.trialStart) return -1;
  const elapsed=Date.parse(today())-Date.parse(D.trialStart);
  return Number.isFinite(elapsed)&&elapsed>=0?Math.max(0,3-Math.floor(elapsed/864e5)):0;
}
function inTrial(){ return !D.lic&&trialDaysLeft()>0; }
function trialExpired(){ return D.trialStart&&trialDaysLeft()===0&&!D.lic; }
/* Pro from the old test buttons is not a licence: it stays off until a stored code verifies. */
D.pro=inTrial();
verify(D.lic).then(p=>{ D.pro=!!(p&&!p.expired)||inTrial(); D.licFor=p?p.n:""; D.licUntil=p&&p.x||""; D.licExpired=!!(p&&p.expired); D.licYear=!!(p&&p.p==="y"); if(!D.pro) D.sync=false; save(); if(sheet.classList.contains("show")) render(); });
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(D)); }catch(e){} }
function say(t){ try{ if(typeof toast==="function") toast(t); }catch(e){} }
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const tr=(k,...a)=>window.kcI18n?window.kcI18n.t(k,...a):a.reduce((s,v,i)=>s.replace("{"+(i+1)+"}",v),k);
const q=(s,r)=>(r||document).querySelector(s);

/* Free tier gets daily limits so there is a reason to pay. Pro is unlimited. */
const FREE_LIMITS={chat:25,file:3,agent:5,image:3,tool:10};
const GATED={studio:"Studio",earn:"Earn desk",sync:"Sync"};
function refreshAccess(){
  if(D.pro && (D.lic ? D.licUntil && today()>D.licUntil : !inTrial())){
    D.pro=false; D.sync=false; D.licExpired=!!D.lic; save();
  }
  return D.pro;
}
function has(feature){ refreshAccess(); if(feature==="sync") return D.pro&&D.sync; return D.pro; }
function need(feature){
  if(has(feature)) return true;
  say((GATED[feature]||"That")+" needs the Pro licence");
  open(); return false;
}
function bump(kind){ const d=today(); if(D.used.d!==d) D.used={d:d}; D.used[kind]=(D.used[kind]||0)+1; save(); return D.used[kind]; }
function usedToday(kind){ return D.used.d===today()?(D.used[kind]||0):0; }
function limitLeft(kind){ if(refreshAccess()) return Infinity; const cap=FREE_LIMITS[kind]; if(!cap) return Infinity; return Math.max(0,cap-usedToday(kind)); }
function useOrWall(kind){
  refreshAccess();
  if(D.pro){ bump(kind); return true; }
  const cap=FREE_LIMITS[kind]; if(!cap){ bump(kind); return true; }
  const left=cap-usedToday(kind);
  if(left>0){ bump(kind); return true; }
  showUpgradeWall(kind,cap);
  return false;
}
function showUpgradeWall(kind,cap){
  const names={chat:"messages",file:"file exports",agent:"agent runs",image:"image generations",tool:"web tool uses"};
  const msg=tr("You've used all {1} free {2} for today. Your draft is still in the message box.",cap,names[kind]||kind);
  open(msg);
}

const css=document.createElement("style");
css.textContent=`
#plans .bd{overflow-y:auto;overflow-wrap:anywhere;padding:4px 16px 20px}
.pw-hero{text-align:center;margin:6px 0 16px}
.pw-logo{width:56px;height:56px;margin:0 auto 10px;border-radius:16px;background:var(--accent);color:var(--accentText);display:flex;align-items:center;justify-content:center;font-weight:800;font-size:20px}
.pw-hero h2{font-size:28px;margin:0 0 6px;letter-spacing:-.02em}
.pw-hero p{margin:0;color:var(--muted);font-size:15px}
.pw-status{border:1px solid var(--accent);border-radius:14px;padding:10px 14px;margin:0 0 14px;font-size:13px;line-height:1.5}
.pw-status.warn{border-color:#e5a50a}
.pw-status b{display:block}
.pw-seg{display:flex;background:var(--hover);border-radius:999px;padding:4px;margin:0 0 14px}
.pw-seg button{flex:1;border:0;background:none;border-radius:999px;padding:10px 6px;font-size:14px;font-weight:600;color:var(--muted)}
.pw-seg button.on{background:var(--bg,#fff);color:inherit;box-shadow:0 1px 3px rgba(0,0,0,.12)}
.pw-seg i{font-style:normal;font-size:11px;color:var(--accent);font-weight:700}
.pw-table{border:1px solid var(--line);border-radius:18px;padding:6px 16px;margin:0 0 14px}
.pw-row{display:grid;grid-template-columns:minmax(0,1fr) 58px 48px;align-items:center;min-height:46px;font-size:14.5px;line-height:1.35}
.pw-row .c{display:flex;justify-content:center;color:var(--muted)}
.pw-row .c.pro{color:var(--accent)}
.pw-head{color:var(--muted);font-weight:600}
.pw-head span:not(:first-child){text-align:center}
.pw-head .pro{color:var(--accent)}
.pw-ai{border:1px solid var(--line);border-radius:18px;padding:12px 16px;margin:0 0 16px;font-size:13px;line-height:1.5}
.pw-ai>b{display:block;font-size:15px;margin-bottom:6px}
.pw-ai-row{display:flex;gap:10px;margin:8px 0}
.pw-ai-row b{display:block}
.pw-ai .dot{flex:none;width:9px;height:9px;border-radius:50%;margin-top:6px}
.dot.g{background:#2ea043}.dot.y{background:#e5a50a}
.pw-ai p{margin:8px 0 0;color:var(--muted)}
.pw-cta{display:block;width:100%;box-sizing:border-box;text-align:center;border:0;border-radius:999px;padding:16px;font-size:17px;font-weight:700;background:var(--text,#111);color:var(--bg,#fff);text-decoration:none}
.pw-fine{text-align:center;font-size:12.5px;color:var(--muted);margin:10px 0 12px}
.pw-pay .pl-steps{margin-bottom:12px}
.pw-foot{margin-top:18px}
.pl-note{font-size:12px;color:var(--muted);line-height:1.5;margin:8px 0 0}
.pl-why{border:1px solid var(--line);border-radius:14px;padding:12px 14px;margin:0 0 14px;font-size:13px;line-height:1.55}
.pl-why b{display:block;margin-bottom:4px}
.pl-seg{display:flex;border:1px solid var(--line);border-radius:999px;overflow:hidden;max-width:320px;margin:0 0 14px}
.pl-seg button{flex:1;padding:7px 4px;border:0;background:none;color:var(--muted);font-size:13px;font-weight:600}
.pl-seg button.on{background:var(--accent);color:var(--accentText)}
.pl-card{border:1px solid var(--line);border-radius:16px;padding:14px;margin:0 0 10px;background:var(--hover)}
.pl-card.now{border-color:var(--accent)}
.pl-top{display:flex;align-items:baseline;gap:8px;flex-wrap:wrap}
.pl-name{font-size:17px;font-weight:700}
.pl-price{margin-inline-start:auto;font-size:20px;font-weight:700;font-variant-numeric:tabular-nums}
.pl-per{font-size:12px;color:var(--muted);font-weight:400}
.pl-line{color:var(--muted);font-size:13px;margin:5px 0 10px;line-height:1.45}
.pl-has{list-style:none;padding:0;margin:0 0 12px}
.pl-has li{font-size:13.5px;line-height:1.5;padding-inline-start:20px;position:relative}
.pl-has li:before{content:"";position:absolute;inset-inline-start:4px;top:7px;width:6px;height:6px;border-radius:50%;background:var(--accent)}
.pl-has li.no{color:var(--muted)}
.pl-has li.no:before{background:none;border:1px solid var(--muted);width:6px;height:6px}
.pl-tag{font-size:11px;font-weight:700;color:var(--accent);border:1px solid var(--accent);border-radius:999px;padding:1px 8px}
.pl-test{border:1px solid var(--line);border-radius:12px;padding:9px 12px;margin:0 0 14px;font-size:12.5px;color:var(--muted);line-height:1.5}
.pl-use{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;margin:0 0 14px}
.pl-use progress{width:100%;height:6px;accent-color:var(--lx-gold,#c9a35c)}
#plans .pw-fine{line-height:1.5}
#plans .pl-seg button{min-height:44px}
#plans .pw-pay{padding:12px 0}
#plans .pw-cta{line-height:1.35;min-height:48px}
#plans .pw-pay .pw-cta{border-radius:18px}
#plans .pw-plans button span{padding-inline-end:18px}
@media(max-width:355px){#plans .pw-plans button b{font-size:21px}.pl-use div{padding:6px}}
.pl-use div{flex:1;border:1px solid var(--line);border-radius:12px;padding:10px}
.pl-use b{display:block;font-size:18px;font-variant-numeric:tabular-nums}
.pl-use span{font-size:11.5px;color:var(--muted)}
.pl-steps{margin:0 0 12px;padding-inline-start:20px;font-size:13.5px;line-height:1.55}
.pl-code{display:flex;gap:8px;margin-top:10px}
.pl-code input{flex:1;min-width:0;font:16px ui-monospace,monospace;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg,transparent);color:inherit}
`;
document.head.appendChild(css);

const sheet=document.createElement("div");
sheet.className="sheet"; sheet.id="plans"; sheet.setAttribute("data-size","full");
sheet.innerHTML=`<div class="card">
  <div class="hd"><div><b>Plans</b></div><button class="iconbtn" data-close aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
  <div class="bd" id="plansBody"></div></div>`;
document.body.appendChild(sheet);
sheet.addEventListener("click",e=>{ if(e.target===sheet||e.target.closest("[data-close]")) sheet.classList.remove("show"); });
function open(message){ notice=typeof message==="string"?message:""; refreshAccess(); PAYING=false; if(D.licYear) PICK="proyear"; cardCheck(); subCheck(); if(!D.lic) pickUpLicence(1); render(); q("#plansBody").scrollTop=0; sheet.classList.add("show"); }

const nav=document.createElement("button");
nav.className="navitem"; nav.id="plansNav"; nav.type="button";
nav.innerHTML='<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3.5 14.6 9l6 .9-4.3 4.2 1 6-5.3-2.8L6.7 20l1-6L3.4 9.9 9.4 9z"/></svg>Plans';
const after=q("#earnNav")||q("#agentNav");
if(after&&after.parentNode) after.parentNode.insertBefore(nav,after.nextSibling);
nav.onclick=()=>{ open(); try{ if(typeof closeSide==="function") closeSide(); }catch(e){} };

function money(t){ const c=CURS[D.cur]||CURS.USD; return c.sym+Number(t.price[c.k]||0).toLocaleString(c.loc); }
function price(t){
  if(!t.price.usd) return "Free";
  const v=money(t);
  return v;
}
/* Payments. Card (Stripe Checkout: card, Apple Pay, Google Pay) is a subscription made by KC's server: it renews by
   itself and the server extends Pro on every renewal. The card button shows only once the owner's Stripe keys are on
   the server (payConfig). Revolut stays as the other way to pay, renewed by paying again. */
let CARD=null, PROAI=0; /* null = not asked yet; PROAI = KC Pro AI answers a day, 0 when it is off */
function accounts(){ const url=window.KC_CONFIG&&window.KC_CONFIG.accountsUrl, me=window.kcAccount&&window.kcAccount.user&&window.kcAccount.user(); return {url:url,me:me}; }
async function srv(action,extra){ const a=accounts(); if(!a.url) throw new Error("no server");
  const body=Object.assign({action:action,session:a.me&&a.me.session},extra||{}); if(window.kcIdem&&!body.idem) body.idem=window.kcIdem(action,extra);
  const r=await fetch(a.url,{method:"POST",body:JSON.stringify(body)}); return r.json(); }
/* Plans opens at once with the last known ways to pay, then asks the server once per app launch and
   redraws if anything changed, so a newly switched-on card button shows the first time Plans is opened. */
function cardCheck(){ if(CARD!==null) return; CARD=false; let c=null;
  try{ c=JSON.parse(localStorage.getItem("kc-pay-config")||"null"); }catch(_){}
  if(c){ CARD=!!c.card; PROAI=Number(c.proAI)||0; }
  srv("payConfig").then(j=>{ if(!j||j.ok===false) return; const was=CARD+"|"+PROAI;
    CARD=!!j.card; PROAI=j.proAI?Number(j.proLimit)||0:0;
    try{ localStorage.setItem("kc-pay-config",JSON.stringify({card:CARD,proAI:PROAI,t:Date.now()})); }catch(_){}
    if(was!==CARD+"|"+PROAI&&sheet.classList.contains("show")) render(); }).catch(()=>{}); }
let SUB=null;
function subCheck(){ if(nativeApp) return; const a=accounts(); if(!a.me||!a.me.session) return; srv("subscription").then(j=>{ SUB=j&&j.sub||null; if(sheet.classList.contains("show")) render(); }).catch(()=>{}); }
const REVOLUT_LINK="https://revolut.me/kittiz0f9";
function held(t){ return t.id==="free"?!D.pro:(t.id==="pro"||t.id==="proyear")?D.pro&&t.id===(D.licYear?"proyear":"pro"):D.sync&&D.pro; }
function daysLeft(){ if(!D.licUntil) return Infinity; return Math.ceil((new Date(D.licUntil+"T23:59:59")-new Date())/864e5); }

/* Comparison rows: [feature, free, pro]. true = included, false = not, a string = what you get. */
const ROWS=[
 ["AI chat","25/day",true],
 ["File exports (PDF, Word, Excel)","3/day",true],
 ["AI image generation","3/day",true],
 ["Your own API keys, no markup",true,true],
 ["Studio: plan, build and spec",false,true],
 ["Premium CV templates",false,true],
 ["Tailor a CV to a job description",false,true]
];
function annualSavings(){
 const c=CURS[D.cur]||CURS.USD;
 const saved=TIERS[1].price[c.k]*12-TIERS[2].price[c.k];
 return tr("Save {1}",c.sym+saved.toLocaleString(c.loc));
}
const TICK='<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5 10 17 19 7"/></svg>';
let PICK="pro", PAYING=false, notice="";
function usage(){
  if(D.pro) return "";
  const rows=[["chat","Messages"],["file","Files"],["image","Images"]].map(([key,label])=>{
    const cap=FREE_LIMITS[key], used=usedToday(key);
    return `<div><span>${esc(tr(label))}</span><b>${used}/${cap}</b><progress aria-label="${esc(tr(label))}" max="${cap}" value="${Math.min(used,cap)}"></progress></div>`;
  });
  return `<p class="pl-note">${tr("Used today · Resets at 00:00 UTC")}</p><div class="pl-use">${rows.join("")}</div>`;
}
function render(){
  refreshAccess();
  const reason=notice?`<div role="status" class="pw-status warn">${esc(notice)}</div>`:"";
  if(nativeApp){
    const status=inTrial()?tr("Free Pro trial — {1} day(s) left",trialDaysLeft()):D.pro?tr("You have Pro"):tr("Free");
    q("#plansBody").innerHTML='<div class="pw-hero"><div class="pw-logo">KC</div><h2>'+esc(status)+'</h2><p>'+esc(tr("AI providers and KC services have daily limits."))+'</p></div>'+reason+usage();
    return;
  }
  const t=TIERS.find(x=>x.id===PICK)||TIERS[1], amt=money(t), left=daysLeft();
  let h=`<div class="pw-hero"><div class="pw-logo">KC</div><h2>${D.pro&&!inTrial()&&left>5?tr("You have KC Pro"):tr("Get KC Pro")}</h2><p>${tr("Build a website or tailor a CV to your next job.")}</p></div>`;
  h+=reason;
  if(inTrial()){
    const tl=trialDaysLeft();
    h+=`<div class="pw-status${tl<=1?" warn":""}"><b>${tr("Free Pro trial — {1} day(s) left",tl)}</b>
      <span>${tr("Try Studio and premium CV tools. Your trial ends automatically.")}</span></div>`;
  } else if(D.pro&&D.lic){
    h+=`<div class="pw-status${left<=5?" warn":""}"><b>${left<=5?tr("Pro ends on {1}.",esc(D.licUntil)):tr("You have Pro")}</b>
      <span>${tr("Licensed to {1}. Thank you.",esc(D.licFor||"you"))}${D.licUntil&&left>5?" "+tr("Pro until {1}.",esc(D.licUntil)):""}${left<=5?" "+tr("Pay again to keep it."):""}</span></div>`;
  } else if(trialExpired()&&!notice){
    h+=`<div class="pw-status warn"><b>${tr("Your free trial has ended.")}</b><span>${tr("Keep Studio and premium CV tools with Pro.")}</span></div>`;
  } else if(D.licExpired){
    h+=`<div class="pw-status warn"><b>${tr("Your Pro has ended.")}</b><span>${tr("Pay again to keep it.")}</span></div>`;
  }
  h+=usage();
  if(inTrial()||!D.pro||left<=5){ const tm=TIERS.find(x=>x.id==="pro"), ty=TIERS.find(x=>x.id==="proyear");
    h+=`<div class="pw-seg pw-plans" role="radiogroup" aria-label="${tr("Plans")}">
      <button data-pick="pro" role="radio" aria-checked="${PICK==="pro"}" class="${PICK==="pro"?"on":""}"><span>${tr("Monthly")}</span><b>${tm?money(tm):""}</b><small>/ ${tr("month")}</small></button>
      <button data-pick="proyear" role="radio" aria-checked="${PICK==="proyear"}" class="lift ${PICK==="proyear"?"on":""}"><i>${annualSavings()}</i><span>${tr("Yearly")}</span><b>${ty?money(ty):""}</b><small>/ ${tr("year")}</small></button></div>`; }
  if(inTrial()||!D.pro||left<=5){
    if(PAYING){
      const stripeReady=CARD===true;
      h+=`<div class="pw-pay">
        <div style="display:flex;flex-direction:column;gap:10px;margin:0 0 14px">`;
      if(stripeReady) h+=`<button class="pw-cta" data-act="card" style="background:var(--accent);color:var(--accentText)">${tr("Pay {1} by card",amt)}</button>
        <p class="pw-fine" style="margin:-4px 0 4px">${PICK==="proyear"?tr("Card renews by itself each year. Cancel any time."):tr("Card renews by itself each month. Cancel any time.")}</p>`;
      h+=`<a class="pw-cta" data-act="revolut" href="${esc(REVOLUT_LINK)}" target="_blank" rel="noopener" style="${stripeReady?"background:var(--hover);color:inherit;border:1px solid var(--line)":"background:var(--accent);color:var(--accentText)"}">${tr("Pay {1} with Revolut",amt)}</a>
        </div>
        <ol class="pl-steps"><li>${tr("Pay on the Revolut page.")}</li><li>${tr("Return to KC for provisional access. Full access follows payment verification.")}</li></ol></div>`;
    } else {
      h+=`<button class="pw-cta" data-act="pay">${tr("Upgrade for {1}",amt+(t.kind==="year"?" / "+tr("year"):" / "+tr("month")))}</button>`;
    }
    h+=`<p class="pw-fine">${CARD?tr("Revolut: renews only when you pay again."):tr("Renews only when you pay again. Nothing is charged automatically.")}</p>
      <div class="pl-code"><input id="plCode" placeholder="${tr("Have a code? KC-…")}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Licence code"><button class="btn ghost" data-act="code">${tr("Activate")}</button></div>`;
  }
  h+=`<div class="pw-table"><div class="pw-row pw-head"><span>${tr("Features")}</span><span>${tr("Free")}</span><span class="pro">Pro</span></div>
      ${ROWS.map(r=>`<div class="pw-row"><span>${tr(r[0])}</span><span class="c">${r[1]===true?TICK:r[1]===false?"–":'<small>'+esc(tr(r[1]))+'</small>'}</span><span class="c pro">${r[2]===true?TICK:r[2]===false?"–":'<small>'+esc(tr(r[2]))+'</small>'}</span></div>`).join("")}</div>`;
  h+='<p class="pw-fine">'+esc(tr("Pro removes the daily app limits shown above. KC servers and AI providers still have usage limits."))+'</p>';
  h+=`<div class="pw-ai"><b>${tr("Who pays for the AI?")}</b>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free models")}</b>${tr("Work with no key and no payment. They have daily limits set by the provider.")}</div></div>
      <div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("Free keys")}</b>${tr("Google, Groq and others give free API keys. Paste one in Settings for faster models.")}</div></div>
      <div class="pw-ai-row"><span class="dot y"></span><div><b>${tr("Paid models")}</b>${tr("Top models like GPT, Claude and Gemini Pro charge for use. You add your own key and pay the provider directly, at their price. KC adds nothing on top.")}</div></div>
      ${PROAI?`<div class="pw-ai-row"><span class="dot g"></span><div><b>${tr("KC Pro AI")}</b>${tr("KC Pro AI includes up to {1} answers per day. Other providers have separate limits.",String(PROAI))}</div></div>`:`<p>${tr("Pro covers KC features. Separate model charges may apply.")}</p>`}</div>`;
  h+=`<div class="pw-foot"><div class="pl-seg">${Object.keys(CURS).map(c=>`<button data-cur="${c}" class="${D.cur===c?"on":""}">${c}</button>`).join("")}</div>
      ${SUB&&SUB.status!=="canceled"?`<button class="btn ghost" data-act="manage" style="width:100%;margin:0 0 10px">${tr("Manage card subscription")}</button>`:""}
      <p class="pl-note">${CARD?tr("Paying by card starts a subscription that renews by itself; cancel any time in Manage card subscription and Pro lasts to the end of what you paid for. Paying by Revolut lasts 31 days (monthly) or 366 days (yearly); pay again to renew."):tr("Monthly Pro lasts 31 days and yearly Pro lasts 366 days. Revolut payments do not renew automatically.")}</p>
      <p class="pl-note">${tr("Revolut access is provisional for up to 7 days while payment is checked.")}</p></div>`;
  q("#plansBody").innerHTML=h;
}
q("#plansBody").addEventListener("click",async e=>{
  const t=e.target.closest("[data-cur],[data-act],[data-pick]"); if(!t) return;
  if(nativeApp){ e.preventDefault(); return; }
  if(t.dataset.act==="revolut"){
    const me=accounts().me;
    if(!me||!me.session||!me.email){ e.preventDefault(); say(tr("Sign in before paying.")); return; }
    try{ localStorage.setItem("kc-pay-pending",JSON.stringify({at:Date.now(),plan:PICK==="proyear"?"year":"month",cur:D.cur,email:me.email})); }
    catch(_){ e.preventDefault(); say(tr("Allow browser storage before paying.")); }
    return;
  }
  if(t.dataset.pick){ PICK=t.dataset.pick; render(); return; }
  if(t.dataset.act==="pay"){
    const me=accounts().me;
    if(!me||!me.session){
      if(window.kcAccount && window.kcAccount.open) window.kcAccount.open();
      else say(tr("Sign in before paying."));
      return;
    }
    PAYING=true; cardCheck(); render();
    const payment=q(".pw-pay",sheet); if(payment) payment.scrollIntoView({block:"nearest"});
    return; }
  if(t.dataset.act==="card"||t.dataset.act==="manage"){
    const a=accounts(); if(!a.me||!a.me.session){ say("Sign in so Pro turns on for your account"); try{ window.kcAccount&&window.kcAccount.open&&window.kcAccount.open(); }catch(_){} return; }
    t.disabled=true; const was=t.textContent; t.textContent=tr("Opening the secure payment page…");
    try{ const j=await srv(t.dataset.act==="card"?"checkout":"billingPortal",{plan:PICK==="proyear"?"year":"month",cur:(D.cur||"USD").toLowerCase(),origin:location.origin});
      if(j&&j.ok&&j.url){ try{ localStorage.setItem("kc-card-pending",String(Date.now())); }catch(_){} location.href=j.url; return; }
      say((j&&j.error)||"Couldn't open the payment page. Try again in a minute"); }
    catch(_){ say(navigator.onLine===false?"You're offline. Connect to the internet and try again.":"KC's server didn't answer properly. Please try again in a minute."); }
    t.disabled=false; t.textContent=was; return; }
  if(t.dataset.cur&&CURS[t.dataset.cur]){ D.cur=t.dataset.cur; D.curSet=true; save(); render(); return; }
  if(t.dataset.act==="code"){
    const code=(q("#plCode")||{}).value||"";
    const p=await verify(code);
    if(!p){ say("That code is not valid. Copy it again from the email, all of it"); return; }
    if(p.expired){ say("That code has expired. Pay again to get a new one"); return; }
    D.lic=code.replace(/\s+/g,""); D.pro=true; D.licFor=p.n||""; D.licUntil=p.x||""; D.licExpired=false; D.licYear=p.p==="y"; save(); render(); say("Pro is on. Thank you");
  }
});
/* Automatic activation: after the customer taps Pay on Revolut and comes back, KC asks its own server to turn Pro on (a short licence at first; the owner's check makes it the full period). */
async function activateCode(code){
  const p=await verify(code); if(!p||p.expired) return false;
  D.lic=String(code).replace(/\s+/g,""); D.pro=true; D.licFor=p.n||""; D.licUntil=p.x||""; D.licExpired=false; D.licYear=p.p==="y"; save(); render(); return p;
}
let claiming=false;
async function autoClaim(){
  if(nativeApp||claiming) return; let pend=null; try{ pend=JSON.parse(localStorage.getItem("kc-pay-pending")||"null"); }catch(_){}
  if(!pend||Date.now()-pend.at>6*36e5){ try{ localStorage.removeItem("kc-pay-pending"); }catch(_){} return; }
  if(Date.now()-pend.at<15000) return;
  const url=window.KC_CONFIG&&window.KC_CONFIG.accountsUrl, me=window.kcAccount&&window.kcAccount.user&&window.kcAccount.user();
  if(!url) return;
  if(!me||!me.session){ say("Sign in so Pro can turn on for your account"); try{ window.kcAccount&&window.kcAccount.open&&window.kcAccount.open(); }catch(_){} return; }
  if(!pend.email||pend.email!==me.email){ localStorage.removeItem("kc-pay-pending"); say(tr("Payment account changed. Contact support.")); return; }
  claiming=true;
  try{
    const r=await fetch(url,{method:"POST",body:JSON.stringify({action:"claimPayment",session:me.session,plan:pend.plan,cur:(pend.cur||"USD").toLowerCase(),idem:"pay-"+pend.at+"-"+(pend.plan==="year"?"year":"month")})}); const j=await r.json();
    if(j&&j.ok&&j.code){ const p=await activateCode(j.code); try{ localStorage.removeItem("kc-pay-pending"); }catch(_){} if(p) say(tr("Pro is active while your payment is checked.")); }
    else if(j&&j.error){ try{ localStorage.removeItem("kc-pay-pending"); }catch(_){} say(j.error); }
  }catch(e){}
  claiming=false;
}
/* Card subscriptions: after paying, and whenever the licence is close to its end (a renewal), fetch the newest licence
   the server made and use it when it runs later than the one on this phone. */
let fetching=false;
async function pickUpLicence(tries){
  if(fetching) return; const a=accounts(); if(!a.url||!a.me||!a.me.session) return; fetching=true;
  try{ for(let i=0;i<(tries||1);i++){ const j=await srv("getLicence");
      if(!accounts().me || accounts().me.session!==a.me.session) break;
      if(j&&j.ok&&j.code&&j.code!==D.lic){ const p=await verify(j.code); if(p&&!p.expired&&(!D.licUntil||(p.x||"9999")>D.licUntil||!D.pro)){ await activateCode(j.code); say("Pro is on. Thank you"); try{ localStorage.removeItem("kc-card-pending"); }catch(_){} break; } }
      if(i<(tries||1)-1) await new Promise(r=>setTimeout(r,4000)); } }catch(_){}
  fetching=false; }
function cardFollowUp(){
  if(/[?&]paid=0\b/.test(location.search)){ try{localStorage.removeItem("kc-card-pending");}catch(_){} return; }
  let pend=0; try{ pend=Number(localStorage.getItem("kc-card-pending")||0); }catch(_){}
  if(/[?&]paid=1\b/.test(location.search)||(pend&&Date.now()-pend<36e5)){ pickUpLicence(15); return; }
  if(D.lic&&D.licUntil&&daysLeft()<=7) pickUpLicence(1); }
/* Revolut is paid by hand each time, so KC reminds the customer once a day in the last 3 days (not when a card
   subscription renews by itself). */
async function renewReminder(){
  if(nativeApp) return;
  if(!D.lic||!D.licUntil||D.licExpired) return; const d=daysLeft(); if(d>3||d<0) return;
  const today=new Date().toISOString().slice(0,10); let last=""; try{ last=localStorage.getItem("kc-renew-said")||""; }catch(_){}
  if(last===today) return;
  try{ const a=accounts(); if(a.url&&a.me&&a.me.session){ const j=await srv("subscription"); if(j&&j.sub&&/active|trialing/.test(j.sub.status||"")) return; } }catch(_){}
  try{ localStorage.setItem("kc-renew-said",today); }catch(_){}
  say(d<=0?tr("Your Pro ends today. Open Plans to renew."):tr("Your Pro ends in {1} day(s). Open Plans to renew.",d)); }
window.addEventListener("kc-signed-in",()=>{
  if(sheet.classList.contains("show")) open();
  pickUpLicence(1);
});
window.addEventListener("kc-signed-out",()=>{
  sheet.classList.remove("show");
  SUB=null; PAYING=false;
  try{ ["kc-pay-pending","kc-card-pending"].forEach(k=>localStorage.removeItem(k)); }catch(_){}
  if(D.lic && D.licFor && D.licFor.indexOf("@")>=0){
    delete D.lic; D.pro=false; D.sync=false; D.licFor=""; D.licUntil=""; D.licYear=false; save();
  }
});
setTimeout(cardFollowUp,2500); setTimeout(renewReminder,9000);
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) cardFollowUp(); });
document.addEventListener("visibilitychange",()=>{ if(!document.hidden) autoClaim(); });
setTimeout(autoClaim,3000);
q("#plansBody").addEventListener("keydown",e=>{ if(e.key==="Enter"&&e.target.id==="plCode"){ const b=q('[data-act="code"]'); if(b) b.click(); } });

/* The local Earn desk belongs to the owner. A customer Pro plan grants access to Studio only. */
document.addEventListener("click",e=>{
  const earn=e.target.closest("#earnNav");
  const studio=e.target.closest('a[href*="kc29-studio.html"]');
  if(earn){
    const me=accounts().me;
    if(!(me && me.owner && me.session)){ e.preventDefault(); e.stopImmediatePropagation(); }
    return;
  }
  if(studio&&!has("studio")){ e.preventDefault(); e.stopImmediatePropagation(); need("studio"); }
},true);

/* Studio sends unlicensed visitors here with #plans. */
if(location.hash==="#plans") setTimeout(open,0);
window.addEventListener("hashchange",function(){ if(location.hash==="#plans") open(); });

window.kcPlan={ warm:()=>{ if(sheet.classList.contains("show")) return; cardCheck(); render(); }, pro:refreshAccess, sync:()=>refreshAccess()&&D.sync, has:has, need:need, use:bump, usedToday:usedToday, open:open, testMode:()=>false, verify:verify, useOrWall:useOrWall, limitLeft:limitLeft, FREE_LIMITS:FREE_LIMITS, inTrial:inTrial, trialDaysLeft:trialDaysLeft, trialExpired:trialExpired };
})();
