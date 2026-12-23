// Run: node server/cloudflare/read-test.mjs  (Node 22+). Tests the /read page reader with a fake network.
import { DatabaseSync } from 'node:sqlite'; import fs from 'fs';
const W=(await import(new URL('./worker.js',import.meta.url))).default;
const db=new DatabaseSync(':memory:'); db.exec(fs.readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
const stmt=(sql)=>({_a:[],bind(...a){this._a=a;return this;},first(){return db.prepare(sql).get(...this._a)||null;},run(){db.prepare(sql).run(...this._a);return {};},all(){return {results:db.prepare(sql).all(...this._a)};}});
const env={DB:{prepare:stmt},SECRET:'s',ORIGINS:'https://karansandhu700-chairman.github.io'};
const pages={
 'https://shop.example.com/':{type:'text/html; charset=utf-8',body:'<html><head><title>Guru Sweets &amp; Bakery</title><meta name="description" content="Fresh mithai daily"><style>.x{}</style><script>alert(1)</script></head><body><h1>Guru Sweets</h1><p>Open 9am&nbsp;to 9pm</p><ul><li>Ladoo ₹400/kg</li></ul></body></html>'},
 'https://moved.example.com/':{redirect:'http://127.0.0.1/admin'},
 'https://hop.example.com/':{redirect:'https://shop.example.com/'},
 'https://file.example.com/a.pdf':{type:'application/pdf',body:'%PDF'},
 'https://empty.example.com/':{type:'text/html',body:'<html><body><script>app()</script></body></html>'}};
globalThis.fetch=async(u)=>{const p=pages[u]; if(!p) throw new Error('no route'); if(p.redirect) return new Response(null,{status:302,headers:{location:p.redirect}}); return new Response(p.body,{status:200,headers:{'content-type':p.type}});};
const read=async(url,ip='1.1.1.1')=>{const r=await W.fetch(new Request('https://w/read',{method:'POST',headers:{Origin:'https://karansandhu700-chairman.github.io','CF-Connecting-IP':ip},body:JSON.stringify({url})}),env); return {s:r.status,...(await r.json())};};
const ok=(c,l)=>{console.log((c?'PASS ':'FAIL ')+l); if(!c) process.exitCode=1;};
let r=await read('https://shop.example.com/'); ok(r.ok&&r.title==='Guru Sweets & Bakery'&&r.description==='Fresh mithai daily','reads title and description');
ok(/Guru Sweets/.test(r.text)&&/Open 9am to 9pm/.test(r.text)&&/Ladoo ₹400\/kg/.test(r.text),'keeps the visible text');
ok(!/alert\(1\)|\.x\{\}|<p>/.test(r.text),'drops scripts, styles and tags');
r=await read('http://localhost/'); ok(!r.ok&&r.s===400,'refuses localhost');
r=await read('http://192.168.1.5/'); ok(!r.ok&&r.s===400,'refuses private numeric address');
r=await read('http://169.254.169.254/latest/meta-data'); ok(!r.ok,'refuses cloud metadata address');
r=await read('http://printer.local/'); ok(!r.ok,'refuses .local names');
r=await read('ftp://shop.example.com/'); ok(!r.ok,'refuses non-web schemes');
r=await read('https://user:pw@shop.example.com/'); ok(!r.ok,'refuses addresses with a login');
r=await read('https://shop.example.com:8080/'); ok(!r.ok,'refuses odd ports');
r=await read('https://moved.example.com/'); ok(!r.ok&&/private/.test(r.error),'refuses a redirect into a private address');
r=await read('https://hop.example.com/'); ok(r.ok&&r.url==='https://shop.example.com/','follows a safe redirect');
r=await read('https://file.example.com/a.pdf'); ok(!r.ok&&r.s===415,'says plainly when it is not a web page');
r=await read('https://empty.example.com/'); ok(!r.ok&&r.s===422,'says plainly when a page has no readable text');
r=await read('not a url'); ok(!r.ok&&r.s===400,'bad address refused');
for(let i=0;i<40;i++) await read('https://shop.example.com/','9.9.9.9'); r=await read('https://shop.example.com/','9.9.9.9'); ok(!r.ok&&r.s===429,'daily limit per visitor');
r=await read('https://shop.example.com/','8.8.8.8'); ok(r.ok,'another visitor is not affected');
