/* KC v28 — scope-limited shell caching: the page is network-first; versioned files (name.js?v=N)
   are stale-while-revalidate, since a new version always has a new address. */
const CACHE = "keychat-v200-home";
const BASE=new URL(self.registration.scope);
/* CORE installs with the app (small, so old phones with little memory do not choke). LATER is cached the first time it is used. */
const CORE=["index.html","kc-config.js","kc-errors.js","account.js","local-only.js","two-sections.js","phone-build.js","kc-site-starter.js","agents.js","setup.js","phone-model.js","photo-edit.js","kc-tools.js","kc-brain.js","kc-sums.js","kc-engine.js","kc-skills.js","keychat-premium.css","premium-features.css","premium-features.js","manifest.webmanifest","icon-192.png","kc-mark-192.png","apple-touch-icon.png","monogram-128.png","key.webp","fx.js","keychat-v28.css","kc-apple.css","kc-touch.js","keychat-v28.js","native.css","native.js","local-ai.js","skills/policy.json","plans.js","i18n.js","studio-gate.js","workspace-theme.js","workspace-native.css","vendor/marked.min.js","vendor/purify.min.js"];
const LATER=["kc-bill.js","kc-ready.js","kc-tool.js","kc-python.js","kc-types.js","open.html","earn.js","kc-code.js","kc-sky.js","kc-light.js","kc-symbiote.js","art/bubbles.webp","kc-withdraw.js","kc-import.js","kc-owner.js","fresh.json","logo/type-tall.json","logo/type-tech.json","logo/type-heritage.json","logo/type-script.json","logo/type-friendly.json","logo/type-classic.json","logo/type-bold.json","logo/type-modern.json","logo/type-elegant.json","logo/type-warm.json","logo/symbols.json","kc-start.js","kc-links.js","kc-looks.js","kc-models.js","kc-cards.js","kc-next.js","kc-today.js","kc-money.js","kc-do.js","kc-ics.js","kc-lists.js","kc-day.js","kc-ways.js","kc-read.js","kc-box.js","kc-pdf.js","kc-papers.js","kc-invoice.js","kc-talk2.js","kc-safe.js","kc-home.js","vendor/pdf-lib/pdf-lib.min.js","vendor/signature/signature_pad.min.js","vendor/fsrs/ts-fsrs.umd.js","kc-hear.js","vendor/silero/vad.bin","kc-film.js","kc-fileview.js","kc-examples.js","examples/en.json","kc-provider-failover.js","credential-vault.js","kc-styles.js","kc-app-kit.js","kc-app-test.js","kc-logo.js","kc-agent-core.js","kc-agent.js","kc-site-looks.js","kc-site-trends.js","kc-site-work.js","icon-512.png","monogram.png","kc29-logo.png","kc-design.js","kc-design.css","vendor/thinking-orbs/orb.js","resume.js","kc-glass.css","kc-p0.js","live-preview.js","kc-browser.js","open-routes.js","projects.js","deep-research.js","charts.js","study.js","tasks.js","live-video.js","connected-apps.js","kc-glass.js","kc-files.js","kc-search.js","kc-native.js","privacy.html","terms.html","kc-cloud.js","kc-puter.js","kc-publish.js","kc-apprun.js","kc-tempchat.js","kc-micro.js","kc-polish.js","studio-live.html","studio-preview.html","studio-polish.css","studio-polish.js","kc29-studio.html","kc29-studio.css","kc29-studio.js","kc29-core.js","kc29-templates.js","kc-intelligence.html","kc-intelligence.css","kc-intelligence.js","kc-intelligence-core.js","skills/catalog.json","skills/sh-index.json","skills/packs.json","vendor/fonts/KaTeX_AMS-Regular.woff2","vendor/fonts/KaTeX_Caligraphic-Bold.woff2","vendor/fonts/KaTeX_Caligraphic-Regular.woff2","vendor/fonts/KaTeX_Fraktur-Bold.woff2","vendor/fonts/KaTeX_Fraktur-Regular.woff2","vendor/fonts/KaTeX_Main-Bold.woff2","vendor/fonts/KaTeX_Main-BoldItalic.woff2","vendor/fonts/KaTeX_Main-Italic.woff2","vendor/fonts/KaTeX_Main-Regular.woff2","vendor/fonts/KaTeX_Math-BoldItalic.woff2","vendor/fonts/KaTeX_Math-Italic.woff2","vendor/fonts/KaTeX_SansSerif-Bold.woff2","vendor/fonts/KaTeX_SansSerif-Italic.woff2","vendor/fonts/KaTeX_SansSerif-Regular.woff2","vendor/fonts/KaTeX_Script-Regular.woff2","vendor/fonts/KaTeX_Size1-Regular.woff2","vendor/fonts/KaTeX_Size2-Regular.woff2","vendor/fonts/KaTeX_Size3-Regular.woff2","vendor/fonts/KaTeX_Size4-Regular.woff2","vendor/fonts/KaTeX_Typewriter-Regular.woff2","vendor/github-dark.min.css","vendor/github.min.css","vendor/highlight.min.js","vendor/katex-auto-render.min.js","vendor/katex.min.css","vendor/katex.min.js","vendor/mammoth.browser.min.js","vendor/pdf.min.js","vendor/pdf.worker.min.js"];
const FILES=CORE.concat(LATER);
const PATHS=new Set(FILES.map(f=>new URL(f,BASE).pathname));
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE);
    await cache.addAll(CORE.map(f=>new Request(new URL(f,BASE),{cache:"reload"})));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    for(const k of await caches.keys()) if(k.startsWith("keychat-")&&k!==CACHE) await caches.delete(k); /* drop old versions */
    await self.clients.claim();
  })());
});
/* Reminders (kc-day.js): the server only says "now". What it is about waits on this device, with its time. True when that is what the notice was for. */
async function reminders(words){
  const r=await words.match(new URL("kc-soon",BASE)); if(!r) return false; const d=await r.json(), now=Date.now(), at=new URL("kc-told",BASE), t=await words.match(at), told=t?await t.json():{};
  const url=new URL("./#remind",BASE).href, icon=new URL("icon-192.png",BASE).href, show=(title,body,tag,quiet)=>self.registration.showNotification(title,{body,icon,badge:icon,tag,renotify:!quiet,silent:!!quiet,data:{url}}), name=x=>"kc-r-"+x.id+"-"+x.t, hour=x=>{ try{ return new Date(x.t).toLocaleTimeString(d.lang||"en",{hour:"numeric",minute:"2-digit"}); }catch(_){ return ""; } };
  const due=(d.list||[]).filter(x=>x.t<=now+9e4&&x.t>now-42e5), fresh=due.filter(x=>!told[name(x)]);
  if(fresh.length){ for(const k in told) if(now-told[k]>864e5) delete told[k]; for(const x of fresh) told[name(x)]=now; await words.put(at,new Response(JSON.stringify(told))); for(const x of fresh.slice(0,5)) await show(x.w,d.title+" · "+hour(x),name(x)); return true; }
  /* told a moment ago by KC itself, still open. A browser wants to see a notice for every push, so the same one stays, without a sound */
  const near=due.filter(x=>now-told[name(x)]<18e4)[0]; if(near){ if(!(await clients.matchAll({type:"window"})).some(c=>c.visibilityState==="visible")) await show(near.w,d.title+" · "+hour(near),name(near),true); return true; }
  /* set on another device: this one has the time from the server, but not the words */
  if(!d.ask) return false; try{ const me=await self.registration.pushManager.getSubscription(), j=await (await fetch(d.ask,{method:"POST",body:JSON.stringify({action:"pushWords",token:me.endpoint}),signal:AbortSignal.timeout?AbortSignal.timeout(6000):undefined})).json(); if(j.what!=="remind") return false; }catch(_){ await show("KC",d.news||"There is news in KC. Tap to see it.","kc-notify"); return true; /* nobody could say what it is: nothing is guessed */ }
  await show("KC",d.any,"kc-r-any"); return true;
}
/* Push notifications for re-engagement */
self.addEventListener("push",event=>{
  /* KC's server sends an empty notice, so the companies that carry it learn nothing. The words were put here by KC itself, in the person's language. */
  event.waitUntil((async()=>{ let data={title:"KC",body:"Your job is ready. Tap to read it."};
    try{ if(event.data) data=event.data.json(); else{ const words=await caches.open("kc-words"); if(await reminders(words)) return; const w=await words.match(new URL("kc-push-words",BASE)); if(w) data=await w.json();
      /* on the owner's devices: ask KC's own server what it was about */
      if(data.ask){ const ask=data.ask,home=new URL("./#owner",BASE).href; try{ const me=await self.registration.pushManager.getSubscription(), j=await (await fetch(ask,{method:"POST",body:JSON.stringify({action:"pushWords",token:me.endpoint}),signal:AbortSignal.timeout?AbortSignal.timeout(6000):undefined})).json(); if(j.words) data={title:j.words.title,body:j.words.body,url:home}; }catch(_){ data={title:"KC",body:"There is news in KC. Tap to see it."}; } } } }catch(_){}
    await self.registration.showNotification(data.title||"KC",{body:data.body||"",icon:new URL("icon-192.png",BASE).href,badge:new URL("icon-192.png",BASE).href,data:{url:data.url||new URL("./",BASE).href},tag:"kc-notify",renotify:true}); })());
});
self.addEventListener("notificationclick",event=>{
  event.notification.close();
  const url=event.notification.data?.url||new URL("./",BASE).href;
  event.waitUntil(clients.matchAll({type:"window"}).then(all=>{
    const bare=u=>u.split("#")[0], win=all.find(c=>c.url===url&&"focus" in c)||all.find(c=>bare(c.url)===bare(url)&&"focus" in c);
    if(!win) return clients.openWindow(url);
    if(url.includes("#")&&win.navigate) win.navigate(url).catch(()=>{});
    return win.focus();
  }));
});
self.addEventListener("fetch",event=>{
  const req=event.request,url=new URL(req.url);
  /* Shared from another app (Android's share menu, manifest share_target): kept in its own box on this device until kc-links.js has picked it up. */
  if(req.method==="POST"&&url.origin===BASE.origin&&url.pathname===new URL("share",BASE).pathname){
    event.respondWith((async()=>{
      try{
        const f=await req.formData(),files=f.getAll("files").filter(x=>x&&x.size&&x.size<2e7).slice(0,4),words=["title","text","url"].map(k=>f.get(k)).filter((x,i,a)=>x&&a.indexOf(x)===i).join("\n").slice(0,20000);
        await caches.delete("kc-shared"); const box=await caches.open("kc-shared");
        for(let i=0;i<files.length;i++) await box.put(new URL("share/"+i,BASE),new Response(files[i],{headers:{"Content-Type":files[i].type||"application/octet-stream","X-Name":encodeURIComponent(files[i].name||"photo")}}));
        await box.put(new URL("share/words",BASE),new Response(JSON.stringify({text:words,n:files.length,t:Date.now()})));
      }catch(_){}
      return Response.redirect(new URL("./?do=shared",BASE).href,303);
    })());
    return;
  }
  if(req.method!=="GET"||url.origin!==BASE.origin)return;
  const isRoot=url.pathname===BASE.pathname||url.pathname===new URL("index.html",BASE).pathname;
  const isNav=req.mode==="navigate"&&isRoot;
  if(!isNav&&!PATHS.has(url.pathname)&&!url.pathname.startsWith(BASE.pathname+"art/")&&!url.pathname.startsWith(BASE.pathname+"lang/")&&!url.pathname.startsWith(BASE.pathname+"ready/"))return; /* art/, lang/ and ready/: pictures, languages and finished tools, kept the first time each is used */
  /* A versioned file never changes at the same address: answer from the cache at once and refresh it quietly. */
  if(!isNav&&/(^|[?&])v=/.test(url.search.slice(1))){
    event.respondWith((async()=>{
      const cache=await caches.open(CACHE);
      const hit=await cache.match(req);
      const fresh=fetch(req).then(async r=>{ if(r.ok&&!r.redirected){ try{await cache.put(req,r.clone());}catch(_){} } return r; });
      if(hit){ event.waitUntil(fresh.catch(()=>{})); return hit; }
      try{ return await fresh; }
      catch(err){ return await cache.match(req,{ignoreSearch:true})||new Response("KC resource unavailable offline.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}}); }
    })());
    return;
  }
  event.respondWith((async()=>{
    const cache=await caches.open(CACHE);
    try{
      const response=await fetch(req);
      if(response.ok&&!response.redirected&&(!isNav||response.headers.get("content-type")?.includes("text/html"))){
        try{await cache.put(req,response.clone());}catch(_){}
      }
      return response;
    }catch(err){
      const cached=isNav?await cache.match(new URL("index.html",BASE)):await cache.match(req)||await cache.match(req,{ignoreSearch:true});
      return cached||new Response("KC resource unavailable offline.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8"}});
    }
  })());
});
