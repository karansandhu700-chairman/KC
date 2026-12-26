/* KC error reporter: every error on any phone is sent to KC's own server, so the owner sees it
   without anyone having to report it. Nothing leaves the phone except the error, the page,
   the phone type, the app version and the last few taps (the buttons' names in the code, never typed text and never the words on screen).
   Written for old browsers too (ES5, no ?. or ??). */
(function(){
"use strict";
if(window.__kcErrors) return; window.__kcErrors=true;
var C=window.KC_CONFIG||{}, URL_=(C.accountsUrl||"").replace(/\/+$/,"");
if(!URL_) return;
var SEEN_KEY="kc-err-seen-v1", queue=[], steps=[], sentThisVisit={}, sending=false;
var me=document.currentScript, VER=(me&&me.getAttribute("data-build"))||"";
var seen={}; try{ seen=JSON.parse(localStorage.getItem(SEEN_KEY)||"{}")||{}; }catch(e){}

/* Which button: its name in the code. Never the words on it: those can be the title of a chat. */
function label(el){
  for(var i=0;el&&i<4;i++,el=el.parentElement){
    var t=el.getAttribute&&(el.getAttribute("data-act")||el.getAttribute("data-a")||el.id); if(t&&/^[\w-]{1,40}$/.test(t)) return t;
    if(el.tagName==="BUTTON"||el.tagName==="A") return el.tagName.toLowerCase()+"."+String(el.getAttribute("class")||"").split(" ")[0].slice(0,30);
  }
  return "";
}
/* A browser quotes what it could not read ("Hello m"... is not valid JSON), and an address can carry words after = */
function plain(t){ return String(t||"").replace(/(Unexpected token[^,\n]*,\s*)?(["'\u201c])[^\n]{0,400}?["'\u201d](\.{3})?\s*(?=is not valid JSON)/g,"(text) ").replace(/([#?][\w-]*)=[^\s"')]*?(?=(:\d+){0,2}([\s"')]|$))/g,"$1"); }
function place(){ return location.pathname+location.hash.replace(/[=?].*$/,"").slice(0,30); }
document.addEventListener("click",function(e){ var l=label(e.target); if(l){ steps.push("tap "+l); if(steps.length>8) steps.shift(); } },true);
window.addEventListener("hashchange",function(){ steps.push("open "+location.hash.replace(/[=?].*$/,"").slice(0,30)); if(steps.length>8) steps.shift(); });

function key(m,src,line){ return String(m).slice(0,120)+"|"+src+"|"+line; }
function add(m,src,line,stack){
  m=plain(m).slice(0,500); if(!m) return;
  var k=key(m,src,line); if(sentThisVisit[k]) return; sentThisVisit[k]=1;
  var first=!seen[k]; seen[k]=1; try{ var ks=Object.keys(seen); if(ks.length>200) seen={}; localStorage.setItem(SEEN_KEY,JSON.stringify(seen)); }catch(e){}
  queue.push({m:m,src:plain(src).slice(0,300),line:line||"",stack:plain(stack).slice(0,3000),page:place(),
    ua:navigator.userAgent.slice(0,200),v:VER,steps:steps.slice(),first:first});
  if(queue.length>=5) flush(); else setTimeout(flush,4000);
}
function flush(){
  if(sending||!queue.length) return;
  var batch=queue.splice(0,10); sending=true;
  var body=JSON.stringify({errors:batch});
  try{
    fetch(URL_+"/errors",{method:"POST",body:body,keepalive:true}).then(function(){ sending=false; if(queue.length) flush(); },function(){ sending=false; });
  }catch(e){ sending=false; }
}
window.addEventListener("error",function(e){
  if(e&&e.target&&e.target!==window&&e.target.tagName){ /* a file that failed to load */
    var s=e.target.src||e.target.href||""; if(s&&s.indexOf(location.origin)===0) add("Could not load "+e.target.tagName.toLowerCase()+": "+s.replace(location.origin,""),s,"","");
    return;
  }
  add(e.message||"Error",e.filename||"",e.lineno?(e.lineno+":"+(e.colno||0)):"",e.error&&e.error.stack);
},true);
window.addEventListener("unhandledrejection",function(e){
  var r=e&&e.reason; var m=r&&r.message?r.message:String(r);
  if(r&&r.name==="AbortError") return;
  add("Unhandled: "+m,"","",r&&r.stack);
});
document.addEventListener("visibilitychange",function(){ if(document.visibilityState==="hidden") flush(); });
/* Errors KC already shows the person (e.g. "No model answered") are reported too, so silent failures become visible. */
window.kcReportError=function(m,where){ add(m,where||"kc","",""); };
})();
