/* Studio is a Pro feature. Without a licence code that verifies, go back to the chat's Plans sheet.
   Same check as plans.js: public key only. */
(function(){
"use strict";
const PUB={kty:"EC",crv:"P-256",x:"RW8W4T6wRp0ye1j511iMS05SH_MT6j92iXo8F5pjCTk",y:"CJDC-ipz4Ld6nEzlY9QoZ0sfXn8TuRFNqQQeFwAhQ2Q"};
document.documentElement.style.visibility="hidden";
const away=()=>location.replace("index.html#plans");
const b64u=s=>Uint8Array.from(atob(s.replace(/-/g,"+").replace(/_/g,"/")+"===".slice((s.length+3)%4)),c=>c.charCodeAt(0));
(async()=>{
  try{
    /* Same rules as plans.js: the owner (signed in as owner) and the 3-day free trial are let through; everyone else needs a signed licence. */
    try{ if((JSON.parse(localStorage.getItem("kc-account-v1")||"null")||{}).owner===true){ document.documentElement.style.visibility=""; return; } }catch(_){}
    const D0=JSON.parse(localStorage.getItem("kc-plan-v1")||"{}");
    if(!D0.lic&&D0.trialStart&&Date.parse(D0.trialStart)<=Date.now()&&Date.now()-Date.parse(D0.trialStart)<3*864e5){ document.documentElement.style.visibility=""; return; }
    const code=D0.lic||"";
    const m=/^KC-([A-Za-z0-9_-]+)\.([A-Za-z0-9_-]+)$/.exec(code);
    if(!m) return away();
    const key=await crypto.subtle.importKey("jwk",PUB,{name:"ECDSA",namedCurve:"P-256"},false,["verify"]);
    const ok=await crypto.subtle.verify({name:"ECDSA",hash:"SHA-256"},key,b64u(m[2]),new TextEncoder().encode(m[1]));
    const p=ok&&JSON.parse(new TextDecoder().decode(b64u(m[1])));
    if(!p||p.t!=="pro"||(p.x&&new Date().toISOString().slice(0,10)>p.x)) return away();
    document.documentElement.style.visibility="";
  }catch(e){ away(); }
})();
})();
