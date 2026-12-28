/* The calculator behind KC's answers (kc-sums.js): right results, the right way of writing them, and nothing but sums is ever run.
   Run: node .github/sums-check.cjs */
global.window = { kcI18n: { lang: 'en', textLang: t => /[\u0900-\u097f]/.test(t) ? 'hi-IN' : /[\u0600-\u06ff]/.test(t) ? 'ar-SA' : 'en-US' } }; global.kcI18n = window.kcI18n;
require('../kc-sums.js'); const { work, sums } = window.kcSums; let n = 0, bad = 0;
const ok = (got, want, l) => { n++; if (got !== want) { bad++; console.log('FAIL', l, JSON.stringify(got), 'wanted', JSON.stringify(want)); } };
const near = (s, want) => { let v; try { v = work(s); } catch (_) { v = NaN; } ok(Math.abs(v - want) < 0.005, true, s + ' = ' + v + ', wanted ' + want); };
const no = s => { let v = 'refused'; try { v = work(s); } catch (_) {} ok(v, 'refused', s); };
/* checked against the textbook formulas and a second calculator */
near('2340*17%', 397.8); near('2340-17%', 1942.2); near('80+20%', 96); near('5%+3%', 0.08); near('loan(500000,11,36)', 16369.36); near('loan(500000,11,36)*36-500000', 89296.91); near('loan(1200,0,12)', 100);
near('grow(1000,5,10)', 1628.89); near('grow(0,6,30,200)', 200903.01); near('days(2026-12-28,2027-03-01)', 63); near('days("2028-02-28","2028-03-01")', 2); near('days(date(2026-12-28)-21,2026-12-28)', 21); near('2027-03-01-2026-12-28', 63); near('days(today,today)', 0); near('days(today(),date(today,7))', 7); near('2^10', 1024); near('-3^2', -9); near('2**3', 8); near('10-2-3', 5); near('100/5/2', 10); near('2+3*4', 14); near('(2+3)*4', 20);
near('1,250+2,750', 4000); near('5,00,000/2', 250000); near('£240 × 3', 720); near('12÷4', 3); near('round(2/3,2)', 0.67); near('sum(12.5,7.5,30)', 50); near('avg(2,4,9)', 5); near('sqrt(2)', 1.41421); near('max(100,200)', 200); near('२३४०*१७%', 397.8); near('٢٣٤٠*١٧%', 397.8); near('loan(20000, 6.5, 60)', 391.32);
['', 'alert(1)', 'window', '1+', '(1', '1)', '2 3', 'constructor(1)', 'toString()', '1/0', 'days(2026-02-31,2026-03-01)', 'fetch("x")', 'a=1', '1;2', 'loan(1,2)', '5kg*2', '__proto__', '10%3', '('.repeat(400), 'price*2', '2026-12-28*2', '2026-12-28+2027-01-01', 'today*2'].forEach(no);
ok(sums('17% of 2340 is {{=2340*17%}}, left: {{=2340-2340*17%}}.'), '17% of 2340 is 397.8, left: 1,942.2.', 'English');
ok(sums('EMI: **₹{{=loan(500000,11,36)}}**, कुल ₹{{=loan(500000,11,36)*36}}'), 'EMI: **₹16,369**, कुल ₹5,89,297', 'Hindi rupees');
ok(sums('That is £{{= 240*1.08 }} and £{{=240*2}}'), 'That is £259.20 and £480', 'pounds');
ok(sums('Die Rate für das Auto ist {{=loan(20000,6.5,60)}} € im Monat und nicht mehr.'), 'Die Rate für das Auto ist 391,32 € im Monat und nicht mehr.', 'German on an English screen');
ok(sums('The invoice of the job is due on {{=date(2026-12-28,45)}}.'), 'The invoice of the job is due on 11 February 2027.'.replace('11 February 2027', new Date(Date.UTC(2027, 1, 11)).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })), 'a date');
ok(/2027/.test(sums('موعد الدفع هو {{=date(2026-12-28,45)}}')), true, 'Arabic: the usual calendar');
ok(sums('```chart\n{"values":[{{=1200*3}},{{=10/3}}]}\n```\nSum {{=1200*3}}'), '```chart\n{"values":[3600,3.3333]}\n```\nSum 3,600', 'bare numbers in a chart');
ok(sums('0.000{{=1/3000}}').slice(0, 5), '0.000', 'small numbers'); ok(sums('{{=1/3000}}'), '0.000333', 'small numbers keep their digits');
ok(sums('Total {{=12*', true), 'Total ', 'half written is hidden'); ok(sums('Total {{', true), 'Total ', 'just begun is hidden'); ok(sums('Total {{=12*3}', true), 'Total ', 'nearly done is hidden'); ok(sums('if(a){', true), 'if(a){', 'code stays'); ok(sums('Hi {{name}}, {{ user.x }}'), 'Hi {{name}}, {{ user.x }}', 'other braces stay');
ok(sums('Area {{=width*height}}'), 'Area width × height', 'a formula with words is shown as words'); ok(sums('That is {{=6000/monthly_costs}} months, {{=187.4*1.12/4}} . Then'), 'That is 6000 ÷ monthly costs months, 52.47. Then', 'words and spaces are tidy'); ok(sums('```html\n{{=<% %>=}}\n```'), '```html\n{{=<% %>=}}\n```', 'code stays code'); ok(sums('plain'), 'plain', 'plain'); ok(sums(null), '', 'nothing');
console.log(`${n - bad} of ${n} passed`); process.exit(bad ? 1 : 0);
