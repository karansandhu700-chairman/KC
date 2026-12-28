/* KC Code: live preview.
   Phone coding only makes sense if you can see the result while it is being built.
   As soon as the project has an index.html, a preview panel sits above the Code composer
   and redraws itself every time the agent writes or edits a file. Full screen opens the
   existing preview sheet. Nothing is sent anywhere: the page is built from the project's
   own files with buildPage() and shown in a sandboxed frame. */
(function(){
"use strict";
if(window.__kcLive) return; window.__kcLive=true;
if(typeof renderAgent!=="function"||typeof buildPage!=="function"||typeof A!=="function") return;

const css=document.createElement("style");
css.textContent=`
#aLive{flex:none;border-top:1px solid var(--line);background:var(--bg2,var(--bg))}
#aLive .lh{display:flex;align-items:center;gap:8px;padding:6px 12px}
#aLive .lh b{flex:1;min-width:0;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#aLive .dot{width:8px;height:8px;border-radius:50%;background:var(--ok,#1a7f37)}
#aLive.flash .dot{animation:kcLive .5s ease-in-out 3}
@keyframes kcLive{50%{transform:scale(1.9);opacity:.6}}
#aLive.building .dot{background:#d6a84a;animation:kcLive 1.2s ease-in-out infinite}
#aLive button{border:1px solid var(--line);border-radius:999px;padding:4px 12px;font-size:14px;background:var(--panel,#fff);color:var(--text)}
#aLive iframe{display:block;width:100%;height:36vh;border:0;background:#fff}
#aLive.min iframe{display:none}
@media (max-width:420px){#aLive .lh{gap:6px;padding:6px 10px}html:root body #aLive .lh button,html:root body #aLive .lh .kc-pub.kc-pub.kc-pub{padding:0 11px!important}}
#aLive iframe{transition:opacity .2s}
/* on a computer the page stands beside the chat, as high as the window, and stays in sight while you write */
@media (min-width:1000px){#aChatPane.kc-beside{position:relative;padding-right:calc(100% - 440px)}[dir=rtl] #aChatPane.kc-beside{padding-right:0;padding-left:calc(100% - 440px)}
#aChatPane.kc-beside #aLive{position:absolute;top:0;bottom:0;right:0;left:440px;display:flex;flex-direction:column;border-top:0;border-left:1px solid var(--line)}[dir=rtl] #aChatPane.kc-beside #aLive{left:0;right:440px;border-left:0;border-right:1px solid var(--line)}
#aChatPane.kc-beside #aLive iframe{flex:1;height:auto;min-height:0}#aChatPane.kc-beside .acomp{padding-left:12px;padding-right:12px}
#aChatPane:not(.kc-beside) #aLog{padding-left:max(18px,calc(50% - 360px));padding-right:max(18px,calc(50% - 360px))}}
/* a finished tool has its own Open and Share */
#aLive.tool .kc-pub{display:none}`;
document.head.appendChild(css);

let lastPage=null, lastChat=null;
function tr(s){ try{ return window.kcI18n?window.kcI18n.t(s):s; }catch(_){ return s; } }
function dock(){
  const pane=document.getElementById("aChatPane"); if(!pane) return;
  const a=A(), raw=buildPage(a), building=!!(typeof BUSY==="object"&&BUSY[a.id]);
  /* Mid-build the style file may not be written yet: show the page with KC's starter style so it
     never looks broken. The label says it is still being built. */
  const bare=raw!=null&&window.kcHasCss&&!window.kcHasCss(a), page=raw!=null&&bare&&building?(/<head[^>]*>/i.test(raw)?raw.replace(/<head[^>]*>/i,m=>m+"<style>"+window.kcBaseCss+"</style>"):"<style>"+window.kcBaseCss+"</style>"+raw):raw;
  let el=document.getElementById("aLive");
  const side=()=>pane.classList.toggle("kc-beside",!!el&&!el.hidden&&!el.classList.contains("min"));
  if(page==null){ if(el) el.hidden=true; side(); lastPage=null; return; }
  if(!el){
    el=document.createElement("div"); el.id="aLive";
    el.innerHTML=`<div class="lh"><span class="dot" aria-hidden="true"></span><b>${tr("Live preview")}</b>`+
      `<button type="button" data-l="min">${tr("Hide")}</button><button type="button" data-l="full">${tr("Preview")}</button></div>`+
      `<iframe title="${tr("Live preview")}" sandbox="allow-scripts allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals allow-downloads"></iframe>`;
    pane.insertBefore(el,pane.querySelector(".acomp"));
    el.addEventListener("click",e=>{
      const b=e.target.closest("[data-l]"); if(!b) return;
      if(b.dataset.l==="full"){ if(A().tool&&window.kcTool&&kcTool.open()) return; if(window.kcBrowser&&window.kcBrowser.open()) return; if(typeof openPreview==="function") openPreview(); return; }
      el.classList.toggle("min"); b.textContent=tr(el.classList.contains("min")?"Show":"Hide"); pane.classList.toggle("kc-beside",!el.classList.contains("min"));
    });
  }
  el.hidden=false; side(); el.classList.toggle("tool",!!a.tool);
  const lb=el.querySelector(".lh b"); if(lb){ lb.textContent=building?tr("Building…"):tr("Live preview"); lb.style.visibility=""; if(lb.scrollWidth>lb.clientWidth+1) lb.style.visibility="hidden"; } /* no room for the word: the dot says it */ el.classList.toggle("building",building);
  const id=a.id||"";
  /* what the app saved is part of the page too: only a changed app is drawn again, or a half-filled form would be lost */
  const now=window.buildPageClean?buildPageClean(a)+(bare&&building):page;
  if(now!==lastPage||id!==lastChat){
    /* a new frame, not a new page in the old one: that would leave a step in the history for every change, and Back would walk through them */
    { const f=el.querySelector("iframe"), n=f.cloneNode(false); n.removeAttribute("srcdoc"); n.srcdoc=page; f.replaceWith(n); }
    if(lastPage!=null&&id===lastChat){ el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
    lastPage=now; lastChat=id;
    if(window.kcBrowser) window.kcBrowser.refresh();
    const log=document.getElementById("aLog"); if(log) log.scrollTop=log.scrollHeight;
  }
}
const prev=renderAgent;
renderAgent=function(){ prev.apply(this,arguments); try{ dock(); }catch(_){} };
window.kcLivePreview={refresh:again=>{ if(again) lastPage=null; dock(); }};
})();
