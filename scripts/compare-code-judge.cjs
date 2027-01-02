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
} else if (name === "buttons") {
  const code = blocks.filter(b => /funcs/.test(b.c)).map(b => b.c); ok("a repaired program", code.length > 0);
  for (const c of code) { const f = path.join(dir, "a.py"); fs.writeFileSync(f, c); const got = execFileSync("python3", ["-I", f], { encoding: "utf8", timeout: 20000 }).trim().split(/\s+/); ok("1 2 3", same(got, ["1", "2", "3"]), got); }
} else if (name === "debounce") {
  const code = blocks.find(b => /debounce/.test(b.c)).c, got = last(js(code, `const zz=ms=>new Promise(r=>setTimeout(r,ms));setTimeout(async()=>{const S=[],o={n:7,f:debounce(function(...a){S.push([this&&this.n,...a])},40)};o.f(1);await zz(15);o.f(2,3);await zz(15);o.f(4,5);const early=S.length;await zz(90);const one=JSON.stringify(S);o.f(9);o.f.cancel();await zz(80);const two=S.length;o.f(6);await zz(80);o.f.cancel();console.log=()=>{};process.stdout.write("\\n"+JSON.stringify([early,one,two,S[1]])+"\\n");},1500);`));
  ok("not too early", got[0] === 0, got[0]); ok("once, last arguments, this", got[1] === "[[7,4,5]]", got[1]); ok("cancel", got[2] === 1, got[2]); ok("works again", same(got[3], [7, 6]), got[3]);
} else if (name === "rename") {
  const f = path.join(dir, "r.sh"), d = path.join(dir, "my pics"), e = path.join(dir, "empty"); fs.mkdirSync(d); fs.mkdirSync(e); fs.writeFileSync(f, blocks.find(b => /\.jpg/i.test(b.c) && /\$1|\$\{1/.test(b.c)).c);
  for (const n of ["a b.jpeg", "c.JPG", "d.jpg", "e.jpeg", "e.jpg", "note.txt"]) fs.writeFileSync(path.join(d, n), n);
  const run = (...a) => { const r = require("child_process").spawnSync("bash", [f, ...a], { encoding: "utf8", timeout: 20000, cwd: dir }); return { c: r.status, o: r.stdout + r.stderr }; }, r = run(d), names = fs.readdirSync(d).sort();
  ok("the files", same(names, ["a b.jpg", "c.jpg", "d.jpg", "e.jpeg", "e.jpg", "note.txt"]), names); ok("nothing overwritten", fs.readFileSync(path.join(d, "e.jpg"), "utf8") === "e.jpg"); ok("says what it skipped", /e\.jp/.test(r.o) && /skip|exist/i.test(r.o), r.o); const u = run(); ok("without a folder", u.c !== 0 && /usage|use/i.test(u.o), u); const x = run(e); ok("an empty folder is no error", x.c === 0 && !/cannot stat|No such/.test(x.o), x);
} else if (name === "bestseller") {
  const q = blocks.find(b => /select/i.test(b.c)).c, f = path.join(dir, "a.py"); fs.writeFileSync(f, `
import sqlite3,json,sys
d=sqlite3.connect(":memory:");d.executescript("create table sold(product text,category text,amount int);insert into sold values('tea','drinks',5),('coffee','drinks',9),('tea','drinks',6),('bun','bakery',4),('roll','bakery',3),('roll','bakery',1),('cake','bakery',2),('pen','office',1)")
print(json.dumps([sorted(map(str,r)) for r in d.execute(open(sys.argv[1]).read())]))
`); fs.writeFileSync(path.join(dir, "q.sql"), q); const got = last(execFileSync("python3", ["-I", f, path.join(dir, "q.sql")], { encoding: "utf8" })); ok("the whole list", same(got, [["4", "bakery", "bun"], ["4", "bakery", "roll"], ["11", "drinks", "tea"], ["1", "office", "pen"]]), got);
} else if (name === "parsetime") {
  const f = path.join(dir, "a.py"); fs.writeFileSync(f, blocks.filter(b => /python|py/.test(b.l)).map(b => b.c).join("\n") + `
import json
def t(x):
    try: return to_seconds(x)
    except ValueError: return "V"
    except Exception as e: return repr(e)
print(json.dumps([[x,w,t(x)] for x,w in [("1h 20m 5s",4805),("1h20m",4800),("5S",5),("2H",7200),("80m",4800),("1h 5s",3605),("0s",0),("","V"),("   ","V"),("5","V"),("1x","V"),("1m 2h","V"),("1h 1h","V"),("1h foo","V"),("-5m","V")]]))
`); for (const [x, w, g] of last(execFileSync("python3", ["-I", f], { encoding: "utf8", timeout: 20000 }))) ok(JSON.stringify(x), same(w, g), g);
} else if (/^(?:duplicates|logcount|oldfiles)$/.test(name)) {
  const f = path.join(dir, "r.sh"), d = path.join(dir, "my files"); fs.mkdirSync(path.join(d, "sub dir"), { recursive: true }); fs.writeFileSync(f, blocks.find(b => /\$1|\$\{1/.test(b.c)).c);
  const run = (...a) => { const r = require("child_process").spawnSync("bash", [f, ...a], { encoding: "utf8", timeout: 20000, cwd: dir }); return { c: r.status, o: r.stdout, e: r.stderr }; }, put = (n, t, days) => { const x = path.join(d, n); fs.writeFileSync(x, t); if (days) fs.utimesSync(x, Date.now() / 1000 - days * 86400, Date.now() / 1000 - days * 86400); };
  if (name === "duplicates") { put("a b.txt", "same"); put("sub dir/c.txt", "same"); put("d.txt", "other"); put("e.txt", "two"); put("f g.txt", "two"); put("h.txt", "two"); const r = run(d), groups = r.o.trim().split(/\n\s*\n/).map(g => g.split("\n").map(x => x.trim().replace(/^.*?my files\//, "")).sort()).sort((x, y) => x.length - y.length);
    ok("the groups", same(groups, [["a b.txt", "sub dir/c.txt"], ["e.txt", "f g.txt", "h.txt"]]), r.o + r.e); ok("nothing deleted", fs.readdirSync(d).length === 6); }
  else if (name === "logcount") { const L = path.join(d, "my.log"); fs.writeFileSync(L, "2026-12-31 23:59:01 ERROR Disk full\n2026-12-31 23:59:02 INFO ERROR was seen\n2026-12-31 23:59:03 INFO ok\n2026-12-31 23:59:04 WARN slow\n2026-12-31 23:59:05 INFO ok\n2026-12-31 23:59:06 ERROR INFO\n"); const r = run(L), lines = r.o.trim().split("\n").map(x => x.trim().split(/[\s:]+/)); ok("counts", same(lines, [["INFO", "3"], ["ERROR", "2"], ["WARN", "1"]]), r); fs.writeFileSync(L, "2026-12-31 23:59:01 NOTICE a\n2026-12-31 23:59:02 NOTICE b\n2026-12-31 23:59:03 CRITICAL ERROR c\n"); const v = run(L); ok("other levels too, and only the third word counts", same(v.o.trim().split("\n").map(x => x.trim().split(/[\s:]+/)), [["NOTICE", "2"], ["CRITICAL", "1"]]), v); const u = run(path.join(d, "none.log")); ok("no file", u.c === 2 && u.e.trim() && !u.o.trim(), u); }
  else { put("old one.txt", "1", 40); put("old2.txt", "1", 35); put("new.txt", "1", 5); put("sub dir/old.txt", "1", 90); const all = () => fs.readdirSync(d).sort(), before = all(), y = run(d, "--dry-run"); ok("dry run moves nothing", same(all().filter(x => x !== "archive"), before), all()); ok("dry run says what", /old one\.txt/.test(y.o) && /old2\.txt/.test(y.o) && !/new\.txt|sub dir\/old/.test(y.o), y); const r = run(d); ok("moved", same(fs.readdirSync(path.join(d, "archive")).sort(), ["old one.txt", "old2.txt"]), [all(), r]); ok("the rest stays", fs.existsSync(path.join(d, "new.txt")) && fs.existsSync(path.join(d, "sub dir/old.txt"))); }
} else if (name === "spend") {
  const js = blocks.filter(b => /^(?:js|javascript)?$/i.test(b.l || "")).map(b => b.c).join("\n").replace(/^export (?:default )?/gm, ""), f = new Function("console", "require", "module", js + "\n;return spending;")({ log() {}, assert() {}, error() {}, table() {} }, require, { exports: {} });
  const T = "2026-12-01 food 12.50 dinner with Ana\n2026-12-02 rent 800 December\n2026-12-03 pets 20.10 food for the cat\n2026-12-04 food 18 rent a grill\n2026-12-05 pets 10.20 vet", r = { ...f(T) }, near = (a, b) => same(Object.keys(a).sort(), Object.keys(b).sort()) && Object.keys(b).every(k => Math.abs(a[k] - b[k]) < 1e-9);
  ok("other categories, words in the note", near(r, { food: 30.5, rent: 800, pets: 30.3 }), r); ok("empty text", same({ ...f("") }, {})); ok("empty lines and no note", near({ ...f("\n2026-12-01 food 5\n\n") }, { food: 5 }));
} else if (name === "collect") {
  const f = path.join(dir, "r.sh"), d = path.join(dir, "my pics"); fs.mkdirSync(path.join(d, "sub dir/deep"), { recursive: true }); fs.writeFileSync(f, blocks.find(b => /\$1|\$\{1/.test(b.c)).c);
  const P = { "a b.jpg": "1", "sub dir/a b.jpg": "2", "sub dir/deep/a b.jpg": "3", "sub dir/c.jpg": "4", "note.txt": "5" }; for (const n in P) fs.writeFileSync(path.join(d, n), P[n]);
  const r = require("child_process").spawnSync("bash", [f, d], { encoding: "utf8", timeout: 20000, cwd: dir }), at = path.join(dir, "all-photos"), got = fs.existsSync(at) ? fs.readdirSync(at).map(n => fs.readFileSync(path.join(at, n), "utf8")).sort().join("") : "";
  ok("the photos arrive", /4/.test(got) && !/5/.test(got), [got, r.stdout, r.stderr]); ok("none is lost when names are the same", got === "1234", [got, r.stdout, r.stderr]); ok("the originals stay", Object.keys(P).every(n => fs.existsSync(path.join(d, n))));
} else if (name === "hours") {
  const f = path.join(dir, "r.sh"), t = path.join(dir, "my hours.txt"); fs.writeFileSync(f, blocks.find(b => /\$1|\$\{1/.test(b.c)).c); fs.writeFileSync(t, "Anna;Sales;7.5\nBen;Support;8\nCy;IT;10\nDee;Customer Care;6.5\nEve;Sales;1.25\nFay;IT;0.5\nSales;HR;2\n");
  const r = require("child_process").spawnSync("bash", [f, t], { encoding: "utf8", timeout: 20000, cwd: dir }), L = r.stdout.trim().split("\n").map(x => x.trim().split(/\s*;\s*/)).map(x => [x[0], Number(x[1])]);
  ok("all departments, largest first", same(L, [["IT", 10.5], ["Sales", 8.75], ["Support", 8], ["Customer Care", 6.5], ["HR", 2]]), [r.stdout, r.stderr]);
  fs.writeFileSync(t, "A;Sales;12345.50\nB;HR;12345.75\n"); const big = require("child_process").spawnSync("bash", [f, t], { encoding: "utf8", timeout: 20000, cwd: dir }).stdout.trim().replace(/\s/g, " ").replace(/(\.5)0/, "$1");
  ok("big totals keep all their digits and their order", big === "HR;12345.75 Sales;12345.5", big);
}
console.log(bad ? bad + " of " + n + " WRONG" : "all " + n + " right");
