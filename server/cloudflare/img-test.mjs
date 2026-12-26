// Run: node server/cloudflare/img-test.mjs  (stand-in D1 and a fake Workers AI)
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const runs=[]; const env={DB:{prepare:stmt},SECRET:'s',ORIGINS:'https://karansandhu700-chairman.github.io',AI:{run:async(m,i)=>{runs.push([m,i]);return {image:'QUJD'};}}};
const O='https://karansandhu700-chairman.github.io';
const call=async(b,origin=O,ip='1.2.3.4')=>{const r=await W.fetch(new Request('https://w/image',{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':ip},body:JSON.stringify(b)}),env);return {s:r.status,...(await r.json())};};
const ok=(c,l)=>{console.log((c?'PASS ':'FAIL ')+l); if(!c) process.exitCode=1;};
let g=await (await W.fetch(new Request('https://w/',{method:'GET'}),env)).json(); ok(g.images===true,'GET says photos are on');
let r=await call({prompt:'barbershop interior, warm light'}); ok(r.ok&&r.image==='data:image/jpeg;base64,QUJD'&&runs[0][0]==='@cf/black-forest-labs/flux-1-schnell'&&runs[0][1].prompt.startsWith('barbershop'),'makes a photo');
r=await call({prompt:'x'}); ok(!r.ok&&r.s===400,'refuses an empty description');
{ const n=runs.length; r=await call({prompt:'a naked woman'},O,'4.4.4.4'); ok(!r.ok&&r.refused&&runs.length===n&&!db.prepare("SELECT 1 FROM ai_usage WHERE email='anon:4.4.4.4' AND requests>0").get(),'a harmful request is refused before the AI is asked, and not counted'); }
r=await call({prompt:'a cafe'},'https://evil.example'); ok(!r.ok&&r.s===403,'other websites refused');
for(let i=0;i<3;i++) await call({prompt:'cafe '+i}); r=await call({prompt:'one more'}); ok(!r.ok&&r.s===429,'anonymous daily cap of 4');
r=await call({prompt:'other person'},O,'5.6.7.8'); ok(r.ok,'cap is per person');
const off={...env}; delete off.AI; const r2=await W.fetch(new Request('https://w/image',{method:'POST',headers:{Origin:O},body:'{"prompt":"abc"}'}),off); ok(r2.status===503,'clear message when AI is off');
db.exec("DELETE FROM ai_usage"); { const n=runs.length, L=await Promise.all(Array.from({length:40},(_,i)=>call({prompt:'cafe '+i},O,'9.9.9.9'))); ok(L.filter(x=>x.ok).length===4&&runs.length-n===4,'40 requests at the same moment: still four photos'); }
{ const run=env.AI.run; env.AI.run=async()=>{ throw new Error('busy'); }; await call({prompt:'cafe'},O,'9.9.9.8'); env.AI.run=run; r=await call({prompt:'cafe'},O,'9.9.9.8'); ok(r.ok&&r.left===3,'a photo that failed is not counted'); }
