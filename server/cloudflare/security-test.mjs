// Run: node server/cloudflare/security-test.mjs  (Node 22+, node:sqlite as a stand-in for D1)
// Account takeover, session revocation, revoked licences, double card subscriptions, refunds and page-size limits.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import crypto from 'node:crypto';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=sql=>({_a:[],bind(...a){this._a=a;return this;},async first(){return db.prepare(sql).get(...this._a)||null;},async run(){return {success:true,results:db.prepare(sql).all(...this._a)};},async all(){return {results:db.prepare(sql).all(...this._a)};}});
const k=await crypto.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const env={DB:{prepare:stmt,batch:async s=>Promise.all(s.map(x=>x.run()))},SECRET:'s3cret',OWNER_EMAIL:'owner@example.com',GOOGLE_CLIENT_ID:'cid',ORIGINS:'https://karansandhu700-chairman.github.io',
  LIC_PRIVATE_KEY:JSON.stringify(await crypto.subtle.exportKey('jwk',k.privateKey)),STRIPE_SECRET:'sk_live_x',STRIPE_WEBHOOK:'whsec_x'};
const stripeCalls=[]; let pulled=0;
globalThis.fetch=async(u,o={})=>{ u=String(u);
  if(u.includes('id_token=')){ const [email,aud]=decodeURIComponent(u.split('id_token=')[1]).split('|'); return new Response(JSON.stringify({email,aud,email_verified:'true',name:'T',exp:String(Math.floor(Date.now()/1000)+600)})); }
  if(u.includes('api.stripe.com')){ stripeCalls.push(u); return new Response(JSON.stringify(u.includes('billing_portal')?{url:'https://billing.stripe.com/p/1'}:{url:'https://checkout.stripe.com/c/1',id:'cs_1'})); }
  if(u.includes('huge.example')) return new Response(new ReadableStream({pull(c){ pulled+=65536; if(pulled>40e6) return c.close(); c.enqueue(new TextEncoder().encode('<p>'+'a'.repeat(65529)+'</p>')); }}),{headers:{'content-type':'text/html'}});
  throw new Error('unexpected fetch '+u); };
const post=async(path,body,h={})=>{ const r=await W.fetch(new Request('https://w'+path,{method:'POST',headers:{Origin:'https://karansandhu700-chairman.github.io',...h},body}),env); return r.json(); };
const call=o=>post('/',JSON.stringify(o));
const hook=async ev=>{ const body=JSON.stringify(ev), t=Math.floor(Date.now()/1000); return post('/stripe-webhook',body,{'Stripe-Signature':`t=${t},v1=${crypto.createHmac('sha256','whsec_x').update(t+'.'+body).digest('hex')}`}); };
let bad=0; const ok=(c,l)=>{ console.log((c?'PASS ':'FAIL ')+l); if(!c) bad++; };
const tick=()=>new Promise(r=>setTimeout(r,5));
let r;
// 1. taking over an account by signing up with someone else's email
r=await call({action:'google',idToken:'gail@x.com|cid'}); const gail=r.session; ok(r.ok,'Google customer signs in');
r=await call({action:'signup',email:'gail@x.com',password:'Evil-pass-77'}); ok(!r.ok&&/already/.test(r.error),'nobody can add a password to a Google or Apple customer by signing up with their email');
r=await call({action:'signup',email:'owner@example.com',password:'Evil-pass-77'}); ok(!r.ok&&!r.owner,"nobody can become the owner by signing up with the owner's email");
env.OWNER_SIGNUP='on'; r=await call({action:'signup',email:'owner@example.com',password:'Owner-pass-77'}); ok(r.ok&&r.owner,'the owner can still set up a new server with OWNER_SIGNUP on'); delete env.OWNER_SIGNUP; const own=r.session;
r=await call({action:'signup',email:'vic@x.com',password:'Evil-pass-77'}); const evil=r.session; await tick();
r=await call({action:'google',idToken:'vic@x.com|cid'}); const vic=r.session; ok(r.ok,'the real owner of an email signs in with Google');
r=await call({action:'syncGet',session:evil}); ok(!r.ok,'...and whoever signed up with it before is signed out');
r=await call({action:'login',email:'vic@x.com',password:'Evil-pass-77'}); ok(!r.ok,'...and their password no longer works');
r=await call({action:'changePassword',session:vic,old:'',password:'Vics-own-pass-1'}); const vic2=r.session; ok(r.ok&&vic2,'...and the real owner can set their own password');
await tick(); r=await call({action:'google',idToken:'vic@x.com|cid'}); r=await call({action:'login',email:'vic@x.com',password:'Vics-own-pass-1'}); ok(r.ok,'a password set after that survives the next Google sign-in');
// 2. sessions end when they should
r=await call({action:'signup',email:'sam@x.com',password:'Sams-pass-771'}); const s1=r.session, rec=r.recovery; await tick();
r=await call({action:'login',email:'sam@x.com',password:'Sams-pass-771'}); const s2=r.session; ok((await call({action:'syncGet',session:s1})).ok&&(await call({action:'syncGet',session:s2})).ok,'two phones stay signed in together');
await tick(); r=await call({action:'changePassword',session:s2,old:'Sams-pass-771',password:'Sams-pass-772'}); ok(r.ok&&(await call({action:'syncGet',session:r.session})).ok,'changing the password keeps this phone signed in');
ok(!(await call({action:'syncGet',session:s1})).ok,'...and signs every other phone out'); const s3=r.session; await tick();
r=await call({action:'resetPassword',email:'sam@x.com',code:rec,password:'Sams-pass-773'}); ok(r.ok&&!(await call({action:'syncGet',session:s3})).ok,'resetting the password signs the old phones out'); const s4=r.session; await tick();
r=await call({action:'deleteAccount',session:s4}); ok(r.ok&&!(await call({action:'syncPut',session:s4,k:'x',v:'1'})).ok,'a deleted account cannot write data with its old sign-in');
r=await call({action:'signup',email:'sam@x.com',password:'Sams-pass-774'}); ok(r.ok&&(await call({action:'syncGet',session:r.session})).ok,'the same person can sign up again later');
// 3. a rejected Revolut claim stays rejected
r=await call({action:'signup',email:'fay@x.com',password:'Fays-pass-771'}); const fay=r.session;
r=await call({action:'claimPayment',session:fay,plan:'month',cur:'usd'}); const lic=r.code; ok(r.ok&&lic,'a claim gives short Pro');
const id=db.prepare("SELECT id FROM payment_claims WHERE email='fay@x.com'").get().id; r=await call({action:'rejectPayment',session:own,id}); ok(r.ok,'the owner rejects it');
r=await call({action:'ping',session:fay,lic}); ok(r.ok&&r.revoked===true,'the phone is told its Pro was taken back');
ok(db.prepare("SELECT plan FROM users WHERE email='fay@x.com'").get().plan==='Free','the rejected code does not turn Pro back on');
r=await call({action:'getLicence',session:fay}); ok(r.ok&&!r.code,'the rejected code is not handed out again');
// 4. card subscriptions
r=await call({action:'signup',email:'cy@x.com',password:'Cys-pass-7711'}); const cy=r.session;
r=await call({action:'checkout',session:cy,plan:'month'}); ok(/checkout\.stripe/.test(r.url),'first card payment opens checkout');
await hook({id:'ev1',type:'checkout.session.completed',data:{object:{id:'cs_1',mode:'subscription',payment_status:'paid',customer:'cus_1',subscription:'sub_1',metadata:{email:'cy@x.com',plan:'month'}}}});
r=await call({action:'checkout',session:cy,plan:'month'}); ok(/billing\.stripe/.test(r.url),'someone who already pays by card gets the billing page, never a second subscription');
r=await call({action:'getLicence',session:cy}); const cyLic=r.code; ok(!!cyLic,'card payment gives Pro');
await hook({id:'ev2',type:'charge.refunded',data:{object:{id:'ch_1',customer:'cus_1',refunded:false,amount_refunded:100}}}); ok(db.prepare("SELECT plan FROM users WHERE email='cy@x.com'").get().plan==='Pro monthly','a part refund keeps Pro');
await hook({id:'ev3',type:'charge.refunded',data:{object:{id:'ch_1',customer:'cus_1',refunded:true}}}); ok(db.prepare("SELECT plan FROM users WHERE email='cy@x.com'").get().plan==='Free','a full refund turns Pro off');
r=await call({action:'ping',session:cy,lic:cyLic}); ok(r.revoked===true&&db.prepare("SELECT plan FROM users WHERE email='cy@x.com'").get().plan==='Free','...and the refunded code stays off');
await hook({id:'ev4',type:'customer.subscription.deleted',data:{object:{customer:'cus_1'}}}); r=await call({action:'checkout',session:cy,plan:'month'}); ok(/checkout\.stripe/.test(r.url),'after cancelling, they can subscribe again');
// 5. deleting an account clears what the privacy policy says
r=await call({action:'deleteAccount',session:cy}); ok(r.ok&&!db.prepare("SELECT 1 FROM licences WHERE email='cy@x.com'").get()&&!db.prepare("SELECT 1 FROM ai_usage WHERE email='cy@x.com'").get(),'deleting an account removes its licences and usage counts');
// 6. the page reader stops at its size limit
r=await post('/read',JSON.stringify({url:'https://huge.example/'})); ok(r.ok&&pulled<4e6,'a huge page is cut off while it downloads ('+(pulled/1e6).toFixed(1)+' MB read)');
// 7. too many sign-in tries from one address: a proper answer the app can show, not a crash
db.exec('DELETE FROM rate_limits'); let last; for(let i=0;i<31;i++) last=await W.fetch(new Request('https://x/',{method:'POST',headers:{'CF-Connecting-IP':'9.9.9.9',Origin:'https://karansandhu700-chairman.github.io'},body:JSON.stringify({action:'login',email:'u'+i+'@x.com',password:'whatever-1'})}),env).catch(e=>({crash:e.message}));
ok(!last.crash&&last.headers.get('Access-Control-Allow-Origin')&&/Too many requests/.test((await last.json()).error),'the sign-in limit answers with a clear message',);
console.log(bad?bad+' FAILED':'all security checks passed'); if(bad) process.exitCode=1;
