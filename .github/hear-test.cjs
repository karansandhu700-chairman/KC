/* The speech detector (kc-hear.js): does it say the same as Silero's own version, and does it know a voice from noise?   Run: node .github/hear-test.cjs */
const fs=require('fs'), path=require('path'), ROOT=path.resolve(__dirname,'..'), H=require(ROOT+'/kc-hear.js'), R=16000; let bad=0, n=0;
const ok=(c,t,x)=>{ n++; if(!c) bad++; console.log((c?'PASS ':'FAIL ')+t+(c?'':'  '+JSON.stringify(x))); };
const b=fs.readFileSync(ROOT+'/vendor/silero/vad.bin'), W=H.weights(b.buffer.slice(b.byteOffset,b.byteOffset+b.length)), v=fs.readFileSync(__dirname+'/sound/voice.wav'), voice=Float32Array.from({length:(v.length-44)>>1},(_,i)=>v.readInt16LE(44+i*2)/32768), gold=JSON.parse(fs.readFileSync(__dirname+'/sound/voice.json'));
const run=(x,rate=R,step=1600)=>{ const m=new H.Speech(W), o=[]; for(let i=0;i<x.length;i+=step) o.push(...m.push(x.slice(i,i+step),rate)); return o; }, max=(a,c)=>Math.max(...a.map((p,i)=>Math.abs(p-(c[i]??p))));
{ const m=new H.Speech(W), p=gold.map((_,i)=>m.frame(voice.slice(i*512,i*512+512))); ok(max(p,gold)<.12&&p.every((x,i)=>x>.5===gold[i]>.5),'the same answer as Silero\'s own version, for every 32 ms',max(p,gold)); }
for(const r of [44100,48000]){ const k=r/R, up=Float32Array.from({length:Math.floor(voice.length*k)-2},(_,i)=>{ const p=i/k, j=Math.floor(p); return voice[j]+((voice[j+1]||0)-voice[j])*(p-j); }), o=run(up,r,4410), s=o.filter(p=>p>.5).length, g=gold.filter(p=>p>.5).length; ok(Math.abs(s-g)<=3,'a microphone at '+r+' a second works too',[s,g]); }
let seed=5; const rnd=()=>{ seed=(seed*1103515245+12345)&0x7fffffff; return seed/0x7fffffff*2-1; }, lev=(x,r)=>{ const k=r/Math.sqrt(x.reduce((a,q)=>a+q*q,0)/x.length); return x.map(q=>q*k); };
const noise={ silence:n=>new Float32Array(n), fan:n=>{ let l=0; return lev(Float32Array.from({length:n},()=>l=l*.97+rnd()*.03),.02); },
 typing:n=>{ const x=new Float32Array(n); for(let i=0;i<n;i+=Math.floor(R*(.12+.12*Math.abs(rnd())))) for(let k=0;k<400&&i+k<n;k++) x[i+k]+=rnd()*Math.exp(-k/60); return lev(x,.02); },
 dishes:n=>{ const x=new Float32Array(n); for(let i=3000;i<n;i+=Math.floor(R*(.7+.5*Math.abs(rnd())))){ const f=1800+1500*Math.abs(rnd()); for(let k=0;k<4000&&i+k<n;k++) x[i+k]+=Math.sin(6.283*f*k/R)*Math.exp(-k/900); } return lev(x,.02); },
 music:n=>lev(Float32Array.from({length:n},(_,i)=>{ const t=i/R, c=[[262,330,392],[220,262,330],[175,220,262],[196,247,294]][Math.floor(t)%4]; return c.reduce((a,f)=>a+Math.sin(6.283*f*t)+.4*Math.sin(12.566*f*t),0)*Math.exp(-(t*2%1)*3); }),.02) };
const turn=x=>{ const T=new H.Turn(), p=run(x); for(let i=0;i<p.length;i++) if(T.add(p[i])) return {t:(i+1)*.032,spoke:T.spoke}; return {t:0,spoke:T.spoke}; };
const mix=(name,parts)=>{ const N=Math.round(R*(parts.reduce((a,p)=>a+(typeof p==='number'?p:p.length/R),0)+5)), x=noise[name](N); let at=0; for(const p of parts){ if(typeof p==='number'){ at+=Math.round(p*R); continue; } for(let i=0;i<p.length;i++) x[at+i]+=p[i]; at+=p.length; } return {x,end:at/R}; };
for(const k of Object.keys(noise)){ const {x,end}=mix(k,[1,lev(voice,.06)]), r=turn(x); ok(r.spoke&&r.t>end-.1&&r.t<end+2.6,k+': the turn ends soon after the last word',[r,end]); const q=turn(noise[k](14*R)); ok(!q.spoke&&q.t>=12&&q.t<13,k+' alone is not a person',q); }
{ const {x,end}=mix('fan',[1,lev(voice,.06),1,lev(voice,.06)]), r=turn(x); ok(r.t>end-.1,'a second to think in the middle does not end the turn',[r,end]); }
{ const r=turn(mix('silence',[1,lev(voice,.004)]).x); ok(r.spoke,'a very quiet voice is heard',r); }
let no=0; try{ H.weights(new ArrayBuffer(300000)); }catch(_){ no=1; } ok(no,'a damaged file is refused');
console.log(`${n-bad} of ${n} passed`); process.exit(bad?1:0);
