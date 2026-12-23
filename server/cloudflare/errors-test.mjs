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
