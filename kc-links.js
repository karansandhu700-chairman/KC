/* KC links: three ways into a tool without looking for it.
   - a link: kc-app.pages.dev/?do=check opens the scam check (also letter, form, file, image, video, site, research, study, chat)
   - the icon's long-press menu on a phone (manifest.webmanifest, shortcuts) uses the same links
   - Android's share menu: a message, photo or PDF from any app comes to KC, which asks what to do with it. The service worker
     holds it on this device until this page has picked it up; it is never in an address and never sent anywhere by itself. */
(function(){
"use strict";
if(window.kcLinks) return;
const T=(s,...a)=>window.kcI18n&&kcI18n.t?kcI18n.t(s,...a):s.replace(/\{(\d)\}/g,(m,i)=>a[i-1]);
const KNOWN=/^(?:check|letter|form|file|image|video|site|research|study)$/, $=s=>document.querySelector(s);
const fresh=()=>{ try{ if(typeof newChat==="function") newChat(); }catch(_){} };

async function shared(){
  let w=null; const files=[];
  try{ const box=await caches.open("kc-shared"), at=x=>new URL("share/"+x,document.baseURI).href, r=await box.match(at("words"));
    if(r){ w=await r.json(); for(let i=0;i<w.n;i++){ const f=await box.match(at(i)); if(f) files.push(new File([await f.blob()],decodeURIComponent(f.headers.get("X-Name")||"photo"),{type:f.headers.get("Content-Type")||""})); } }
    await caches.delete("kc-shared"); }catch(_){}
  if(!w||Date.now()-w.t>6e5||!w.text&&!files.length) return;
  await arrive(String(w.text||""),files); }

/* what came in goes into the message box first, so closing the menu loses nothing */
async function arrive(text,files){
  fresh(); const inp=$("#input"); inp.value=text; inp.dispatchEvent(new Event("input",{bubbles:true}));
  if(files.length) await window.addFiles(files);
  const go=words=>()=>{ inp.value=""; window.send(words+(text?"\n\n"+text:"")); }, S=(window.kcCards&&kcCards.START)||{}, lang=(window.kcI18n&&kcI18n.langs[kcI18n.lang])||"English";
  const items=[{head:true,label:T("What should KC do with this?")},
    {label:T("Is this a scam?"),art:["pink","payphone"],fn:go(T(S.check))},
    {label:T("Explain it and tell me what to do"),art:["coral","clipboard"],fn:go(T(S.letter))}];
  if(files.length) items.push({label:T("Fill in a form"),art:["blue","file"],fn:go(T(S.form))});
  items.push({label:T("Translate it"),sub:lang,art:["green","postcards"],fn:go(T("Translate this into {1}:",lang))},
    {label:T("Write a reply"),art:["sun","megaphone"],fn:go(T("Write a short, polite reply to this:"))},
    {label:T("Something else"),art:["blue","compass"],fn:()=>{ inp.focus(); try{ inp.setSelectionRange(0,0); }catch(_){} }});
  window.popMenu(items); }

function open(){
  let q; try{ q=new URLSearchParams(location.search); }catch(_){ return; }
  const k=q.get("do")||(q.has("new")?"chat":q.has("agent")?"site":""); if(!k) return;
  ["do","new","agent"].forEach(x=>q.delete(x)); const rest=q.toString(); try{ history.replaceState(null,"",location.pathname+(rest?"?"+rest:"")+location.hash); }catch(_){}
  if(k==="shared") return shared();
  if(k==="chat") return fresh();
  if(k==="movein") return moveIn();
  if(KNOWN.test(k)&&window.kcGlass&&kcGlass.start){ fresh(); kcGlass.start(k); } }

/* The person comes from KC's old address (scripts/publish/moved) and brings the chats that were only on this device. That page opened this
   window; nobody else is listened to. Chats that are here already stay as they are. */
function moveIn(){
  const OLD="https://karansandhu700-chairman.github.io", from=window.opener; if(!from) return;
  const good=c=>c&&typeof c.id==="string"&&Array.isArray(c.msgs), some=(v,n)=>Array.isArray(v)?v.slice(0,n):[];
  addEventListener("message",function on(e){
    if(e.origin!==OLD||e.source!==from||!e.data||e.data.kc!=="chats") return; removeEventListener("message",on);
    const list=S.agentList||(S.agentList=[]), here=new Set(S.chats.concat(list,S.agent||[]).map(x=>x&&x.id));
    const add=(v,n)=>some(v,n).filter(x=>good(x)&&!here.has(x.id)&&here.add(x.id)), chats=add(cleanChats(e.data.chats),5000), work=add(e.data.projects,500);
    S.chats.push(...chats); list.push(...work.map(a=>Object.assign(a,{gh:{}})));
    const know=new Set(S.memory||[]); S.memory=(S.memory||[]).concat(some(e.data.memory,300).filter(x=>typeof x==="string"&&!know.has(x)).map(x=>x.slice(0,300)));
    save(); renderAll(); from.postMessage({kc:"done"},OLD); toast("Added {1} chats. The ones you had are still here.",chats.length+work.length); });
  from.postMessage({kc:"ready"},OLD); }

window.kcLinks={open,arrive};
/* after every script has run, and after the languages have loaded */
const go=()=>setTimeout(open,60); if(document.readyState==="complete") go(); else addEventListener("load",go);
})();
