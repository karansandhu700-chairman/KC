/* KC voice: does speaking work for a person with no key, in a browser with no speech recognition (Chrome on iPhone, the installed app, Firefox)?
   Real sound is played into the browser's microphone. The server is KC's own code with a stand-in for the AI.
   Run with the local server on:  python3 -m http.server 8765 &  node .github/voice-check.cjs */
const { chromium }=require('playwright'), fs=require('fs'), os=require('os'), path=require('path'), { pathToFileURL }=require('url');
const ROOT=path.resolve(__dirname,'..'), URL0=process.env.KC_URL||'http://127.0.0.1:8765/'; let bad=0, n=0;
const ok=(c,t,x)=>{ n++; if(!c) bad++; console.log((c?'PASS ':'FAIL ')+t+(c?'':'  '+JSON.stringify(x===undefined?null:x).slice(0,420))); };
/* 1.6 s of someone "speaking", then 5 s of quiet, over and over */
function wav(speak){ const R=16000, N=Math.round(R*6.6), d=Buffer.alloc(44+N*2); d.write('RIFF'); d.writeUInt32LE(36+N*2,4); d.write('WAVEfmt ',8); d.writeUInt32LE(16,16); d.writeUInt16LE(1,20); d.writeUInt16LE(1,22); d.writeUInt32LE(R,24); d.writeUInt32LE(R*2,28); d.writeUInt16LE(2,32); d.writeUInt16LE(16,34); d.write('data',36); d.writeUInt32LE(N*2,40);
  for(let i=0;i<N;i++){ const t=i/R, on=speak&&t<1.6; d.writeInt16LE(Math.round(on?9000*Math.sin(2*Math.PI*(180+60*Math.sin(t*9))*t)*(.6+.4*Math.sin(t*22)):18*Math.sin(t*700)),44+i*2); } const f=path.join(os.tmpdir(),'kc-voice-'+(speak?'talk':'quiet')+'.wav'); fs.writeFileSync(f,d); return f; }
const sse=t=>`data: ${JSON.stringify({choices:[{delta:{content:t}}]})}\n\ndata: {"choices":[{"delta":{},"finish_reason":"stop"}]}\n\ndata: [DONE]\n\n`;
(async()=>{
 const { DatabaseSync }=require('node:sqlite'), W=(await import(pathToFileURL(ROOT+'/server/cloudflare/worker.js'))).default;
 const open=async o=>{ const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(ROOT+'/server/cloudflare/schema.sql','utf8'));
  const stmt=sql=>({_a:[],bind(...a){const s=stmt(sql); s._a=a; return s;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
  const S={heard:[],ai:[],errs:[]}, env={DB:{prepare:stmt,batch:async l=>l.map(s=>s.run())},SECRET:'s',ORIGINS:new URL(URL0).origin,AI:{run:async(m,i)=>{ S.heard.push(i); return {text:o.says||'What is the capital of France?',transcription_info:{language:'en',duration:3}}; }}};
  if(o.full) db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES('anon:9.9.9.9',?,'hear',600,0,0)").run(new Date().toISOString().slice(0,10));
  const b=await chromium.launch({args:['--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream','--use-file-for-fake-audio-capture='+wav(!o.quiet)]});
  const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block',permissions:o.block?[]:['microphone']});
  await c.addInitScript(o=>{ try{ localStorage.setItem('kc-privacy-seen','1'); }catch(e){}
    delete window.SpeechRecognition; delete window.webkitSpeechRecognition; Object.defineProperty(window,'webkitSpeechRecognition',{configurable:true,writable:true,value:o.refuse?function(){ this.start=()=>setTimeout(()=>{ this.onerror&&this.onerror({error:'service-not-allowed'}); this.onend&&this.onend(); },20); this.abort=this.stop=()=>{}; }:undefined});
    window.__said=[]; const q=window.speechSynthesis; if(q){ q.speak=u=>{ if(u.text.trim()) window.__said.push(u.text); setTimeout(()=>u.onend&&u.onend({}),120); }; q.cancel=()=>{}; }
    if(o.block) navigator.mediaDevices.getUserMedia=async()=>{ throw new DOMException('no','NotAllowedError'); }; },o);
  const p=await c.newPage(); p.setDefaultTimeout(8000); p.on('pageerror',e=>{ if(!/Service worker is disabled|serviceWorker/.test(e.message)) S.errs.push(e.message); });
  await c.route(u=>/^https?:$/.test(u.protocol)&&u.origin!==new URL(URL0).origin,async r=>{ const u=r.request().url(), body=r.request().postData()||'', head={'Access-Control-Allow-Origin':'*'};
   if(u.endsWith('/hear')){ const x=await W.fetch(new Request('https://w/hear',{method:'POST',headers:{Origin:env.ORIGINS,'CF-Connecting-IP':'9.9.9.9'},body}),env); return r.fulfill({status:x.status,headers:head,contentType:'application/json',body:await x.text()}); }
   if(u.endsWith('/ai')){ const m=JSON.parse(body).body.messages; S.ai.push(String(m[m.length-1].content)); return r.fulfill({status:200,headers:head,contentType:'text/event-stream',body:sse('Paris.')}); }
   return r.abort(); });
  await p.goto(URL0); await p.waitForFunction(()=>window.__keychat&&window.__keychat.ready); await p.waitForTimeout(500); await p.evaluate(()=>{ const x=document.getElementById('gSkip'); if(x) x.click(); }); await p.waitForTimeout(300);
  const toasts=[]; await p.exposeFunction('__t',t=>toasts.push(t)); await p.evaluate(()=>new MutationObserver(()=>window.__t(document.querySelector('#toast').textContent)).observe(document.querySelector('#toast'),{childList:true,characterData:true,subtree:true}));
  return Object.assign(S,{b,p,toasts,wait:async(f,ms)=>{ const t=Date.now(); while(Date.now()-t<(ms||15000)){ if(await f()) return true; await p.waitForTimeout(120); } return false; }}); };
 const jobs=[
 async()=>{ const S=await open({}); await S.p.click('#voiceBtn'); ok(await S.p.isVisible('#vbar'),'Talk mode opens with no key, in a browser with no speech recognition',S.toasts);
  ok(await S.wait(()=>S.ai.length>0),'it notices when the person stops speaking and sends the words by itself',[S.heard.length,S.toasts]); ok(S.heard[0]&&S.heard[0].audio.length>1500,'real sound reaches KC\'s server',S.heard.length); ok(/capital of France/.test(S.ai[0]||''),'KC answers what was said',S.ai);
  ok(await S.wait(()=>S.p.evaluate(()=>window.__said.some(t=>/Paris/.test(t)))),'the answer is read out loud'); ok(await S.wait(()=>S.heard.length>1),'then it listens again'); await S.p.click('#vend'); await S.p.waitForTimeout(300); ok(!await S.p.isVisible('#vbar'),'End voice ends it'); const h=S.heard.length; await S.p.waitForTimeout(2500); ok(S.heard.length===h,'after End voice nothing is recorded');
  ok(!S.toasts.some(t=>/key/i.test(t)),'nobody is asked for a key',S.toasts); ok(!S.errs.length,'no script errors in Talk mode',S.errs); await S.b.close(); },
 async()=>{ const S=await open({says:'please buy milk'}); await S.p.fill('#input','Reminder:'); await S.p.click('#micBtn'); await S.p.waitForTimeout(1800); ok(await S.p.evaluate(()=>document.querySelector('#micBtn').classList.contains('listening')),'the microphone button shows that it is listening'); await S.p.click('#micBtn');
  ok(await S.wait(async()=>/buy milk/.test(await S.p.inputValue('#input'))),'dictation puts the words in the message box',S.toasts); ok(await S.p.inputValue('#input')==='Reminder: please buy milk','what was already typed is kept',await S.p.inputValue('#input'));
  await S.p.evaluate(()=>window.openAgent()); await S.p.waitForSelector('#aHIn',{state:'visible'}); const m='.amic[data-for="aHIn"]'; ok(await S.p.isVisible(m),'Code has a microphone too'); await S.p.click(m); await S.p.waitForTimeout(1500); await S.p.click(m); ok(await S.wait(async()=>/buy milk/.test(await S.p.inputValue('#aHIn'))),'dictation works in Code',S.toasts); ok(!S.errs.length,'no script errors in dictation',S.errs); await S.b.close(); },
 async()=>{ const S=await open({refuse:true}); await S.p.click('#voiceBtn'); ok(await S.wait(()=>S.ai.length>0),'where the phone refuses its own speech recognition, KC records instead',S.toasts); await S.p.click('#vend');
  const f=Buffer.alloc(3000,5); await S.p.setInputFiles('#file',{name:'note.m4a',mimeType:'audio/mp4',buffer:f}).catch(()=>{}); ok(await S.wait(()=>S.p.evaluate(()=>typeof pendingAtt!=='undefined'&&pendingAtt.some(a=>/capital of France/.test(a.text||'')))),'a voice note added as a file is read',S.toasts); await S.b.close(); },
 async()=>{ const S=await open({quiet:true}); await S.p.click('#micBtn'); await S.p.waitForTimeout(1200); await S.p.click('#micBtn'); await S.p.waitForTimeout(1500); await S.p.click('#voiceBtn'); await S.p.waitForTimeout(15000); const h=S.heard.length; ok(h<=1,'when nobody speaks, nothing is sent',h); ok(await S.wait(async()=>!await S.p.isVisible('#vbar'),30000),'Talk mode switches itself off when nobody speaks',S.toasts); await S.b.close(); },
 async()=>{ const S=await open({full:true}); await S.p.click('#voiceBtn'); ok(await S.wait(()=>S.toasts.some(t=>/free minutes of voice/.test(t))),'when the free minutes are used up it says so, and that typing still works',S.toasts); await S.b.close();
  const T=await open({block:true}); await T.p.click('#micBtn'); ok(await T.wait(()=>T.toasts.some(t=>/microphone is blocked/.test(t))),'a blocked microphone is explained for every browser',T.toasts); await T.b.close(); },
 /* what people see: on a small phone, in a language with long words, the words have room and no button breaks in two */
 async()=>{ const S=await open({quiet:true}); await S.p.setViewportSize({width:320,height:568}); await S.p.evaluate(()=>window.kcI18n.set('de')); await S.p.waitForTimeout(700); await S.p.click('#voiceBtn'); await S.p.waitForTimeout(500);
  const g=await S.p.evaluate(()=>{ const box=document.querySelector('.composer .box').getBoundingClientRect(), t=document.querySelector('#vtxt').getBoundingClientRect(); return {words:t.width/box.width, tall:t.height, buttons:[...document.querySelectorAll('#vbar button')].filter(b=>b.offsetWidth).map(b=>[b.textContent.trim(),Math.round(b.getBoundingClientRect().height),b.scrollWidth-b.clientWidth,Math.round(box.right-b.getBoundingClientRect().right)])}; });
  ok(g.words>.7&&g.tall<=46&&g.buttons.length>=2&&g.buttons.every(b=>b[1]<=46&&b[2]<=1&&b[3]>=0),'the voice bar is tidy on a small phone, in German too',g); ok(!g.buttons.some(b=>/End voice|Camera/.test(b[0])),'and its buttons are translated',g.buttons);
  await S.p.click('#vend'); await S.b.close(); }];
 await Promise.all(jobs.map(j=>j().catch(e=>ok(false,'the test could finish',String(e&&e.message||e)))));
 console.log(`${n-bad} of ${n} passed`); process.exit(bad?1:0);
})();
