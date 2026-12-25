// Run: node server/cloudflare/look-test.mjs  (stand-in D1 and a fake Workers AI: "turn my photo into a clay figure")
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){const s=stmt(sql); s._a=a; return s;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const runs=[]; let boom=null, back='/9j/QUJD';
const env={DB:{prepare:stmt,batch:async l=>l.map(s=>s.run())},SECRET:'s',ORIGINS:'https://kc-app.pages.dev',AI:{run:async(m,i)=>{ if(boom) throw new Error(boom);
  const f=await new Response(i.multipart.body,{headers:{'Content-Type':i.multipart.contentType}}).formData(); runs.push([m,Object.fromEntries(f)]); return {image:back}; }}};
const O='https://kc-app.pages.dev', P='data:image/jpeg;base64,'+Buffer.alloc(900,7).toString('base64');
const call=async(b,origin=O,ip='1.1.1.1',e=env)=>{const r=await W.fetch(new Request('https://w/look',{method:'POST',headers:{Origin:origin,'CF-Connecting-IP':ip},body:typeof b==='string'?b:JSON.stringify(b)}),e);return {s:r.status,...(await r.json())};};
const ok=(c,l,x)=>{console.log((c?'PASS ':'FAIL ')+l+(c?'':'  '+JSON.stringify(x))); if(!c) process.exitCode=1;};
const last=()=>runs.at(-1)[1], used=()=>db.prepare("SELECT email,requests FROM ai_usage WHERE provider='look' AND requests>0 ORDER BY email").all();

let r=await call({photo:P,look:'clay'}); ok(r.ok&&r.image==='data:image/jpeg;base64,/9j/QUJD'&&r.left===1&&runs[0][0]==='@cf/black-forest-labs/flux-2-klein-4b','a photo comes back drawn, and says how many are left',r);
ok(/clay/.test(last().prompt)&&/fully dressed/.test(last().prompt)&&last().input_image_0.size===900&&last().input_image_0.type==='image/jpeg'&&last().width==='1024','the model gets KC\'s own words, the photo and a size',last());
r=await call({photo:P,look:'clay',prompt:'naked',words:'naked',shape:'tall'},O,'1.1.1.2'); ok(r.ok&&!/naked/.test(JSON.stringify(last()))&&last().height==='1216','words sent by the app are ignored; only the shape is used',last());
const n=runs.length; for(const look of ['nude','constructor','__proto__','',null,{a:1}]){ r=await call({photo:P,look},O,'1.1.1.3'); if(r.s!==400) break; } ok(r.s===400&&runs.length===n,'a look KC does not have is refused',r);
for(const photo of ['', 'x', 'data:text/html;base64,AAAA', 'data:image/svg+xml;base64,AAAA', 'https://example.com/a.jpg', null]){ r=await call({photo,look:'clay'},O,'1.1.1.3'); if(r.s!==400) break; } ok(r.s===400&&runs.length===n,'something that is not a photo is refused',r);
r=await call({photo:'data:image/jpeg;base64,'+'A'.repeat(700004),look:'clay'},O,'1.1.1.3'); ok((r.s===400||r.s===413)&&runs.length===n,'a very big photo is refused',r);
r=await call('{',O,'1.1.1.3'); ok(r.s===400,'broken data is refused'); r=await call({photo:P,look:'clay'},'https://evil.example'); ok(r.s===403,'other websites are refused');
r=await call({photo:P,look:'pixel'},O,'1.1.1.4'); ok(r.ok&&/pixel art/.test(last().prompt)&&!/YEAR/.test(last().prompt),'every look uses its own words',last().prompt); r=await call({photo:P,look:'card'},O,'1.1.1.4'); ok(r.s===400,'the New Year card was taken out: the model kept adding animals',r);
await call({photo:P,look:'toy'}); r=await call({photo:P,look:'toy'}); ok(r.s===429&&/Sign in for more/.test(r.error),'without an account: two a day, then it says so',r);
boom='AiError: 3040: out of capacity'; const before=JSON.stringify(used()); r=await call({photo:P,look:'toy'},O,'1.1.1.5'); ok(r.s===503&&JSON.stringify(used())===before,'when the model fails the person is not charged',r);
boom='AiError: 4006: you have used up your daily free allocation of 10,000 neurons'; r=await call({photo:P,look:'toy'},O,'1.1.1.5'); ok(r.s===429&&/midnight/.test(r.error),'when the free AI is used up it says when it comes back',r); boom=null;
back='iVBORw0'; r=await call({photo:P,look:'toy'},O,'1.1.1.6'); ok(r.image.startsWith('data:image/png'),'a PNG answer is labelled as PNG',r); back='';
r=await call({photo:P,look:'toy'},O,'1.1.1.7'); ok(!r.ok&&r.s===502,'an empty answer is an error, not an empty picture',r); back='/9j/QUJD';
for(let i=0;i<30;i++) r=await call({photo:P,look:'knit'},O,'9.9.9.'+i); ok(r.s===429&&/Everyone/.test(r.error)&&used().find(u=>u.email==='all').requests===20,'one limit for everyone (20 a day) keeps the free AI for questions',[r,used()[0]]);
ok(!JSON.stringify(db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all().map(t=>db.prepare('SELECT * FROM '+t.name).all())).includes(P.slice(30,90)),'the photo is not stored anywhere');
const off={...env}; delete off.AI; r=await call({photo:P,look:'clay'},O,'2.2.2.2',off); ok(r.s===503,'clear message when AI is off',r);
/* someone who tries to get round the limit */
const fresh=()=>db.exec("DELETE FROM ai_usage"), many=(n,f)=>Promise.all(Array.from({length:n},(_,i)=>f(i)));
fresh(); let c=runs.length, L=await many(40,()=>call({photo:P,look:'clay'},O,'8.8.8.8')); ok(L.filter(x=>x.ok).length===2&&runs.length-c===2&&used().find(u=>u.email==='all').requests===2,'40 requests at the same moment: still two pictures',[L.filter(x=>x.ok).length,used()]);
fresh(); c=runs.length; L=await many(60,i=>call({photo:P,look:'clay'},O,'7.7.7.'+i)); ok(L.filter(x=>x.ok).length===20&&runs.length-c===20,'60 people at the same moment: still 20 for everyone',L.filter(x=>x.ok).length);
fresh(); L=[]; for(let i=0;i<6;i++) L.push(await call({photo:P,look:'clay'},O,'2001:db8:0:7:'+i+'::'+i)); ok(L.filter(x=>x.ok).length===2,'changing the end of an IPv6 address gives no new allowance',L.map(x=>x.s));
r=await call({photo:P,look:'clay'},O,'2001:db8:0:8::1'); ok(r.ok,'another home on IPv6 has its own allowance',r);
