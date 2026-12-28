/* KC app runtime: makes apps built in Code actually work inside KC's previews.
   The previews run the user's app in a sandboxed frame without "same origin" (so an app can never
   reach the user's KC data). In such a frame the browser refuses localStorage and sessionStorage, so
   any app that saves anything (a to-do list, a bill book, a game's best score) crashed on its first line.
   Here every preview page gets a small stand-in storage that behaves like localStorage, and is saved
   with the project in KC, so the app remembers its data between visits. A real browser (a published
   site) keeps its own real storage: the stand-in only switches on where the real one is refused.
   Published, shared and downloaded pages are built clean: no stand-in and none of the test data. */
(function(){
"use strict";
if(window.kcAppRun) return;
const MAX=3000000;   /* bytes of app data kept per project */
const pid=a=>(a&&a.id)||"cur";
function shim(a){
  const data=(a&&a.appStore&&typeof a.appStore==="object")?a.appStore:{};
  const js=`(function(){var P=${JSON.stringify(pid(a))},D=${JSON.stringify(data).replace(/</g,"\\u003c")};
function mk(keep){var m={};if(keep)for(var k in D)m[k]=D[k];var t=0;function send(){if(!keep)return;clearTimeout(t);t=setTimeout(function(){try{parent.postMessage({kcApp:"store",pid:P,data:m},"*")}catch(e){}},120)}
return{getItem:function(k){k=String(k);return Object.prototype.hasOwnProperty.call(m,k)?m[k]:null},setItem:function(k,v){m[String(k)]=String(v);send()},removeItem:function(k){delete m[String(k)];send()},clear:function(){m={};send()},key:function(i){return Object.keys(m)[i]||null},get length(){return Object.keys(m).length}}}
function fix(n,keep){try{window[n].getItem("__kc__");return}catch(e){}try{Object.defineProperty(window,n,{value:mk(keep),configurable:true})}catch(e){}}
fix("localStorage",true);fix("sessionStorage",false)})();`;
  return "<script>"+js+"<\/script>";
}
function inject(h,a){
  const s=shim(a);
  if(/<head[^>]*>/i.test(h)) return h.replace(/<head[^>]*>/i,m=>m+s);
  if(/<html[^>]*>/i.test(h)) return h.replace(/<html[^>]*>/i,m=>m+s);
  return s+h;
}
/* previews get the stand-in; exports use buildPageClean */
const orig=window.buildPage;
if(typeof orig==="function"){
  window.buildPageClean=orig;
  window.buildPage=function(a){ const h=orig.apply(this,arguments); if(h==null) return h; try{ return inject(h,a||A()); }catch(_){ return h; } };
}
let behind=0;
window.addEventListener("message",e=>{
  const d=e.data; if(!d||d.kcApp!=="store"||!d.data||typeof d.data!=="object") return;
  try{
    const a=A(); if(pid(a)!==d.pid) return;
    let size=0; const keep={};
    for(const k of Object.keys(d.data)){ const v=String(d.data[k]); size+=k.length+v.length; keep[k]=v; }
    /* never keep half of it without a word */
    if(size>MAX){ if(!a.appFull){ a.appFull=1; toast("This app holds more than KC can keep. The newest entries are not saved."); } return; }
    delete a.appFull;
    a.appStore=keep; if(typeof save==="function") save();
    /* the same app may also stand in the small preview behind this view: it must know the new data, or it would write the old over it */
    const live=document.querySelector("#aLive iframe"); if(live&&e.source!==live.contentWindow&&window.kcLivePreview){ clearTimeout(behind); behind=setTimeout(()=>kcLivePreview.refresh(true),300); }
  }catch(_){}
});
/* what a person expects of an app: it can save a file it made (a bill, a table) and open WhatsApp, a map or a web page, in a window of its own that is not caged */
function allowDownloads(){
  document.querySelectorAll("#aLive iframe[sandbox],#previewFrame,#kcB iframe[sandbox]").forEach(f=>{
    const has=(f.getAttribute("sandbox")||"").split(/\s+/).filter(Boolean), need=["allow-downloads","allow-popups","allow-popups-to-escape-sandbox"].filter(x=>!has.includes(x)); if(need.length) f.setAttribute("sandbox",has.concat(need).join(" "));
  });
}
allowDownloads();
let tm=0; new MutationObserver(()=>{ clearTimeout(tm); tm=setTimeout(allowDownloads,50); }).observe(document.body,{childList:true,subtree:true});
window.kcAppRun={shim,inject};
})();
