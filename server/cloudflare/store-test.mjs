// Run: node server/cloudflare/store-test.mjs (Node 22+). KC Pro bought in the App Store or Google Play: RevenueCat tells the
// server about every purchase, renewal, refund and end. Also: reports of bad answers. RevenueCat itself is not contacted.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import { webcrypto as C } from 'node:crypto';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){db.prepare(sql).run(...this._a);return {};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const kp=await C.subtle.generateKey({name:'ECDSA',namedCurve:'P-256'},true,['sign','verify']);
const ORIGIN='https://karansandhu700-chairman.github.io', AUTH='Bearer rc-secret-0123456789';
const env={DB:{prepare:stmt,batch:async(s)=>Promise.all(s.map(x=>x.run()))},SECRET:'s3cret',OWNER_SIGNUP:'on',OWNER_EMAIL:'owner@example.com',ORIGINS:ORIGIN,LIC_PRIVATE_KEY:JSON.stringify(await C.subtle.exportKey('jwk',kp.privateKey))};
const call=async o=>(await W.fetch(new Request('https://w/',{method:'POST',headers:{Origin:ORIGIN},body:JSON.stringify(o)}),env)).json();
let n=0; const hook=async(ev,auth=AUTH)=>{ const r=await W.fetch(new Request('https://w/store-webhook',{method:'POST',headers:auth?{Authorization:auth}:{},body:JSON.stringify({api_version:'1.0',event:{id:'ev'+(++n),store:'APP_STORE',environment:'PRODUCTION',...ev}})}),env); return {status:r.status,...(await r.json())}; };
let bad=0; const ok=(c,l)=>{ if(!c) bad++; console.log((c?'PASS ':'FAIL ')+l); };
const D=864e5, user=e=>db.prepare("SELECT plan,pro_until FROM users WHERE email=?").get(e), live=async s=>(await call({action:'getLicence',session:s})).code;
const signup=async e=>(await call({action:'signup',email:e,password:'Blue-river-77'})).session;

const s=await signup('buyer@x.com');
ok((await hook({type:'TEST'})).status===500,'store payments are off until the owner sets the webhook secret');
env.RC_WEBHOOK_AUTH=AUTH;
ok((await hook({type:'INITIAL_PURCHASE'},'Bearer wrong')).status===401&&(await hook({type:'INITIAL_PURCHASE'},'')).status===401,'a webhook without the right secret is refused');
ok((await hook({type:'TEST'})).status===200,"RevenueCat's test event is accepted");
const id=(await call({action:'storeUser',session:s})).id; ok(/^[a-f0-9]{32}$/.test(id)&&!id.includes('buyer'),'the store gets a private account id, never the email');
ok(!(await call({action:'storeUser',session:'nope'})).ok,'no account id without signing in');

const ev={app_user_id:id,original_app_user_id:id,aliases:[id],product_id:'kc_pro_monthly'};
let exp=Date.now()+30*D; let r=await hook({...ev,type:'INITIAL_PURCHASE',purchased_at_ms:Date.now(),expiration_at_ms:exp});
ok(r.status===200&&user('buyer@x.com').plan==='Pro monthly','a monthly purchase turns Pro on');
let code=await live(s); ok(/^KC-/.test(code||''),'the phone can pick the licence up');
const until=x=>JSON.parse(Buffer.from(x.slice(3).split('.')[0],'base64url')).x;
ok(Math.abs(new Date(until(code))-exp)<=4*D&&new Date(until(code))>=new Date(exp-D),'Pro runs to the paid date plus a few days for a late renewal ('+until(code)+')');
const same={id:'dup1',...ev,type:'RENEWAL',expiration_at_ms:exp+30*D}; await hook(same); const c1=db.prepare('SELECT COUNT(*) n FROM licences').get().n; r=await hook(same);
ok(r.duplicate&&db.prepare('SELECT COUNT(*) n FROM licences').get().n===c1,'the same event twice counts once');
ok((await live(s))!==code&&new Date(until(await live(s)))>new Date(exp+25*D),'a renewal extends Pro');
await hook({...ev,type:'EXPIRATION',expiration_at_ms:exp}); ok(user('buyer@x.com').plan==='Pro monthly','a late "ended" message about the old month does not end the renewed one');
await hook({...ev,type:'CANCELLATION',cancel_reason:'UNSUBSCRIBE',expiration_at_ms:exp+30*D}); ok(user('buyer@x.com').plan==='Pro monthly','cancelling keeps Pro until the paid time is over');
await hook({...ev,type:'EXPIRATION',expiration_at_ms:exp+30*D}); ok(user('buyer@x.com').plan==='Free'&&!(await live(s)),'when the paid time is over, Pro ends');
await hook({...ev,type:'INITIAL_PURCHASE',product_id:'kc_pro:yearly',expiration_at_ms:Date.now()+365*D}); ok(user('buyer@x.com').plan==='Pro yearly','a yearly purchase is yearly');
code=await live(s); await hook({...ev,type:'CANCELLATION',cancel_reason:'CUSTOMER_SUPPORT',expiration_at_ms:Date.now()+365*D});
ok(user('buyer@x.com').plan==='Free'&&!(await live(s)),'a store refund ends Pro'); const p=await call({action:'ping',session:s,lic:code}); ok(p.revoked===true&&user('buyer@x.com').plan==='Free','the phone is told to drop the refunded code');
await hook({...ev,type:'INITIAL_PURCHASE',environment:'SANDBOX',purchased_at_ms:Date.now(),expiration_at_ms:Date.now()+300e3});
ok(user('buyer@x.com').plan==='Pro monthly'&&new Date(until(await live(s)))-Date.now()<2*D,"App Review's sandbox purchase works and lasts a day at most");
await hook({...ev,type:'EXPIRATION',expiration_at_ms:Date.now()+300e3});

const s2=await signup('second@x.com'), id2=(await call({action:'storeUser',session:s2})).id;
await hook({...ev,type:'INITIAL_PURCHASE',expiration_at_ms:Date.now()+30*D});
await hook({type:'TRANSFER',transferred_from:[id],transferred_to:[id2]}); ok(user('second@x.com').plan==='Pro monthly'&&user('buyer@x.com').plan==='Free'&&await live(s2)&&!(await live(s)),'restoring on another account moves Pro there');
ok((await hook({type:'RENEWAL',app_user_id:'$RCAnonymousID:abc',expiration_at_ms:Date.now()+30*D})).status===200,'an unknown buyer is answered, not retried for ever');
/* Revolut months survive the end of a store subscription */
const s3=await signup('both@x.com'), id3=(await call({action:'storeUser',session:s3})).id; await call({action:'claimPayment',session:s3,plan:'month',cur:'usd'});
await hook({type:'INITIAL_PURCHASE',app_user_id:id3,product_id:'kc_pro_monthly',expiration_at_ms:Date.now()+30*D}); await hook({type:'EXPIRATION',app_user_id:id3,expiration_at_ms:Date.now()+30*D});
ok(/^Pro/.test(user('both@x.com').plan)&&!!(await live(s3)),'someone who also paid by Revolut keeps that Pro');

/* reports of bad answers */
const rep=(o,h={Origin:ORIGIN})=>W.fetch(new Request('https://w/errors',{method:'POST',headers:h,body:JSON.stringify(o)}),env).then(r=>r.json());
r=await rep({report:{reason:'Harmful or offensive',text:'Bad words for bob@mail.com',model:'groq/x'}}); const row=db.prepare("SELECT * FROM app_errors WHERE message LIKE 'Reported answer%'").get();
ok(r.ok&&r.saved===1&&row&&/Harmful or offensive/.test(row.message)&&/Bad words/.test(row.stack)&&!/bob@/.test(row.stack),'a reported answer reaches the owner, with emails removed');
ok((await rep({report:{reason:'x',text:''}})).saved===0,'an empty report is not stored');
const own=await signup('owner@example.com'); const list=await call({action:'errors',session:own}); ok(JSON.stringify(list).includes('Reported answer'),"it shows in the owner's App errors");
console.log(bad?bad+' FAILED':'ALL PASS'); if(bad) process.exitCode=1;
