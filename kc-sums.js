/* Sums in an answer. An AI guesses numbers: asked for a loan payment it wrote 16,280 where 16,369 is right. So the AI only writes the formula,
   {{=loan(500000,11,36)}}, and KC works it out here, on the person's own device, and shows the number in its place. No server, no eval.
   Used by index.html for every text a model sends (toolText). */
(function(){
"use strict";
if(window.kcSums) return;
const DAY=864e5, ISO=/^(\d{4})-(\d{1,2})-(\d{1,2})$/;
const day=s=>{ if(s instanceof Date) return s.getTime(); const m=ISO.exec(s); if(!m) throw 0; const t=Date.UTC(+m[1],+m[2]-1,+m[3]), d=new Date(t); if(d.getUTCMonth()!==+m[2]-1) throw 0; return t; };
const num=x=>{ if(typeof x!=="number"||!isFinite(x)) throw 0; return x; };
const FN={
  round:(x,d)=>{ const k=Math.pow(10,Math.max(0,Math.min(6,d||0))); return Math.round(num(x)*k+1e-9)/k; },
  min:(...a)=>Math.min(...a.map(num)), max:(...a)=>Math.max(...a.map(num)), sum:(...a)=>a.reduce((n,x)=>n+num(x),0), avg:(...a)=>a.reduce((n,x)=>n+num(x),0)/a.length,
  sqrt:x=>Math.sqrt(num(x)), abs:x=>Math.abs(num(x)),
  /* what a loan costs each month: amount, yearly percent, months */
  loan:(p,r,n)=>{ num(p); num(r); if(num(n)<=0) throw 0; const i=(r>0&&r<1?r*100:r)/1200; return i?p*i/(1-Math.pow(1+i,-n)):p/n; },
  /* money that grows: amount, yearly percent, years, and what is added every month */
  grow:(p,r,y,m)=>{ num(p); num(r); num(y); m=m||0; r=r>0&&r<1?r*100:r; if(!m) return p*Math.pow(1+r/100,y); const i=r/1200, n=y*12; return p*Math.pow(1+i,n)+(i?m*(Math.pow(1+i,n)-1)/i:m*n); },
  days:(a,b)=>Math.round((day(b)-day(a))/DAY),
  date:(a,n)=>new Date(day(a)+num(n||0)*DAY)
};
/* + - * / ^ % ( ) numbers, the functions above and dates. Anything else is refused, never run. */
function work(src){
  let s=String(src).replace(/\p{Nd}/gu,c=>{ const n=c.codePointAt(0); if(n<58) return c; let z=n; while(/\p{Nd}/u.test(String.fromCodePoint(z-1))&&n-z<9) z--; return String(n-z); })
    .replace(/[×·✕]/g,"*").replace(/[÷]/g,"/").replace(/[−–]/g,"-").replace(/\*\*/g,"^").replace(/[$€£₹¥₺₽₩₪৳₨฿₫\u00a0\u202f"'“”‘’]/g,"").trim();
  if(!s||s.length>400) throw 0;
  if(!/[a-z]/i.test(s)) s=s.replace(/(\d),(?=\d{2},\d{3})/g,"$1").replace(/(\d),(?=\d{3}(?!\d))/g,"$1");   /* 2,340 or 5,00,000 outside a function */
  const T=s.match(/\d{4}-\d{1,2}-\d{1,2}(?!\d)|\d+(?:\.\d+)?|\.\d+|[a-z]+|[-+*/^%(),]/gi)||[]; if(T.join("")!==s.replace(/\s+/g,"")) throw 0;
  let i=0, deep=0; const eat=t=>{ if(T[i]!==t) throw 0; i++; };
  const part=from=>T[i-1]==="%"&&!T.slice(from,i).some(x=>x==="*"||x==="/");
  function sum(){ const at=i; let v=mul(), pure=part(at); while(T[i]==="+"||T[i]==="-"){ const o=T[i++], from=i, r=mul(), pct=part(from)&&!pure; pure=pure&&part(from); if(v instanceof Date||ISO.test(v)){ const t=day(v); v=typeof r==="number"?new Date(t+(o==="+"?num(r):-num(r))*DAY):o==="-"?Math.round((t-day(r))/DAY):num(NaN); continue; } num(v); num(r); v=pct?v*(o==="+"?1+r:1-r):o==="+"?v+r:v-r; } return v; }   /* 80 + 20% is 96, 5% + 3% is 8% */
  function mul(){ let v=pow(); while(T[i]==="*"||T[i]==="/"){ const o=T[i++], r=pow(); num(v); num(r); v=o==="*"?v*r:v/r; } return v; }
  function pow(){ if(T[i]==="-"){ i++; return -num(pow()); } if(T[i]==="+"){ i++; return pow(); } let v=one(); while(T[i]==="%"&&!/^[\d.(a-z]/i.test(T[i+1]||"")){ i++; v=num(v)/100; } if(T[i]==="^"){ i++; v=Math.pow(num(v),num(pow())); } return v; }
  function one(){ const t=T[i++]; if(t===undefined||++deep>300) throw 0; if(t==="("){ const v=sum(); eat(")"); return v; } if(ISO.test(t)) return t; if(/^today$/i.test(t)){ if(T[i]==="("&&T[i+1]===")") i+=2; const d=new Date(); return new Date(Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())); } if(/^[\d.]/.test(t)) return +t;
    const f=Object.prototype.hasOwnProperty.call(FN,t.toLowerCase())&&FN[t.toLowerCase()]; if(!f) throw 0; eat("("); const a=[]; if(T[i]!==")"){ a.push(sum()); while(T[i]===","){ i++; a.push(sum()); } } eat(")"); return f(...a); }
  const v=sum(); if(i!==T.length) throw 0; if(v instanceof Date){ if(isNaN(v)) throw 0; return v; } return num(v);
}
const MONEY="[$€£₹¥₺₽₩₪৳₨฿₫]|(?:USD|EUR|GBP|INR|AED|PKR|BDT|JPY|CNY|TRY|SAR|CAD|AUD|CHF|Rs\\.?|TL|Dhs?\\.?)", BEFORE=new RegExp("(?:"+MONEY+")\\s?[*_]{0,3}-?\\s?$","i"), AFTER=new RegExp("^\\s?[*_]{0,3}\\s?(?:"+MONEY+"|euros?\\b|dollars?\\b|pounds?\\b|rupees?\\b|lira\\b|dirhams?\\b|रुप|ਰੁਪ|روپ|টাকা|درهم|ريال|руб)","i"), WHOLE=/[₹¥₩₫৳₨]|INR|JPY|PKR|BDT|Rs|रुप|ਰੁਪ|روپ|টাকা/i;
/* the number the way people write it in the language of the answer; plain digits, because that is what a calculator shows */
function show(v,before,after,lang){
  const L=lang||"en", tag=(L==="zht"?"zh-Hant":L)+"-u-ca-gregory-nu-latn", fmt=(l,o)=>{ try{ return new Intl.NumberFormat(l,o).format(v); }catch(_){ return String(o.maximumFractionDigits===undefined?v:+v.toFixed(o.maximumFractionDigits)); } };
  if(v instanceof Date){ try{ return v.toLocaleDateString(tag,{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}); }catch(_){ return v.toISOString().slice(0,10); } }
  if(Math.abs(v)<1e-9) v=0;
  const b=BEFORE.exec(before), a=AFTER.exec(after), cash=b||a, sign=(b?b[0]:"")+(a?a[0]:""), flat=Math.abs(v-Math.round(v))<(cash||Math.abs(v)>=1?.005:1e-9), d=cash?(flat||WHOLE.test(sign)&&Math.abs(v)>=100?0:2):Math.abs(v)<1&&!flat?Math.min(6,2-Math.floor(Math.log10(Math.abs(v)))):2;
  return fmt(/₹|INR|रुप|ਰੁਪ/.test(sign)?"en-IN":tag,cash?{minimumFractionDigits:d,maximumFractionDigits:d}:{maximumFractionDigits:d});
}
/* the language of the answer: by its letters, and by its small words where the letters are Latin (someone may write German on an English screen) */
const SMALL={en:"the and of is you your for with to",de:"der die das und ist nicht mit für ein eine du",es:"el los las que para con una es por tu del",fr:"le les des est pour avec une vous et du",pt:"os que para com uma não é do da você",it:"il gli che per con una è di del sono",tr:"bir ve için ile bu olarak daha",id:"yang dan untuk dengan ini adalah anda dari",nl:"het een van voor met en je niet",pl:"i nie jest dla na się to oraz",vi:"là và của cho bạn không một",sv:"och att det är för med en som",ro:"și este pentru cu un o de la"};
function tongue(t){
  if(/[^\x00-\u024f\u1e00-\u20cf\p{P}\p{S}\p{Extended_Pictographic}]/u.test(t)) try{ return window.kcI18n&&kcI18n.textLang(t)||"en"; }catch(_){ return "en"; }
  const n={}; for(const w of t.toLowerCase().match(/\p{L}+/gu)||[]) for(const l in SMALL) if((" "+SMALL[l]+" ").indexOf(" "+w+" ")>=0) n[l]=(n[l]||0)+1;
  const mine=window.kcI18n&&kcI18n.lang||"en", best=Object.keys(n).sort((a,b)=>n[b]-n[a])[0];
  if(best&&n[best]>=2&&n[best]>(n[mine]||0)&&!(!SMALL[mine]&&n[best]<4)) return best;
  try{ return window.kcI18n&&kcI18n.textLang(t)||mine; }catch(_){ return mine; }
}
/* live: the answer is still being written, so a half formula at the end stays hidden */
const GAP="\u0001";
function sums(t,live){
  t=String(t==null?"":t).replace(live?/\{\{(?:\s*=[^{}]*\}?)?$/:/\{\{\s*=[^{}]*\}?$/,"");
  if(t.indexOf("{{")<0||!/\{\{\s*=/.test(t)) return t;
  const lang=tongue(t.replace(/\{\{[^}]*\}\}/g," ").slice(0,900));
  let fence=false, at=0;
  return t.replace(/```|\{\{\s*=\s*([^{}]{1,400}?)\s*\}\}/g,(m,f,i)=>{ if(f===undefined){ fence=!fence; return m; }
    let v; try{ v=work(f); }catch(_){ return fence?m:f.replace(/_/g," ").replace(/\s*\*\s*/g," × ").replace(/\s*\/\s*/g," ÷ ").replace(/\s+/g," "); }
    if(fence) return v instanceof Date?v.toISOString().slice(0,10):String(+v.toFixed(4));   /* in a chart or a file: a bare number */
    /* "the chance is 0.278": people say 27.8% */
    if(typeof v==="number"&&v>0&&v<1&&!/^\s*[%*×\/]/.test(t.slice(i+m.length))&&/(?:chances?|odds|probabilit\S*|wahrscheinlichkeit|probabilidade?|вероятность|шанс|संभावना|احتمال|概率|確率)[^.\d\n]{0,40}$/i.test(t.slice(Math.max(0,i-70),i))) return show(+(v*100).toFixed(1),"","%",lang)+"%"+GAP;
    return show(v,t.slice(Math.max(0,i-12),i),t.slice(i+m.length,i+m.length+14),lang)+GAP; }).replace(/\u0001( +(?=[.,;:!?](?:\s|$)))?/g,"");   /* "52.47 ." */
}
const RULE="SUMS: You make mistakes in arithmetic, KC does not. When your answer needs a number or date that must be worked out, never work it out yourself: write its formula in its place, in double braces, and KC shows the result there. Examples: 17% of 2340 is {{=2340*17%}}. The loan costs ₹{{=loan(500000,11,36)}} a month and ₹{{=loan(500000,11,36)*36-500000}} interest in all. A formula has only plain numbers (no thousands separators, units or words), + - * / ^ ( ) % and these: round(x,decimals), sum(a,b), avg(a,b), loan(amount,yearly percent,months) for one monthly payment, grow(amount,yearly percent,years,added each month), days(2026-01-31,2026-03-01) for the number of days between, date(2026-01-31,45) for the date 45 days later. KC shows only the number, so write the unit after it. Write every total, share, average, conversion and later date this way. Repeat numbers the person gave you as they are, without a formula.";
const wants=q=>/\p{Nd}/u.test(String(q||""));
window.kcSums={sums:sums,work:work,show:show,tongue:tongue,RULE:RULE,wants:wants};
})();
