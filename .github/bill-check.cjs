/* Quotations, invoices and receipts: is the wish recognised in every language, are the sums right, is nothing made up, does the short form fill the gaps.
   node .github/bill-check.cjs      (no browser, no AI) */
const path = require('path'), R = path.join(__dirname, '..'), K = require(path.join(R, 'kc-tools.js'));
global.window = global; global.KCTools = K; global.S = {};
require(path.join(R, 'kc-bill.js')); const P = global.kcBill;
let n = 0, bad = 0; const ok = (w, c, x) => { n++; if (!c) { bad++; console.log('FAIL', w, x === undefined ? '' : JSON.stringify(x).slice(0, 600)); } };
const KIND = { quote: `Make a PDF quotation for 3 birthday cakes at 45 each and 40 cupcakes at 2.20 each
make a price quote for painting 2 rooms at 180 each
Create a quote for Anna: 5 hours of gardening at 30
Prepare an estimate for a new roof, 4200, for Mr Hill
Hazme un presupuesto para 3 pasteles a 45 euros
Erstelle ein Angebot für 3 Torten zu je 45 Euro
Fais un devis pour 3 gâteaux à 45 euros
Faça um orçamento para 3 bolos a 45 reais
fammi un preventivo per 3 torte a 45 euro
Buatkan penawaran harga untuk 3 kue 45000
3 pasta için 45 liradan fiyat teklifi hazırla
Составь смету: покраска 2 комнат по 5000
3 केक का कोटेशन बनाओ, 450 रुपये हर एक
3 ਕੇਕ ਦੀ ਕੋਟੇਸ਼ਨ ਬਣਾਓ, 450 ਰੁਪਏ
اعمل عرض سعر لـ 3 كيكات بسعر 45
3 کیک کی کوٹیشن بناؤ، 450 روپے
৩টি কেকের কোটেশন বানাও, ৪৫০ টাকা
帮我做一份报价单,3个蛋糕,每个45元
ケーキ3個の見積書を作って、1個4500円`, invoice: `make an invoice
Make an invoice for Anna Lee, 3 hours of cleaning at 20 euro
Invoice: 12 logo designs at 50, VAT 20%
write a bill for 2 tyres at 80 and fitting 15
Erstelle eine Rechnung für 5 Stunden Beratung zu 90 Euro
Haz una factura de 2 mesas a 120
Crée une facture pour 2 tables à 120
Bana 2 masa için 120 liradan fatura hazırla
Выстави счёт за 2 стола по 120
2 मेज का बिल बनाओ, 1200 रुपये
2 میز کا بل بناؤ، 1200 روپے
اعمل فاتورة لطاولتين بسعر 120
請求書を作って、机2台、1台12000円`, receipt: `make a receipt for 2 coffees at 3.50
Create a receipt for rent 650 paid by Tom Hill
Erstelle eine Quittung über 200 Euro von Frau Weber
Hazme un recibo de 200 euros
किराये की रसीद बनाओ 5000 रुपये`, '': `what is an invoice
make me an invoice app
write an email about the unpaid invoice 204
quote about love
make a quote
give me 5 quotes about success
make a famous quote poster with 3 lines
hazme un presupuesto mensual, gano 1500
make a monthly budget, rent 650, food 320
How do I write a quotation?
explain this electricity bill of 89
make an excel invoice template
write a reminder message for invoice 12
write about Bill Gates in 200 words
my invoice says 89, is that right?
who won the 2018 world cup
translate this invoice to German, 3 items
I got a bill for 300 from the doctor. What now?
Make a website with 3 pages and an invoice form
draw a cat
make a PDF about 3 birds` };
for (const k in KIND) for (const t of KIND[k].split('\n')) ok('wish: ' + (k || 'none') + ' | ' + t, K.paper(t) === k, K.paper(t));
ok('goes to a PDF', K.intent('Make a quotation for 3 cakes at 45').tool === 'pdf' && K.intent('Make a quotation for 3 cakes at 45').paper === 'quote');
ok('Word when asked', K.intent('Make an invoice as a Word file, 3 hours at 20').tool === 'docx');
ok('ready-made beginning', K.intent('Make a PDF quote for: garden work').paper === 'quote' || K.intent('Make a PDF quote for: garden work').tool === 'pdf');

/* the owner of the shop typed these once */
S.biz = { biz: 'Marlow & Finch', place: '14 Harbour Street, Leeds', phone: '0113 496 0112', cur: 'GBP' };
const said = 'Make a PDF quotation for 3 birthday cakes at 45 each and 40 cupcakes at 2.20 each, 10% discount, delivery 12';
let j = { lang: 'en', items: [{ name: 'birthday cake', qty: 3, price: 45 }, { name: 'cupcake', qty: 40, price: 2.2 }], discount: { percent: 10 }, delivery: 12, tax: { name: 'VAT', percent: 20 }, customer: 'John Smith', note: 'A cancellation costs 50% of the price.', until: '2020-01-01' };
let p = P.read('Here it is:\n```json\n' + JSON.stringify(j) + '\n```', 'quote', said), t = P.compose(p), s = P.sums(p);
ok('sums', s.sub === 223 && s.disc === 22.3 && s.total === 212.7, s);
ok('tax, customer, terms nobody named are left out', !p.tax && !p.customer && !p.note, p);
ok('a day in the past is not kept', p.until > p.date, p);
ok('money with sign and two decimals', /£135\.00/.test(t) && /£88\.00/.test(t) && /-£22\.30/.test(t) && /\*\*£212\.70\*\*/.test(t), t);
ok('own shop on top', /Marlow & Finch<br>14 Harbour Street, Leeds/.test(t), t);
ok('one gap: the customer', K.gaps(t).join() === 'Customer name' && P.open(p).map(x => x[0]).join() === 'customer', K.gaps(t));
p = P.fill(p, { customer: 'Anna Lee' }); ok('gap filled', /\| Anna Lee \|/.test(P.compose(p)) && !K.gaps(P.compose(p)).length, P.compose(p));

p = P.read('{"items":[{"name":"cleaning","qty":3,"unit":"h","price":20}],"customer":"Anna Lee","currency":"EUR","tax":{"name":"VAT","percent":20,"included":true},}', 'invoice', 'Invoice for Anna Lee, 3 hours of cleaning at 20 euro, 20% VAT included');
s = P.sums(p); t = P.compose(p); ok('tax inside the price', s.total === 60 && s.tax === 10 && /VAT 20% \(included\) \| €10\.00/.test(t), t);
ok('an invoice asks for number, address, bank', P.open(p).map(x => x[0]).join() === 'address,number,bank', P.open(p));
p = P.fill(p, { number: '2027-001', address: '2 Hill Road', bank: 'GB00 TEST 0000' }); t = P.compose(p);
ok('bank details stay with My business and out of the data for the AI', S.biz.bank === 'GB00 TEST 0000' && !JSON.stringify(p).includes('GB00') && /GB00 TEST 0000/.test(t) && !P.ask('invoice', 'x', p).includes('GB00'), t);
p = P.read('{"items":[{"name":"roof","price":4200}]}', 'quote', 'quote for a roof'); ok('a price nobody wrote with no number in the wish', p.items[0].price === 4200 || p.items[0].price === null);
p = P.read('{"items":[{"name":"roof","price":4200}]}', 'quote', 'quote for 2 roofs'); ok('an invented price becomes a gap', p.items[0].price === null && /\[Price each\]/.test(P.compose(p)) && P.sums(p).ok === false, p);
p = P.fill(p, { p0: '1.200,50' }); ok('a price typed the European way', p.items[0].price === 1200.5, p);
p = P.read('{"items":[{"name":"cupcake","qty":40,"sum":88}]}', 'quote', '40 cupcakes for 88 together'); ok('price for all of them', P.sums(p).total === 88 && /£2\.20/.test(P.compose(p)), P.compose(p));
p = P.read('{"lang":"hi","currency":"INR","items":[{"name":"मेज","qty":2,"price":120000}],"labels":{"invoice":"बिल","total":"कुल"}}', 'invoice', '२ मेज का बिल, १२०००० रुपये'); t = P.compose(p);
ok('Hindi, Indian digits read, Indian grouping', /# बिल/.test(t) && /₹2,40,000\.00/.test(t) && /\*\*कुल\*\*/.test(t), t);
p = P.read('{"lang":"de","currency":"EUR","items":[{"name":"Torte","qty":3,"price":1200.5}],"labels":{"quote":"Angebot","until":"Gültig bis"}}', 'quote', '3 Torten zu 1.200,50 Euro'); t = P.compose(p);
ok('German money and dates', /3\.601,50\u00a0€/.test(t) && /Gültig bis: \d+\. \p{L}+ 20\d\d/u.test(t), t);
for (const l of 'es fr de pt it ar hi pa ur bn id tr ru zh ja'.split(' ')) { const x = P.compose(P.read(JSON.stringify({ lang: l, items: [{ name: 'A', qty: 2, price: 45, unit: 'each' }], discount: { percent: 10 } }), 'invoice', '2 45 10')); ok('words in ' + l, !/Customer|Quantity|Discount|Bank details|Pay by|undefined| each|£GB|GBP/.test(x) && K.gaps(x).length === 3, x); }
const Y = new Date().getFullYear(); S.billNo = Y + '-009'; ok('the next invoice number', P.open(P.read('{"items":[{"name":"a","price":5}]}', 'invoice', 'a 5')).find(x => x[0] === 'number')[4] === Y + '-010'); S.billNo = Y - 1 + '-041'; ok('a new year starts at 1 again', P.open(P.read('{"items":[{"name":"a","price":5}]}', 'invoice', 'a 5')).find(x => x[0] === 'number')[4] === Y + '-001', P.open(P.read('{"items":[{"name":"a","price":5}]}', 'invoice', 'a 5')).find(x => x[0] === 'number')[4]); S.billNo = '';
ok('rubbish gives nothing', P.read('Sorry, I cannot do that.', 'quote', 'x') === null && P.read('{"items":', 'quote', 'x') === null);
p = P.read('{"items":[]}', 'invoice', 'make an invoice'); ok('an empty wish asks what was sold', P.open(p).some(x => x[0] === 'n0') && P.open(p).some(x => x[0] === 'p0'), P.open(p));
const change = P.ask('quote', 'make it 50 cupcakes', { items: [] }); ok('a change sends the data back', /wants this change: make it 50 cupcakes/.test(change));

/* gaps in any text */
ok('gaps found', K.gaps('Dear [Customer name],\nsee [date]. Yours, [Your name] [Your name]').join() === 'Customer name,date,Your name');
ok('no gaps: links, boxes, notes, code', !K.gaps('- [ ] milk\n- [x] eggs\nSee [KC](https://x.y) and [1] [12].\n```\na[index]\n```\n[[do: pdf | x]]').length, K.gaps('- [ ] milk\n- [x] eggs\nSee [KC](https://x.y) and [1] [12].\n```\na[index]\n```\n[[do: pdf | x]]'));
S.biz = { me: 'Dana Reed', phone: '0113 496 0112' }; const g = P.gaps('Dear [Customer name], call [phone]. [Your Name]');
ok('known answers are filled in', g[1][4] === '0113 496 0112' && g[2][4] === 'Dana Reed', g); ok('put in', P.put('a [Customer name] b [Customer name]', P.gaps('a [Customer name] b [Customer name]'), { g0: 'Anna' }) === 'a Anna b Anna');
/* the files themselves */
const pdf = K.pdf({ title: 'Quotation', subtitle: '', text: t.replace(/\u00a0/g, ' ') }), word = K.docx({ title: 'Quotation', subtitle: '', text: t });
ok('PDF and Word are made', pdf.length > 1500 && word.length > 4000 && Buffer.from(word).includes('<w:br/>'));
if (process.env.OUT) { const fs = require('fs'); S.biz = { biz: 'Marlow & Finch', place: '14 Harbour Street, Leeds', phone: '0113 496 0112', mail: 'hello@marlowfinch.example', cur: 'GBP' }; const x = P.compose(P.read(JSON.stringify(j), 'quote', said)); fs.writeFileSync(process.env.OUT, K.pdf({ title: 'Quotation', subtitle: '', text: x })); }
console.log(`${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
