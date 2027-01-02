/* KC Brain: kinds, learning from votes, the daily quality ranking and the self-upgrade. Fixture: a real snapshot of github.com/ClawLabsAI/free-ai-models data/models.json (MIT), 2026-12-16. */
const B=require(require('path').join(__dirname,'..','kc-brain.js')), fs=require('fs'); let pass=0, fail=0;
const ok=(c,m)=>{ if(c){pass++;} else {fail++; console.log("FAIL",m);} };
ok(B.kind("fix this python function")==="code","code");
/* "SQLite" was not known, so a query counted as maths: long thinking, rules for sums, and on 2 January 2027 no answer at all */
for(const q of ["I have a SQLite table sales(id, day, amount). Write one query that shows the sum for each month of 2026","How do I add a column in MySQL 8?","Count the 20 newest rows in Postgres","A PHP loop that adds 5 and 7","Ruby: sort 3 names by length"]) ok(B.kind(q)==="code","code: "+q.slice(0,40));
for(const q of ["I have a query about my bill of 54.20","A ruby ring costs 300, minus 20 percent"]) ok(B.kind(q)!=="code","no code: "+q.slice(0,40));
ok(B.kind("solve 3x + 4 = 10")==="maths","maths");
ok(B.kind("write an email to my landlord")==="writing","writing");
ok(B.kind("ਮੈਨੂੰ ਪੰਜਾਬੀ ਵਿੱਚ ਦੱਸੋ")==="lang","lang");
ok(B.kind("who won the world cup in 2022")==="general","general");
ok(B.family("google/gemma-4-31b-it:free")==="gemma-4-31b","family1 "+B.family("google/gemma-4-31b-it:free"));
ok(B.family("gemma-4-31b-it")==="gemma-4-31b","family2");
ok(B.family("z-ai/glm-5.3:free")==="glm-5.3","family3");
ok(B.family("Qwen3.8-27B")==="qwen3.8-27b","family4");
let b=B.blank();
ok(B.bonus(b,"code","groq","a")===0,"no votes no bonus");
for(let i=0;i<5;i++) B.vote(b,"code","groq","a",1);
B.vote(b,"code","ovh","x",-1); B.vote(b,"code","ovh","x",-1);
ok(B.bonus(b,"code","groq","a")>0.8,"good model bonus "+B.bonus(b,"code","groq","a"));
ok(B.bonus(b,"code","ovh","x")<0,"bad model penalty");
ok(B.bonus(b,"writing","groq","a")>0 && B.bonus(b,"writing","groq","a")<B.bonus(b,"code","groq","a"),"other kind only gets the overall share");
B.unvote(b,"code","ovh","x",-1); B.unvote(b,"code","ovh","x",-1);
ok(!b.votes["code|ovh|x"]&&!b.votes["all|ovh|x"],"unvote removes");
b.on=false; ok(B.bonus(b,"code","groq","a")===0,"off = no bonus"); b.on=true;
// router effect: a voted-up slower model beats a slightly faster one
const score=(lat,i,bo)=>i+lat/4000-bo; ok(score(2600,1,B.bonus(b,"code","groq","a"))<score(1800,0,0),"learned model wins close race");
// catalog
const j=JSON.parse(fs.readFileSync(require('path').join(__dirname,'fixtures','free-ai-models.json')));
const cat=B.parseCatalog(j);
ok(cat.free.length>=10 && cat.fam["gemma-4-31b"] && cat.fam["gemma-4-31b"].s>40,"catalog parsed");
ok(B.quality({cat},"gemma-4-31b-it")>0.8,"quality for same model on another provider");
ok(B.quality({cat},"unknown-model")===0,"unknown neutral");
const chain=[{p:"openrouter",m:"google/gemma-4-26b-a4b-it:free",on:true},{p:"ovh",m:"x",on:true}];
let r=B.apply(b,cat,chain,true,1000);
ok(r.added.every(m=>/:free$/.test(m)) && r.added.length>=1 && r.added.length<=3,"adds up to 3 free models: "+r.added);
ok(!r.added.includes("google/gemma-4-26b-a4b-it:free"),"does not duplicate");
ok(chain[0].m==="google/gemma-4-26b-a4b-it:free" && chain[1].m===r.added[0] && chain.at(-1).p==="ovh","new models sit next to the existing OpenRouter ones");
ok(r.added.every(m=>{const x=cat.free.find(f=>f.id===m); return x.train==="no-training"&&x.health!=="sick";}),"only no-training healthy");
ok(!r.added.some(m=>/nvidia/.test(m)),"skips models that may train on prompts");
ok(b.added.length===r.added.length && b.checked===1000 && b.log.length===1,"recorded");
let b2=B.blank(); const ch2=[]; ok(B.apply(b2,cat,ch2,false).added.length===0,"no OpenRouter key = nothing added");
ok(b2.cat.top.length>0,"still learns quality ranking without key");
// retire: model KC added that left the list gets switched off; user-added ones untouched
const b3=B.blank(); b3.added=["gone/model:free"]; const ch3=[{p:"openrouter",m:"gone/model:free",on:true},{p:"openrouter",m:"mine/model:free",on:true}];
const r3=B.apply(b3,cat,ch3,true); ok(r3.off.includes("gone/model:free") && ch3[0].on===false && ch3[1].on===true,"retires only KC-added models");
ok(B.due(B.blank()) && !B.due({checked:Date.now()}),"due");
// upgrade with fake fetch
(async()=>{ const b4=B.blank(), ch4=[];
  const r4=await B.upgrade(b4,ch4,true,async(u)=>({ok:u===B.CATALOG_URL,json:async()=>j}));
  ok(r4.added.length>0 && ch4.length===r4.added.length,"upgrade via fetch");
  let threw=false; try{ await B.upgrade(B.blank(),[],true,async()=>({ok:false,status:404})); }catch(e){threw=true;} ok(threw,"failed fetch throws, nothing changed");
  const best=B.best(b,2); ok(best.code && best.code[0].p==="groq","best list");
  console.log(`brain-test: ${pass} pass, ${fail} fail`); process.exit(fail?1:0); })();
