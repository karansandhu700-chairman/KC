/* KC's own backup AI: the last answer route, so customers never meet "every model is busy".
   When every free shared model has failed, KC asks its own server (server/cloudflare/worker.js, /ai with
   provider "kc"), which answers with Cloudflare Workers AI from KC's free daily allowance.
   Works for everyone: signed-in users get 20/day, anonymous users get 5/day (by IP).
   Private profile and local-only mode never use it. */
(function(){
"use strict";
if(window.kcCloudBackup) return;
try{
  if(typeof PROVIDERS==="object" && !PROVIDERS.kc)
    PROVIDERS.kc={id:"kc",name:"KC's server",base:"",tier:"free",signup:"",note:"KC's own backup AI, used only when the free models are busy.",defaults:[],keyless:true};
}catch(_){}
const MODEL="kc-backup";
const signedIn=()=>{ try{ return !!(window.KC_CONFIG?.accountsUrl && window.kcAccount?.user()?.session); }catch(_){ return false; } };
const blocked=()=>{ try{ return S.platinum?.profile==="private" || !!window.KeyChatLocalOnly?.enabled; }catch(_){ return false; } };
let ready=false;
const probe=()=>{ ["pointerdown","keydown"].forEach(t=>removeEventListener(t,probe,true));
  try{ const u=window.KC_CONFIG?.accountsUrl; if(!u||blocked()) return;
    /* a recent "backup AI is on" is reused for an hour; "off" is always checked again, so switching it on works at once */
    let c=null; try{ c=JSON.parse(localStorage.getItem("kc-backup-ai")||"null"); }catch(_){}
    if(c){ ready=!!c.on; if(c.on&&Date.now()-c.t<36e5) return; }
    fetch(u,{method:"GET"}).then(r=>r.json()).then(j=>{ ready=!!(j&&j.backupAI); try{ localStorage.setItem("kc-backup-ai",JSON.stringify({on:ready,t:Date.now()})); }catch(_){} }).catch(()=>{}); }catch(_){} };
["pointerdown","keydown"].forEach(t=>addEventListener(t,probe,true));
const orig=window.candidates;
if(typeof orig!=="function") return;
window.candidates=function(opts){
  const list=orig.apply(this,arguments)||[];
  const o=opts||{};
  if(!ready||o.search||o.vision||blocked()) return list;
  if(list.some(e=>e.p==="kc")) return list;
  return [...list,{p:"kc",m:MODEL,on:true,kcCloud:true}];
};
window.kcCloudBackup={MODEL,signedIn,ready:()=>ready};
})();
