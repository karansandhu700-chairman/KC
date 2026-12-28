/* Temporary chat: a chat that is never saved, never listed, never synced, and neither uses nor adds
   to memory. Turned on from the header on a new chat (the dashed bubble); it is gone as soon as the
   person leaves it, starts another chat or closes KC. Everything else (tools, search, files) works. */
(function(){
"use strict";
if(window.kcTemp) return;
const tr=x=>{ try{ return window.kcI18n?window.kcI18n.t(x):x; }catch(_){ return x; } };
let on=false;
const cur=()=>{ try{ return curChat(); }catch(_){ return null; } };
const inTemp=()=>!!(cur()&&cur().temp);
/* run fn with temporary chats taken out of S.chats (save snapshot, chat list) */
function without(fn,self,args){
  const keep=S.chats.filter(c=>c.temp); if(!keep.length) return fn.apply(self,args);
  const all=S.chats; S.chats=all.filter(c=>!c.temp);
  try{ return fn.apply(self,args); } finally{ S.chats=all; }
}
function wrap(name,make){ const f=window[name]; if(typeof f==="function"&&!f.__kcTemp){ const g=make(f); g.__kcTemp=true; window[name]=g; } }
/* never saved: flush snapshots S synchronously on its first line, so the chat is hidden only for that moment */
wrap("flush",f=>function(){ const was=S.cur; const t=S.chats.some(c=>c.temp&&c.id===was); if(t) S.cur=null; try{ return without(f,this,arguments); } finally{ if(t) S.cur=was; } });
/* never listed */
wrap("renderList",f=>function(){ return without(f,this,arguments); });
/* no memory in, no memory out */
wrap("chiefSystem",f=>function(){ if(!inTemp()) return f.apply(this,arguments); const m=S.memory, b=S.biz; S.memory=[]; S.biz=undefined; try{ return f.apply(this,arguments); } finally{ S.memory=m; if(b) S.biz=b; else delete S.biz; } });
wrap("memCapture",f=>function(t){ if(!inTemp()) return f.apply(this,arguments); try{ return memStrip(t).trim(); }catch(_){ return String(t||"").replace(/\[\[remember:[^\]]*\]\]/gi,"").trim(); } });   /* the answer without its "remember" notes, nothing saved */
/* a new chat started while temporary mode is on is temporary */
wrap("ensureChat",f=>function(){ const had=cur(); const c=f.apply(this,arguments); if(on&&!had&&c&&!c.temp){ c.temp=true; c.title=tr("Temporary chat"); } return c; });
/* leaving a temporary chat deletes it */
wrap("renderAll",f=>function(){
  try{ if(S.chats.some(c=>c.temp&&c.id!==S.cur)) S.chats=S.chats.filter(c=>!c.temp||c.id===S.cur); }catch(_){}
  const r=f.apply(this,arguments); try{ paint(); }catch(_){} return r;
});
function toggle(){
  on=!on;
  if(!on&&inTemp()){ try{ newChat(); }catch(_){} }
  else if(on&&cur()&&cur().msgs&&cur().msgs.length){ try{ newChat(); }catch(_){} }
  if(!on){ try{ toast(tr("Temporary chat off.")); }catch(_){} }   /* when on, the notice in the chat says it */
  paint();
}
const ICON='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 18l-3 3V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H9" stroke-dasharray="2.6 2.4"/></svg>';
function paint(){
  const t=inTemp()||on&&!cur();
  document.body.classList.toggle("kc-temp",t);
  const hdr=document.querySelector("#newChat"); if(!hdr) return;
  let b=document.getElementById("kcTempBtn");
  if(!b){ b=document.createElement("button"); b.id="kcTempBtn"; b.className="gbtn"; b.type="button"; b.innerHTML=ICON; b.addEventListener("click",toggle);
    /* the header is a 4-column grid: keep this button and New chat together in the last column */
    const w=document.createElement("span"); w.className="kc-hright"; hdr.parentElement.insertBefore(w,hdr); w.append(b,hdr); }
  const empty=!cur()||!(cur().msgs||[]).length;
  b.hidden=!(empty||inTemp());
  b.classList.toggle("on",t);
  b.setAttribute("aria-pressed",t?"true":"false");
  b.setAttribute("aria-label",tr(t?"Turn off temporary chat":"Temporary chat"));
  b.title=b.getAttribute("aria-label");
  let note=document.getElementById("kcTempNote");
  if(t&&!note){ note=document.createElement("div"); note.id="kcTempNote"; note.setAttribute("role","status"); const th=document.getElementById("thread"); if(th) th.parentElement.insertBefore(note,th); }
  if(note){ note.hidden=!t; note.textContent=tr("Temporary chat: not saved, not in your chats, and it won't use or add to memory."); }
}
paint();
/* modules that kept an old reference to renderAll still repaint the button */
let tm=0; new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(()=>{ try{ paint(); }catch(_){} },60); }).observe(document.getElementById("thread")||document.body,{childList:true});
window.kcTemp={toggle,isOn:()=>on,inTemp};
})();
