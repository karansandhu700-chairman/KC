/* node scripts/compare-code-judge.cjs <name> <file with the answer>: runs the program of an answer with cases that KC never saw */
const fs = require("fs"), { execFileSync } = require("child_process"), os = require("os"), path = require("path");
const [, , name, file] = process.argv, text = fs.readFileSync(file, "utf8"), blocks = [...text.matchAll(/```(\w*)[^\n]*\n([\s\S]*?)```/g)].map(m => ({ l: m[1].toLowerCase(), c: m[2] }));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "judge-")), same = (a, b) => JSON.stringify(a) === JSON.stringify(b); let bad = 0, n = 0; const ok = (what, c, x) => { n++; if (!c) { bad++; console.log("WRONG", what, x === undefined ? "" : JSON.stringify(x)); } };
const js = (code, tail) => { const f = path.join(dir, "a.mts"); fs.writeFileSync(f, code.replace(/^export\s+(?=function|const|async)/gm, "") + "\n;" + tail); return execFileSync("node", ["--experimental-strip-types", "--no-warnings", f], { encoding: "utf8", timeout: 20000 }); };
const last = out => JSON.parse(out.trim().split("\n").pop());
if (name === "csv") {
  const cases = [["a,b\n1,2", [["a", "b"], ["1", "2"]]], ["a,b\r\n1,2\r\n", [["a", "b"], ["1", "2"]]], ['"x,y",z', [["x,y", "z"]]], ['"say ""hi""",2', [['say "hi"', "2"]]], ['"two\nlines",b\nc,d', [["two\nlines", "b"], ["c", "d"]]], ["a,,c\n,,", [["a", "", "c"], ["", "", ""]]], ['"",b', [["", "b"]]], [" a , b ", [[" a ", " b "]]], ['"a\r\nb",c\r\nd,e', [["a\r\nb", "c"], ["d", "e"]]]];
  const got = last(js(blocks.find(b => /parseCSV/.test(b.c)).c, "console.log(JSON.stringify(" + JSON.stringify(cases.map(c => c[0])) + ".map(t=>{try{return parseCSV(t)}catch(e){return String(e)}})));")); cases.forEach((c, i) => ok(JSON.stringify(c[0]), same(got[i], c[1]), got[i]));
} else if (name === "bill") {
  const code = blocks.find(b => /splitBill/.test(b.c)).c, got = last(js(code, "const P=k=>Array.from({length:k},(_,i)=>'p'+i);let e1='';try{splitBill(5,[])}catch(e){e1='threw'}console.log(JSON.stringify([e1,splitBill(1000,['a','b','c']),splitBill(0,['a','b']),splitBill(2,['a','b','c']),Array.from({length:400},(_,t)=>[t*7,1+t%9]).filter(([t,k])=>{const v=Object.values(splitBill(t,P(k)));return v.length!==k||v.reduce((a,b)=>a+b,0)!==t||Math.max(...v)-Math.min(...v)>1||v.some(x=>!Number.isInteger(x))||v.some((x,i)=>i&&x>v[i-1])}).length]));"));
  ok("no people", got[0] === "threw"); ok("10.00 for three", same(got[1], { a: 334, b: 333, c: 333 }), got[1]); ok("nothing", same(got[2], { a: 0, b: 0 }), got[2]); ok("2 cents for three", same(got[3], { a: 1, b: 1, c: 0 }), got[3]); ok("400 bills", got[4] === 0, got[4]);
} else if (name === "foreach") {
  const code = blocks.filter(b => /getNames/.test(b.c) && /Promise\.all|for\s*\(/.test(b.c)).map(b => b.c); ok("a repaired function", code.length > 0);
  for (const c of code) { const got = last(js(c.replace(/^(?:const|let).*await getNames.*$|^getNames\(.*$/gm, ""), "globalThis.loadUser=async id=>{await new Promise(r=>setTimeout(r,40-id*10));return {name:'n'+id}};getNames([1,2,3]).then(r=>console.log(JSON.stringify(r)));")); ok("the names, in order", same(got, ["n1", "n2", "n3"]), got); }
} else if (name === "words") {
  const f = path.join(dir, "a.py"); fs.writeFileSync(f, blocks.filter(b => /python|py/.test(b.l)).map(b => b.c).join("\n") + `
import json
cases=[("The cat. the dog! THE end",2,[["the",3],["cat",1]]),("b a c b a",3,[["a",2],["b",2],["c",1]]),("Don't stop, don't",5,[["don't",2],["stop",1]]),("",3,[]),("one two",0,[]),("Hello, hello; (hello) -- world...",9,[["hello",3],["world",1]])]
print(json.dumps([[t,w,[list(x) for x in top_words(t,n)]] for t,n,w in cases]))
`); for (const [t, w, g] of last(execFileSync("python3", ["-I", f], { encoding: "utf8", timeout: 20000 }))) ok(JSON.stringify(t), same(w, g), g);
} else if (name === "sql") {
  const q = blocks.find(b => /select/i.test(b.c)).c, f = path.join(dir, "a.py"); fs.writeFileSync(f, `
import sqlite3,json,sys
d=sqlite3.connect(":memory:");d.executescript("create table customers(id integer primary key,name text);create table orders(id integer primary key,customer_id int,day text,total real);insert into customers values(1,'Zoe'),(2,'Ben'),(3,'Ana'),(4,'Cem'),(5,'Dan');insert into orders values(1,1,'2026-01-01',10),(2,1,'2026-12-31',20),(3,2,'2025-12-31',99),(4,3,'2026-05-05',30),(5,4,'2027-01-01',50),(6,4,'2026-07-01',5)")
print(json.dumps([[x for x in r] for r in d.execute(open(sys.argv[1]).read())]))
`); fs.writeFileSync(path.join(dir, "q.sql"), q); const got = last(execFileSync("python3", ["-I", f, path.join(dir, "q.sql")], { encoding: "utf8" })).map(r => r.slice(-3)), want = [["Ana", 1, 30], ["Zoe", 2, 30], ["Cem", 1, 5], ["Ben", 0, 0], ["Dan", 0, 0]]; ok("the whole list", same(got, want), got);
} else if (name === "groupby") {
  const code = blocks.find(b => /groupBy/.test(b.c)).c, got = last(js(code, "const q=(a,k)=>{try{const r=groupBy(a,k);return Object.keys(r).sort().map(x=>[x,r[x]])}catch(e){return String(e)}};console.log(JSON.stringify([q([3,1,4,1,5,9],n=>n%2?'odd':'even'),q([],x=>x),q(['constructor','a','toString','a'],x=>x)]));"));
  ok("odd and even, in order", same(got[0], [["even", [4]], ["odd", [3, 1, 1, 5, 9]]]), got[0]); ok("empty", same(got[1], []), got[1]); ok("keys like constructor", same(got[2], [["a", ["a", "a"]], ["constructor", ["constructor"]], ["toString", ["toString"]]]), got[2]);
} else if (name === "dateday") {
  const code = blocks.filter(b => /function showDay|showDay\s*=/.test(b.c)).map(b => b.c); ok("a repaired function", code.length > 0);
  for (const c of code) for (const tz of ["America/New_York", "Asia/Tokyo", "Pacific/Kiritimati", "UTC"]) { process.env.TZ = tz; const got = last(js(c, "console.log(JSON.stringify([showDay('2026-12-31'),showDay('2026-03-08'),showDay('2026-07-01')]));")); ok(tz, same(got, ["December 31", "March 8", "July 1"]), got); }
} else if (name === "overdue") {
  const f = path.join(dir, "a.py"); fs.writeFileSync(f, blocks.filter(b => /python|py/.test(b.l)).map(b => b.c).join("\n") + `
import json
I=[{"number":n,"due":d,"paid":p} for n,d,p in [("A","2026-12-31",False),("B","2025-03-01",False),("C","2026-01-02",True),("D","2027-01-01",False),("E","2026-09-30",False),("F","2026-10-01",False)]]
before=json.dumps(I);r=overdue(I,"2026-12-31")
print(json.dumps([[x["number"] for x in r],json.dumps(I)==before,list(overdue([],"2026-12-31")),[x["number"] for x in overdue(I,"2027-01-02")]]))
`); const g = last(execFileSync("python3", ["-I", f], { encoding: "utf8", timeout: 20000 })); ok("oldest first, not today", same(g[0], ["B", "E", "F"]), g[0]); ok("input unchanged", g[1]); ok("none", same(g[2], []), g[2]); ok("two days later", same(g[3], ["B", "E", "F", "A", "D"]), g[3]);
} else if (name === "months") {
  const q = blocks.find(b => /select/i.test(b.c)).c, f = path.join(dir, "a.py"); fs.writeFileSync(f, `
import sqlite3,json,sys
d=sqlite3.connect(":memory:");d.executescript("create table sales(id integer primary key,day text,amount real);insert into sales(day,amount) values('2026-03-05',10),('2026-01-31',5),('2026-03-31',20),('2026-12-31',7),('2025-12-31',99),('2027-01-01',50)")
print(json.dumps([[x for x in r] for r in d.execute(open(sys.argv[1]).read())]))
`); fs.writeFileSync(path.join(dir, "q.sql"), q); const got = last(execFileSync("python3", ["-I", f, path.join(dir, "q.sql")], { encoding: "utf8" })); ok("the whole list", same(got, [["2026-01", 5, null], ["2026-03", 30, 25], ["2026-12", 7, -23]]), got);
}
console.log(bad ? bad + " of " + n + " WRONG" : "all " + n + " right");
