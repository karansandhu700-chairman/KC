// Run: node server/cloudflare/test.mjs  (Node 22+, uses node:sqlite as a stand-in for D1)
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const sent=[];
const env={DB:{prepare:stmt,batch:async(s)=>s.map(x=>x.run())},SECRET:'s3cret',OWNER_EMAIL:'owner@example.com',GOOGLE_CLIENT_ID:'cid.apps.googleusercontent.com',ORIGINS:'https://karansandhu700-chairman.github.io',
  EMAIL:{send:async m=>sent.push(m)},MAIL_FROM:'kc@example.org'};
globalThis.fetch=async(u)=>{const t=decodeURIComponent(u.split('id_token=')[1]); const [email,aud]=t.split('|'); return {ok:true,json:async()=>({email,aud,email_verified:'true',name:'Test '+email,exp:String(Math.floor(Date.now()/1000)+600)})};};
const call=async(o,origin='https://karansandhu700-chairman.github.io')=>{const r=await W.fetch(new Request('https://w/',{method:'POST',headers:{Origin:origin},body:JSON.stringify(o)}),env);return {cors:r.headers.get('access-control-allow-origin'),...(await r.json())};};
const ok=(c,l,w)=>{console.log((c?'PASS ':'FAIL ')+l+(c||w===undefined?'':' ('+w+')')); if(!c) process.exitCode=1;};
let r=await call({action:'google',idToken:'Ann@X.com|cid.apps.googleusercontent.com',country:'United Kingdom',lang:'en',tz:'Europe/London'}); ok(r.ok&&r.session&&r.email==='ann@x.com'&&!r.owner&&r.cors==='https://karansandhu700-chairman.github.io','google sign-in customer');
const ann=r.session;
r=await call({action:'google',idToken:'a@x.com|wrong'}); ok(!r.ok&&/not set up/.test(r.error),'rejects wrong client id');
r=await call({action:'list',session:ann}); ok(!r.ok&&/Only the owner/.test(r.error),'customer cannot list');
r=await call({action:'google',idToken:'owner@example.com|cid.apps.googleusercontent.com'}); const own=r.session; ok(r.owner,'owner recognised');
r=await call({action:'sendCode',email:'bo@y.com'}); ok(r.ok&&sent.length===1,'code emailed'); const code=/(\d{6})/.exec(sent[0].subject)[1];
r=await call({action:'sendCode',email:'bo@y.com'}); ok(!r.ok&&/Wait a minute/.test(r.error),'resend throttled');
r=await call({action:'verifyCode',email:'bo@y.com',code:'000000'}); ok(!r.ok,'wrong code refused');
r=await call({action:'verifyCode',email:'bo@y.com',code,name:'Bo',country:'India'}); ok(r.ok&&r.session,'right code signs in'); const bo=r.session;
r=await call({action:'verifyCode',email:'bo@y.com',code}); ok(!r.ok,'code cannot be reused');
r=await call({action:'ping',session:ann,plan:'year',until:'2099-01-06'}); ok(r.ok,'ping');
r=await call({action:'list',session:own}); ok(r.ok&&r.rows.length===3&&r.rows.find(x=>x[0]==='ann@x.com')[7]==='Free','saying "I have Pro" without a real licence does not give Pro');
r=await call({action:'list',session:own,limit:2,offset:0}); ok(r.ok&&r.rows.length===2&&r.total===3&&r.pro===0,'owner list is paged: first 2 of 3 customers, true total');
r=await call({action:'list',session:own,limit:2,offset:2}); ok(r.ok&&r.rows.length===1&&r.total===3,'owner list: the last page has the remaining customer');
r=await call({action:'list',session:own,limit:9999}); ok(r.ok&&r.rows.length===3,'owner list: a huge limit is capped, not refused');
r=await call({action:'pdf',session:own}); ok(r.ok&&atob(r.base64).startsWith('%PDF'),'owner pdf'); fs.writeFileSync('/tmp/kc-customers-test.pdf',Buffer.from(r.base64,'base64'));
r=await call({action:'syncPut',session:ann,k:'resume',v:'{"name":"Ann"}'}); ok(r.ok,'sync put');
r=await call({action:'syncGet',session:ann}); ok(r.ok&&r.items[0].v.includes('Ann'),'sync get same account');
r=await call({action:'syncGet',session:bo}); ok(r.ok&&r.items.length===0,'other account cannot see it');
r=await call({action:'ping',session:ann.slice(0,-2)+'xx'}); ok(!r.ok&&/sign in again/.test(r.error),'tampered session refused');
r=await call({action:'list',session:own},'https://evil.example'); ok(!r.ok,'other website refused');
r=await call({action:'deleteAccount',session:bo}); r=await call({action:'list',session:own}); ok(r.rows.length===2,'delete account removes row');
// ---- email + password accounts ----
r=await call({action:'signup',email:'Cara@Z.com',password:'short'}); ok(!r.ok&&/8 characters/.test(r.error),'short password refused');
r=await call({action:'signup',email:'cara@z.com',password:'password123'}); ok(!r.ok&&/easy/.test(r.error),'easy password refused');
r=await call({action:'signup',email:'Cara@Z.com',password:'Blue-river-77',name:'Cara',country:'Australia'}); ok(r.ok&&r.session&&r.email==='cara@z.com'&&/^[A-Z2-9]{4}(-[A-Z2-9]{4}){3}$/.test(r.recovery),'signup gives session and recovery code'); const rec=r.recovery;
r=await call({action:'signup',email:'cara@z.com',password:'Another-pass-1'}); ok(!r.ok&&/already/.test(r.error),'duplicate signup refused');
r=await call({action:'login',email:'cara@z.com',password:'wrong-pass-1'}); ok(!r.ok&&/Wrong email or password/.test(r.error),'wrong password refused');
r=await call({action:'login',email:'nobody@z.com',password:'whatever-1'}); ok(!r.ok&&/Wrong email or password/.test(r.error),'unknown email gives same message');
r=await call({action:'login',email:' CARA@z.com ',password:'Blue-river-77'}); ok(r.ok&&r.session,'login works, email case-insensitive'); const cara=r.session;
r=await call({action:'syncPut',session:cara,k:'settings',v:'{"t":1}'}); r=await call({action:'login',email:'cara@z.com',password:'Blue-river-77'}); r=await call({action:'syncGet',session:r.session}); ok(r.items.length===1,'second device sees same data');
for(let i=0;i<5;i++) r=await call({action:'login',email:'cara@z.com',password:'bad-guess-'+i}); r=await call({action:'login',email:'cara@z.com',password:'Blue-river-77'}); ok(!r.ok&&/Too many/.test(r.error),'locked after 5 wrong tries');
db.prepare("UPDATE passwords SET locked_until=0").run();
r=await call({action:'resetPassword',email:'cara@z.com',code:'AAAA-BBBB-CCCC-DDDD',password:'New-river-88'}); ok(!r.ok,'wrong recovery code refused');
r=await call({action:'resetPassword',email:'cara@z.com',code:rec.toLowerCase().replace(/-/g,' '),password:'New-river-88'}); ok(r.ok&&r.recovery&&r.recovery!==rec,'recovery code resets password, new code issued');
r=await call({action:'login',email:'cara@z.com',password:'Blue-river-77'}); ok(!r.ok,'old password stops working');
ok(!(await call({action:'syncGet',session:cara})).ok,'the reset signed the old phone out');
r=await call({action:'login',email:'cara@z.com',password:'New-river-88'}); ok(r.ok,'new password works'); const cara2=r.session;
r=await call({action:'resetPassword',email:'cara@z.com',code:rec,password:'Third-river-99'}); ok(!r.ok,'old recovery code is used up');
r=await call({action:'changePassword',session:cara2,old:'nope',password:'Fourth-river-1'}); ok(!r.ok&&/current password/.test(r.error),'change needs current password');
r=await call({action:'changePassword',session:cara2,old:'New-river-88',password:'Fourth-river-1'}); ok(r.ok&&r.session,'change password'); const cara3=r.session;
r=await call({action:'login',email:'cara@z.com',password:'Fourth-river-1'}); ok(r.ok,'changed password works');
ok(!JSON.stringify(db.prepare("SELECT * FROM passwords").all()).includes('Fourth-river-1'),'password never stored in plain text');
r=await call({action:'deleteAccount',session:cara3}); ok(!db.prepare("SELECT 1 FROM passwords WHERE email='cara@z.com'").get(),'delete removes password too');

// ---- checkout and getLicence ----
r=await call({action:'checkout',session:ann,plan:'month',cur:'usd',origin:'https://kc-app.pages.dev'}); ok(!r.ok&&/not set up/.test(r.error),'checkout without STRIPE_SECRET fails gracefully');
r=await call({action:'getLicence',session:ann}); ok(r.ok&&r.code===null,'getLicence returns null before any payment');
db.prepare("INSERT INTO licences(email,code,plan,stripe_session,created_at) VALUES(?,?,?,?,?)").run('ann@x.com','KC-test.sig','month','cs_test',Date.now());
r=await call({action:'getLicence',session:ann}); ok(r.ok&&r.code==='KC-test.sig'&&r.plan==='month','getLicence returns stored code after payment');

{ const {versions}=await import('./version.mjs'), v=versions(), r=await (await W.fetch(new Request('https://w/'),env)).json(); ok(v.is===v.should&&r.version===v.should,'the server says which version it runs (after changing worker.js: node server/cloudflare/version.mjs)'); }
// ---- KC backup AI (Workers AI) ----
{
  const sse=(parts)=>new ReadableStream({start(c){const e=new TextEncoder();for(const p of parts)c.enqueue(e.encode(p));c.close();}});
  let lastRun=null;
  env.AI={run:async(model,opts)=>{lastRun={model,opts};return sse(['data: {"response":"Nam"}\n\ndata: {"respo','nse":"aste"}\n\n','data: [DONE]\n\n']);}};
  const ai=async(o)=>{const r=await W.fetch(new Request('https://w/ai',{method:'POST',headers:{Origin:'https://karansandhu700-chairman.github.io'},body:JSON.stringify(o)}),env);return {status:r.status,type:r.headers.get('content-type'),retry:r.headers.get('retry-after'),deep:r.headers.get('x-kc-deep'),text:await r.text()};};
  let r=await ai({provider:'kc',body:{messages:[{role:'user',content:'hi'}],max_tokens:99999}}); ok(r.status===200&&/event-stream/.test(r.type),'backup AI answers a visitor who has not signed in (IP-limited)');
  ok(lastRun.opts.max_tokens===3000,'a visitor\'s longer answer is capped at 3000');
  for(let i=0;i<29;i++) await ai({provider:'kc',body:{messages:[{role:'user',content:'v'+i}]}}); r=await ai({provider:'kc',body:{messages:[{role:'user',content:'one more'}]}}); ok(r.status===429&&/free answers/.test(r.text)&&/account/.test(r.text)&&+r.retry>600,'visitor without an account capped at 30 a day, told to make a free account, asked to wait until midnight');
  r=await ai({provider:'groq',body:{messages:[{role:'user',content:'x'}]}}); ok(r.status===401,'other providers still need sign-in');
  r=await ai({session:ann,provider:'kc',body:{messages:[{role:'system',content:'Be brief'},{role:'user',content:[{type:'text',text:'hello'},{type:'image_url',image_url:{url:'data:x'}}]}],stream:true}});
  const txt=r.text.split('\n').filter(l=>l.startsWith('data: {')).map(l=>JSON.parse(l.slice(6)).choices[0].delta.content).join('');
  ok(r.status===200&&/event-stream/.test(r.type)&&txt==='Namaste'&&r.text.includes('[DONE]'),'backup AI streams in OpenAI format, split chunks joined');
  ok(lastRun.model.includes('gemma-4')&&lastRun.opts.chat_template_kwargs.enable_thinking===false&&lastRun.opts.messages[1].content==='hello'&&lastRun.opts.messages.length===2,'photos stripped, text kept, system kept');
  ok(lastRun.opts.max_tokens===1200,'backup answer length stays 1200 when the app does not ask');
  await ai({session:ann,provider:'kc',body:{messages:[{role:'user',content:'build'}],max_tokens:3000}}); ok(lastRun.opts.max_tokens===3000,'Build mode can ask for a longer answer so a whole file fits');
  await ai({session:ann,provider:'kc',body:{messages:[{role:'user',content:'huge'}],max_tokens:99999}}); ok(lastRun.opts.max_tokens===4000,'a longer answer is capped at 4000');
  { /* a hard question: the everyday model thinks first, and its thoughts never leave the server */
    const keep=env.AI.run, d=(k,t)=>'data: '+JSON.stringify({choices:[{delta:{[k]:t}}]})+'\n\n', pot=n=>db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES('*pot',?,'units',?,0,0) ON CONFLICT(email,day,provider) DO UPDATE SET requests=excluded.requests").run(new Date().toISOString().slice(0,10),n);
    env.AI.run=async(model,opts)=>{ lastRun={model,opts}; return sse([d('reasoning_content','secret thought'),d('reasoning','more thought'),d('content','42'),'data: [DONE]\n\n']); };
    const hard=(x={},body={})=>ai({session:ann,provider:'kc',...x,body:{messages:[{role:'user',content:'hard one'}],think:true,...body}}), on=()=>lastRun.opts.chat_template_kwargs?.enable_thinking===true;
    r=await hard(); ok(on()&&lastRun.opts.max_tokens===1200+2500&&/42/.test(r.text)&&!/thought/.test(r.text),'a hard question is thought through, with room for it, and the thoughts stay here',[lastRun.opts.max_tokens,r.text]);
    { /* it thinks without end: KC stops it in time, hands its thoughts back, and the answer comes. The thoughts stay here */
      const ran=[], was=env.AI.run; let read=0; env.AI.run=async(model,opts)=>{ ran.push(opts); if(ran.length>1) return sse([d('content','It is a scam.'),'data: [DONE]\n\n']); let n=0; return new ReadableStream({pull(c){ read=++n; c.enqueue(new TextEncoder().encode(d('reasoning_content','endless thought '.repeat(20)))); if(n>200) c.close(); }}); };
      r=await hard(); env.AI.run=was; ok(ran.length===2&&read<40&&/It is a scam/.test(r.text)&&!/endless/.test(r.text)&&!ran[1].chat_template_kwargs?.enable_thinking&&/endless thought/.test(ran[1].messages.at(-2).content),'thinking without end is stopped in time and the answer still comes',[ran.length,read,r.text.slice(0,200)]); }
    await hard({},{think:'yes'}); ok(!on(),'only when the app really asks'); await hard({},{task:'code'}); ok(!on(),'never for code: its model has its own way');
    /* free accounts: 3 a day, counted here so a changed app gets no more; Pro goes on */
    { const day=new Date().toISOString().slice(0,10), n=()=>db.prepare("SELECT requests AS n FROM ai_usage WHERE email='ann@x.com' AND day=? AND provider='deep'").get(day)?.n||0, plan=(p,u)=>db.prepare("UPDATE users SET plan=?, pro_until=? WHERE email='ann@x.com'").run(p,u), was=db.prepare("SELECT plan,pro_until FROM users WHERE email='ann@x.com'").get(), run=env.AI.run; plan('Free',null); db.prepare("DELETE FROM ai_usage WHERE email='ann@x.com' AND provider='deep'").run();
      env.AI.run=async()=>{ throw new Error('down'); }; await hard(); ok(n()===0,'a deep answer that failed is given back',n()); env.AI.run=run;
      for(let i=0;i<3;i++) await hard(); ok(on()&&n()===3,'three deep answers a day are free',n()); r=await hard(); ok(!on()&&r.status===200&&r.deep==='0'&&n()===3,'then KC still answers, quickly, and says so',[r.status,r.deep,n()]); r=await ai({session:ann,provider:'kc',body:{messages:[{role:'user',content:'hi'}]}}); ok(!r.deep,'an ordinary question says nothing about it');
      plan('Pro monthly',new Date(Date.now()+9*864e5).toISOString().slice(0,10)); r=await hard(); ok(on()&&!r.deep,'Pro thinks on every hard question',r.deep); plan('Pro monthly','2020-01-01'); r=await hard(); ok(!on()&&r.deep==='0','a Pro that has ended is free again',r.deep); plan('Pro yearly','2999-01-01'); env.KC_THINK='off'; await hard(); ok(!on(),'KC_THINK = off stops it'); delete env.KC_THINK; pot(6000); await hard(); ok(!on(),'and nobody gets the longer way once half of the day is used'); pot(0); env.AI.run=keep; plan(was.plan,was.pro_until); } }
  { const today=new Date().toISOString().slice(0,10), had=(who,n,p='kc')=>db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES(?,?,?,?,0,0) ON CONFLICT(email,day,provider) DO UPDATE SET requests=excluded.requests").run(who,today,p,n), of=who=>db.prepare("SELECT requests AS n FROM ai_usage WHERE email=? AND day=? AND provider='kc'").get(who,today).n;
    const one=(s,x)=>ai({session:s,provider:'kc',body:{messages:[{role:'user',content:x||'one more'}]}}), plan=(p,u)=>db.prepare("UPDATE users SET plan=?, pro_until=? WHERE email='ann@x.com'").run(p,u), was=db.prepare("SELECT plan,pro_until FROM users WHERE email='ann@x.com'").get();
    plan('Free',null); had('*pot',0,'units'); had('ann@x.com',99); ok((await one(ann)).status===200,'a free account has 100 answers a day');
    r=await one(ann); ok(r.status===429&&/today's 100 KC answers/.test(r.text)&&+r.retry>600&&of('ann@x.com')===100,'then it hears so, until midnight, and the refused one is not counted');
    plan('Pro monthly',new Date(Date.now()+9*864e5).toISOString().slice(0,10)); ok((await one(ann)).status===200,'a Pro member goes on'); had('ann@x.com',300); r=await one(ann); ok(r.status===429&&/today's 300 KC answers/.test(r.text),'up to 300 a day');
    plan('Free',null); had('*pot',6000,'units'); had('ann@x.com',39); ok((await one(ann)).status===200,'more than half of the day is gone: a smaller share'); r=await one(ann); ok(r.status===429&&/smaller share/.test(r.text),'of 40, and KC says why');
    had('*pot',9000,'units'); had('ann@x.com',5); ok((await one(ann)).status===200,'nearly all gone and nobody pays: a few answers still go to everyone');
    const boss=db.prepare("SELECT email FROM users WHERE email<>'ann@x.com' LIMIT 1").get().email, pb=db.prepare("SELECT plan,pro_until FROM users WHERE email=?").get(boss); db.prepare("UPDATE users SET plan='Pro yearly', pro_until='2999-01-01' WHERE email=?").run(boss);
    r=await one(ann); ok(r.status===429&&/Pro members keep going/.test(r.text),'while somebody pays, the last part of the day is kept for the members');
    plan('Pro monthly','2999-01-01'); ok((await one(ann)).status===200,'and a member gets an answer then');
    db.prepare("UPDATE users SET plan=?, pro_until=? WHERE email=?").run(pb.plan,pb.pro_until,boss); plan(was.plan,was.pro_until); had('*pot',0,'units');
    const long='word '.repeat(4000); await one(ann,long); await new Promise(k=>setTimeout(k,20)); const u=db.prepare("SELECT requests AS n FROM ai_usage WHERE email='*pot'").get().n; ok(u>=40&&u<=50,'a long question is counted at its price ('+u+' units for 5,000 tokens)'); had('*pot',0,'units'); had('ann@x.com',0); }
  { for(let i=0;i<301;i++) db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES(?,?,'kc',1,0,0) ON CONFLICT(email,day,provider) DO UPDATE SET requests=requests+1").run('owner@example.com',new Date().toISOString().slice(0,10));
    r=await ai({session:own,provider:'kc',body:{messages:[{role:'user',content:'owner'}]}}); ok(r.status===200,'the owner has no daily limit'); }
  { /* the main model fails, or writes slower than people read */
    const keep=env.AI.run, ran=[]; let stopped=0; const say=t=>'data: '+JSON.stringify({choices:[{delta:{content:t}}]})+'\n\n', e=new TextEncoder();
    const slow=ms=>{ let t; return new ReadableStream({start(c){ let n=0; t=setInterval(()=>{ c.enqueue(e.encode(say('s'+n+' '))); if(++n===24){ clearInterval(t); c.enqueue(e.encode('data: [DONE]\n\n')); c.close(); } },ms); },cancel(){ clearInterval(t); stopped++; }}); };
    const words=t=>t.split('\n').filter(l=>l.startsWith('data: {')).map(l=>JSON.parse(l.slice(6)).choices[0].delta.content).join('');
    const ask=()=>{ db.prepare("DELETE FROM ai_usage").run(); return ai({provider:'kc',body:{messages:[{role:'user',content:'speed'}]}}); };
    env.AI.run=async(model,opts)=>{ ran.push(model); lastRun={model,opts}; if(/gemma/.test(model)) throw new Error('capacity'); return sse([say('quick answer'),'data: [DONE]\n\n']); };
    r=await ask(); ok(/mistral-small/.test(lastRun.model)&&!lastRun.opts.chat_template_kwargs&&words(r.text)==='quick answer','when the main model fails, the backup answers');
    env.AI.run=async(model)=>{ ran.push(model); return slow(140); }; ran.length=0; const t0=Date.now(); r=await ask();
    ok(words(r.text)===[...Array(24).keys()].map(n=>'s'+n+' ').join('')&&ran.length===2&&/gemma/.test(ran[0])&&/mistral-small/.test(ran[1])&&stopped===1&&Date.now()-t0<8000,'both slow: the first answer goes on, complete and in order, and the other is stopped');
    env.AI.run=async(model)=>{ ran.push(model); return /gemma/.test(model)?slow(140):sse([say('quick answer '.repeat(5)),'data: [DONE]\n\n']); }; ran.length=0; r=await ask();
    ok(ran.length===1&&/mistral-small/.test(ran[0])&&/^quick answer/.test(words(r.text)),'after a slow answer the backup goes first for a while');
    const now=Date.now; Date.now=()=>now()+6*60000; ran.length=0; await ask(); Date.now=()=>now()+20*60000; ok(/gemma/.test(ran[0]),'after that the main model is tried again');
    await new Promise(k=>setTimeout(k,10)); Date.now=()=>now()+60*60000;
    /* a model that hangs, dies halfway or goes silent */
    const dies=(parts,how)=>new ReadableStream({async start(c){ for(const x of parts) c.enqueue(e.encode(x)); await new Promise(k=>setTimeout(k,30)); if(how==='break') c.error(new Error('lost')); else c.close(); }});
    const long='The first half of the answer, which is long enough to count as fast. '.repeat(3);
    env.AI.run=async(model)=>{ ran.push(model); return /gemma/.test(model)?new Promise(()=>{}):sse([say('quick answer '.repeat(12)),'data: [DONE]\n\n']); }; ran.length=0; let t1=performance.now(); r=await ask();
    ok(/^quick answer/.test(words(r.text))&&ran.length===2&&performance.now()-t1<2600,'when the main model gives no sign of life, the backup answers after 2 seconds',performance.now()-t1);
    Date.now=()=>now()+90*60000; let last;
    for(const how of ['break','close']){ env.AI.run=async(model,opts)=>{ ran.push(model); last=opts.messages; return /gemma/.test(model)?dies([say(long),'data: {"choices":[{"del'],how):sse([say('and the second half.'),'data: [DONE]\n\n']); }; ran.length=0; r=await ask();
      ok(words(r.text)===long+'and the second half.'&&ran.length===2&&last.at(-2).role==='assistant'&&last.at(-2).content===long&&/exact point/.test(last.at(-1).content)&&/\[DONE\]/.test(r.text),'an answer that '+(how==='break'?'breaks':'stops')+' halfway is finished by the other model'); }
    env.AI.run=async(model)=>{ ran.push(model); return dies([say(long)],'break'); }; ran.length=0; let broke=false; try{ await ask(); }catch(_){ broke=true; } ok(broke&&ran.length===2,'if that one dies too the stream breaks, so the app knows the answer is not whole');
    env.AI.run=async()=>{ throw new Error('down'); }; r=await ask(); const n=db.prepare("SELECT requests n FROM ai_usage WHERE provider='kc'").get(); ok(r.status===503&&(!n||n.n===0),'an answer that never came is not counted');
    { let trips=0; const f=env.DB.prepare, b=env.DB.batch; env.DB.prepare=q=>{ const x=f(q); for(const k of ['first','run','all']){ const o=x[k]; x[k]=function(){ if(!inBatch) trips++; return o.call(x); }; } return x; }; let inBatch=false; env.DB.batch=async l=>{ trips++; inBatch=true; const o=await b(l); inBatch=false; return o; };
      let before=0; env.AI.run=async()=>{ before=trips; return sse([say('fine'),'data: [DONE]\n\n']); }; /* before: what a person waits for. After the last word the cost is written down once more */
      await ai({session:ann,provider:'kc',body:{messages:[{role:'user',content:'one trip'}]}}); ok(before===1&&trips<=2,'a signed-in question needs one trip to the database before the answer starts',[before,trips]); trips=0; await ai({provider:'kc',body:{messages:[{role:'user',content:'one trip'}]}}); ok(before===1&&trips<=2,'so does one without an account',[before,trips]); env.DB.prepare=f; env.DB.batch=b; }
    { const o=await W.fetch(new Request('https://w/ai',{method:'OPTIONS',headers:{Origin:'https://karansandhu700-chairman.github.io'}}),env); ok(+o.headers.get('Access-Control-Max-Age')>=3600,'the browser may remember the server\'s permission'); }
    env.AI.run=keep; await ask(); globalThis.__realNow=now;
    }
  { const keep=env.AI.run, ran=[]; env.AI.run=async(model,opts)=>{ ran.push(model); lastRun={model,opts}; return sse(['data: {"response":"code"}\n\n','data: [DONE]\n\n']); };
    db.prepare("DELETE FROM ai_usage").run(); await ai({provider:'kc',body:{task:'code',messages:[{role:'user',content:'build a game'}]}});
    ok(ran.length===1&&/gpt-oss-20b/.test(ran[0])&&lastRun.opts.reasoning.effort==='low'&&!('task' in lastRun.opts),'Code work goes to the coding model');
    ran.length=0; await ai({provider:'kc',body:{task:'code',messages:[{role:'user',content:[{type:'text',text:'like this'},{type:'image_url',image_url:{url:'data:image/jpeg;base64,/9j/AAAA'}}]}]}}); ok(ran.length===1&&/gemma/.test(ran[0]),'with a photo it goes to the model that can see');
    ran.length=0; await ai({provider:'kc',body:{task:'code',max_tokens:8000,messages:[{role:'user',content:'x'.repeat(30000)}]}}); ok(ran.length===1&&lastRun.opts.max_tokens===8000&&lastRun.opts.messages.at(-1).content.length===30000,'Code gets a whole file in and has room for a whole answer');
    { const was=env.AI.run; env.AI.run=async m=>{ ran.push(m); throw new Error("4006: you have used up your daily free allocation of 10,000 neurons"); }; ran.length=0; const g=await ai({provider:'kc',body:{messages:[{role:'user',content:'hi'}]}}); ok(g.status===429&&/not back yet, for everyone/.test(g.text)&&+g.retry===1800&&ran.length===1,'Refused with nothing used today: Cloudflare is late, ask again in half an hour');
      db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES('*pot',?,'units',9000,0,0) ON CONFLICT(email,day,provider) DO UPDATE SET requests=9000").run(new Date().toISOString().slice(0,10)); ran.length=0;
      const g2=await ai({provider:'kc',body:{messages:[{role:'user',content:'hi'}]}}); ok(g2.status===429&&/used up for today, for everyone/.test(g2.text)&&+g2.retry>0&&ran.length===1,'When the free AI of the day is gone, KC says so at once and until when'); db.prepare("DELETE FROM ai_usage WHERE email='*pot'").run(); env.AI.run=was; }
    { const was=env.AI.run, d=(x,f)=>'data: '+JSON.stringify({choices:[{index:0,delta:x,finish_reason:f||null}]})+'\n\n', got=[]; let n=0;
      env.AI.run=async(m,o)=>{ ran.push(m); got.push(o.messages); return n++?sse([d({reasoning_content:'ok'}),d({content:'<write path="index.html">'}),d({content:'page</write>'},'stop'),'data: [DONE]\n\n']):sse([d({role:'assistant',content:''}),d({reasoning_content:'My plan: a tracker. '}).slice(0,30),d({reasoning_content:'My plan: a tracker. '}).slice(30),d({},'stop'),'data: [DONE]\n\n']); };
      ran.length=0; const r2=await ai({provider:'kc',body:{task:'code',messages:[{role:'user',content:'build'}]}}), t=r2.text, words=t.split('\n').filter(l=>l.startsWith('data: {')).map(l=>JSON.parse(l.slice(6)).choices[0]?.delta?.content||'').join('');
      ok(words==='<write path="index.html">page</write>'&&ran.length===2&&/gpt-oss/.test(ran[1])&&/My plan: a tracker/.test(got[1].at(-2).content)&&/Do it now/.test(got[1].at(-1).content),'An answer that is only a plan is handed back and carried out');
      ok(!/My plan/.test(t)&&t.indexOf('[DONE]')>t.indexOf('page</write>')&&t.indexOf('"stop"')>t.indexOf('page'),'and the app never sees the thoughts or an early end'); env.AI.run=was; }
    /* gpt-oss sends its files as a function call although it was given no functions */
    { const was=env.AI.run, d=(x,f)=>'data: '+JSON.stringify({choices:[{index:0,delta:x,finish_reason:f||null}]})+'\n\n', end='data: [DONE]\n\n', page='<h1 class="a">Übung</h1>\n', arg=JSON.stringify({path:'index.html',content:page});
      const play=async rounds=>{ const got=[]; let n=0; env.AI.run=async(m,o)=>{ ran.push(m); got.push(o.messages); return sse(rounds[Math.min(n++,rounds.length-1)]); }; ran.length=0; const r=await ai({provider:'kc',body:{task:'code',messages:[{role:'system',content:'Use <write path="x">'},{role:'user',content:'build'}]}}), t=r.text; env.AI.run=was;
        return {got,t,words:t.slice(0,t.indexOf('[DONE]')).split('\n').filter(l=>l.startsWith('data: {')).map(l=>JSON.parse(l.slice(6)).choices[0]?.delta?.content||'').join('')}; };
      const rest=[d({reasoning_content:'Secret thought.'}),d({content:'<write path="script.js">run()</write>'}),d({},'stop'),end], both='<write path="index.html">'+page+'</write>\n<write path="script.js">run()</write>';
      let x=await play([[d({reasoning_content:'I need a page.'}),d({tool_calls:[{index:0,id:'1',function:{name:'write',arguments:arg.slice(0,20)}}]}),d({tool_calls:[{index:0,function:{arguments:arg.slice(20)}}]}),d({},'tool_calls'),end],rest]);
      ok(x.words===both&&ran.length===2&&/there are no functions/i.test(x.got[0][0].content)&&/This part is saved/.test(x.got[1].at(-1).content)&&x.got[1].at(-2).content.includes(page),'A file sent as a function call is kept, and only the rest is asked for',x.words);
      ok(!/Secret|I need a page/.test(x.t),'the thoughts of the second part stay on the server');
      x=await play([[d({reasoning_content:'I need a page. commentary to=write json '+arg}),d({},'stop'),end],rest]); ok(x.words===both,'the same when the call stands at the end of the thoughts',x.words);
      x=await play([[d({content:'Here it is.\n'}),d({tool_calls:[{index:0,function:{name:'functions.write',arguments:arg}}]}),d({},'tool_calls'),end],rest]); ok(x.words==='Here it is.\n'+both,'and when words come before it',x.words);
      x=await play([[d({content:'Hm.'}),d({tool_calls:[{index:0,function:{name:'write',arguments:arg.slice(0,30)}}]}),d({},'tool_calls'),end],rest]); ok(x.words==='Hm.'&&ran.length===1,'half a call is not taken for a file',x.words);
      x=await play([[d({tool_calls:[{index:0,function:{name:'write',arguments:arg}}]}),d({},'tool_calls'),end]]); ok(ran.length===5&&x.t.includes('[DONE]'),'a model that only calls is stopped after four',ran.length);
      /* seen with the real gpt-oss: it wants to run the program and says so in its own language; KC runs it, the AI waits for the result */
      const tryIt=JSON.stringify({path:'main.py',input:'2026-01-05,Anna,12.50\n2026-13-01,Anna,1\n\nx'}), runs='<run path="main.py">2026-01-05,Anna,12.50\n2026-13-01,Anna,1\n\nx</run>\n';
      x=await play([[d({reasoning_content:'Let me produce that.  assistant commentary to=run  json '+tryIt+' '}),d({},'stop'),end]]); ok(x.words===runs&&ran.length===1&&x.t.includes('[DONE]'),'a program it wants to run, said in its thoughts, is run by KC',x.words+ran.length);
      x=await play([[d({tool_calls:[{index:0,function:{name:'run',arguments:tryIt}}]}),d({},'tool_calls'),end]]); ok(x.words===runs&&ran.length===1&&x.t.split('[DONE]').length===2,'and sent as a function call',x.words+ran.length);
      x=await play([[d({tool_calls:[{index:0,function:{name:'read',arguments:'{"path":"main.py"}'}}]}),d({},'tool_calls'),end]]); ok(x.words==='<read path="main.py"/>\n'&&ran.length===1,'and a file it wants to read',x.words);
      x=await play([[d({reasoning_content:' analysis Need to run _test.ts.  assistant commentary to=run><run path="_test.ts"/></commentary> '}),d({},'stop'),end]]); ok(x.words==='<run path="_test.ts"/>\n'&&ran.length===1,'and KC\'s own tag inside such a call',x.words); }
    env.AI.run=async(model)=>{ ran.push(model); if(/gpt-oss/.test(model)) throw new Error('capacity'); return sse(['data: {"response":"code"}\n\n','data: [DONE]\n\n']); }; ran.length=0; r=await ai({provider:'kc',body:{task:'code',messages:[{role:'user',content:'build'}]}}); ok(r.status===200&&ran.length===2&&/glm/.test(ran[1])&&lastRun.model!==''&&ran.length===2,'when the coding model fails, its stand-in writes');
      env.AI.run=async(model)=>{ ran.push(model); if(/glm|gpt-oss/.test(model)) throw new Error('capacity'); return sse(['data: {"response":"code"}\n\n','data: [DONE]\n\n']); }; ran.length=0; r=await ai({provider:'kc',body:{task:'code',messages:[{role:'user',content:'build'}]}}); ok(r.status===200&&/gemma/.test(ran.at(-1)),'and when both are busy, KC\'s main model'); env.AI.run=async(model)=>{ ran.push(model); return sse(['data: {"response":"code"}\n\n','data: [DONE]\n\n']); }; db.prepare("DELETE FROM ai_usage").run();
      const stuck=async(body,e)=>{ ran.length=0; const was=env.KC_STUCK; if(e) env.KC_STUCK=e; await ai({provider:'kc',body:{messages:[{role:'user',content:'repair'}],...body}}); env.KC_STUCK=was; return ran[0]; };
      ok(/120b/.test(await stuck({task:'code',stuck:true})),'a repair that failed once goes to the bigger model'); ok(!/120b/.test(await stuck({stuck:true}))&&!/120b/.test(await stuck({task:'code',stuck:'yes'}))&&!/120b/.test(await stuck({task:'code',stuck:true},'off')),'but not for a chat, not by accident, and it can be switched off'); env.AI.run=keep; }
  { /* the strong AI: off until the owner has the paid plan */
    const keep=env.AI.run, seen=[], sse2=()=>sse(['data: {"response":"ok"}\n\n','data: [DONE]\n\n']), say=async(x={},body={})=>{ seen.length=0; return ai({session:ann,provider:'kc',...x,body:{messages:[{role:'user',content:'hello'}],...body}}); }, day=new Date().toISOString().slice(0,10); let down=false;
    env.AI.run=async(model,opts)=>{ seen.push({model,opts}); if(down&&/glm-5/.test(model)) throw new Error('requires the Workers Paid plan'); return sse2(); }; db.prepare("DELETE FROM ai_usage").run();
    await say(); ok(!seen.some(x=>/glm-5/.test(x.model)),'the strong AI is off by itself'); env.KC_STRONG='on';
    await say(); ok(seen.length===1&&/glm-5\.3-flash/.test(seen[0].model)&&seen[0].opts.reasoning_effort==='low'&&!seen[0].opts.chat_template_kwargs&&seen[0].opts.max_tokens===1200+1500,'switched on, it answers, thinks little and has room for it',seen[0]);
    await say({},{think:true}); ok(seen[0].opts.reasoning_effort==='high','a hard question gets more thinking',seen[0].opts.reasoning_effort); await say({},{task:'code',build:true}); ok(/glm-5/.test(seen[0].model)&&seen[0].opts.reasoning_effort==='high','and so does a new app',seen[0].opts.reasoning_effort);
    down=true; r=await say(); ok(r.status===200&&seen.length===2&&/gemma/.test(seen[1].model),'refused (no paid plan, too many at once): the everyday AI answers at once',seen.map(x=>x.model)); r=await say({},{task:'code'}); ok(r.status===200&&/gpt-oss-20b/.test(seen[1].model),'and in Code its usual one',seen.map(x=>x.model)); r=await say({provider:'pro'}); ok(r.status===200&&/gemma/.test(seen[1].model),'and for Max, never the same one twice',seen.map(x=>x.model)); down=false;
    db.prepare("DELETE FROM ai_usage").run(); db.prepare("INSERT INTO ai_usage(email,day,provider,requests,tokens_in,tokens_out) VALUES('*pot',?,'units',10000,0,0)").run(day); r=await say(); const p1=r.status, n1=seen.length; r=await say({provider:'pro'}); ok(p1===429&&r.status===429&&!n1&&!seen.length,'the day is used up: nothing more is spent, not for Max either',[p1,n1,r.status,seen.length]);
    env.KC_POT='30000'; r=await say(); ok(r.status===200,'the owner can allow more a day'); delete env.KC_POT; delete env.KC_STRONG; db.prepare("DELETE FROM ai_usage").run(); env.AI.run=keep; }
  { const keep=env.AI.run; env.AI.run=async(model,opts)=>{ if(!/granite/.test(model)) throw new Error('capacity'); lastRun={model,opts}; return sse(['data: {"response":"ok"}\n\n','data: [DONE]\n\n']); };
    db.prepare("DELETE FROM ai_usage").run(); r=await ai({provider:'kc',body:{messages:[{role:'user',content:'spare'}]}});
    ok(r.status===200&&/granite-4.0-h-micro/.test(lastRun.model)&&/granite/.test(r.text),'when both fail, the spare model answers');
    const img={type:'image_url',image_url:{url:'data:image/jpeg;base64,/9j/AAAA'}};
    db.prepare("DELETE FROM ai_usage").run(); r=await ai({provider:'kc',body:{messages:[{role:'user',content:[{type:'text',text:'read this'},img]}]}});
    const sm=lastRun.opts.messages.at(-1); ok(r.status===200&&typeof sm.content==='string'&&/could not read them/.test(sm.content),'the spare model, which cannot see photos, gets the text and says it could not read them');
    env.AI.run=keep; }
  { const img=n=>({type:'image_url',image_url:{url:'data:image/jpeg;base64,/9j/'+n}}), bad={type:'image_url',image_url:{url:'https://evil.example/x.png'}};
    db.prepare("DELETE FROM ai_usage").run();
    r=await ai({provider:'kc',body:{messages:[{role:'user',content:[{type:'text',text:'old'},img('old')]},{role:'assistant',content:'seen'},{role:'user',content:[{type:'text',text:'what does it say?'},img(1),img(2),img(3),img(4),img(5),bad]}]}});
    const m=lastRun.opts.messages, last=m.at(-1);
    ok(r.status===200&&/gemma/.test(lastRun.model)&&Array.isArray(last.content)&&last.content.filter(x=>x.type==='image_url').length===4&&last.content[0].text==='what does it say?','KC model gets the photos of the latest message (up to 4) and the question'); if(globalThis.__realNow) Date.now=globalThis.__realNow;
    ok(typeof m[1].content==='string'&&m[1].content==='old'&&!JSON.stringify(m).includes('evil.example'),'older photos and web links are not sent'); }
  { db.prepare("DELETE FROM ai_usage").run();
    const sys='SKILL START '+'x'.repeat(30000)+' LANGUAGE RULE END';
    await ai({provider:'kc',body:{messages:[{role:'system',content:sys},{role:'user',content:'hi'}]}});
    const s0=lastRun.opts.messages[0].content; ok(s0.length<=8400&&s0.startsWith('SKILL START')&&/LANGUAGE RULE END\n\nYour name is KC 1,/.test(s0),'long instructions keep the skill start and KC\'s own rules at the end (visitor)');
    await ai({session:ann,provider:'kc',body:{messages:[{role:'system',content:sys},{role:'user',content:'hi'}]}});
    const s1=lastRun.opts.messages[0].content; ok(s1.length<=16400&&s1.length>12000&&/LANGUAGE RULE END\n\nYour name is KC 1,/.test(s1),'signed-in users get room for a longer skill (16,000 characters)'); }
  { db.prepare("DELETE FROM ai_usage").run();
    const turns=[]; for(let i=0;i<20;i++) turns.push({role:i%2?'assistant':'user',content:'turn '+i}); turns.push({role:'user',content:'newest question'});
    await ai({provider:'kc',body:{messages:[{role:'system',content:'KC RULES'},...turns]}}); let m=lastRun.opts.messages;
    ok(m[0].role==='system'&&m[0].content.startsWith('KC RULES\n\nYour name is KC 1,')&&m.at(-1).content==='newest question'&&m.length===9,'in a long chat a visitor\'s KC still has its own instructions');
    await ai({session:ann,provider:'kc',body:{messages:[{role:'system',content:'KC RULES'},...turns]}}); m=lastRun.opts.messages; ok(m[0].content.startsWith('KC RULES')&&m.length===17,'the same for a signed-in user');
    const code='function start(){}\n'+'x=x+1;\n'.repeat(1500)+'function end(){}\nWhy does the last function fail?';
    await ai({provider:'kc',body:{messages:[{role:'system',content:'KC RULES'},{role:'user',content:code}]}}); m=lastRun.opts.messages; ok(m[1].content===code,'500 lines of pasted code reach the AI whole');
    await ai({provider:'kc',body:{messages:[{role:'user',content:'A'.repeat(40000)+' and the question at the end?'}]}}); m=lastRun.opts.messages; ok(m[1].content.length<=14100&&m[1].content.endsWith('the question at the end?')&&/left out/.test(m[1].content),'a text that is too long keeps its start and the question at its end');
    await ai({provider:'kc',body:{messages:Array.from({length:9},(_,i)=>({role:i%2?'assistant':'user',content:'B'.repeat(9000)}))}}); m=lastRun.opts.messages; ok(m.reduce((n,x)=>n+x.content.length,0)<=26500,'one visitor cannot send more than the set amount of text'); }
  r=await ai({session:own,provider:'groq',body:{messages:[{role:'user',content:'x'}]}}); ok(r.status===403&&/Pro/.test(r.text),'other providers still need Pro');
  /* KC 1 Max with an outside model: a paying user, the model the owner chose, nothing else on the owner's key */
  { /* KC 1 Max on KC's own server: a member gets a set number a day, a free account one try, all free accounts together ten */
    const keep=env.AI.run, ran=[], use=()=>Object.fromEntries(db.prepare("SELECT email, requests n FROM ai_usage WHERE provider='pro'").all().map(x=>[x.email,x.n]));
    env.AI.run=async(model,opts)=>{ ran.push({model,opts}); return sse(['data: {"response":"well thought"}\n\n','data: [DONE]\n\n']); }; db.prepare("DELETE FROM ai_usage").run();
    const max=(session,body={})=>ai({session,provider:'pro',body:{messages:[{role:'user',content:'a hard question'}],...body}});
    r=await max(undefined); ok(r.status===401&&/signup/.test(r.text)&&!ran.length,'KC 1 Max asks a visitor to sign in first');
    r=await max(ann); ok(r.status===200&&/well thought/.test(r.text)&&/gpt-oss-120b/.test(ran[0].model)&&ran[0].opts.reasoning.effort==='medium'&&/Your name is KC 1 Max/.test(ran[0].opts.messages[0].content)&&ran.length===1,'a free account gets one real KC 1 Max answer',ran.map(x=>x.model));
    r=await max(ann); ok(r.status===429&&/free try/.test(r.text)&&JSON.parse(r.text).fix==='pro'&&ran.length===1,'the second one the same day says when it is back',r.text);
    ok(use()['ann@x.com']===1&&use()['max:everyone']===1,'and is not counted twice',use());
    db.prepare("UPDATE ai_usage SET requests=0 WHERE email='ann@x.com' AND provider='pro'").run(); db.prepare("UPDATE ai_usage SET requests=10 WHERE email='max:everyone'").run(); r=await max(ann); ok(r.status===429&&use()['max:everyone']===10&&use()['ann@x.com']===0,'free tries of everyone together have an end, so members always find room',use());
    db.prepare("DELETE FROM ai_usage").run(); db.prepare("UPDATE users SET plan='Pro monthly', pro_until=? WHERE email='ann@x.com'").run(new Date(Date.now()+20*864e5).toISOString().slice(0,10)); ran.length=0;
    for(let i=0;i<30;i++) await max(ann); r=await max(ann); ok(ran.length===30&&r.status===429&&/today's 30/.test(r.text)&&!/"fix"/.test(r.text)&&!use()['max:everyone'],'a member gets 30 a day, then a clear message',[ran.length,r.text]);
    db.prepare("DELETE FROM ai_usage").run(); ran.length=0; r=await max(ann,{messages:[{role:'user',content:[{type:'text',text:'what is this?'},{type:'image_url',image_url:{url:'data:image/jpeg;base64,/9j/AAAA'}}]}]}); ok(r.status===200&&/gemma|mistral/.test(ran[0].model)&&!use()['ann@x.com'],'a photo goes to the model that can see, and is not counted as a Max answer',[ran.map(x=>x.model),use()]);
    ran.length=0; r=await max(ann,{task:'code',max_tokens:8000}); ok(/gpt-oss-120b/.test(ran[0].model)&&!/Your name/.test(JSON.stringify(ran[0].opts.messages))&&ran[0].opts.max_tokens===8000,'it also writes code, with room for a whole file',ran[0].opts.max_tokens);
    env.AI.run=async(model,opts)=>{ ran.push({model,opts}); if(/120b/.test(model)) throw new Error('capacity'); return sse(['data: {"response":"helper"}\n\n','data: [DONE]\n\n']); }; db.prepare("DELETE FROM ai_usage").run(); ran.length=0; r=await max(ann); ok(r.status===200&&/helper/.test(r.text)&&!use()['ann@x.com'],'when Max is down KC 1 answers and nothing is counted',use());
    env.AI.run=async()=>{ throw new Error('4006: you have used up your daily free allocation of 10,000 neurons'); }; r=await max(ann); ok(r.status===429&&/for everyone/.test(r.text)&&!use()['ann@x.com'],'nothing left today: said plainly, not counted',r.text);
    db.prepare("UPDATE users SET pro_until='2020-01-01' WHERE email='ann@x.com'").run(); env.AI.run=async(model,opts)=>{ ran.push({model,opts}); return sse(['data: {"response":"ok"}\n\n','data: [DONE]\n\n']); }; await max(ann); r=await max(ann); ok(r.status===429&&/free try/.test(r.text),'an ended Pro is a free account again');
    db.prepare("UPDATE users SET plan='Free', pro_until=NULL WHERE email='ann@x.com'").run(); db.prepare("DELETE FROM ai_usage").run(); env.AI.run=keep; }
  /* an outside model chosen by the owner */
  db.prepare("UPDATE users SET plan='Pro monthly', pro_until=? WHERE email='ann@x.com'").run(new Date(Date.now()+20*864e5).toISOString().slice(0,10));
  env.OPENROUTER_KEY='or-key'; env.PRO_MODEL='top/model-1'; env.PRO_DAILY_LIMIT='3'; r=await ai({session:own,provider:'pro',body:{messages:[{role:'user',content:'x'}]}}); ok(r.status===403&&/Pro/.test(r.text),'an outside model costs real money: paying members only'); const seen=[]; const f0=globalThis.fetch;
  globalThis.fetch=async(u,o)=>{ seen.push({u,h:o.headers,b:JSON.parse(o.body)}); return new Response('data: {"choices":[{"delta":{"content":"hi"}}]}\n\ndata: [DONE]\n\n',{status:200,headers:{'Content-Type':'text/event-stream'}}); };
  r=await ai({session:ann,provider:'pro',path:'/images/generations',body:{model:'very/expensive-model',max_tokens:99999,messages:[{role:'user',content:'hello'}]}});
  ok(r.status===200&&/event-stream/.test(r.type)&&r.text.includes('"hi"'),'a Pro user gets a streamed answer from the top model');
  ok(seen[0].u==='https://openrouter.ai/api/v1/chat/completions'&&seen[0].b.model==='top/model-1'&&seen[0].b.max_tokens===4000,'the server picks the model and endpoint and caps the length; the app cannot change them');
  ok(seen[0].h.Authorization==='Bearer or-key','the owner\'s key stays on the server');
  await ai({session:ann,provider:'pro',body:{messages:[{role:'user',content:'2'}]}}); await ai({session:ann,provider:'pro',body:{messages:[{role:'user',content:'3'}]}});
  r=await ai({session:ann,provider:'pro',body:{messages:[{role:'user',content:'4'}]}}); ok(r.status===429&&/today's 3/.test(r.text),'daily cap on Pro AI answers keeps the owner\'s costs fixed');
  { db.exec("DELETE FROM ai_usage WHERE provider='pro'"); const quick=globalThis.fetch; globalThis.fetch=async(...x)=>{ await new Promise(f=>setTimeout(f,150)); return quick(...x); }; const n=seen.length, L=await Promise.all(Array.from({length:20},()=>ai({session:ann,provider:'pro',body:{messages:[{role:'user',content:'many'}]}}))); ok(L.filter(x=>x.status===200).length===3&&seen.length-n===3,'20 Pro questions at the same moment: the owner still pays for three'); globalThis.fetch=quick; }
  db.prepare("UPDATE users SET pro_until='2020-01-01' WHERE email='ann@x.com'").run();
  r=await ai({session:ann,provider:'pro',body:{messages:[{role:'user',content:'x'}]}}); ok(r.status===403&&/expired/.test(r.text),'an expired Pro gets no paid answers');
  globalThis.fetch=f0;
  delete env.AI; r=await ai({session:own,provider:'kc',body:{messages:[{role:'user',content:'x'}]}}); ok(r.status===503&&/not switched on/.test(r.text),'clear message when the AI binding is missing');
}
{ env.AI={run:async()=>new ReadableStream({start(c){c.enqueue(new TextEncoder().encode('data: {"response":"ok"}\n\n'));c.close();}})};
  const r=await W.fetch(new Request('https://w/ai',{method:'POST',headers:{Origin:'https://karansandhu700-chairman.github.io','CF-Connecting-IP':'9.9.9.9'},body:JSON.stringify({provider:'kc',session:'expired.session',body:{messages:[{role:'user',content:'hi'}]}})}),env);
  ok(r.status===200,'an old or broken sign-in still gets the free KC answers'); }
{ /* imported keys are cached per secret: a session made with one secret is never accepted under another */
  const keep=env.SECRET; let r=await call({action:'syncGet',session:ann}); const before=r.ok;
  env.SECRET='other-secret'; r=await call({action:'syncGet',session:ann}); const other=r.ok; env.SECRET=keep;
  r=await call({action:'syncGet',session:ann}); ok(before&&!other&&r.ok,'cached keys stay tied to their own secret'); }
{ /* every search and sort in the worker has an index */
  const plan=q=>db.prepare('EXPLAIN QUERY PLAN '+q).all().map(x=>x.detail).join(' ');
  const qs=["SELECT email FROM users ORDER BY created_at DESC","SELECT id FROM payment_claims WHERE status='pending' ORDER BY created_at DESC LIMIT 100",
    "SELECT 1 FROM payment_claims WHERE email='a' AND created_at>5","SELECT code FROM licences WHERE email='a' ORDER BY created_at DESC LIMIT 1",
    "SELECT * FROM stripe_subs WHERE customer='c'","SELECT fp FROM app_errors WHERE status='open' ORDER BY last_at DESC LIMIT 200"];
  ok(qs.every(q=>/USING (COVERING )?INDEX/.test(plan(q))&&!/TEMP B-TREE/.test(plan(q))),'searches and sorts use an index, no full-table sorts'); }
