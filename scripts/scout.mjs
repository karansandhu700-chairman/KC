/* KC's scout: once a week it looks at what is new on the web and turns it into something people can use in KC.
     letters   Google Fonts: what is climbing right now and what was added this year
     colours   the next colours from KC's own list, so every week looks different
     browser   what every current browser can do since a short while (the "web-features" list behind Baseline)
     code      the current versions of the libraries people ask for, each with an address that was opened and answered
   Nothing is passed on untested. Every letter is compared with ordinary letters (a font nobody can read is dropped), and every
   new style is laid out on a sample website in a real browser, on a phone and on a computer: no broken words, nothing sideways,
   no headline that fills the screen. Only what passes goes into fresh.json, which KC reads (kc-fresh.js) through its own server.
   No AI, no key, no cost.
     node scripts/scout.mjs fresh.json            reads the old file, writes the new one
     SHOTS=dir   also saves a picture of every new style        FORCE=1   makes new styles although this week has some already
     COUNT=9     so many new styles (for the first file) */
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."), require=createRequire(import.meta.url), { chromium }=require("playwright");
const OUT=path.resolve(process.argv[2]||"fresh.json"), SHOTS=process.env.SHOTS||"", DAY=864e5, now=new Date(process.env.NOW||Date.now()), today=now.toISOString().slice(0,10), week=Math.floor((now/DAY+3)/7);
const NEW_PER_WEEK=+process.env.COUNT||3, KEEP_STYLES=12, KEEP_WEEKS=10;
const old=(()=>{ try{ return JSON.parse(fs.readFileSync(OUT,"utf8")); }catch(_){ return {}; } })();
const feed={v:1,made:today,week,styles:old.styles||[],web:old.web||[],libs:old.libs||[],used:old.used||[],log:old.log||[]};
const notes=[], note=t=>{ notes.push(t); console.log(t); };
async function get(url,how="json"){ let err; for(let i=0;i<3;i++){ try{ const r=await fetch(url,{signal:AbortSignal.timeout(45000),headers:{"User-Agent":"kc-scout"}}); if(!r.ok) throw new Error(r.status+" "+url); return how==="json"?await r.json():how==="ok"?true:await r.text(); }catch(e){ err=e; await new Promise(d=>setTimeout(d,1500*(i+1))); } } throw err; }

/* ---------- colours: KC's own names, [hue, strength] ---------- */
const COLOURS={Moss:[96,34],Fern:[140,40],Jade:[162,60],Lagoon:[186,62],Ocean:[204,72],Cobalt:[222,78],Indigo:[242,52],Iris:[258,50],Grape:[280,44],Orchid:[304,46],Raspberry:[332,66],Rosewood:[346,48],Cherry:[356,70],Brick:[10,62],Paprika:[16,78],Rust:[20,64],Apricot:[28,84],Honey:[40,76],Mustard:[46,70],Olive:[66,40],Cocoa:[22,34],Slate:[214,18],Ink:[230,26],Stone:[36,8]};
/* these are fine for a line or a button, but a whole wall of them looks like mud: not for the designs with large blocks of colour */
const SMALL=["Honey","Mustard","Olive","Cocoa","Stone","Apricot","Rust"], WALL=["market","pulse"];
/* ---------- which letters suit which of KC's designs ---------- */
const SUITS={"Serif":["journal","heritage"],"Sans Serif":["market","mosaic","pulse"],"Display":["pulse","market"]}, HEAVY={journal:500,heritage:500,market:800,mosaic:700,pulse:800}, MOVE=["drift","open","zoom"], WORD={journal:"Journal",heritage:"Heritage",market:"Market",mosaic:"Mosaic",pulse:"Pulse"};
const PLAIN=["Inter","Source Serif 4","Barlow Condensed","Nunito","Playfair Display","Archivo Black","DM Serif Display","Libre Caslon Text"], READS={"Serif":.7,"Sans Serif":.8,"Display":.82};
/* a company's own letters make a customer's shop look like that company */
const BRANDS=/google|tik ?tok|meta\b|samsung|\bibm\b|adobe|microsoft|spotify|netflix|xmind|reddit|uber|airbnb|github/i, WORN=["Inter","Roboto","Open Sans","Lato","Montserrat","Poppins","Arimo","Oswald"];
const link=(n,w)=>`https://fonts.googleapis.com/css2?family=${n.replace(/ /g,"+")}:wght@${w}&display=swap`;
const weights=f=>Object.keys(f.fonts).filter(k=>/^\d+$/.test(k)).map(Number).sort((a,b)=>a-b);
const near=(l,w)=>l.reduce((a,b)=>Math.abs(b-w)<Math.abs(a-w)?b:a);
/* does the font hold the signs a price or a name needs? */
async function holds(name,signs){ try{ const t=await get("https://fonts.google.com/metadata/fonts/"+encodeURIComponent(name),"text"), c=JSON.parse(t.replace(/^\)\]\}'/,"")).coverage||{}, R=Object.values(c).join(",").split(",").map(x=>x.split("-").map(Number)); return [...signs].every(s=>{ const p=s.codePointAt(0); return R.some(([a,b])=>p>=a&&p<=(b||a)); }); }catch(_){ return false; } }

/* In the browser: every letter is cut to its own box and laid over the same letter of a few ordinary fonts. */
function likeness({PLAIN,names}){ return (async()=>{ const L=[..."abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&?"], N=28, S=220;
  await Promise.all([...PLAIN,...names].map(f=>document.fonts.load(`100px "${f}"`,"Aa1").catch(()=>0)));
  const cv=document.createElement("canvas"), c2=document.createElement("canvas"); cv.width=cv.height=S; c2.width=c2.height=N; const g=cv.getContext("2d",{willReadFrequently:true}), h=c2.getContext("2d",{willReadFrequently:true});
  const draw=(f,ch)=>{ g.fillStyle="#fff"; g.fillRect(0,0,S,S); g.fillStyle="#000"; g.font=`100px "${f}"`; g.fillText(ch,50,150); const d=g.getImageData(0,0,S,S).data; let a=S,b=0,c=S,e=0; for(let y=0;y<S;y++) for(let x=0;x<S;x++) if(d[(y*S+x)*4]<128){ a=Math.min(a,x); b=Math.max(b,x); c=Math.min(c,y); e=Math.max(e,y); }
    if(b<=a) return null; h.fillStyle="#fff"; h.fillRect(0,0,N,N); h.imageSmoothingQuality="high"; h.drawImage(cv,a,c,b-a+1,e-c+1,0,0,N,N); const p=h.getImageData(0,0,N,N).data, o=[]; for(let i=0;i<N*N;i++) o.push(1-p[i*4]/255); return o; };
  const plain=PLAIN.map(f=>L.map(c=>draw(f,c))), same=(a,b)=>{ let i=0,u=0; for(let k=0;k<a.length;k++){ i+=Math.min(a[k],b[k]); u+=Math.max(a[k],b[k]); } return i/u; };
  return Object.fromEntries(names.map(f=>[f,[...document.fonts].some(x=>x.family.replace(/"/g,"")===f&&x.status==="loaded")?L.map((c,i)=>{ const d=draw(f,c); return d?Math.max(...plain.map(r=>r[i]?same(d,r[i]):0)):0; }).reduce((a,b)=>a+b)/L.length:0])); })(); }

/* The sample website every new style must fit: an invented shop with short and long words, prices and photos. */
const SHOP={kind:"ceramics shop",brand:"Riverside Ceramics",eyebrow:"Studio and shop",headline:"Handmade tableware for your neighbourhood",lead:"Plates, bowls and mugs, thrown and glazed in our own studio.",cta:"Visit the shop",offerTitle:"From the kiln",offers:[["Breakfast bowl","Holds soup, fruit or porridge.","€24"],["Dinner plate","Wide rim, matt glaze.","€32"],["Espresso cup","Small and heavy.","€16"],["Serving platter","For the middle of the table.","€58"]].map(([title,text,price])=>({title,text,price})),storyTitle:"Two wheels and one kiln",story:"We throw every piece by hand and fire it twice, so it lasts for years of daily use.",reasons:["Dishwasher safe","Made in small batches","Repairs for free"],contactTitle:"Come and see us",email:"hello@riverside.example",address:"4 Mill Lane",hours:"Tuesday to Saturday, 10 to 18"};
function lay({style,shop}){ const S=window.kcSiteStarter, K=window.kcSiteLooks, said=JSON.stringify(shop), c=S.clean(shop,said,said);
  const pic=(h,w,t)=>{ const v=document.createElement("canvas"); v.width=w; v.height=t; const g=v.getContext("2d"), a=g.createLinearGradient(0,0,w,t); a.addColorStop(0,`hsl(${h} 32% 72%)`); a.addColorStop(1,`hsl(${h+30} 30% 38%)`); g.fillStyle=a; g.fillRect(0,0,w,t); g.fillStyle=`hsl(${h+10} 24% 88%)`; g.beginPath(); g.ellipse(w*.5,t*.62,w*.27,t*.2,0,0,7); g.fill(); g.fillStyle=`hsl(${h+10} 22% 60%)`; g.beginPath(); g.ellipse(w*.5,t*.54,w*.27,t*.08,0,0,7); g.fill(); return v.toDataURL("image/jpeg",.8); };
  const h=style.hue[0], P=[0,18,36,54,72,90].map((d,i)=>pic((h+d)%360,i?640:1100,i%2?760:700)); c.offers.forEach((o,i)=>{ o.pic=P[i+1]; }); c.pics={logo:"",hero:P[0],story:P[5],gallery:[P[2],P[4],P[1]],dim:[],all:P};
  const F=K.page(c,style.look,style.hue,style.mode,{font:style.font,move:style.move}); return F["index.html"].replace('<link rel="stylesheet" href="style.css">',()=>"<style>"+F["style.css"]+"</style>").replace('<script src="app.js"></'+'script>',()=>"<script>"+F["app.js"]+"</"+"script>"); }
/* What is wrong with this page at this width? Empty = nothing. */
function faults(fonts){ const bad=[], W=innerWidth, H=innerHeight, wide=document.documentElement.scrollWidth; if(wide>W+1) bad.push("slides sideways ("+wide+" of "+W+")");
  for(const f of fonts) if(![...document.fonts].some(x=>x.family.replace(/"/g,"")===f&&x.status==="loaded")) bad.push("letters did not load: "+f);
  document.querySelectorAll(".display,h3,.brand,.price,.btn").forEach(e=>{ if(!e.getClientRects().length) return; const w=document.createTreeWalker(e,NodeFilter.SHOW_TEXT); let n; while(n=w.nextNode()) for(const m of n.data.matchAll(/[^\s-]+/g)){ const r=document.createRange(); r.setStart(n,m.index); r.setEnd(n,m.index+m[0].length); const L=new Set([...r.getClientRects()].map(b=>Math.round(b.top))); if(L.size>1) bad.push("word broken in two: "+m[0]); } });
  const h=document.querySelector("h1"), r=h.getBoundingClientRect(); if(r.height>H*(W<600?.52:.66)) bad.push("headline fills the screen ("+Math.round(r.height/H*100)+"%)"); return bad; }

/* ---------- 1. letters and colours: new styles ---------- */
async function styles(browser){
  if(!process.env.FORCE&&feed.styles.some(s=>s.week===week)){ note("This week's styles are there already."); return; }
  const all=(await get("https://fonts.google.com/metadata/fonts")).familyMetadataList, pg=await browser.newPage();
  await pg.setContent("<!doctype html><title>scout</title>"); for(const f of ["kc-site-starter.js","kc-site-looks.js","kc-site-trends.js"]) await pg.addScriptTag({path:path.join(ROOT,f)});
  const mine=new Set(await pg.evaluate(()=>Object.values(window.kcSiteLooks.LATIN).flatMap(f=>[f[0],f[2]])));
  const latin=all.filter(f=>SUITS[f.category]&&f.subsets.includes("latin-ext")&&!f.isNoto&&!f.isBrandFont&&f.isOpenSource!==false&&!BRANDS.test(f.family)&&/^[A-Za-z][A-Za-z0-9 ]{1,40}$/.test(f.family)&&!f.primaryScript);
  /* newcomers of the last half year first, then what climbs fastest */
  const age=f=>(now-new Date(f.dateAdded))/DAY, rank=f=>f.trending+Math.min(f.popularity,1500)*.25-(age(f)<200?500:0);
  const cand=latin.filter(f=>!mine.has(f.family)&&!feed.used.includes(f.family)).sort((a,b)=>rank(a)-rank(b)).slice(0,70);
  await pg.evaluate(u=>Promise.all(u.map(h=>new Promise(d=>{ const l=document.createElement("link"); l.rel="stylesheet"; l.href=h; l.onload=l.onerror=d; document.head.appendChild(l); }))),[...PLAIN,...cand.map(f=>f.family)].map(n=>`https://fonts.googleapis.com/css2?family=${n.replace(/ /g,"+")}&display=block`));
  const like=await pg.evaluate(likeness,{PLAIN,names:cand.map(f=>f.family)}), good=cand.filter(f=>like[f.family]>=READS[f.category]);
  note(`${cand.length} rising and new fonts looked at, ${good.length} can be read easily.`);
  const texts0=latin.filter(f=>f.category==="Sans Serif"&&f.popularity<=260&&!WORN.includes(f.family)&&[400,500,600].every(w=>weights(f).includes(w))&&!/condensed|narrow|mono|semi/i.test(f.family)).sort((a,b)=>a.trending-b.trending).slice(0,30);
  /* text must read like text: ordinary letters, neither squeezed nor stretched, with the signs of every price */
  const calm=await pg.evaluate(async names=>{ await Promise.all(names.map(n=>new Promise(d=>{ const l=document.createElement("link"); l.rel="stylesheet"; l.href=`https://fonts.googleapis.com/css2?family=${n.replace(/ /g,"+")}&display=block`; l.onload=l.onerror=d; document.head.appendChild(l); }))); const g=document.createElement("canvas").getContext("2d"), o={}; for(const n of names){ await document.fonts.load(`100px "${n}"`,"Aa"); g.font=`100px "${n}"`; const s="The quick brown fox jumps over the lazy dog and rests"; o[n]=g.measureText(s).width/100/s.length; } return o; },texts0.map(f=>f.family)), plain=await pg.evaluate(likeness,{PLAIN,names:texts0.map(f=>f.family)}), signs=await Promise.all(texts0.map(f=>holds(f.family,"€£$₹éüñçşłő")));
  const texts=texts0.filter((f,i)=>calm[f.family]>=.445&&calm[f.family]<=.53&&plain[f.family]>=.83&&signs[i]); note(`${texts.length} of ${texts0.length} popular fonts are good for reading text.`); if(!texts.length) throw new Error("no text font");
  const names=Object.keys(COLOURS), made=[], taken=new Set(feed.styles.map(s=>s.name)), looks=["journal","market","mosaic","heritage","pulse"]; let k=week*3, view=await browser.newPage();
  const done=new Set();
  for(const f of good){ if(made.length>=NEW_PER_WEEK) break;
    const W=weights(f), self=f.category==="Sans Serif"&&like[f.family]>=.83&&[400,600].every(w=>W.includes(w))&&(calm[f.family]||.5)<=.55&&await holds(f.family,"€£$₹"), text=self?f:texts[(week+made.length*5)%texts.length];
    if(!await holds(f.family,"€£$éüñçşłő")||!text||!await holds(text.family,"€£$₹éüñçşłő")){ note(`  ${f.family}${text&&!self?" with "+text.family:""}: letters for prices or names are missing`); continue; }
    if(done.size>=5) done.clear();
    for(const look of SUITS[f.category].filter(l=>!done.has(l)).sort((a,b)=>(looks.indexOf(a)-week%5+5)%5-(looks.indexOf(b)-week%5+5)%5)){
      let c=names[(k*7)%names.length]; for(let i=0;i<names.length&&(taken.has(c+" "+WORD[look])||WALL.includes(look)&&SMALL.includes(c));i++) c=names[(++k*7)%names.length];
      const w=near(W,HEAVY[look]); if(HEAVY[look]>=700&&w<600) continue;   /* thin letters on a poster */
      const tw=weights(text), style={id:(c+"-"+look+"-"+week).toLowerCase(),name:c+" "+WORD[look],look,hue:COLOURS[c],mode:"",font:[f.family,String(w),text.family,tw.includes(500)?"400;500;600":"400;600",f.category==="Serif"?"serif":"sans"],move:MOVE[(week+made.length)%MOVE.length],since:today,week};
      try{ await get(link(style.font[0],style.font[1]),"ok"); await get(link(style.font[2],style.font[3]),"ok"); }catch(e){ note(`  ${f.family}: ${e.message}`); continue; }
      style.font.push(await pg.evaluate(async({name,weight,up})=>{ const K=window.kcSiteLooks, g=document.createElement("canvas").getContext("2d"), l=document.createElement("link"); l.rel="stylesheet"; l.href=`https://fonts.googleapis.com/css2?family=${name.replace(/ /g,"+")}:wght@${weight}&display=block`; await new Promise(d=>{ l.onload=l.onerror=d; document.head.appendChild(l); }); await document.fonts.load(`${weight} 100px "${name}"`,"Aa"); g.font=`${weight} 100px "${name}"`;
        return +(Math.max(...["neighbourhood","photography","Professional","Veranstaltungen","Handmade","homemade","tableware","commercial","Familienunternehmen","Restaurant"].map(w=>up?w.toUpperCase():w).map(w=>g.measureText(w).width/100/K.reach(w)))*1.03).toFixed(3); },{name:f.family,weight:w,up:look==="pulse"}));
      const html=await pg.evaluate(lay,{style,shop:SHOP}), bad=[];
      for(const [vw,vh] of [[375,780],[1366,860]]){ await view.setViewportSize({width:vw,height:vh}); await view.setContent(html,{waitUntil:"networkidle"}); await view.evaluate(()=>document.fonts.ready); bad.push(...(await view.evaluate(faults,[style.font[0],style.font[2]])).map(b=>vw+": "+b));
        if(SHOTS&&!bad.length){ fs.mkdirSync(SHOTS,{recursive:true}); await view.screenshot({path:path.join(SHOTS,style.id+"-"+vw+".png")}); } }
      if(bad.length){ note(`  ${style.name} with ${f.family}: not used (${[...new Set(bad)].slice(0,3).join("; ")})`); continue; }
      made.push(style); taken.add(style.name); done.add(look); feed.used.push(f.family); k++; note(`  new style: ${style.name}, letters ${f.family}${self?"":" with "+text.family}, photos ${style.move}`); break; } }
  await view.close(); await pg.close();
  feed.used=feed.used.slice(-120); feed.styles=[...made,...feed.styles].filter(s=>week-s.week<=KEEP_WEEKS).slice(0,KEEP_STYLES); if(made.length) (feed.log[0]&&feed.log[0].on===today?feed.log[0]:feed.log[feed.log.unshift({on:today})-1]&&feed.log[0]).styles=made.map(s=>s.name);
}

/* ---------- 2. what browsers can do now ---------- */
const ABOUT_PAGES=/^(css|html|html-elements|animation|scrolling|view-transitions|anchor-positioning|text|text-wrap|color-types|container-queries|selectors|forms|clipping-shapes-masking|background|borders-outlines|fonts|units|lists|javascript|iterators|maps|sets|arrays|dialog|popover|intl|grid|layout|flexbox|transforms|gradients|filter-effects)$/;
async function web(){
  const v=(await get("https://registry.npmjs.org/web-features/latest")).version, d=await get(`https://cdn.jsdelivr.net/npm/web-features@${v}/data.json`), from=new Date(now-400*DAY).toISOString().slice(0,10);
  const L=Object.entries(d.features).filter(([,f])=>f.status&&f.status.baseline==="low"&&String(f.status.baseline_low_date||"").replace(/\D*(\d{4}.*)/,"$1")>=from&&[].concat(f.group||[]).some(g=>ABOUT_PAGES.test(g))&&f.description)
    .map(([id,f])=>({n:f.name,d:String(f.description).replace(/\s+/g," ").trim().slice(0,170),since:String(f.status.baseline_low_date).replace(/^\D+/,""),css:[].concat(f.compat_features||[]).some(c=>/^(css|html)\./.test(c))})).sort((a,b)=>(b.css-a.css)||(a.since<b.since?1:-1)).slice(0,30).map(({css,...x})=>x).sort((a,b)=>a.since<b.since?1:-1);
  if(L.length<5) throw new Error("only "+L.length+" browser features found"); const had=new Set(feed.web.map(x=>x.n)), fresh=L.filter(x=>!had.has(x.n)); feed.web=L; note(`${L.length} new browser abilities, ${fresh.length} not seen before.`); return fresh.map(x=>x.n); }

/* ---------- 3. libraries, with the exact address that works ---------- */
const LIBS=[["three","build/three.module.min.js","module","3D scenes"],["chart.js","dist/chart.umd.js","Chart","charts"],["d3","dist/d3.min.js","d3","data pictures"],["gsap","dist/gsap.min.js","gsap","animation"],["leaflet","dist/leaflet.js","L","maps (also needs dist/leaflet.css)"],["phaser","dist/phaser.min.js","Phaser","2D games"],["matter-js","build/matter.min.js","Matter","physics"],["p5","lib/p5.min.js","p5","creative drawing"],["tone","build/Tone.js","Tone","music and sound"],["vue","dist/vue.global.prod.js","Vue","reactive pages"],["alpinejs","dist/cdn.min.js","Alpine","small reactive pages"],["sortablejs","Sortable.min.js","Sortable","drag to sort"],["swiper","swiper-bundle.min.js","Swiper","sliders (also needs swiper-bundle.min.css)"],["jspdf","dist/jspdf.umd.min.js","jspdf","PDF files"],["marked","lib/marked.umd.js","marked","Markdown"],["dayjs","dayjs.min.js","dayjs","dates"],["canvas-confetti","dist/confetti.browser.js","confetti","confetti"],["@tailwindcss/browser","dist/index.global.js","","Tailwind CSS without a build step"]];
async function libs(){ const had=Object.fromEntries(feed.libs.map(l=>[l.n,l])), out=[], news=[];
  await Promise.all(LIBS.map(async([n,file,g,what],i)=>{ try{ const v=(await get(`https://registry.npmjs.org/${n.replace("/","%2f")}/latest`)).version, u=`https://cdn.jsdelivr.net/npm/${n}@${v}/${file}`; const body=await get(u,"text"); if(body.length<2000) throw new Error("empty file"); out[i]={n,v,u,g,d:what}; if(had[n]&&had[n].v!==v) news.push(`${n} ${had[n].v} → ${v}`); }catch(e){ if(had[n]) out[i]=had[n]; note(`  ${n}: ${String(e.message).slice(0,120)}`); } }));
  feed.libs=out.filter(Boolean); note(`${feed.libs.length} of ${LIBS.length} libraries checked, ${news.length} with a new version.`); return news; }

const browser=await chromium.launch(), failed=[];
try{ await styles(browser); }catch(e){ failed.push("styles: "+e.message); }
await browser.close();
const [w,l]=await Promise.allSettled([web(),libs()]); const entry=feed.log[0]&&feed.log[0].on===today?feed.log[0]:(feed.log.unshift({on:today}),feed.log[0]);
if(w.status==="fulfilled"){ if(w.value.length) entry.web=w.value.slice(0,12); } else failed.push("browser: "+w.reason.message); if(l.status==="fulfilled"){ if(l.value.length) entry.libs=l.value; } else failed.push("libraries: "+l.reason.message);
feed.log=feed.log.slice(0,20); failed.forEach(f=>note("FAILED "+f));
/* one source out of order never empties the file: the last good part stays */
if(failed.length===3||!feed.styles.length){ console.error("Nothing written."); process.exit(1); }
fs.writeFileSync(OUT,JSON.stringify(feed,null,1)+"\n"); console.log(`${OUT}: ${feed.styles.length} styles, ${feed.web.length} browser abilities, ${feed.libs.length} libraries, ${fs.statSync(OUT).size} bytes`);
if(failed.length) process.exitCode=2;
