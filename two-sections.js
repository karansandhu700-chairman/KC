/* KEY CHAT: two sections only, Chat and Code.
   Everything else (files, photos, pictures) happens inside them, and every other screen
   lives in Settings. The menu holds the places where work happens (KC agent, Projects,
   Scheduled) and the chats, nothing else. Loaded last, so it can tidy what earlier files added. */
(()=>{
"use strict";
if(window.__kcTwo) return; window.__kcTwo=true;
const $=s=>document.querySelector(s);
const css=document.createElement("style");
css.textContent=`
#platinumBtn,#platinumNav,#agentNav,#earnNav,#plansNav,#kcSkillsNav{display:none!important}
.composer #routeBtn{display:inline-flex!important}
/* iPhone Safari zooms the page whenever a text box under 16px gets focus, which slid screens
   sideways (seen on Earn > Get paid). On phone-width screens every text box is 16px. */
@media (max-width:820px){input:not([type=checkbox]):not([type=radio]):not([type=range]),textarea,select{font-size:16px!important}}
#kcCodeSeg{margin:0 auto}#kcCodeSeg #aTitleBtn{flex:none;font-size:16px;font-weight:500;padding:9px 18px}`;
document.head.appendChild(css);

function tidy(){
  const code=$("#agentBtn"), want=window.kcI18n?window.kcI18n.t("Code"):"Code"; if(code&&code.textContent!==want) code.textContent=want; /* in the screen language, or this and i18n.js fight forever */
  /* any section button a later script adds to the sidebar is hidden the same way */
  document.querySelectorAll(".snav .navitem").forEach(b=>{ if(!["quickSettings","archiveView","ownerNav"].includes(b.id)) b.style.display="none"; });
}

/* Lines in Settings that open another screen. Settings stays open underneath, so closing that screen leads back to it;
   a sheet takes its place. */
const deep=()=>{ const K=window.__keychat; if(!K?.S) return; const order=["auto","always","off"], cur=K.S.deep||"auto"; K.S.deep=order[(order.indexOf(cur)+1)%3]; try{K.flush()}catch(_){}
  const say={auto:"Deep thinking: Auto. Hard questions go to several models, then one compares them.",always:"Deep thinking: Always. Every message goes to several models first (slower).",off:"Deep thinking: Off. One model answers."}[K.S.deep];
  (K.toast||window.toast||alert)(say); window.kcSettingsSums?.(); };
const sheet=f=>()=>{ document.querySelectorAll(".sheet.show").forEach(s=>s.classList.remove("show")); setTimeout(f,60); };
const OPEN={deep, apps:()=>window.kcApps?.open(), activity:()=>window.kcDesign?.open(),
  help:sheet(()=>openSheet("#helpSheet")), library:sheet(()=>$("#kcSkillsNav")?.click()), speed:sheet(()=>openPlatinum()),
  models:sheet(()=>{ renderRouting(); openSheet("#routing"); }), phone:sheet(()=>window.KeyChatLocalAI?.open?.()),
  studio:()=>{ if(!window.kcPlan||kcPlan.need("studio")) location.assign("kc29-studio.html"); },
  kc1:sheet(()=>kcModelsLoad().then(k=>k.open()).catch(()=>toast("You're offline. Connect to the internet and try again.")))};
$("#settings").addEventListener("click",e=>{ const b=e.target.closest("[data-open]"); if(b&&OPEN[b.dataset.open]) OPEN[b.dataset.open](); });

function codeSwitch(){
  const t=$("#aTitleBtn"); if(!t||$("#kcCodeSeg")) return;
  const seg=document.createElement("div"); seg.className="seg2"; seg.id="kcCodeSeg";
  const chat=document.createElement("button"); chat.type="button"; chat.textContent="Chat";
  chat.onclick=()=>{ $("#aMenuBtn")?.click(); };
  t.parentNode.insertBefore(seg,t); seg.append(chat,t); t.classList.add("on");
}
function run(){ tidy(); codeSwitch(); }
run();
new MutationObserver(run).observe(document.body,{childList:true,subtree:true});
})();
