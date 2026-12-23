// Run: node server/cloudflare/native-test.mjs  (Node 22+). Tests the phone app's server parts:
// Sign in with Apple (real RS256 tokens), Google with several client IDs, push tokens, photo storage and account deletion.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const store=new Map();
const PHOTOS={put:async(k,v,o)=>store.set(k,{v,o}),get:async k=>store.has(k)?{body:store.get(k).v,httpMetadata:store.get(k).o.httpMetadata}:null,
  list:async({prefix})=>({objects:[...store.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key})),truncated:false}),delete:async ks=>[].concat(ks).forEach(k=>store.delete(k))};
const env={DB:{prepare:stmt,batch:async(s)=>s.map(x=>x.run())},SECRET:'s3cret',OWNER_EMAIL:'owner@example.com',GOOGLE_CLIENT_ID:'web.apps.googleusercontent.com, ios.apps.googleusercontent.com',
  APPLE_AUDIENCES:'app.kc.chat',ORIGINS:'https://karansandhu700-chairman.github.io',PHOTOS};
const b64u=b=>Buffer.from(b).toString('base64url');
const {publicKey,privateKey}=await crypto.subtle.generateKey({name:'RSASSA-PKCS1-v1_5',modulusLength:2048,publicExponent:new Uint8Array([1,0,1]),hash:'SHA-256'},true,['sign','verify']);
const jwk={...(await crypto.subtle.exportKey('jwk',publicKey)),kid:'K1',alg:'RS256',use:'sig'};
const appleTok=async(claims,kid='K1')=>{ const h=b64u(JSON.stringify({alg:'RS256',kid})), p=b64u(JSON.stringify({iss:'https://appleid.apple.com',aud:'app.kc.chat',exp:Math.floor(Date.now()/1000)+600,email:'zoe@privaterelay.appleid.com',email_verified:'true',...claims}));
  return h+'.'+p+'.'+b64u(await crypto.subtle.sign('RSASSA-PKCS1-v1_5',privateKey,new TextEncoder().encode(h+'.'+p))); };
const pushSent=[];
globalThis.fetch=async(u,o)=>{ u=String(u);
  if(u==='https://appleid.apple.com/auth/keys') return {ok:true,json:async()=>({keys:[jwk]})};
  if(u.startsWith('https://exp.host/')){ const b=JSON.parse(o.body); pushSent.push(...b); return {ok:true,json:async()=>({data:b.map(m=>m.to.includes('Gone')?{status:'error',details:{error:'DeviceNotRegistered'}}:{status:'ok'})})}; }
  const t=decodeURIComponent(u.split('id_token=')[1]); const [email,aud]=t.split('|'); return {ok:true,json:async()=>({email,aud,email_verified:'true',name:'G',exp:String(Math.floor(Date.now()/1000)+600)})}; };
const call=async(o)=>{const r=await W.fetch(new Request('https://w.example/',{method:'POST',body:JSON.stringify(o)}),env);return r.json();};
let fails=0; const ok=(c,l)=>{ if(!c) fails++; console.log((c?'PASS ':'FAIL ')+l); };

let r=await call({action:'apple',idToken:await appleTok({}),name:'Zoe'}); ok(r.ok&&r.session&&r.email==='zoe@privaterelay.appleid.com','Apple sign-in with a real signed token'); const zoe=r.session;
r=await call({action:'apple',idToken:await appleTok({aud:'com.other.app'})}); ok(!r.ok&&/not set up/.test(r.error),'Apple token for another app refused');
r=await call({action:'apple',idToken:await appleTok({exp:1})}); ok(!r.ok&&/expired/.test(r.error),'expired Apple token refused');
r=await call({action:'apple',idToken:await appleTok({iss:'https://evil.example'})}); ok(!r.ok,'wrong issuer refused');
{ const t=await appleTok({}); const [h,p,s]=t.split('.'); const p2=b64u(JSON.stringify({...JSON.parse(Buffer.from(p,'base64url')),email:'owner@example.com'}));
  r=await call({action:'apple',idToken:h+'.'+p2+'.'+s}); ok(!r.ok,'tampered Apple token (changed email) refused'); }
r=await call({action:'apple',idToken:await appleTok({},'NOPE')}); ok(!r.ok,'unknown Apple key refused');
r=await call({action:'google',idToken:'ann@x.com|ios.apps.googleusercontent.com'}); ok(r.ok&&r.email==='ann@x.com','Google from the iPhone app (second client ID)');
r=await call({action:'google',idToken:'ann@x.com|web.apps.googleusercontent.com'}); ok(r.ok,'Google from the website still works');
r=await call({action:'google',idToken:'ann@x.com|bad.apps.googleusercontent.com'}); ok(!r.ok,'unknown Google client refused');
r=await call({action:'pushRegister',session:zoe,token:'ExponentPushToken[abcdefghijklmnop]',platform:'ios'}); ok(r.ok,'push token saved');
r=await call({action:'pushRegister',session:zoe,token:'not a token'}); ok(!r.ok,'junk push token refused');
r=await call({action:'pushRegister',session:'x.y',token:'ExponentPushToken[abcdefghijklmnop]'}); ok(!r.ok,'push needs a real session');
r=await call({action:'google',idToken:'owner@example.com|web.apps.googleusercontent.com'}); const own=r.session;
r=await call({action:'pushRegister',session:own,token:'ExponentPushToken[Gone1234567890xx]',platform:'android'});
r=await call({action:'sendPush',session:zoe,title:'Hi',body:'There'}); ok(!r.ok&&/Only the owner/.test(r.error),'customer cannot send notifications');
r=await call({action:'sendPush',session:own,title:'KC',body:'New feature'}); ok(r.ok&&r.phones===2&&r.sent===1&&r.removed===1&&pushSent.length===2,'owner sends; dead phone removed');
const up=async(o)=>{ const res=await W.fetch(new Request('https://w.example/upload',{method:'POST',body:JSON.stringify(o)}),env); return res.json(); };
const png=Buffer.from('89504e470d0a1a0a0000000d49484452','hex').toString('base64');
r=await up({session:zoe,mime:'image/png',data:png}); ok(r.ok&&/^https:\/\/w\.example\/photo\/u\/[\w-]+\/\w+\.png\?s=/.test(r.url),'photo uploaded, signed link returned'); const url=r.url;
let g=await W.fetch(new Request(url),env); ok(g.status===200&&g.headers.get('content-type')==='image/png','photo opens with its link');
g=await W.fetch(new Request(url.replace(/s=.*/,'s=wrong')),env); ok(g.status===404,'photo link without the right signature is refused');
r=await up({session:zoe,mime:'application/pdf',data:png}); ok(!r.ok,'non-photo refused');
r=await up({session:'bad',mime:'image/png',data:png}); ok(!r.ok,'upload needs sign-in');
{ const e2={...env}; delete e2.PHOTOS; const res=await W.fetch(new Request('https://w.example/upload',{method:'POST',body:JSON.stringify({session:zoe,mime:'image/png',data:png})}),e2); const j=await res.json(); ok(res.status===503&&/not switched on/.test(j.error),'storage off: clear message'); }
r=await call({action:'deleteAccount',session:zoe}); ok(r.ok&&store.size===0&&!db.prepare("SELECT 1 FROM push_tokens WHERE email=?").get('zoe@privaterelay.appleid.com'),'delete account removes photos and push tokens');
console.log(fails?fails+' failed':'all passed'); process.exit(fails?1:0);
