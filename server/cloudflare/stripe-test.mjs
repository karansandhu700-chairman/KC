// Run: node server/cloudflare/stripe-test.mjs (Node 22+). Card subscriptions through Stripe: checkout, first payment,
// automatic renewals, failed card, cancellation, duplicate and forged webhooks. Stripe itself is replaced by a stand-in.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import { webcrypto as C, createHmac } from 'node:crypto';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){db.prepare(sql).run(...this._a);return {};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const kp=await C.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const ORIGIN='https://karansandhu700-chairman.github.io', WH='whsec_test123';
const env={DB:{prepare:stmt,batch:async(s)=>Promise.all(s.map(x=>x.run()))},SECRET:'s3cret',OWNER_SIGNUP:'on',OWNER_EMAIL:'owner@example.com',ORIGINS:ORIGIN,LIC_PRIVATE_KEY:JSON.stringify(await C.subtle.exportKey('jwk',kp.privateKey))};
const sent=[]; const realFetch=globalThis.fetch;
globalThis.fetch=async(u,o)=>{ if(String(u).startsWith('https://api.stripe.com')){ if(globalThis.__stripeFail&&o.method==='DELETE') return new Response('{"error":{"message":"Stripe is down"}}',{status:500}); const p=new URLSearchParams(o.body); sent.push({u:String(u),p,auth:o.headers.Authorization,idem:o.headers['Idempotency-Key']});
  if(globalThis.__noCustomer&&p.get('customer')===globalThis.__noCustomer) return new Response(JSON.stringify({error:{code:'resource_missing',param:'customer',message:"No such customer: '"+p.get('customer')+"'"}}),{status:400});
  return new Response(JSON.stringify({url:String(u).includes('billing_portal')?'https://billing.stripe.com/p/session/x':'https://checkout.stripe.com/c/pay/cs_1'}),{status:200}); } return realFetch(u,o); };
const call=async(o)=>{const r=await W.fetch(new Request('https://w/',{method:'POST',headers:{Origin:ORIGIN},body:JSON.stringify(o)}),env);return r.json();};
const hook=async(ev,{forge=false,old=false}={})=>{ const body=JSON.stringify(ev), t=Math.floor(Date.now()/1000)-(old?600:0);
  const sig=createHmac('sha256',forge?'whsec_wrong':WH).update(t+'.'+body).digest('hex');
  const r=await W.fetch(new Request('https://w/stripe-webhook',{method:'POST',headers:{'Stripe-Signature':`t=${t},v1=${sig}`},body}),env); return {status:r.status,...(await r.json())}; };
const ok=(c,l)=>{console.log((c?'PASS ':'FAIL ')+l); if(!c) process.exitCode=1;};
const days=(x)=>Math.round((new Date(x)-Date.now())/864e5);
const user=e=>db.prepare("SELECT plan,pro_until FROM users WHERE email=?").get(e);
const ses=(await call({action:'signup',email:'buyer@x.com',password:'Blue-river-77'})).session;

let r=await call({action:'payConfig'}); ok(r.ok&&r.card===false,'card payments show as off until Stripe keys are added');
r=await call({action:'checkout',session:ses,plan:'month'}); ok(!r.ok&&/not set up/.test(r.error),'checkout says clearly when Stripe is not set up');
env.STRIPE_SECRET='sk_live_abc'; env.STRIPE_WEBHOOK=WH;
r=await call({action:'payConfig'}); ok(r.card===true,'card payments switch on once both Stripe keys are in place');
r=await call({action:'checkout',session:ses,plan:'month',cur:'inr',origin:ORIGIN}); const p=sent.at(-1).p;
ok(r.ok&&/checkout\.stripe\.com/.test(r.url),'checkout returns a Stripe payment page');
ok(p.get('mode')==='subscription'&&p.get('line_items[0][price_data][recurring][interval]')==='month','monthly plan is a real monthly subscription (renews by itself)');
ok(p.get('line_items[0][price_data][currency]')==='inr'&&p.get('line_items[0][price_data][unit_amount]')==='29900','price is ₹299 in rupees');
ok(p.get('success_url')===ORIGIN+'/KC/?paid=1'&&p.get('metadata[email]')==='buyer@x.com','returns to the app and carries the buyer email');
ok(sent.at(-1).auth==='Basic '+btoa('sk_live_abc:'),'uses the owner\'s Stripe key, so money goes to the owner\'s Stripe account');
await call({action:'checkout',session:ses,plan:'year',origin:'https://evil.example'}); const p2=sent.at(-1).p;
ok(p2.get('line_items[0][price_data][recurring][interval]')==='year'&&p2.get('line_items[0][price_data][unit_amount]')==='4900','yearly plan: $49 a year');
ok(p2.get('success_url').startsWith(ORIGIN),'another website cannot be used as the return page');
ok(![...sent].some(s=>/life/i.test(s.p.toString())),'there is no lifetime plan');

r=await hook({id:'evt_1',type:'checkout.session.completed',data:{object:{id:'cs_1',mode:'subscription',payment_status:'paid',customer:'cus_9',subscription:'sub_9',metadata:{email:'buyer@x.com',plan:'month'}}}},{forge:true});
ok(r.status===400&&!/Pro/.test(user('buyer@x.com').plan),'a forged webhook is refused and gives nothing');
r=await hook({id:'evt_old',type:'checkout.session.completed',data:{object:{id:'cs_1',mode:'subscription',payment_status:'paid',customer:'cus_9',subscription:'sub_9',metadata:{email:'buyer@x.com',plan:'month'}}}},{old:true});
ok(r.status===400,'an old replayed webhook is refused');
r=await hook({id:'evt_1',type:'checkout.session.completed',data:{object:{id:'cs_1',mode:'subscription',payment_status:'paid',customer:'cus_9',subscription:'sub_9',metadata:{email:'buyer@x.com',plan:'month'}}}});
let u=user('buyer@x.com'); ok(r.ok&&u.plan==='Pro monthly'&&days(u.pro_until)>=33,'first payment turns Pro on for the month, automatically');
r=await call({action:'getLicence',session:ses}); ok(r.ok&&/^KC-/.test(r.code),'the app picks up its licence code by itself');
r=await call({action:'ping',session:ses,lic:r.code}); ok(user('buyer@x.com').plan==='Pro monthly','the licence the server made is accepted back');
const n1=db.prepare("SELECT COUNT(*) n FROM licences WHERE email='buyer@x.com'").get().n;
await hook({id:'evt_1',type:'checkout.session.completed',data:{object:{id:'cs_1',mode:'subscription',payment_status:'paid',customer:'cus_9',subscription:'sub_9',metadata:{email:'buyer@x.com',plan:'month'}}}});
ok(db.prepare("SELECT COUNT(*) n FROM licences WHERE email='buyer@x.com'").get().n===n1,'the same webhook sent twice is handled once');
r=await call({action:'subscription',session:ses}); ok(r.sub&&r.sub.status==='active'&&r.sub.plan==='month','account shows an active monthly subscription');

db.prepare("UPDATE users SET pro_until=? WHERE email='buyer@x.com'").run(new Date(Date.now()+2*864e5).toISOString().slice(0,10));
await hook({id:'evt_2',type:'invoice.paid',data:{object:{id:'in_2',billing_reason:'subscription_cycle',customer:'cus_9',subscription:'sub_9'}}});
u=user('buyer@x.com'); ok(days(u.pro_until)>=33,'next month: Stripe charges the card and Pro extends by itself');
await hook({id:'evt_3',type:'invoice.payment_failed',data:{object:{id:'in_3',customer:'cus_9'}}});
r=await call({action:'subscription',session:ses}); ok(r.sub.status==='past_due'&&/Pro/.test(user('buyer@x.com').plan),'a failed card is marked; Pro stays on for the time already paid while Stripe retries');
await hook({id:'evt_4',type:'invoice.paid',data:{object:{id:'in_4',billing_reason:'subscription_cycle',customer:'cus_9',subscription:'sub_9'}}});
r=await call({action:'subscription',session:ses}); ok(r.sub.status==='active','when the retry works the subscription is active again');
const before=user('buyer@x.com').pro_until;
await hook({id:'evt_5',type:'customer.subscription.deleted',data:{object:{id:'sub_9',customer:'cus_9'}}});
r=await call({action:'subscription',session:ses}); ok(r.sub.status==='canceled'&&user('buyer@x.com').pro_until===before,'cancelling stops future charges; Pro lasts to the end of what was paid');
r=await call({action:'billingPortal',session:ses,origin:ORIGIN}); ok(r.ok&&/billing\.stripe\.com/.test(r.url)&&sent.at(-1).p.get('customer')==='cus_9','customer can open their own Stripe page to change card or cancel');
await call({action:'checkout',session:ses,plan:'month'}); ok(sent.at(-1).p.get('customer')==='cus_9','buying again reuses the same Stripe customer');
const other=(await call({action:'signup',email:'other@x.com',password:'Blue-river-77'})).session;
r=await call({action:'billingPortal',session:other}); ok(!r.ok,'someone without a subscription gets a clear message, not another person\'s page');
{ /* a double tap on "Pay by card" makes one Stripe checkout: KC replays its answer, and Stripe gets the same key too */
  const before=sent.length;
  const [a,b]=await Promise.all([call({action:'checkout',session:ses,plan:'year',origin:ORIGIN,idem:'tap-0123456789abcdef'}),call({action:'checkout',session:ses,plan:'year',origin:ORIGIN,idem:'tap-0123456789abcdef'})]);
  ok(a.ok&&b.ok&&a.url===b.url&&sent.length-before===1&&/^kc-checkout-.+-tap-0123456789abcdef$/.test(sent.at(-1).idem||''),'double tap on pay: one Stripe checkout, sent with an idempotency key'); }
{ /* deleting an account cancels its card subscription at Stripe first; if Stripe refuses, nothing is deleted */
  const cs=(await call({action:'signup',email:'card@x.com',password:'Blue-river-77'})).session;
  db.prepare("INSERT OR REPLACE INTO stripe_subs(email,customer,subscription,plan,status,updated_at) VALUES(?,?,?,?,?,?)").run('card@x.com','cus_card','sub_card_1','month','active',Date.now());
  db.prepare("UPDATE users SET plan='Pro', pro_until=? WHERE email='card@x.com'").run(Date.now()+30*864e5);
  globalThis.__stripeFail=true;
  r=await call({action:'deleteAccount',session:cs});
  ok(!r.ok && !!db.prepare("SELECT 1 FROM users WHERE email='card@x.com'").get() && !!db.prepare("SELECT 1 FROM stripe_subs WHERE email='card@x.com'").get(),'if Stripe will not cancel, the account is kept and the user is told why');
  globalThis.__stripeFail=false;
  const before=sent.length;
  r=await call({action:'deleteAccount',session:cs});
  ok(r.ok&&sent.length-before===1&&sent.at(-1).u.endsWith('/v1/subscriptions/sub_card_1')&&!db.prepare("SELECT 1 FROM stripe_subs WHERE email='card@x.com'").get()&&!db.prepare("SELECT 1 FROM users WHERE email='card@x.com'").get(),'deleting the account cancels the card subscription at Stripe and removes the record');
}
{ /* rejecting a Revolut claim does not take Pro away from a customer who pays by card */
  const ps=(await call({action:'signup',email:'both@x.com',password:'Blue-river-77'})).session;
  db.prepare("INSERT OR REPLACE INTO stripe_subs(email,customer,subscription,plan,status,updated_at) VALUES(?,?,?,?,?,?)").run('both@x.com','cus_both','sub_both_1','month','active',Date.now());
  db.prepare("UPDATE users SET plan='Pro', pro_until=? WHERE email='both@x.com'").run(Date.now()+30*864e5);
  const cid=db.prepare("INSERT INTO payment_claims(email,plan,amount,currency,status,created_at) VALUES('both@x.com','month','5','usd','pending',?)").run(Date.now()).lastInsertRowid;
  const owner=(await call({action:'signup',email:'owner@example.com',password:'Blue-river-77'})).session;
  r=await call({action:'rejectPayment',session:owner,id:Number(cid)});
  ok(r.ok&&user('both@x.com').plan==='Pro','rejecting a Revolut claim keeps Pro for a customer whose card subscription is active');
}
{ /* Stripe's test mode on the live server: anyone can type the public test card 4242..., so only the owner may use it */
  for(const k of ['sk_test_abc','rk_test_abc']){ env.STRIPE_SECRET=k;
    const o=(await call({action:'login',email:'owner@example.com',password:'Blue-river-77'})).session, v=(await call({action:'login',email:'other@x.com',password:'Blue-river-77'})).session;
    ok((await call({action:'payConfig'})).card===false&&(await call({action:'payConfig',session:v})).card===false&&(await call({action:'payConfig',session:o})).card===true,k.slice(0,7)+': only the owner sees the card button');
    const n=sent.length; r=await call({action:'checkout',session:v,plan:'month',origin:ORIGIN}); ok(!r.ok&&sent.length===n,k.slice(0,7)+': a customer cannot reach a test checkout');
    r=await call({action:'checkout',session:o,plan:'month',origin:ORIGIN}); ok(r.ok&&/checkout\.stripe\.com/.test(r.url),k.slice(0,7)+': the owner can'); }
  const ev=(id,email,live)=>({id,type:'checkout.session.completed',livemode:live,data:{object:{id:'cs_'+id,mode:'subscription',payment_status:'paid',customer:'cus_'+id,subscription:'sub_'+id,metadata:{email,plan:'month'}}}});
  env.STRIPE_SECRET='sk_test_abc'; for(const [e,want] of [['owner+test@example.com',true],['owner+test@evil.com',false],['notowner+test@example.com',false],['ownerx@example.com',false]]){ const t=(await call({action:'signup',email:e,password:'Blue-river-77'})).session; ok(!!t&&(await call({action:'payConfig',session:t})).card===want,'test mode, '+e+': '+(want?'the owner\'s second address may test':'no card button')); }
  const was=user('other@x.com').plan; r=await hook(ev('t1','other@x.com',false)); ok(r.ok&&user('other@x.com').plan===was&&!db.prepare("SELECT 1 FROM stripe_subs WHERE email='other@x.com'").get(),'a test payment gives a customer nothing');
  await hook(ev('t2','owner@example.com',false)); ok(/Pro/.test(user('owner@example.com').plan),'a test payment turns Pro on for the owner, so the whole path can be tried');
  env.STRIPE_SECRET='sk_live_abc'; await hook(ev('t3','other@x.com',true)); ok(/Pro/.test(user('other@x.com').plan),'a real payment works for everyone');
  /* the customer made in test mode does not exist in live mode */
  globalThis.__noCustomer='cus_t2'; const o=(await call({action:'login',email:'owner@example.com',password:'Blue-river-77'})).session; r=await call({action:'checkout',session:o,plan:'year',origin:ORIGIN});
  ok(r.ok&&/checkout\.stripe\.com/.test(r.url)&&sent.at(-1).p.get('customer_email')==='owner@example.com'&&!sent.at(-1).p.get('customer'),'after the switch to live, a customer left over from testing is forgotten and checkout works'); globalThis.__noCustomer='';
}
