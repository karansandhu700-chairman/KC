// Run: node server/cloudflare/hear-test.mjs  (stand-in D1 and a fake Workers AI)
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){const s=stmt(sql); s._a=a; return s;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
let secs=30, fail=[]; const runs=[];
const env={DB:{prepare:stmt,batch:async l=>l.map(s=>s.run())},SECRET:'s',ORIGINS:'https://kc-app.pages.dev',AI:{run:async(m,i)=>{runs.push([m,i]); if(fail.includes(m)) throw new Error('gone'); return {text:' Hello KC ',transcription_info:{language:'en',duration:secs}};}}};
const O='https://kc-app.pages.dev', A=Buffer.alloc(900,7).toString('base64');
const call=async(b,origin=O,ip='1.2.3.4',e=env)=>{const r=await W.fetch(new Request('https://w/hear',{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':ip},body:JSON.stringify(b)}),e);return {s:r.status,...(await r.json())};};
const ok=(c,l,x)=>{console.log((c?'PASS ':'FAIL ')+l+(c?'':'  '+JSON.stringify(x))); if(!c) process.exitCode=1;};
let g=await (await W.fetch(new Request('https://w/',{method:'GET'}),env)).json(); ok(g.voice===true,'GET says voice is on');
let r=await call({audio:'data:audio/mp4;base64,'+A}); ok(r.ok&&r.text==='Hello KC'&&runs[0][0]==='@cf/openai/whisper-large-v3-turbo'&&runs[0][1].audio===A,'an iPhone recording becomes words, with no key',r);
ok(runs[0][1].vad_filter===true&&!('language' in runs[0][1]),'silence is skipped and the language is found by itself');
r=await call({audio:A,lang:'pa'}); ok(runs.at(-1)[1].language==='pa','the app language is passed on when it is not English');
r=await call({audio:A,lang:'pa; drop'}); ok(!('language' in runs.at(-1)[1]),'a strange language is ignored');
r=await call({audio:''}); ok(!r.ok&&r.s===400,'an empty recording is refused');
r=await call({audio:A},'https://evil.example'); ok(!r.ok&&r.s===403,'other websites are refused');
r=await call({audio:'A'.repeat(6.1e6)}); ok(!r.ok&&r.s===413&&/too long/.test(r.error),'a very long recording is refused in plain words');
fail=['@cf/openai/whisper-large-v3-turbo']; r=await call({audio:A},O,'7.7.7.7'); ok(r.ok&&runs.at(-1)[0]==='@cf/openai/whisper'&&Array.isArray(runs.at(-1)[1].audio),'if the main voice model is gone, the second one answers',r);
fail.push('@cf/openai/whisper'); r=await call({audio:A},O,'7.7.7.8'); ok(!r.ok&&r.s===503,'both down: says so'); fail=[];
secs=590; await call({audio:A},O,'2.2.2.2'); secs=20; r=await call({audio:A},O,'2.2.2.2'); ok(r.ok&&r.left===0,'minutes are counted'); r=await call({audio:A},O,'2.2.2.2'); ok(!r.ok&&r.s===429&&/10 free minutes/.test(r.error),'after 10 minutes the person is told, and can still type',r);
r=await call({audio:A},O,'3.3.3.3'); ok(r.ok,'the limit is per person');
secs=5900; await call({audio:A},O,'4.4.4.4'); r=await call({audio:A},O,'5.5.5.5'); ok(!r.ok&&r.s===429&&/Everyone/.test(r.error),'one limit for everyone keeps the free AI for questions',r);
const off={...env}; delete off.AI; r=await call({audio:A},O,'1.1.1.1',off); ok(r.s===503,'clear message when AI is off');
db.exec("DELETE FROM ai_usage"); { secs=60; const B=Buffer.alloc(825000,7).toString('base64'), n=runs.length, L=await Promise.all(Array.from({length:30},()=>call({audio:B},O,'9.9.9.9'))), sum=db.prepare("SELECT requests FROM ai_usage WHERE email='anon:9.9.9.9'").get().requests; ok(L.filter(x=>x.ok).length<=6&&runs.length-n<=6&&sum===60*L.filter(x=>x.ok).length,'30 recordings at the same moment stay inside the free minutes, and their real length is what counts',[L.filter(x=>x.ok).length,sum]); }
