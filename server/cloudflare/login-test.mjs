// Run: node server/cloudflare/login-test.mjs  (Node 22+). Signing in without a password: fingerprint or face (real ES256 and RS256
// signatures, made here the way a phone makes them), GitHub, the owner's setup, and every way someone could try to cheat.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs'; import nodeCrypto from 'node:crypto';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){return {success:true,results:db.prepare(sql).all(...this._a)};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const APP='https://kc-app.pages.dev', GIT='https://karansandhu700-chairman.github.io', ME='https://w.example';
const env={DB:{prepare:stmt,batch:async s=>s.map(x=>x.run())},SECRET:'s3cret',OWNER_EMAIL:'owner@example.com',OWNER_SIGNUP:'on',ORIGINS:APP+','+GIT};
let fails=0; const ok=(c,l)=>{ if(!c) fails++; console.log((c?'PASS ':'FAIL ')+l); };
let ip=1; const call=async o=>(await W.fetch(new Request(ME+'/',{method:'POST',headers:{Origin:APP,'CF-Connecting-IP':'10.0.0.'+(ip++%200)},body:JSON.stringify(o)}),env)).json();
const get=async p=>W.fetch(new Request(ME+p),env);
const b64=b=>Buffer.from(b).toString('base64url'), sha=b=>nodeCrypto.createHash('sha256').update(b).digest(), kcSha=s=>nodeCrypto.createHash('sha256').update(s).digest('hex').slice(0,32);

/* a phone */
const phone=(alg=-7,host='kc-app.pages.dev')=>{ const k=alg===-7?nodeCrypto.generateKeyPairSync('ec',{namedCurve:'P-256'}):nodeCrypto.generateKeyPairSync('rsa',{modulusLength:2048}); let n=0;
  const auth=(flags=5,h=host)=>{ const a=Buffer.alloc(37); sha(h).copy(a); a[32]=flags; a.writeUInt32BE(++n,33); return a; };
  const client=(type,ch,origin)=>Buffer.from(JSON.stringify({type,challenge:b64(ch),origin,crossOrigin:false}));
  return {id:b64(nodeCrypto.randomBytes(32)),alg,key:b64(k.publicKey.export({type:'spki',format:'der'})),reset(to=0){n=to;},
    add(ch,o={}){ return {id:this.id,alg,key:this.key,client:b64(client(o.type||'webauthn.create',ch,o.origin||'https://'+host)),auth:b64(auth(o.flags,o.host)),device:'Pixel 9'}; },
    sign(ch,o={}){ const a=auth(o.flags,o.host), c=client(o.type||'webauthn.get',ch,o.origin||'https://'+host); return {id:this.id,client:b64(c),auth:b64(a),sig:b64(nodeCrypto.sign('sha256',Buffer.concat([a,sha(c)]),k.privateKey))}; }}; };
const ask=async()=>(await call({action:'passStart'})).challenge;

let r=await call({action:'signup',email:'ann@example.com',password:'green tractor 9'}); const ann=r.session; ok(r.ok,'Ann has an account with a password');
const P=phone(), R=phone(-257);
r=await call({action:'passAdd',session:ann,...P.add(await ask())}); ok(r.ok,'her phone is added (ES256)');
r=await call({action:'passAdd',session:ann,...R.add(await ask())}); ok(r.ok,'her Windows computer is added (RS256)');
r=await call({action:'passIn',...P.sign(await ask())}); ok(r.ok&&r.email==='ann@example.com'&&r.session,'fingerprint signs her in, without email or password');
r=await call({action:'ping',session:r.session}); ok(r.ok,'that session works');
r=await call({action:'passIn',...R.sign(await ask())}); ok(r.ok,'the computer signs her in too');
{ let bad=0; for(let i=0;i<60;i++){ const q=await call({action:'passIn',...P.sign(await ask())}); if(!q.ok) bad++; } ok(bad===0,'60 sign-ins in a row: every shape of signature is read right'); }
{ const c=await ask(), s=P.sign(c); r=await call({action:'passIn',...s}); const again=await call({action:'passIn',...s}); ok(r.ok&&!again.ok,'the same answer sent twice signs in once'); }
{ const s=P.sign(await ask()), a=Buffer.from(s.auth,'base64url'); a[36]^=1; r=await call({action:'passIn',...s,auth:b64(a)}); ok(!r.ok,'changed after signing: refused'); }
r=await call({action:'passIn',...P.sign(await ask(),{flags:1})}); ok(!r.ok,'no finger, face or PIN: refused');
r=await call({action:'passIn',...P.sign(await ask(),{origin:'https://kc-app.pages.dev.evil.example'})}); ok(!r.ok&&/may not use/.test(r.error),'a copy of KC on another address: refused');
r=await call({action:'passIn',...P.sign(await ask(),{origin:GIT})}); ok(!r.ok,'a key for one address does not open the other');
r=await call({action:'passIn',...P.sign('made-up.challenge')}); ok(!r.ok,'a question KC never asked: refused');
r=await call({action:'passIn',...P.sign(ann)}); ok(!r.ok,'a session is not a question');
r=await call({action:'passIn',...phone().sign(await ask())}); ok(!r.ok&&/isn't linked/.test(r.error),'an unknown phone gets a clear message');
{ const X=phone(); X.id=P.id; r=await call({action:'passIn',...X.sign(await ask())}); ok(!r.ok,"someone else's key with Ann's id: refused"); }
{ P.reset(); r=await call({action:'passIn',...P.sign(await ask())}); ok(!r.ok,'an old copy of the key (counter went back): refused'); }
{ P.reset(-1); r=await call({action:'passIn',...P.sign(await ask())}); ok(!r.ok,'a counter that suddenly says 0: refused'); }
{ const Z=phone(); r=await call({action:'passAdd',session:ann,...Z.add(await ask())}); let good=r.ok; for(let i=0;i<2;i++){ Z.reset(-1); r=await call({action:'passIn',...Z.sign(await ask())}); good=good&&r.ok; } r=await call({action:'passDrop',session:ann,id:Z.id}); ok(good&&r.ok,'phones that always say 0 (iPhone, Google) keep working'); }
r=await call({action:'passAdd',session:'x.y',...phone().add(await ask())}); ok(!r.ok,'adding a phone needs a session');
r=await call({action:'passAdd',session:ann,...phone().add(await ask(),{type:'webauthn.get'})}); ok(!r.ok,'the wrong kind of statement: refused');
r=await call({action:'passAdd',session:ann,...phone().add(await ask()),key:b64('rubbish')}); ok(!r.ok,'a key that is not a key: refused');
r=await call({action:'passList',session:ann}); ok(r.ok&&r.keys.length===2&&!JSON.stringify(r).includes(P.key),'her list shows both devices');
r=await call({action:'signup',email:'bob@example.com',password:'yellow kettle 4'}); const bob=r.session, bobCode=r.recovery;
r=await call({action:'passDrop',session:bob,id:R.id}); r=await call({action:'passIn',...R.sign(await ask())}); ok(r.ok,"Bob can't remove Ann's computer");
await call({action:'passDrop',session:ann,id:R.id}); r=await call({action:'passIn',...R.sign(await ask())}); ok(!r.ok,'removed by Ann: it no longer signs in');
{ const B=phone(); await call({action:'passAdd',session:bob,...B.add(await ask())}); await call({action:'resetPassword',email:'bob@example.com',code:bobCode,password:'purple window 8'}); r=await call({action:'passIn',...B.sign(await ask())}); ok(!r.ok,'a password reset also removes every fingerprint'); }
{ const C=phone(); const s=(await call({action:'signup',email:'cy@example.com',password:'orange ladder 2'})).session; await call({action:'passAdd',session:s,...C.add(await ask())}); await call({action:'deleteAccount',session:s}); r=await call({action:'passIn',...C.sign(await ask())}); ok(!r.ok,'a deleted account leaves no fingerprint behind'); }

/* GitHub, switched on by the owner */
r=await (await get('/')).json(); ok(r.logins&&r.logins.google===''&&r.logins.github===false,'at first no Google or GitHub button');
r=await call({action:'loginSetup',session:ann}); ok(!r.ok&&/Only the owner/.test(r.error),'a customer cannot open the setup');
r=await call({action:'signup',email:'owner@example.com',password:'long owner pass 77'}); const own=r.session;
r=await call({action:'loginSetup',session:own,origin:APP}); ok(r.ok&&!r.state&&!r.github,'the owner can look');
r=await call({action:'loginSetup',session:own,origin:APP,make:true}); ok(!r.ok&&/Confirm it's you/.test(r.error),'a change asks the owner who is there'); const proof=(await call({action:'ownerProof',session:own,password:'long owner pass 77'})).proof;
r=await call({action:'loginSetup',session:own,origin:APP,make:true,proof}); ok(r.ok&&!!r.state,'with the password: go'); const make=r.state;
const mails={v:[{email:'dee@example.com',primary:true,verified:true}]}; const seen=[];
globalThis.fetch=async(u,o={})=>{ u=String(u); seen.push(u); const J=(j,k=true)=>({ok:k,status:k?200:404,json:async()=>j});
  if(u.includes('/app-manifests/')) return u.includes('goodcode123')?J({client_id:'Iv1.abc',client_secret:'topsecret',html_url:'https://github.com/apps/kc'}):J({message:'Not Found'},false);
  if(u==='https://github.com/login/oauth/access_token'){ const b=JSON.parse(o.body); return J(b.client_secret==='topsecret'&&b.code==='usercode'?{access_token:'t1'}:{error:'bad_verification_code'}); }
  if(u==='https://api.github.com/user/emails') return o.headers.Authorization==='Bearer t1'?J(mails.v):J({},false);
  if(u==='https://api.github.com/user') return J({login:'dee',name:'Dee Example'});
  if(u.includes('tokeninfo')){ const [email,aud]=decodeURIComponent(u.split('id_token=')[1]).split('|'); return J({email,aud,email_verified:'true',exp:String(Math.floor(Date.now()/1000)+600)}); }
  throw new Error('unexpected '+u); };
const at=async p=>(await get(p)).headers.get('Location');
let L=await at('/auth/github/made?code=badcode0000&state='+make); ok(L===APP+'/#kcmade=no','GitHub said no: the owner is told');
L=await at('/auth/github/made?code=goodcode123&state='+make.slice(0,-2)+'xx'); ok(/#kcmade=no$/.test(L)&&!db.prepare("SELECT 1 FROM kc_state WHERE k='login-github'").get(),'nobody else can switch GitHub on');
L=await at('/auth/github/made?code=goodcode123&state='+make); ok(L===APP+'/#kcmade=github','one tap: GitHub is on');
ok(!/topsecret/.test(db.prepare("SELECT v FROM kc_state WHERE k='login-github'").get().v),'its secret is stored locked');
r=await (await get('/')).json(); ok(r.logins.github===true&&!JSON.stringify(r).includes('topsecret'),'the app hears the button is on, and no secret');
const mine='m'.repeat(40), h=kcSha('mine:'+mine);
L=await at('/auth/github?o='+encodeURIComponent(GIT)+'&h='+h); let U=new URL(L); ok(U.host==='github.com'&&U.searchParams.get('client_id')==='Iv1.abc'&&U.searchParams.get('redirect_uri')===ME+'/auth/github/done','the button leads to GitHub'); const st=U.searchParams.get('state');
L=await at('/auth/github?o=https://evil.example&h='+h); ok(L.startsWith(APP),'another site cannot use the button');
L=await at('/auth/github/done?code=usercode&state='+encodeURIComponent(st)); ok(L.startsWith(GIT+'/KC/#kcin='),'back to the same address of KC'); let tk=L.split('#kcin=')[1];
r=await call({action:'ticket',ticket:tk,mine:'someone else'}); ok(!r.ok,'a copied ticket is useless in another browser');
L=await at('/auth/github/done?code=usercode&state='+encodeURIComponent(st)); tk=L.split('#kcin=')[1];
r=await call({action:'ticket',ticket:tk,mine}); ok(r.ok&&r.email==='dee@example.com'&&r.name==='Dee Example','Dee is signed in with GitHub');
r=await call({action:'ticket',ticket:tk,mine}); ok(!r.ok,'a ticket works once');
r=await call({action:'signup',email:'dee@example.com',password:'silver spoon 12'}); ok(!r.ok&&/Sign in with GitHub/.test(r.error),'nobody can put a password on her account');
mails.v=[{email:'eve@example.com',primary:true,verified:false},{email:'1+eve@users.noreply.github.com',verified:true}]; L=await at('/auth/github/done?code=usercode&state='+encodeURIComponent(st)); ok(L.endsWith('#kcin=mail'),'an unverified email is never trusted');
L=await at('/auth/github/done?state='+encodeURIComponent(st)); ok(L.endsWith('#kcin=no'),'pressed Cancel at GitHub: back in KC');
L=await at('/auth/github/done?code=usercode&state='+encodeURIComponent(make)); ok(L.endsWith('#kcin=no'),'a setup note is not a sign-in note');
/* somebody took Fay's email first; she proves it with GitHub */
{ const F=phone(), s=(await call({action:'signup',email:'fay@example.com',password:'wooden boat 55'})).session; await call({action:'passAdd',session:s,...F.add(await ask())});
  await new Promise(z=>setTimeout(z,5)); mails.v=[{email:'fay@example.com',primary:true,verified:true}]; L=await at('/auth/github/done?code=usercode&state='+encodeURIComponent(st)); r=await call({action:'ticket',ticket:L.split('#kcin=')[1],mine}); ok(r.ok,'Fay proves the email is hers');
  const a=await call({action:'login',email:'fay@example.com',password:'wooden boat 55'}), b=await call({action:'passIn',...F.sign(await ask())}), c=await call({action:'ping',session:s}); ok(!a.ok&&!b.ok&&!c.ok,'the squatter loses the password, the fingerprint and the open session'); }
/* Google: the owner pastes the ID in KC */
r=await call({action:'loginSetup',session:own,proof,google:'my secret'}); ok(!r.ok&&/isn't a Google client ID/.test(r.error),'a wrong Google ID is refused');
r=await call({action:'loginSetup',session:own,proof,google:'123456789012-abcdef.apps.googleusercontent.com'}); ok(r.ok,'the Google ID is saved');
r=await (await get('/')).json(); ok(r.logins.google.startsWith('123456789012-'),'the Google button is on');
r=await call({action:'google',idToken:'gus@example.com|123456789012-abcdef.apps.googleusercontent.com'}); ok(r.ok&&r.email==='gus@example.com','Google signs in');
r=await call({action:'google',idToken:'gus@example.com|999999999999-other.apps.googleusercontent.com'}); ok(!r.ok,'a token made for another app is refused');
r=await call({action:'loginSetup',session:own,proof,off:'github'}); r=await (await get('/')).json(); ok(r.logins.github===false,'the owner can switch GitHub off again');
L=await at('/auth/github?o='+encodeURIComponent(APP)+'&h='+h); ok(L.endsWith('#kcin=off'),'an old button then says so');
console.log(fails?`\n${fails} FAILED`:'\nALL PASS'); process.exit(fails?1:0);
