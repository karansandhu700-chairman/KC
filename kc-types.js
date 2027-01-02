/* TypeScript and JavaScript that really run, on this device. A program without a page used to be handed over unread; now the real
   TypeScript compiler (Microsoft, Apache-2.0, vendor/typescript, about 1 MB on the way, once) looks for mistakes in it, and KC runs it.
   The compiler works on text in a worker of its own. The program runs in a worker inside a sealed frame, like Python (kc-python.js):
   no network, no page, no way to reach KC, and it is stopped when it takes too long. */
(function () {
  "use strict";
  if (window.kcTypes) return;
  const HERE = "vendor/typescript/", MINE = /\.(?:[mc]?ts|tsx|[mc]?js|jsx)$/i, TYPED = /\.(?:[mc]?ts|tsx)$/i, TRY = "_test.ts";
  /* ---------- the compiler ---------- */
  const COMPILER = `let C,libs; onmessage=async e=>{ const m=e.data; try{
    if(m.boot){ importScripts(m.boot+"typescript.js"); C=self.ts; const r=await fetch(m.boot+"libs.json"); if(!r.ok) throw new Error("libs "+r.status); libs=await r.json(); postMessage({ready:1}); return; }
    const F=m.files, names=Object.keys(F), O={strict:true,target:C.ScriptTarget.ES2022,module:C.ModuleKind.CommonJS,moduleResolution:C.ModuleResolutionKind.Bundler,lib:["lib.es2023.d.ts","lib.dom.d.ts","lib.dom.iterable.d.ts"],jsx:C.JsxEmit.ReactJSX,allowJs:true,checkJs:false,esModuleInterop:true,skipLibCheck:true,types:[],noEmitOnError:false,allowImportingTsExtensions:false,rootDir:"/p",outDir:"/o"};
    const T={...libs,"kc.d.ts":"declare const process:any,require:any,module:any,exports:any,Buffer:any,global:any,__dirname:string,__filename:string,check:(name:string,got:any,must:any)=>void;"}; for(const n of names) T["/p/"+n]=F[n];
    const js={}, seen={}, get=n=>T[n]!==undefined?T[n]:T[n.split("/").pop()]!==undefined&&!n.startsWith("/p/")?T[n.split("/").pop()]:undefined;
    const host={getSourceFile:(n,v)=>{ const t=get(n); return t===undefined?undefined:seen[n]||(seen[n]=C.createSourceFile(n,t,v,true)); },getDefaultLibFileName:()=>"lib.es2023.d.ts",getDefaultLibLocation:()=>"",writeFile:(n,t)=>{ js[n.replace(/^\\/o\\//,"")]=t; },getCurrentDirectory:()=>"/p",getCanonicalFileName:n=>n,useCaseSensitiveFileNames:()=>true,getNewLine:()=>"\\n",fileExists:n=>get(n)!==undefined,readFile:get,directoryExists:d=>d==="/p"||names.some(n=>("/p/"+n).startsWith(d+"/")),getDirectories:()=>[]};
    const P=C.createProgram(names.map(n=>"/p/"+n).concat("kc.d.ts"),O,host), all=[...P.getSyntacticDiagnostics(),...P.getSemanticDiagnostics()], away=all.some(d=>d.code===2307||d.code===2875);
    const list=all.filter(d=>d.file&&d.file.fileName.startsWith("/p/")&&![2307,2875,7016,7026,2580,2591,2584].includes(d.code)&&!(d.code>=8000&&d.code<8040&&all.some(x=>x.file===d.file&&(x.code<8000||x.code>=8040)))&&!(away&&(d.code>=7000&&d.code<8000||d.code===2339||d.code===2347))).map(d=>{ const p=d.file.getLineAndCharacterOfPosition(d.start||0), n=d.file.fileName.slice(3); return {file:n,line:p.line+1,code:d.code,text:C.flattenDiagnosticMessageText(d.messageText,"\\n").split("\\n").slice(0,3).join(" "),at:F[n].split("\\n")[p.line].trim().slice(0,140)}; });
    P.emit(); postMessage({id:m.id,list,js}); }catch(x){ postMessage({id:m.id,fail:String(x&&x.message||x).slice(0,300)}); } };`;
  let box = null;
  function shut() { if (box) { box.w.terminate(); URL.revokeObjectURL(box.url); box = null; } }
  function open() {
    if (box) return box.ready;
    const url = URL.createObjectURL(new Blob([COMPILER], { type: "text/javascript" })), w = new Worker(url), b = box = { w, url, wait: new Map(), n: 0 };
    b.ready = new Promise((ok, no) => { const late = setTimeout(() => no(new Error("too slow")), 60000);
      w.onmessage = e => { const d = e.data; if (d.ready) { clearTimeout(late); ok(b); } else if (d.id) { const f = b.wait.get(d.id); b.wait.delete(d.id); if (f) f(d); } else if (d.fail) no(new Error(d.fail)); };
      w.onerror = e => { no(new Error(e.message || "worker")); for (const f of b.wait.values()) f({ fail: "worker" }); }; w.postMessage({ boot: new URL(HERE, document.baseURI).href }); });
    b.ready.catch(() => { if (box === b) shut(); }); return b.ready;
  }
  const own = files => { const o = {}; for (const f in files) if (MINE.test(f) && typeof files[f] === "string") o[f] = files[f]; return o; };
  /* {list: what is wrong, js: the same files as plain JavaScript} or null when the compiler could not start */
  async function check(files) {
    let b; try { b = await open(); } catch (_) { return null; }
    const id = ++b.n; return new Promise(ok => { const late = setTimeout(() => { shut(); ok(null); }, 30000); b.wait.set(id, d => { clearTimeout(late); ok(d.fail ? null : d); }); b.w.postMessage({ id, files: own(files) }); });
  }
  /* ---------- running it ---------- */
  const RUNNER = `onmessage=async e=>{ const {js,start}=e.data, L=[]; let size=0, open=0;
    const say=x=>{ if(typeof x==="string") return x; if(x instanceof Error) return x.name+": "+x.message; try{ const s=JSON.stringify(x,(k,v)=>v instanceof Map?{Map:[...v]}:v instanceof Set?{Set:[...v]}:typeof v==="bigint"?v+"n":typeof v==="function"?"[function]":v===undefined?"undefined":v); return s===undefined?String(x):s; }catch(_){ return String(x); } };
    const log=(...a)=>{ const t=a.map(say).join(" "); size+=t.length; if(size>20000) throw new Error("it printed without end"); L.push(t); }; let bad="";
    for(const k of ["log","info","warn","error","debug","table"]) console[k]=log; console.assert=(c,...a)=>{ if(!c) log("ASSERTION FAILED",...a); };
    const st=setTimeout, ct=clearTimeout, live=new Set(), si=setInterval, ci=clearInterval; self.setInterval=(f,ms,...a)=>{ const i=si(()=>{ try{ f(...a); }catch(x){ bad=bad||say(x); } },ms); live.add(i); return i; }; self.setTimeout=(f,ms,...a)=>{ const i=st(()=>{ live.delete(i); try{ f(...a); }catch(x){ bad=bad||say(x); } },ms); live.add(i); return i; }; self.clearTimeout=self.clearInterval=i=>{ live.delete(i); ct(i); ci(i); };
    self.addEventListener("unhandledrejection",x=>{ x.preventDefault(); bad=bad||"Nobody caught this: "+say(x.reason); });
    const same=(a,b)=>say(a)===say(b), no=(m,a,b)=>{ throw new Error((m||"not as expected")+": got "+say(a)+", expected "+say(b)); };
    const A=(c,m)=>{ if(!c) no(m,c,true); }; Object.assign(A,{ok:A,equal:(a,b,m)=>{ if(a!=b) no(m,a,b); },strictEqual:(a,b,m)=>{ if(!Object.is(a,b)) no(m,a,b); },deepEqual:(a,b,m)=>{ if(!same(a,b)) no(m,a,b); },throws:(f,m)=>{ try{ f(); }catch(_){ return; } no("no error came",0,"an error"); },rejects:async f=>{ try{ await (typeof f==="function"?f():f); }catch(_){ return; } no("no error came",0,"an error"); }}); A.deepStrictEqual=A.deepEqual; A.strict=A; A.match=(a,b,m)=>{ if(!b.test(a)) no(m,a,b); }; A.notStrictEqual=(a,b,m)=>{ if(Object.is(a,b)) no(m,a,"another value"); };
    self.process={env:{},argv:["node",start],platform:"kc",exitCode:0,exit(){ throw {kcExit:1}; },on(){},nextTick:(f,...a)=>queueMicrotask(()=>f(...a)),stdout:{write:t=>{ log(String(t).replace(/\\n$/,"")); return true; }}}; self.global=self; let checks=0; const wrong=[]; self.check=(name,got,must)=>{ checks++; if(same(got,must)) log("OK     "+name+": "+say(got)); else { const t=say(name)+": it gave "+say(got)+", it must be "+say(must); wrong.push(t); log("WRONG  "+t); } };
    const got={}, find=(from,p)=>{ if(!/^\\.{1,2}\\//.test(p)) return ""; const at=from.split("/").slice(0,-1); for(const s of p.split("/")){ if(s==="..") at.pop(); else if(s!==".") at.push(s); } const n=at.join("/"), b=n.replace(/\\.(?:[mc]?[tj]s|[tj]sx)$/,""); return [n,b+".js",b+".mjs",b+".cjs",n+".js",n+"/index.js"].find(x=>js[x]!=null)||""; };
    const load=n=>{ if(got[n]) return got[n].exports; const m=got[n]={exports:{}}; new Function("require","module","exports","__filename","__dirname",js[n]+"\\n//# sourceURL="+n)(p=>{ if(/^(node:)?assert(\\/strict)?$/.test(p)) return Object.assign(A,{default:A,__esModule:true}); const f=find(n,p); if(!f){ const x=new Error('the package or file "'+p+'" is not here'); x.name="NotHere"; throw x; } return load(f); },m,m.exports,n,""); if(n===start) main=m; return m.exports; }; let main=null, away="";
    try{ const x=load(start); if(x&&x.kcDone){ let fin=0, idle=0; x.kcDone.then(()=>{ fin=1; },e=>{ fin=1; if(e&&e.kcExit) return; bad=bad||say(e); }); const till=Date.now()+6500;
        while(!fin&&!bad){ idle=live.size?0:idle+1; if(idle>25||Date.now()>till){ bad="the test waits for a promise that never ends"+(L.length?'. The last thing it printed: "'+L[L.length-1].slice(0,120)+'"':", and nothing was printed before that")+". So a resolve or reject is never called, or the work that should call it never starts"; break; } await new Promise(r=>st(r,20)); } } const until=Date.now()+4000; while(live.size&&!bad&&Date.now()<until) await new Promise(r=>st(r,20)); await new Promise(r=>st(r,20)); }catch(x){ if(x&&x.kcExit){} else if(x&&x.name==="NotHere") away=x.message; else bad=bad||say(x); }
    postMessage({out:L.join("\\n"),err:bad,away,checks,wrong}); };`;
  function start_(js, start, signal) { return new Promise(done => {
    const f = document.createElement("iframe"), id = Math.random().toString(36).slice(2); f.sandbox = "allow-scripts"; f.style.display = "none"; f.title = "Code"; f.setAttribute("aria-hidden", "true");
    const end = r => { clearTimeout(late); removeEventListener("message", hear); if (signal) signal.removeEventListener("abort", halt); f.remove(); done({ out: "", err: "", away: "", ...r }); }, halt = () => end({ err: "stopped" });
    const hear = e => { if (e.source === f.contentWindow && e.data && e.data.id === id) end(e.data.r); }, late = setTimeout(() => end({ err: "it did not finish in 8 seconds, so KC stopped it. Look for a loop or a promise that never ends" }), 8000);
    addEventListener("message", hear); if (signal) signal.addEventListener("abort", halt);
    const J = x => JSON.stringify(x).replace(/</g, "\\u003c");
    f.srcdoc = `<meta http-equiv="Content-Security-Policy" content="default-src 'none';script-src 'unsafe-inline' 'unsafe-eval' blob:;worker-src blob:"><script>const say=r=>parent.postMessage({id:${J(id)},r},"*");try{const w=new Worker(URL.createObjectURL(new Blob([${J(RUNNER)}],{type:"text/javascript"})));w.onmessage=e=>say(e.data);w.onerror=e=>say({err:e.message||"error"});w.postMessage({js:${J(js)},start:${J(start)}})}catch(e){say({err:String(e)})}<\/script>`;
    document.body.appendChild(f); }); }
  /* a test may use await at the top: its imports stay, the rest goes into a function that KC waits for */
  function testOf(t) { const top = []; t = String(t || "").replace(/^(?!(?:if|for|while|switch|function|return|catch|await)\b)(\w+\([^()\n]*\)(?:\.\w+\(.*\))*;?)[ \t]*$/gm, "await $1").replace(/^(?:void )?\(async\b/gm, "await (async").replace(/^[ \t]*import\b(?!\s*\()[^;'"]*?(?:from\s*)?["'][^"']+["'];?/gm, m => { top.push(m.trim().replace(/;?$/, ";").replace(/\.[mc]?tsx?(["'];)$/, "$1")); return ""; }); return top.join("\n") + "\nexport const kcDone: any = (async () => {\n" + t + "\n})();"; }
  /* the file that starts the program: main, index, app, or the only one */
  const entry = files => { const all = Object.keys(own(files)).filter(f => !/\.d\.ts$|(?:^|[._-])(?:test|spec)\./i.test(f)); return all.find(f => /(?:^|\/)(?:main|index|app|run)\.\w+$/i.test(f)) || (all.length === 1 ? all[0] : ""); };
  const jsName = f => f.replace(/\.([mc]?)tsx?$/i, ".$1js").replace(/\.jsx$/i, ".js");
  /* the AI once saw a wrong line in its own test and still said that all was right: now KC compares */
  const HOW = 'For every case call check("what is tested", result, whatMustComeOut), which is there already; KC compares the two. Work out what must come out from the request, never from the program. Use await, not .then. Test the usual case, an empty or wrong value, an error (compare its message), using it a second time afterwards and, if it is asynchronous, two calls at once.';
  /* What a test with only right results still does not show. Seen with KC's real Code model: everything was right, but the
     program gave its old result when it was called again straight after the first one, and no test had tried that. */
  function gaps(files, test) {
    const src = Object.entries(files).filter(([f]) => !/_test\.|\.d\.ts$/.test(f)).map(([, t]) => t).join("\n").replace(/\/\*[\s\S]*?\*\/|^\s*\/\/.*$/gm, ""), g = []; let last = {}, twice = false;
    /* only the program's own functions count, and nothing may wait between the two calls: "await wait(60)" hides the fault */
    const own = new Set([...test.matchAll(/import\s*(?:type\s*)?\{([^}]*)\}\s*from\s*["']\.{1,2}\//g)].flatMap(m => m[1].split(",").map(x => x.trim().split(/\s+as\s+/).pop()))); for (const m of test.matchAll(/\b(?:const|let|var)\s+(\w+)[^=\n]*=\s*(?:await\s+|new\s+)?(\w+)/g)) if (own.has(m[2])) own.add(m[1]);
    for (const m of test.matchAll(/\bawait\s+(?!Promise\b|check\b|new\b)([\w.]+)\s*\(/g)) { if (!own.has(m[1].split(".")[0])) { last = {}; continue; } const n = m[1]; if (last[n] && !/setTimeout|\b(?:wait|sleep|delay|pause)\w*\s*\(/i.test(test.slice(last[n], m.index))) twice = true; last[n] = m.index; }
    if (/\basync\b|\bPromise\b/.test(src) && !twice) g.push("use after the first result: await the first call, and call the SAME function again on the very next line with other values. The second call must give its own new result, not the old one");
    if (/\bthrow\b|\breject\w*\b/.test(src) && !/\bthrows\b|\brejects\b|\bcatch\b|allSettled|\bthrow\b|\.reject\b/.test(test)) g.push("an error: cause one, catch it and compare its message, and then use the program once more, it must still work");
    return g;
  }
  /* the Code model places small patches badly: a short file is written again as a whole */
  const again = (files, names) => { const short = names.filter(f => files[f] && files[f].length < 5000); return short.length === 1 ? `write ${short[0]} again from the first to the last line, corrected, with <write path="${short[0]}"> (no <edit>)` : "repair it with <edit>, or write the file again if the plan was wrong"; };
  /* o: {files, test, path, signal}. Gives {ok, kind: "" | types | error, text for the AI} */
  async function look(o) {
    const files = own(o.files), test = String(o.test || "").trim(), at = test ? TRY : o.path && files[o.path] != null ? o.path : entry(files); if (!Object.keys(files).length) return null;
    const c = await check(test ? { ...files, [TRY]: testOf(test) } : files); if (!c || o.signal && o.signal.aborted) return null;
    const mine = c.list.filter(d => d.file !== TRY), typed = Object.keys(files).some(f => TYPED.test(f)), names = Object.keys(files).join(", ");
    /* the person asked for no "any": the compiler allows it, so KC looks itself */
    if (o.noAny && !mine.length) for (const f in files) if (TYPED.test(f)) files[f].split("\n").forEach((l, i) => { const t = l.replace(/\/\/.*$|\/\*.*?\*\/|^\s*\*.*$|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'/g, ""); if (/(?::|<|,|\||&|=>|\bas|\bextends|=)\s*any\b(?!\s*[(:.=])/.test(t)) mine.push({ file: f, line: i + 1, text: 'the person asked for no "any". Use unknown, a type parameter, or the exact type', at: l.trim().slice(0, 140) }); });
    if (mine.length) return { ok: false, kind: "types", err: mine[0].text, text: `KC checked ${names} with the real ${typed ? "TypeScript compiler (strict)" : "compiler"}. ${mine.length} mistake${mine.length > 1 ? "s" : ""}:\n` + mine.slice(0, 8).map(d => `${d.file}, line ${d.line}: ${d.text}\n    ${d.at}`).join("\n") + `\nFind the cause and ${again(files, [...new Set(mine.map(d => d.file))])}. KC checks it again.` };
    let r = { out: "", err: "", away: "" }; if (at) r = await start_(c.js, jsName(at), o.signal); if (r.err === "stopped") return null;
    const out = r.out.length > 3000 ? r.out.slice(0, 2000) + "\n[…]\n" + r.out.slice(-900) : r.out, head = `KC checked ${names}${typed ? " with the TypeScript compiler (strict)" : ""}: no mistakes in the ${typed ? "types" : "grammar"}.` + (at ? `\nKC ran ${test ? "your test" : at}.` : "") + (out ? "\nIt printed:\n" + out : at ? "\nIt printed nothing." : "");
    if (r.away) return { ok: true, kind: "", err: "", away: 1, text: head + `\nIt could not go on: ${r.away}. KC has no packages and no internet, so this part was not run. Say that to the person, and how to run it.` };
    if (test && !r.err && r.wrong && r.wrong.length) return { ok: false, kind: "error", err: r.wrong[0], text: head + `\n${r.wrong.length} of ${r.checks} results WRONG. KC compared them itself:\n${r.wrong.slice(0, 6).join("\n")}\nRead the request again: is what the test expects right? If yes, the program is wrong. Think through step by step in which order the lines run and what is left over from the call before. Then ${again(files, Object.keys(files))}, and send <run path="_test.ts"/> to run the same test again. Only if the test itself is wrong, write _test.ts again.` };
    if (r.err || /ASSERTION FAILED/.test(out)) return { ok: false, kind: "error", err: r.err || "a test failed", text: head + (r.err ? "\nIt stopped with an ERROR:\n" + r.err : "\nA check in it FAILED.") + `\nFind out whether the ${test ? "program or the test" : "program"} is wrong. Think through step by step in which order the lines run. Then ${again(files, Object.keys(files))}${test ? ', and send <run path="_test.ts"/> to run the same test again' : ""}.` };
    const gap = test && r.checks && !o.asked ? gaps(files, test) : [], misfit = test && typed && r.checks && !o.asked ? c.list.filter(d => d.file === TRY && /^(?:2322|2345|2554|2555|2769|2344|18046|2571)$/.test(d.code) && !/\bcheck\s*\(/.test(d.at)) : [];
    /* the compiler's word on how the test uses the program: types nobody can use are a fault too, although everything runs. Seen with KC's real Code model */
    if (misfit.length) gap.push("the types: when your test uses the program, the compiler says: " + misfit.slice(0, 3).map(d => `"${d.at}": ${d.text}`).join("; ") + ". If a person who uses the program normally would get this too, its types are too narrow: take the argument types and the result type as type parameters, for example <A extends unknown[], R>(fn: (...args: A) => Promise<R>). Then " + again(files, Object.keys(files)) + ". Only where the test passes a wrong value on purpose, write \"as never\" behind that value");
    if (gap.length) return { ok: true, kind: "", err: "", gap: 1, text: head + `\nAll ${r.checks} results are right. But this is missing:\n${gap.map(x => "- " + x).join("\n")}\nThese are the places where such programs break. Send <run path="${TRY}"> with the whole test again and with these cases added, each with check(name, result, whatMustComeOut). </run>` };
    return { ok: true, kind: "", err: "", text: head + (test && !r.checks && !/\bassert\b/.test(test) ? `\nThis test does not say what must come out, so nothing is proven. ${HOW}` : test ? "\nCompare every line with what must come out. If one is wrong, " + again(files, Object.keys(files)) + ", and send <run path=\"_test.ts\"/>. If all is right, tell the person in two to four short sentences, in the language of their request, what it does, how to use it and what you tested. Do not repeat the code."
      : `\nThat does not show yet that it does what was asked. Prove it now: send <run path="${TRY}"> with a short test that imports from the files here (import { x } from "./${(at || Object.keys(files)[0]).replace(/\.\w+$/, "")}"). </run> ${HOW}`) };
  }
  /* one program from an answer in the chat, with its own tests: the same words for the result as kc-python.js */
  async function run(code, ts, signal) {
    const name = ts ? "main.ts" : "main.js", waits = /^(?:await\b|(?:const|let|var)\b[^\n]*=\s*await\b|for await\b)/m.test(code), text = waits ? "export const kcDone = (async () => {\n" + code.replace(/^export[ \t]+(?:default[ \t]+)?/gm, "") + "\n})();" : code + "\nexport {};\n";
    if (waits && /^import\b/m.test(code)) return { kind: "module", out: "", err: "" };
    const c = await check({ [name]: text }); if (!c || signal && signal.aborted) return null;
    if (c.list.length) return { kind: "error", out: "", err: c.list.slice(0, 6).map(d => `${d.text}\n    ${d.at}`).join("\n") };
    const r = await start_(c.js, "main.js", signal); if (r.err === "stopped") return null;
    return { kind: r.away ? "module" : /did not finish in/.test(r.err) ? "slow" : r.err ? "error" : "", out: r.out, err: r.err || r.away };
  }
  window.kcTypes = { check, look, run, gaps, entry, has: a => a.files["index.html"] == null && Object.keys(own(a.files)).length > 0, shut, TRY };
})();
