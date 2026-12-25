/* KC looks: "Create an image" opens here. Describe a picture, or turn your own photo into a clay figure, a comic, a snow globe...
   The nine looks are fixed on KC's server (worker.js, LOOKS): only the name of a look travels with the photo, never free words, so
   this cannot be used to undress, fake or mock anyone. The photo is made small on this phone first and is not kept anywhere. */
(function(){
"use strict";
if(window.kcLooks) return;
const T=(s,...a)=>window.kcI18n&&kcI18n.t?kcI18n.t(s,...a):s.replace(/\{(\d)\}/g,(m,i)=>a[i-1]);
const E=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])), $=s=>document.querySelector(s);
const now=new Date(), season=now.getMonth()===11&&now.getDate()>9||now.getMonth()===0&&now.getDate()<13;
const SAY="Turn my photo into this: {1}";
/* id, the name people see, English words that mean it when they are typed next to a photo */
const LOOKS=[["clay","Clay figure",/\bclay(?:mation)?\b|\bplasticine\b/],["toy","Toy in a box",/\btoy\b|\baction figure\b|\bfigurine\b/],["cartoon","Animated film",/\bcartoon\b|\banimat(?:ed|ion)\b|\b3d character\b/],["comic","Comic book",/\bcomic\b/],
  ["globe","Snow globe",/\bsnow ?globe\b/],["paint","Watercolour",/\bwater ?colou?r\b|\binto a painting\b/],["knit","Knitted doll",/\bknit(?:ted)?\b|\bwool(?:len)? doll\b|\bcrochet\b/],["pixel","Pixel art",/\bpixel(?: ?art|ated)?\b/],["card","New Year card",/\bnew year(?:'?s)? card\b/]];
const shown=()=>LOOKS.filter(l=>l[0]!=="card"||season).sort((a,b)=>(b[0]==="card")-(a[0]==="card")).slice(0,8);
const IDEAS=[["Colouring page","Create an image of a colouring page for children, black outlines only, showing:"],["Phone wallpaper","Create an image for a tall phone wallpaper, showing:"],["Sticker","Create an image of a sticker with a white edge, showing:"],["Party poster","Create an image of a party poster, for:"]];

/* Which look do these words ask for? The button's own sentence, or a short order such as "make me a clay figure". A question about
   a photo ("what is this toy?") is left for the chat. */
const ORDER=/\b(?:turn|make|draw|convert|transform|change|into|as an?|style)\b/, ASK=/^\s*(?:what|which|who|whose|where|when|why|how|is|are|does|do|did)\b|\?\s*$/;
function find(text){ const t=String(text||"").trim().toLowerCase(); if(!t||t.length>180) return null;
  for(const [id,name] of LOOKS){ const n=T(name).toLowerCase(); if(t===n||t===name.toLowerCase()||t===T(SAY,T(name)).toLowerCase()||t===SAY.replace("{1}",name).toLowerCase()) return id; }
  if(ORDER.test(t)&&!ASK.test(t)) for(const l of LOOKS) if(l[2].test(t)) return l[0];
  return null; }

const FACT="KC could not draw that photo. Try again in a moment.";
/* The server's model reads photos below 512 pixels; the answer comes back at about 1024 */
async function run(data,id,signal){
  if(typeof voicePrivate==="function"&&voicePrivate()) throw Object.assign(new Error("Private mode is on, so your photo never leaves this phone. Turn it off in Settings to use this."),{soft:true});
  if(window.kcAiOk&&!await kcAiOk()) throw new DOMException("Stopped","AbortError");
  const i=new Image(); i.src=data; await i.decode(); const r=i.naturalWidth/i.naturalHeight, small=await window.shrinkDataUrl(data,504,.88);
  const s=typeof kcSession==="function"?kcSession():"";
  const res=await fetch(window.KC_CONFIG.accountsUrl+"/look",{method:"POST",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({photo:small,look:id,shape:r>1.2?"wide":r<.83?"tall":"square",...(s?{session:s}:{})})});
  const j=await res.json().catch(()=>({}));
  if(!res.ok||!j.image) throw Object.assign(new Error(res.status===404?FACT:j.error||FACT),{soft:true});
  return {data:j.image,left:j.left,meta:{provider:"KC",model:"FLUX.2 klein",ms:0}}; }

let pick=null;
function photo(id){ const f=document.createElement("input"); f.type="file"; f.accept="image/*"; f.hidden=true; document.body.append(f);
  f.onchange=async()=>{ const x=f.files&&f.files[0]; f.remove(); if(!x) return; const n=pendingAtt.length; await window.addFiles([x]); if(pendingAtt.length===n) return; pendingAtt.unshift(pendingAtt.pop()); /* the photo just picked is the one to draw */
    shut(); window.send(T(SAY,T(LOOKS.find(l=>l[0]===id)[1]))); };
  pick=f; f.click(); }
const shut=()=>$("#kcLooks").classList.remove("show");
function write(words){ shut(); const i=$("#input"); i.value=words; i.dispatchEvent(new Event("input",{bubbles:true})); i.focus(); try{ i.setSelectionRange(words.length,words.length); }catch(_){} }

const CSS=`#kcLooks .card{max-width:720px}
#kcLooks h3{font:800 18px/1.2 var(--kc-display,inherit);letter-spacing:-.02em;margin:24px 0 12px;color:var(--kd-text)}
#kcLooks .kl-go{display:block;width:100%;min-height:48px;border:0;border-radius:999px;background:var(--kd-gold);color:var(--kd-ink);font:600 16px/1.2 inherit;font-family:inherit;padding:0 20px;cursor:pointer}
#kcLooks .kl-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:12px}
#kcLooks .kl-grid button{display:block;border:0;background:none;padding:0;color:var(--kd-text);font:500 14px/1.3 inherit;font-family:inherit;text-align:start;cursor:pointer;min-width:0}
#kcLooks .kl-grid img{display:block;width:100%;height:auto;aspect-ratio:1;object-fit:cover;border-radius:12px;background:var(--kd-raise);margin-bottom:8px}
#kcLooks .kl-row{display:flex;flex-wrap:wrap;gap:8px}
#kcLooks .kl-row button{min-height:44px;border:1px solid var(--kd-line);border-radius:999px;background:none;color:var(--kd-text);font:500 14px/1.2 inherit;font-family:inherit;padding:0 16px;cursor:pointer}
#kcLooks p{margin:14px 0 0;color:var(--kd-soft);font-size:14px;line-height:1.5}
@media (hover:hover){#kcLooks .kl-go:hover{background:#dab765}#kcLooks .kl-row button:hover{background:var(--kd-hover)}}
@media (max-width:520px){#kcLooks .kl-grid{grid-template-columns:1fr 1fr}}`;
function open(){
  let s=$("#kcLooks"); if(!s){ const c=document.createElement("style"); c.textContent=CSS; document.head.append(c); s=document.createElement("div"); s.className="sheet"; s.id="kcLooks"; document.body.append(s);
    s.addEventListener("click",e=>{ if(e.target===s||e.target.closest("[data-close]")) return shut(); const b=e.target.closest("[data-kl],[data-ki],[data-kg]"); if(!b) return; if(b.dataset.kl) photo(b.dataset.kl); else if(b.dataset.ki) write(T(IDEAS[+b.dataset.ki][1])+" "); else write(T("Create an image of ")); }); }
  s.innerHTML=`<div class="card"><div class="hd"><b>${E(T("Create an image"))}</b><button class="iconbtn" data-close aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd">
    <button type="button" class="kl-go" data-kg>${E(T("Describe a picture"))}</button>
    <h3>${E(T("Or turn your photo into"))}</h3><div class="kl-grid">${shown().map(([id,n])=>`<button type="button" data-kl="${id}"><img src="art/look-${id}.webp" alt="" width="240" height="240" loading="lazy">${E(T(n))}</button>`).join("")}</div>
    <p>${E(T("Use your own photo, or one of someone who said yes. KC's server draws it and keeps no copy."))}</p>
    <h3>${E(T("More ideas"))}</h3><div class="kl-row">${IDEAS.map(([n],i)=>`<button type="button" data-ki="${i}">${E(T(n))}</button>`).join("")}</div>
  </div></div>`;
  window.openSheet("#kcLooks"); }

window.kcLooks={open,find,run,LOOKS,IDEAS};
})();
