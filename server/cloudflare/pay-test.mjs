// Run: node server/cloudflare/pay-test.mjs  (Node 22+). Tests the automatic Revolut payment flow.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import { webcrypto as C } from 'node:crypto';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){ /* like D1: run() on a SELECT gives its rows */ if(/^\s*SELECT/i.test(sql)) return {results:db.prepare(sql).all(...this._a)}; db.prepare(sql).run(...this._a);return {};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const kp=await C.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const env={DB:{prepare:stmt,batch:async(s)=>s.map(x=>x.run())},SECRET:'s3cret',OWNER_SIGNUP:'on',OWNER_EMAIL:'owner@example.com',ORIGINS:'https://karansandhu700-chairman.github.io',LIC_PRIVATE_KEY:JSON.stringify(await C.subtle.exportKey('jwk',kp.privateKey))};
const call=async(o)=>{const r=await W.fetch(new Request('https://w/',{method:'POST',headers:{Origin:'https://karansandhu700-chairman.github.io'},body:JSON.stringify(o)}),env);return r.json();};
const ok=(c,l)=>{console.log((c?'PASS ':'FAIL ')+l); if(!c) process.exitCode=1;};
const signup=async(e)=>(await call({action:'signup',email:e,password:'Blue-river-77'})).session;
const cus=await signup('cus@x.com'), own=await signup('owner@example.com'), bad=await signup('bad@x.com');
const days=(x)=>Math.round((new Date(x)-Date.now())/864e5);
let r=await call({action:'claimPayment',session:cus,plan:'month',cur:'usd'});
ok(r.ok&&/^KC-/.test(r.code)&&r.provisional,'paying turns Pro on straight away, no button, no waiting');
const pl=JSON.parse(Buffer.from(r.code.slice(3).split('.')[0].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString());
ok(pl.t==='pro'&&days(pl.x)<=7,'the first licence is short (7 days) until the payment is checked');
let u=db.prepare("SELECT plan,pro_until FROM users WHERE email='cus@x.com'").get(); ok(/Pro/.test(u.plan)&&days(u.pro_until)<=7,'account shows Pro for the short period');
r=await call({action:'claimPayment',session:cus,plan:'month'}); ok(!r.ok,'cannot claim again while the first is being checked');
r=await call({action:'pendingPayments',session:cus}); ok(!r.ok,'customer cannot see the owner list');
r=await call({action:'pendingPayments',session:own}); ok(r.ok&&r.claims.length===1&&r.claims[0].email==='cus@x.com','owner sees the claim to check against Revolut');
ok(r.pending===1&&r.claims[0].history.claims===1&&r.claims[0].provisional_until>Date.now()&&Array.isArray(r.month),'Payments agent gets the count waiting, each person\'s history and when the short Pro ends');
const id=r.claims[0].id;
r=await call({action:'approvePayment',session:cus,id}); ok(!r.ok,'customer cannot approve');
r=await call({action:'approvePayment',session:own,id}); ok(r.ok&&/^KC-/.test(r.code),'owner approves: full licence issued');
const pl2=JSON.parse(Buffer.from(r.code.slice(3).split('.')[0].replace(/-/g,'+').replace(/_/g,'/'),'base64').toString()); ok(days(pl2.x)>=30,'the confirmed licence is the full month');
u=db.prepare("SELECT pro_until FROM users WHERE email='cus@x.com'").get(); ok(days(u.pro_until)>=30,'account extended to the full month');
await call({action:'claimPayment',session:bad,plan:'month'});
r=await call({action:'pendingPayments',session:own}); const bid=r.claims[0].id;
r=await call({action:'rejectPayment',session:own,id:bid}); ok(r.ok,'owner rejects a payment that never arrived');
u=db.prepare("SELECT plan FROM users WHERE email='bad@x.com'").get(); ok(u.plan==='Free','rejected: Pro is switched off');
r=await call({action:'claimPayment',session:bad,plan:'month'}); ok(!r.ok,'a rejected customer cannot just claim again');
/* Security: the server gives Pro (and KC's paid AI) only for a licence it can check. */
{ const fresh=await signup('fresh@x.com');
  await call({action:'ping',session:fresh,plan:'year',until:'2099-01-01'});
  let u=db.prepare("SELECT plan FROM users WHERE email='fresh@x.com'").get(); ok(u.plan==='Free','claiming Pro in a ping without a licence keeps the account Free');
  const other=db.prepare("SELECT code FROM licences WHERE email='cus@x.com' ORDER BY created_at DESC").get().code;
  await call({action:'ping',session:fresh,lic:other}); u=db.prepare("SELECT plan FROM users WHERE email='fresh@x.com'").get(); ok(u.plan==='Free','someone else\'s licence code does not give Pro');
  await call({action:'ping',session:fresh,lic:other.slice(0,-4)+'AAAA'}); u=db.prepare("SELECT plan FROM users WHERE email='fresh@x.com'").get(); ok(u.plan==='Free','a forged code does not give Pro');
  await call({action:'ping',session:cus,lic:other}); u=db.prepare("SELECT plan,pro_until FROM users WHERE email='cus@x.com'").get(); ok(/Pro/.test(u.plan)&&days(u.pro_until)>=30,'the owner of a real licence keeps Pro');
  r=await call({action:'login',email:'fresh@x.com',password:'Blue-river-77',plan:'year',until:'2099-01-01'}); u=db.prepare("SELECT plan FROM users WHERE email='fresh@x.com'").get(); ok(u.plan==='Free','signing in while claiming Pro keeps the account Free');
  r=await call({action:'login',email:'cus@x.com',password:'Blue-river-77'}); u=db.prepare("SELECT plan FROM users WHERE email='cus@x.com'").get(); ok(/Pro/.test(u.plan),'signing in again does not take away Pro that was paid for');
}
{ /* the month's confirmed money and the approved list */
  const r=await call({action:'pendingPayments',session:own,status:'approved'});
  ok(r.ok&&r.claims.length>=1&&r.month.some(m=>m.total>0)&&r.pending===0,'Payments agent shows money confirmed this month'); }
{ /* idempotency: a double tap on pay, or two at the same moment, makes one claim and one licence */
  const dbl=await signup('dbl@x.com'), key='pay-1797584133000-month';
  const [a,b]=await Promise.all([call({action:'claimPayment',session:dbl,plan:'month',idem:key}),call({action:'claimPayment',session:dbl,plan:'month',idem:key})]);
  const c=await call({action:'claimPayment',session:dbl,plan:'month',idem:key});
  const n=db.prepare("SELECT COUNT(*) n FROM payment_claims WHERE email='dbl@x.com'").get().n, l=db.prepare("SELECT COUNT(*) n FROM licences WHERE email='dbl@x.com'").get().n;
  ok(a.ok&&b.ok&&c.ok&&a.code===b.code&&b.code===c.code&&n===1&&l===1,'same key twice (even at the same moment) gives one claim, one licence, the same answer');
  const d=await call({action:'claimPayment',session:dbl,plan:'month',idem:'another-key-000000001'}); ok(!d.ok,'a new key still meets the normal "already claimed" rule');
  const e=await call({action:'claimPayment',session:cus,plan:'month',idem:key}); ok(!e.ok||e.code!==a.code,'the same key from another account never gets someone else\'s answer');
  const f=await call({action:'claimPayment',session:dbl,plan:'month',idem:'bad key!'}); ok(!f.ok&&!f.replayed,'a malformed key is ignored, the normal rules apply'); }
