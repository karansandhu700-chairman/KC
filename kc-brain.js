/* KC Brain: learns which model answers each kind of question best, and upgrades its own model list every day.
   1. Every question gets a kind (code, maths, writing, other language, general).
   2. Thumbs up / down on an answer, and "Try again", teach KC which model did well for that kind. Votes stay on this phone.
   3. Once a day KC reads a public, MIT-licensed list of free models ranked by measured quality
      (github.com/ClawLabsAI/free-ai-models, data/models.json; it uses only official public APIs).
      Models that rank well get a head start. With an OpenRouter key, the best new free models are added to the chain
      by themselves, but only ones whose host does not train on your prompts. Models KC added that leave the list are switched off.
   No weights are retrained: KC learns which models and routes to trust. */
(function(root){
  "use strict";
  const CATALOG_URL = "https://raw.githubusercontent.com/ClawLabsAI/free-ai-models/main/data/models.json";
  const DAY = 24*3600*1000;
  const KINDS = ["code","maths","writing","lang","general"];

  function blank(){ return {v:1, on:true, votes:{}, cat:null, checked:0, added:[], log:[]}; }
  function fix(b){ b = (b && typeof b==="object") ? b : blank(); const z=blank();
    for(const k in z) if(!(k in b)) b[k]=z[k];
    if(!Array.isArray(b.added)) b.added=[]; if(!Array.isArray(b.log)) b.log=[]; if(!b.votes||typeof b.votes!=="object") b.votes={};
    return b; }

  function kind(q){
    q = String(q||"");
    const letters = q.replace(/[\s\d\p{P}\p{S}]/gu,"");
    if(letters.length>=4 && (letters.match(/[^\x00-\x7F]/g)||[]).length/letters.length>0.3) return "lang";
    if(/```|\b(code|coding|function|bug|debug|error|exception|script|python|javascript|typescript|node\.?js|html|css|sql|sqlite|mysql|mariadb|postgres(?:ql)?|mongodb|regex|api|compile|stack ?trace|java|c\+\+|c#|rust|golang|react|kotlin|swift|bash|json|php|powershell)\b/i.test(q) || /^\s*ruby:|\b(?:in|a|an|my) ruby (?:script|method|class|hash|array|gem|program|on rails)\b/i.test(q)) return "code";
    /* pasted code, also when the question never says "code" */
    if(/^\s*(def |class \w+.*[:{]|function\b|const |let |var |import |from \w+ import|#include|public |fn |func |SELECT\s.+\sFROM|<\/?[a-z]+[^>]*>)|\b(print|console\.log|printf|echo)\s*\(|=>\s*[{(]|[;{]\s*$/m.test(q)) return "code";
    if(/\d\s*[-+*/^×÷=]\s*\d|\b(solve|equation|integral|derivative|calculat\w*|maths?|algebra|geometry|probability|percent(age)?|statistics?)\b/i.test(q)) return "maths";
    if(/\b(write|essay|e-?mail|letter|poem|story|rewrite|summari[sz]e|caption|blog|cover letter|speech|proofread|translate)\b/i.test(q)) return "writing";
    return "general";
  }

  /* "google/gemma-4-31b-it:free" and "gemma-4-31b-it" are the same model on two providers */
  function family(m){
    let s = String(m||"").toLowerCase().replace(/^~/,"");
    s = s.slice(s.lastIndexOf("/")+1).replace(/:free$/,"").replace(/:[\w.-]+$/,"");
    s = s.replace(/[-_](it|instruct|chat|preview|latest|hf|fp8|turbo)$/g,"").replace(/[-_](it|instruct|chat|preview|latest)$/g,"");
    s = s.replace(/[-_]20\d\d[-_]?\d\d([-_]?\d\d)?$/,"");
    return s;
  }

  const key = (k,p,m) => k+"|"+p+"|"+m;
  function vote(b, k, p, m, w){
    b=fix(b); if(!p||!m) return b; if(!KINDS.includes(k)) k="general";
    for(const kk of [k,"all"]){
      const v = b.votes[key(kk,p,m)] || (b.votes[key(kk,p,m)]={u:0,d:0});
      if(w>0) v.u=+(v.u+w).toFixed(2); else if(w<0) v.d=+(v.d-w).toFixed(2);
    }
    return b;
  }
  function unvote(b, k, p, m, w){   /* take a vote back (the thumb tapped again, or changed) */
    b=fix(b); if(!p||!m||!w) return b; if(!KINDS.includes(k)) k="general";
    for(const kk of [k,"all"]){ const v=b.votes[key(kk,p,m)]; if(!v) continue;
      if(w>0) v.u=Math.max(0,+(v.u-w).toFixed(2)); else v.d=Math.max(0,+(v.d+w).toFixed(2));
      if(!v.u&&!v.d) delete b.votes[key(kk,p,m)]; }
    return b; }
  function learned(v){ if(!v) return 0; const u=Math.max(0,v.u||0), d=Math.max(0,v.d||0), n=u+d; if(!n) return 0;
    const rate=(u+1)/(n+2), conf=n/(n+3); return (rate-0.5)*2*conf; }   /* -1 … 1 */
  function quality(b, m){ const f=b?.cat?.fam?.[family(m)]; if(!f||typeof f.s!=="number") return 0;
    return Math.max(-0.5, Math.min(1, (f.s-20)/25)); }
  /* lower router scores win, so the router subtracts this */
  function bonus(b, k, p, m){
    if(!b||b.on===false) return 0;
    return 3*learned(b.votes[key(k||"general",p,m)]) + 1*learned(b.votes[key("all",p,m)]) + 1.5*quality(b,m);
  }

  function parseCatalog(j){
    const list = Array.isArray(j?.models) ? j.models : [];
    const fam = {}, free = [];
    for(const x of list){
      if(!x || x.kind!=="chat" || typeof x.id!=="string") continue;
      const s = typeof x.score==="number" ? x.score : null;
      const f = family(x.id);
      if(s!=null && (!fam[f] || fam[f].s<s)) fam[f]={s, train:x.data_use||"unknown", name:String(x.name||x.id).slice(0,80)};
      free.push({id:x.id, name:String(x.name||x.id).slice(0,80), s, train:x.data_use||"unknown", health:x.health||"", vision:Array.isArray(x.modalities)&&x.modalities.includes("image"), alias:x.id.startsWith("~")});
    }
    free.sort((a,b)=>(b.s??-1)-(a.s??-1));
    return {updated:String(j?.updated_at||""), fam, free};
  }

  /* What changes in the model chain after a fresh catalog. Only touches OpenRouter free models, and only removes what KC itself added. */
  function plan(b, cat, chain, hasOpenrouter){
    const add=[], off=[];
    if(!cat) return {add, off};
    const inChain = new Set((chain||[]).map(e=>e.p+"|"+e.m));
    if(hasOpenrouter){
      for(const x of cat.free){
        if(add.length>=3) break;
        if(x.alias || x.s==null || x.s<15 || x.train!=="no-training" || x.health==="sick" || !/:free$/.test(x.id)) continue;
        if(!inChain.has("openrouter|"+x.id)) add.push({p:"openrouter", m:x.id, on:true});
      }
    }
    const listed = new Set(cat.free.map(x=>x.id));
    for(const m of b.added||[]) if(!listed.has(m) && (chain||[]).some(e=>e.p==="openrouter"&&e.m===m&&e.on)) off.push(m);
    return {add, off};
  }

  function apply(b, cat, chain, hasOpenrouter, now){
    b=fix(b); now=now||Date.now();
    const {add, off} = plan(b, cat, chain, hasOpenrouter);
    b.cat={updated:cat.updated, fam:cat.fam, n:cat.free.length, top:cat.free.filter(x=>!x.alias&&x.s!=null).slice(0,5).map(x=>({id:x.id,name:x.name,s:x.s,train:x.train}))};
    b.checked=now;
    /* new models go next to the OpenRouter models already there (or first), so the router actually tries them */
    let at=-1; chain.forEach((e,i)=>{ if(e.p==="openrouter") at=i; });
    add.forEach((e,j)=>{ chain.splice(at<0?j:at+1+j, 0, e); if(!b.added.includes(e.m)) b.added.push(e.m); });
    for(const m of off){ const e=chain.find(x=>x.p==="openrouter"&&x.m===m); if(e) e.on=false; }
    if(add.length||off.length){ b.log.unshift({at:now, add:add.map(e=>e.m), off}); b.log=b.log.slice(0,10); }
    return {added:add.map(e=>e.m), off};
  }

  const due = (b, now) => !b?.checked || (now||Date.now())-b.checked > 20*3600*1000;

  async function upgrade(b, chain, hasOpenrouter, fetchFn){
    const f = fetchFn || root.fetch.bind(root);
    const ctl = typeof AbortController!=="undefined" ? new AbortController() : null;
    const t = setTimeout(()=>ctl&&ctl.abort(), 15000);
    try{
      const r = await f(CATALOG_URL, {cache:"no-store", signal:ctl?.signal});
      if(!r.ok) throw new Error("catalog "+r.status);
      const cat = parseCatalog(await r.json());
      if(!cat.free.length) throw new Error("catalog empty");
      return apply(b, cat, chain, hasOpenrouter);
    } finally { clearTimeout(t); }
  }

  /* the best models KC has learned for each kind, for the Brain panel */
  function best(b, n){
    const out={}; if(!b) return out;
    for(const [k,v] of Object.entries(b.votes||{})){
      const [kd,p,...rest]=k.split("|"); const m=rest.join("|"); const l=learned(v);
      if(kd==="all") continue; (out[kd] ||= []).push({p,m,l,n:+((v.u||0)+(v.d||0)).toFixed(1)});
    }
    for(const kd in out) out[kd]=out[kd].filter(x=>x.l>0).sort((a,c)=>c.l-a.l).slice(0,n||3);
    return out;
  }
  const votes = b => Object.entries(b?.votes||{}).filter(([k])=>k.startsWith("all|")).reduce((s,[,v])=>s+(v.u||0)+(v.d||0),0);

  const api = {CATALOG_URL, DAY, KINDS, blank, fix, kind, family, vote, unvote, learned, quality, bonus, parseCatalog, plan, apply, due, upgrade, best, votes};
  if(typeof module!=="undefined" && module.exports) module.exports=api; else root.KCBrain=api;
})(typeof window!=="undefined" ? window : globalThis);
