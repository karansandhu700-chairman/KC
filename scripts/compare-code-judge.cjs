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
}
console.log(bad ? bad + " of " + n + " WRONG" : "all " + n + " right");
