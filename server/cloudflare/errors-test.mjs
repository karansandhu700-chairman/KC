// Run: node server/cloudflare/errors-test.mjs  (Node 22+). Tests app error reports and the owner's error list.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){db.prepare(sql).run(...this._a);return {};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const O='https://karansandhu700-chairman.github.io';
const env={DB:{prepare:stmt,batch:async(s)=>s.map(x=>x.run())},SECRET:'s',OWNER_SIGNUP:'on',ORIGINS:O,OWNER_EMAIL:'owner@kc.test'};
const post=async(path,body,ip='1.1.1.1',origin=O)=>{const r=await W.fetch(new Request('https://w'+path,{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':ip},body:JSON.stringify(body)}),env); return {s:r.status,...(await r.json())};};
const act=(b)=>post('/',b);
const ok=(c,l)=>{console.log((c?'PASS ':'FAIL ')+l); if(!c) process.exitCode=1;};
const e1={m:"TypeError: Cannot read properties of undefined (reading 'x')",src:'https://x/index.html',line:120,stack:'at f (index.html:120)',page:'/key-chat/?q=secret',ua:'iPhone',v:'94',steps:['tap Send','open Code'],first:true};
let r=await post('/errors',{errors:[e1]}); ok(r.ok&&r.saved===1,'saves an error from a phone');
r=await post('/errors',{errors:[{...e1,first:false}]}); r=await post('/errors',{errors:[{...e1,first:true}]},'2.2.2.2');
let row=db.prepare('SELECT * FROM app_errors').get(); ok(row.count===3&&row.users===2,'same error is grouped, counts times and phones');
ok(row.page==='/key-chat/','drops the query string from the page');
ok(/tap Send > open Code/.test(row.steps),'keeps the steps before the error');
r=await post('/errors',{errors:[{m:'Failed for karan@mail.com with key sk-abcdefghijklmnop1234',src:'a.js',line:1}]});
row=db.prepare("SELECT message FROM app_errors WHERE source LIKE 'a.js%'").get(); ok(row&&!/karan@mail|abcdefghijk/.test(row.message),'hides emails and keys');
r=await post('/errors',{errors:[{m:'ResizeObserver loop completed with undelivered notifications'},{m:'Script error.'},{m:'x',src:'chrome-extension://abc/x.js'}]});
ok(r.ok&&r.saved===1&&!db.prepare("SELECT 1 FROM app_errors WHERE message LIKE 'ResizeObserver%'").get(),'ignores browser noise');
r=await post('/errors',{errors:[e1]},'3.3.3.3','https://evil.example'); ok(!r.ok&&r.s===403,'refuses other sites');
r=await post('/errors',{errors:[]}); ok(r.ok&&r.saved===0,'empty report is fine');
for(let i=0;i<60;i++) await post('/errors',{errors:[e1]},'9.9.9.9'); r=await post('/errors',{errors:[e1]},'9.9.9.9'); ok(!r.ok&&r.s===429,'daily limit per visitor');
// owner list
const own=await act({action:'signup',email:'owner@kc.test',password:'Owner-pass-123',name:'Karan'});
const cus=await act({action:'signup',email:'cust@kc.test',password:'Cust-pass-123',name:'C'});
r=await act({action:'errors',session:cus.session}); ok(!r.ok,'customers cannot see errors');
r=await act({action:'errors',session:own.session}); ok(r.ok&&r.rows.length>=2&&r.rows[0].count>=1,'owner sees the open errors');
const fp=r.rows.find(x=>/Cannot read/.test(x.message)).fp;
r=await act({action:'errorFixed',session:own.session,fp}); r=await act({action:'errors',session:own.session}); ok(!r.rows.some(x=>x.fp===fp),'marking fixed moves it out of open');
await post('/errors',{errors:[e1]},'4.4.4.4'); r=await act({action:'errors',session:own.session}); ok(r.rows.some(x=>x.fp===fp),'a fixed error that comes back is opened again');
{ /* speed: one report with several errors is saved in one database round trip, not one query per error */
  const orig=env.DB.batch; let calls=0, size=0; env.DB.batch=async(s)=>{calls++; size=s.length; return orig(s);};
  const many=[1,2,3,4].map(i=>({m:'Batch error '+i,src:'b.js',line:i}));
  const r=await post('/errors',{errors:many},'5.5.5.5'); env.DB.batch=orig;
  ok(r.ok&&r.saved===4&&calls===1&&size===4&&db.prepare("SELECT COUNT(*) n FROM app_errors WHERE message LIKE 'Batch error%'").get().n===4,'several errors are saved in one batch'); }
{ /* the daily counter is one statement that adds and returns the total */
  const n=db.prepare("SELECT requests FROM ai_usage WHERE email='anon:5.5.5.5' AND provider='err'").get().requests; ok(n===1,'the error counter counts each report once'); }
/* the hourly look at the site: quiet when all is well, one line in the owner's list when not, and only in the first quarter of the hour */
{ const real=globalThis.fetch, FILES={'/':'<script src="kc-config.js">','/kc-config.js':'accountsUrl','/sw.js':'const CACHE','/account.js':'signup'}; let broken='', calls=0; const clock=Date.now, at=m=>Date.UTC(2026,11,25,9,m);
  globalThis.fetch=async u=>{ calls++; const f=new URL(String(u)).pathname; return f===broken?new Response('no',{status:500}):new Response(FILES[f]||'',{status:200}); };
  const look=async(m,more={})=>{ Date.now=()=>at(m); const w=[]; try{ await W.scheduled({cron:'*/15 * * * *'},{...env,KC_WATCH:'on',KC_WATCH_WAIT:1,...more},{waitUntil:p=>w.push(p)}); await Promise.all(w);}finally{Date.now=clock;} };
  const n=()=>db.prepare("SELECT count(*) n FROM app_errors WHERE source LIKE 'hourly check%'").get().n;
  await look(1); ok(calls===4&&n()===0,'site watch: four files looked at, nothing wrong, nothing written'); calls=0; await look(16); ok(calls===0,'site watch: once an hour, not every quarter'); await look(1,{KC_WATCH:'',ORIGINS:'https://staging.kc-app.pages.dev'}); ok(calls===0,'site watch: off on the test server'); await look(1,{KC_WATCH:'off'}); ok(calls===0,'site watch: "off" stops it');
  await look(1,{KC_WATCH:'',ORIGINS:'https://kc-app.pages.dev'}); ok(calls===4,'site watch: the real address is watched even when the setting got lost'); calls=0;
  broken='/account.js'; await look(1); ok(n()===1&&calls===8,'site watch: a broken file is tried twice and then in the owner\'s list'); globalThis.fetch=real; }
/* the list stays about today: robots don't count as customers, and what nobody ran into for two weeks closes by itself */
{ const T=Date.now(), D=864e5, n=w=>db.prepare("SELECT COUNT(*) n FROM app_errors WHERE "+w).get().n;
  r=await post('/errors',{errors:[{m:'Only a test browser saw this',src:'t.js',line:1,ua:'Mozilla/5.0 (X11; Linux x86_64) HeadlessChrome/158.0 Safari/537.36'}]},'6.6.6.6'); ok(r.ok&&r.saved===0&&n("message LIKE 'Only a test%'")===0,'a test browser is not a customer: its errors are not in the list');
  const add=(fp,m,at,st='open')=>db.prepare("INSERT INTO app_errors(fp,message,first_at,last_at,status) VALUES(?,?,?,?,?)").run(fp,m,at,at,st);
  add('q-old','Old and gone',T-15*D); add('q-new','Still happens',T-13*D); add('q-rep','Reported answer: Harmful or offensive',T-40*D); add('q-fix','Was fixed',T-40*D,'fixed');
  const w=[]; await W.scheduled({cron:'17 1 * * *'},env,{waitUntil:p=>w.push(p)}); await Promise.allSettled(w); const st=f=>db.prepare('SELECT status s FROM app_errors WHERE fp=?').get(f).s;
  ok(st('q-old')==='quiet'&&st('q-new')==='open'&&st('q-fix')==='fixed','an error nobody ran into for 14 days leaves the open list by itself'); ok(st('q-rep')==='open','an answer a customer reported stays open until the owner has looked');
  r=await act({action:'errors',session:own.session,status:'quiet'}); ok(r.rows.some(x=>x.fp==='q-old')&&r.rows.every(x=>x.status==='quiet'),'the owner can still read the quiet ones');
  const q={m:'Comes and goes',src:'c.js',line:3,ua:'iPhone'}; await post('/errors',{errors:[q]},'7.7.7.7'); db.prepare("UPDATE app_errors SET status='quiet' WHERE message='Comes and goes'").run(); await post('/errors',{errors:[q]},'7.7.7.8'); ok(n("message='Comes and goes' AND status='open'")===1,'a quiet error that comes back is open again'); }
