/* The sky behind the sign-in screen: soap bubbles with things KC can make, drawn on one canvas. It is loaded after the words and
   the buttons are there, so nobody waits for it. It stands still for people who asked for less motion, and stops when it is covered. */
(function(){
"use strict";
if(window.kcSky) return;
const TAU=Math.PI*2, still=()=>{ try{ return matchMedia("(prefers-reduced-motion: reduce)").matches||!!window.KC_BATTERY; }catch(_){ return false; } };
/* a soft stroke: the same line again and again, each time thinner. iPhones have no blur on a canvas. */
const line=(x,w,a,b,go)=>{ const n=b?7:1; for(let i=0;i<n;i++){ x.globalAlpha=b?a/n*1.5:a; x.lineWidth=b?w*.3+(w*.7+b*2)*(1-i/n):w; go(); } };
const mk=(w,h)=>{ const c=document.createElement("canvas"); c.width=w; c.height=h||w; return c; }, ease=t=>1-Math.pow(1-t,3);
let sheet=null, sheetAsked=false;
/* ---------- one bubble, painted once and then only stamped ---------- */
const N=256, R=N/2-6;
function glass(x,light){ /* the film of the bubble: colours at the rim, a window of light at the top left */
  const c=N/2; let g=x.createRadialGradient(c,c,R*.62,c,c,R); g.addColorStop(0,"rgba(255,255,255,0)"); g.addColorStop(.72,"rgba(255,255,255,.05)"); g.addColorStop(1,light?"rgba(255,255,255,.55)":"rgba(255,255,255,.3)");
  x.fillStyle=g; x.beginPath(); x.arc(c,c,R,0,TAU); x.fill();
  const film=(w,a,b)=>{ x.save(); let s="#fff"; if(x.createConicGradient){ s=x.createConicGradient(-2.2,c,c); [["#ffffff",0],["#a9f0ff",.09],["#b9a4ff",.2],["#ff9fd6",.32],["#ffd98a",.44],["#c8ffb8",.55],["#9fe6ff",.66],["#c9a2ff",.78],["#ffb1c9",.9],["#ffffff",1]].forEach(k=>s.addColorStop(k[1],k[0])); }
    x.strokeStyle=s; line(x,w,a,b,()=>{ x.beginPath(); x.arc(c,c,R-w/2,0,TAU); x.stroke(); }); x.restore(); };
  film(16,.4,4); film(5,.85); film(1.6,1);
  x.save(); x.lineCap="round"; x.strokeStyle="#fff"; const arc=(w,a,f,z,r)=>line(x,w,a,1.6,()=>{ x.beginPath(); x.arc(c,c,R*r,f,z); x.stroke(); }); arc(9,.92,3.55,4.3,.8); arc(6,.92,4.5,4.62,.8); arc(5,.45,.45,1.15,.86); x.restore();
}
function sprite(k,light){ const v=mk(N), x=v.getContext("2d"), c=N/2;
  if(k>=0&&sheet){ x.save(); x.beginPath(); x.arc(c,c,R-1,0,TAU); x.clip(); x.drawImage(sheet,(k%4)*192,(k>>2)*192,192,192,c-R,c-R,R*2,R*2);
    const g=x.createRadialGradient(c-R*.25,c-R*.3,R*.3,c,c,R); g.addColorStop(0,"rgba(255,255,255,.1)"); g.addColorStop(.7,"rgba(90,20,30,0)"); g.addColorStop(1,"rgba(90,20,40,.42)"); x.fillStyle=g; x.fillRect(0,0,N,N); x.restore(); }
  else{ const g=x.createRadialGradient(c,c-R*.2,R*.2,c,c,R); g.addColorStop(0,"rgba(255,255,255,.02)"); g.addColorStop(1,light?"rgba(255,120,120,.16)":"rgba(255,190,150,.12)"); x.fillStyle=g; x.beginPath(); x.arc(c,c,R,0,TAU); x.fill(); }
  glass(x,light); return v; }
/* the same bubble out of focus: shrunk step by step and stretched again, which is a blur on every phone */
function haze(s){ let c=mk(N*1.5); c.getContext("2d").drawImage(s,N*.25,N*.25); for(let k=c.width/2;k>=20;k/=2){ const d=mk(k); d.getContext("2d").drawImage(c,0,0,k,k); c=d; } for(let k=c.width*2;k<=192;k*=2){ const d=mk(k), x=d.getContext("2d"); x.imageSmoothingEnabled=true; x.imageSmoothingQuality="high"; const o=k/c.width*.25; [[-o,-o],[o,-o],[-o,o],[o,o]].forEach((q,i)=>{ x.globalAlpha=1/(i+1); x.drawImage(c,q[0],q[1],k,k); }); c=d; } return c; }
/* the big one that opens the screen: only its rim */
function ring(){ const n=1100, v=mk(n), x=v.getContext("2d"), c=n/2, r=c-30; const film=(w,a,b)=>{ x.save(); let s="#fff"; if(x.createConicGradient){ s=x.createConicGradient(-2.7,c,c); [["rgba(255,255,255,.1)",0],["#fff",.12],["#ffe9a8",.2],["#b8ffcf",.27],["#9fd8ff",.34],["#d9a8ff",.42],["#ffb0d0",.5],["rgba(255,255,255,.35)",.6],["rgba(255,255,255,.12)",.8],["rgba(255,255,255,.1)",1]].forEach(k=>s.addColorStop(k[1],k[0])); } x.strokeStyle=s; line(x,w,a,b,()=>{ x.beginPath(); x.arc(c,c,r,0,TAU); x.stroke(); }); x.restore(); };
  film(40,.8,12); film(14,1,3); film(2.5,.9); return v; }

window.kcSky=function(host,o){
  o=o||{}; const cv=document.createElement("canvas"), soft=document.createElement("canvas"), x=cv.getContext("2d"), sx=soft.getContext("2d"); cv.className="g-cv"; soft.className="g-soft"; host.append(cv,soft);
  let W=0,H=0,D=1, B=[], P=[], S={}, F=null, keep=[], big=null, raf=0, last=0, t=0, off=false, light=!!o.light, open=o.intro?null:1, quiet=false, centre={x:0,y:0,r:0};
  let sx0=1, sy0=.92; const calm=still(), pics=Array.from({length:16},(_,i)=>i);
  /* One bubble at a time, with a pause for the finger in between: painting all of them at once froze a slow phone for more than a second.
     Until its picture is painted, a bubble is a plain one (or keeps the look it had). */
  let todo=[], tick=0;
  const one=k=>{ S[k]=sprite(k,light); if(open!==1&&F) F[k]=haze(S[k]); }, pump=()=>{ tick=0; if(off||!todo.length) return; one(todo.shift()); if(!todo.length){ if(calm||quiet) draw(); } else tick=setTimeout(pump,24); };
  const paint=()=>{ if(open!==1&&!F) F={}; one(-1); todo=sheet?[...new Set(B.map(b=>b.k).concat(pics))].filter(k=>k>=0):[]; if(todo.length&&!tick) tick=setTimeout(pump,24); };
  if(!sheetAsked){ sheetAsked=true; const im=new Image(); im.onload=()=>{ sheet=im; document.dispatchEvent(new Event("kc-sky-pics")); }; im.src=(o.base||"")+"art/bubbles.webp?v=1"; }
  const got=()=>{ paint(); if(calm) draw(); }; document.addEventListener("kc-sky-pics",got);
  /* small ones gather around the word in the middle, big ones rise at the sides */
  const born=(b,i,first)=>{ const wide=W>760, near=i%5<3; b.near=near; b.k=i%6===4?-1:pics[(i*7+(first?0:Math.floor(Math.random()*16)))%16]; b.ph=Math.random()*TAU; b.a=0;
    if(near){ b.r=(b.k<0?6:11)+Math.random()*(i%3?9:16)*(wide?1.45:1); b.an=Math.random()*TAU; b.d=centre.r+b.r+10+Math.random()*Math.min(W,H)*(wide?.26:.21); b.x=centre.x+Math.cos(b.an)*b.d*sx0; b.y=centre.y+Math.sin(b.an)*b.d*sy0; b.vx=b.vy=0; }
    else{ b.r=(wide?30:20)+Math.random()*(wide?44:26); b.x=(i%2?1:0)*W+(i%2?-1:1)*Math.random()*W*(wide?.3:.24); b.y=first?Math.random()*H:H+b.r*1.4; b.vx=0; b.vy=-(8+Math.random()*12); }
    return b; };
  function size(){ const r=host.getBoundingClientRect(); if(!r.width) return; W=r.width; H=r.height; D=Math.min(2,devicePixelRatio||1, Math.sqrt(3.2e6/(W*H))); D=Math.max(1,D); cv.width=Math.round(W*D); cv.height=Math.round(H*D); soft.width=Math.round(W/3); soft.height=Math.round(H/3);
    const at=o.centre&&o.centre(); centre={x:at?at.x:W/2,y:at?at.y:H*.5,r:at?at.r:40}; keep=o.keep?o.keep():[]; { const h=host.getBoundingClientRect(); keep=keep.map(k=>({l:k.left-h.left,t:k.top-h.top,r:k.right-h.left,b:k.bottom-h.top})); } sx0=W>760?1.9:1; sy0=W>760?.62:.92; const n=W>760?44:H<620?20:28; B=Array.from({length:n},(_,i)=>born({},i,true)); if(calm) B.forEach(b=>b.a=1); }
  function step(dt){ t+=dt;
    for(let i=0;i<B.length;i++){ const b=B[i]; b.a=Math.min(1,b.a+dt*1.6);
      if(b.near){ b.an+=dt*(.05+.9/(b.d+30))*(i%2?1:-1)*.6; const d=b.d+Math.sin(t*.6+b.ph)*5, tx=centre.x+Math.cos(b.an)*d*sx0, ty=centre.y+Math.sin(b.an)*d*sy0; b.vx+=(tx-b.x)*dt*1.4; b.vy+=(ty-b.y)*dt*1.4; b.vx*=1-Math.min(.9,dt*1.8); b.vy*=1-Math.min(.9,dt*1.8); }
      else{ b.vx+=(Math.sin(t*.5+b.ph)*5-b.vx)*dt; if(b.y<-b.r*1.5) born(b,i); }
      for(let j=i+1;j<B.length;j++){ const c=B[j], dx=c.x-b.x, dy=c.y-b.y, m=(b.r+c.r)*.93, q=dx*dx+dy*dy; if(q<m*m&&q>.01){ const l=Math.sqrt(q), p=(m-l)/l*dt*3; b.x-=dx*p*.5; b.y-=dy*p*.5; c.x+=dx*p*.5; c.y+=dy*p*.5; } }
      b.x+=b.vx*dt; b.y+=b.vy*dt; }
    P=P.filter(p=>(p.l-=dt)>0); P.forEach(p=>{ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=60*dt; }); }
  /* where words and buttons are, a bubble fades and is nudged away */
  function hush(b){ let a=1; for(const k of keep){ const nx=Math.max(k.l,Math.min(b.x,k.r)), ny=Math.max(k.t,Math.min(b.y,k.b)), g=Math.hypot(b.x-nx,b.y-ny); if(g<b.r) a=Math.min(a,.16+.84*Math.max(0,g/b.r-.35)/.65); } return b.h=b.h===undefined?a:b.h+(a-b.h)*.12; }
  function stamp(c,k,S){ c.setTransform(k,0,0,k,0,0); c.clearRect(0,0,W,H);
    for(const b of B){ const w=1+Math.sin(t*2.1+b.ph)*.018, d=b.r*2*N/(2*R)*(S===F?1.5:1); c.globalAlpha=Math.min(1,b.a)*(open===1||c===x?hush(b):1); const p=S[b.k]||S[-1]; if(p) c.drawImage(p,b.x-d*w/2,b.y-d/w/2,d*w,d/w); }
    c.globalAlpha=1; }
  function draw(){ stamp(x,D,S);
    for(const p of P){ x.globalAlpha=Math.min(1,p.l*2.2); if(p.ring){ x.strokeStyle="#fff"; x.lineWidth=1.4; x.beginPath(); x.arc(p.x,p.y,p.ring+(1-p.l/.5)*16,0,TAU); x.stroke(); }else{ x.fillStyle=p.c; x.beginPath(); x.arc(p.x,p.y,p.s,0,TAU); x.fill(); } } x.globalAlpha=1;
    if(open!==1){ F=F||{}; stamp(sx,soft.width/W,F[-1]?F:S);
      const p=open===null?0:open;
      if(open===null){ cv.style.opacity="0"; }
      else{ const far=Math.hypot(W,H)*.62, r=far+(centre.r-far)*ease(p); cv.style.opacity="1"; soft.style.opacity="1"; soft.style.clipPath=soft.style.webkitClipPath=`circle(${r.toFixed(1)}px at ${centre.x}px ${centre.y}px)`; big=big||ring(); const d=r*2*1100/1040; x.globalAlpha=1-Math.max(0,p-.9)*10; x.drawImage(big,centre.x-d/2,centre.y-d/2,d,d); x.globalAlpha=1; } }
  }
  function loop(n){ raf=0; if(off||!host.isConnected) return stop(); const dt=Math.min(.05,(n-(last||n))/1000); last=n; step(dt); if(open!==null&&open<1){ open=Math.min(1,open+dt/1.15); if(open===1){ soft.style.display="none"; F=null; } } draw(); if(!quiet||open!==1) raf=requestAnimationFrame(loop); }
  const go=()=>{ if(!raf&&!off&&!calm){ last=0; raf=requestAnimationFrame(loop); } }, stop=()=>{ if(raf) cancelAnimationFrame(raf); raf=0; };
  const tap=e=>{ const r=cv.getBoundingClientRect(), px=e.clientX-r.left, py=e.clientY-r.top; if(open!==1||calm) return; let hit=-1, d=1e9; B.forEach((b,i)=>{ const l=Math.hypot(b.x-px,b.y-py); if(l<b.r+8&&l<d){ d=l; hit=i; } }); if(hit<0) return;
    const b=B[hit]; P.push({x:b.x,y:b.y,vx:0,vy:-60,l:.5,ring:b.r}); for(let i=0;i<14;i++){ const a=i/14*TAU+Math.random()*.3, v=40+Math.random()*90; P.push({x:b.x+Math.cos(a)*b.r,y:b.y+Math.sin(a)*b.r,vx:Math.cos(a)*v,vy:Math.sin(a)*v-20,l:.35+Math.random()*.35,s:1+Math.random()*2.2,c:["#fff","#ffe2b8","#ffc6de","#c9efff"][i%4]}); }
    born(b,hit); b.a=0; try{ navigator.vibrate&&navigator.vibrate(8); }catch(_){} go(); };
  cv.addEventListener("pointerdown",tap);
  const grow=()=>{ size(); if(calm) draw(); }, ro=window.ResizeObserver?new ResizeObserver(()=>{ const r=host.getBoundingClientRect(); if(Math.abs(r.width-W)>1||Math.abs(r.height-H)>140) grow(); }):null; if(ro) ro.observe(host);
  paint(); size(); if(calm||open===1){ open=1; soft.style.display="none"; cv.style.opacity="1"; } draw(); go();
  const api={ centre:()=>centre, open(){ if(open===null){ open=0; go(); } }, light(v){ light=v; paint(); if(calm||quiet) draw(); }, quiet(v){ quiet=v; if(!v) go(); }, again:grow, end(){ off=true; stop(); clearTimeout(tick); if(ro) ro.disconnect(); document.removeEventListener("kc-sky-pics",got); cv.remove(); soft.remove(); }, get running(){ return !!raf; } };
  return api;
};
})();
