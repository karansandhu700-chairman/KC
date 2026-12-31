/* Quotations, invoices and receipts, and the open places in every made file.
   An AI that writes an invoice adds up wrongly and makes up a delivery date, terms and a fee for cancelling. So it only reads what the person
   wrote ({items, discount, delivery, tax, customer}); everything on the paper is worked out and laid out here. What nobody said stays open as
   [Customer name] and is asked for in one short form, never guessed. Tax number and bank details come from "My business" and no AI sees them. */
(function(){ if(window.kcBill) return;
const T=(s,...a)=>window.kcI18n?kcI18n.t(s,...a):s.replace(/\{(\d)\}/g,(m,n)=>a[n-1]!=null?a[n-1]:m), E=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"})[c]);
const EN={quote:"Quotation",invoice:"Invoice",receipt:"Receipt",from:"From",to:"For",date:"Date",until:"Valid until",pay:"Pay by",paid:"Paid",number:"Number",item:"Description",qty:"Quantity",price:"Price each",amount:"Amount",subtotal:"Subtotal",discount:"Discount",delivery:"Delivery",tax:"Tax",included:"included",total:"Total",name:"Customer name",address:"Customer address",myname:"Your business name",mybank:"Bank details",taxno:"Tax number"};
/* the words on the paper, written by hand for the languages most people here use; for any other language the AI translates them */
const WORDS={},ORDER=Object.keys(EN); `es:Presupuesto|Factura|Recibo|De|Para|Fecha|Válido hasta|Fecha de vencimiento|Pagado|Número|Descripción|Cantidad|Precio unitario|Importe|Subtotal|Descuento|Envío|Impuesto|incluido|Total|Nombre del cliente|Dirección del cliente|Nombre de tu negocio|Datos bancarios|Número fiscal
fr:Devis|Facture|Reçu|De|Pour|Date|Valable jusqu'au|Échéance|Payé|Numéro|Description|Quantité|Prix unitaire|Montant|Sous-total|Remise|Livraison|Taxe|incluse|Total|Nom du client|Adresse du client|Nom de votre entreprise|Coordonnées bancaires|Numéro fiscal
de:Angebot|Rechnung|Quittung|Von|Für|Datum|Gültig bis|Zahlbar bis|Bezahlt|Nummer|Beschreibung|Menge|Einzelpreis|Betrag|Zwischensumme|Rabatt|Lieferung|Steuer|enthalten|Gesamtbetrag|Name des Kunden|Adresse des Kunden|Name deines Geschäfts|Bankverbindung|Steuernummer
pt:Orçamento|Fatura|Recibo|De|Para|Data|Válido até|Vencimento|Pago|Número|Descrição|Quantidade|Preço unitário|Valor|Subtotal|Desconto|Entrega|Imposto|incluído|Total|Nome do cliente|Endereço do cliente|Nome do seu negócio|Dados bancários|Número fiscal
it:Preventivo|Fattura|Ricevuta|Da|Per|Data|Valido fino al|Scadenza|Pagato|Numero|Descrizione|Quantità|Prezzo unitario|Importo|Subtotale|Sconto|Consegna|Imposta|inclusa|Totale|Nome del cliente|Indirizzo del cliente|Nome della tua attività|Coordinate bancarie|Partita IVA
ar:عرض سعر|فاتورة|إيصال|من|إلى|التاريخ|صالح حتى|تاريخ الاستحقاق|مدفوع|الرقم|الوصف|الكمية|سعر الوحدة|المبلغ|المجموع الفرعي|الخصم|التوصيل|الضريبة|مشمولة|الإجمالي|اسم العميل|عنوان العميل|اسم نشاطك التجاري|البيانات البنكية|الرقم الضريبي
hi:कोटेशन|बिल|रसीद|विक्रेता|ग्राहक|तारीख|इस तारीख तक मान्य|भुगतान की अंतिम तारीख|भुगतान हो गया|नंबर|विवरण|मात्रा|एक का दाम|रकम|उप-योग|छूट|डिलीवरी|टैक्स|शामिल|कुल|ग्राहक का नाम|ग्राहक का पता|आपके बिज़नेस का नाम|बैंक की जानकारी|टैक्स नंबर
pa:ਕੋਟੇਸ਼ਨ|ਬਿੱਲ|ਰਸੀਦ|ਵੇਚਣ ਵਾਲਾ|ਗਾਹਕ|ਤਾਰੀਖ਼|ਇਸ ਤਾਰੀਖ਼ ਤੱਕ ਵੈਧ|ਭੁਗਤਾਨ ਦੀ ਆਖ਼ਰੀ ਤਾਰੀਖ਼|ਭੁਗਤਾਨ ਹੋ ਗਿਆ|ਨੰਬਰ|ਵੇਰਵਾ|ਮਾਤਰਾ|ਇੱਕ ਦੀ ਕੀਮਤ|ਰਕਮ|ਉਪ-ਜੋੜ|ਛੋਟ|ਡਿਲੀਵਰੀ|ਟੈਕਸ|ਸ਼ਾਮਲ|ਕੁੱਲ|ਗਾਹਕ ਦਾ ਨਾਮ|ਗਾਹਕ ਦਾ ਪਤਾ|ਤੁਹਾਡੇ ਕਾਰੋਬਾਰ ਦਾ ਨਾਮ|ਬੈਂਕ ਦੀ ਜਾਣਕਾਰੀ|ਟੈਕਸ ਨੰਬਰ
ur:کوٹیشن|بل|رسید|فروخت کنندہ|گاہک|تاریخ|اس تاریخ تک درست|ادائیگی کی آخری تاریخ|ادا ہو گیا|نمبر|تفصیل|تعداد|فی عدد قیمت|رقم|جزوی کل|رعایت|ڈیلیوری|ٹیکس|شامل|کل|گاہک کا نام|گاہک کا پتہ|آپ کے کاروبار کا نام|بینک کی تفصیلات|ٹیکس نمبر
bn:কোটেশন|ইনভয়েস|রসিদ|বিক্রেতা|গ্রাহক|তারিখ|মেয়াদ|পরিশোধের শেষ তারিখ|পরিশোধিত|নম্বর|বিবরণ|পরিমাণ|একটির দাম|টাকার পরিমাণ|উপমোট|ছাড়|ডেলিভারি|কর|অন্তর্ভুক্ত|মোট|গ্রাহকের নাম|গ্রাহকের ঠিকানা|আপনার ব্যবসার নাম|ব্যাংকের তথ্য|কর নম্বর
id:Penawaran harga|Faktur|Kuitansi|Dari|Untuk|Tanggal|Berlaku hingga|Jatuh tempo|Lunas|Nomor|Keterangan|Jumlah|Harga satuan|Harga total|Subtotal|Diskon|Pengiriman|Pajak|termasuk|Total|Nama pelanggan|Alamat pelanggan|Nama usaha Anda|Rekening bank|Nomor pajak
tr:Fiyat teklifi|Fatura|Makbuz|Gönderen|Alıcı|Tarih|Geçerlilik tarihi|Son ödeme tarihi|Ödendi|Numara|Açıklama|Miktar|Birim fiyat|Tutar|Ara toplam|İndirim|Teslimat|Vergi|dahil|Toplam|Müşteri adı|Müşteri adresi|İşletmenizin adı|Banka bilgileri|Vergi numarası
ru:Коммерческое предложение|Счёт|Квитанция|От|Кому|Дата|Действительно до|Оплатить до|Оплачено|Номер|Описание|Количество|Цена за единицу|Сумма|Промежуточный итог|Скидка|Доставка|Налог|включён|Итого|Имя клиента|Адрес клиента|Название вашего бизнеса|Банковские реквизиты|Налоговый номер
zh:报价单|账单|收据|卖方|客户|日期|有效期至|付款期限|已付款|编号|项目|数量|单价|金额|小计|折扣|配送费|税|已含|合计|客户姓名|客户地址|您的商家名称|银行信息|税号
ja:見積書|請求書|領収書|発行者|宛先|日付|有効期限|お支払期限|支払済み|番号|品目|数量|単価|金額|小計|割引|配送料|税|込み|合計|お客様名|お客様の住所|お店・会社の名前|振込先|登録番号`.split("\n").forEach(l=>{ const i=l.indexOf(":"); WORDS[l.slice(0,i)]=l.slice(i+1).split("|").reduce((o,w,k)=>{ o[ORDER[k]]=w; return o; },{}); });
const S0=(v,n)=>String(v==null?"":v).replace(/\s+/g," ").trim().slice(0,n||160), biz=()=>{ try{ return S.biz||{}; }catch(_){ return {}; } };
const num=v=>{ if(typeof v==="number") return isFinite(v)?v:null; const s=String(v==null?"":v).replace(/[^\d.,-]/g,""); if(!/\d/.test(s)) return null; const i=Math.max(s.lastIndexOf("."),s.lastIndexOf(",")), n=i<0?+s:s.length-i-1===3&&s.indexOf(s[i])===i&&s[i]===","?+s.replace(/,/g,""):+(s.slice(0,i).replace(/[.,]/g,"")+"."+s.slice(i+1)); return isFinite(n)?n:null; };
/* every number the person wrote, without separators and closing zeros: 1.200,50 and 1200.5 are the same */
const bare=s=>String(s).replace(/\p{Nd}/gu,c=>{ for(let z=c.codePointAt(0),k=0;k<10;k++){ if(!/\p{Nd}/u.test(String.fromCodePoint(z-k-1))) return k; } return c; }).replace(/\D/g,"").replace(/^0+(?=\d)/,"").replace(/0+$/,"");
const numbers=t=>new Set((String(t||"").match(/\p{Nd}[\p{Nd}.,' \u00a0\u202f]*/gu)||[]).reduce((a,x)=>a.concat([bare(x)],x.trim().split(/[ \u00a0\u202f]+/).map(bare)),[]).filter(Boolean));
const iso=d=>/^\d{4}-\d\d-\d\d$/.test(d||"")&&!isNaN(Date.parse(d))?d:"", today=()=>{ const d=new Date(); return new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10); }, plus=(d,n)=>new Date(Date.parse(d)+n*864e5).toISOString().slice(0,10);

/* ---------- what the AI is asked ---------- */
function ask(kind,text,old){ const L=Object.keys(EN).filter(k=>!["quote","invoice","receipt"].includes(k)||k===kind);
  return (old?`This is a ${EN[kind].toLowerCase()} as data:\n${JSON.stringify(old)}\n\nThe person wants this change: ${text}\n\nReply with the whole JSON object after the change and nothing else.`:`Read this request for a ${EN[kind].toLowerCase()} and reply with one JSON object and nothing else.\n\nREQUEST: ${text||"the one talked about in this conversation"}`)+`\n\nCopy only what the person said. Never calculate and never add a price, date, name, tax or condition that is not there: leave that key out.\n{"lang":"two-letter code of the language of the request, or of the language they want the paper in","currency":"three-letter code, only if a currency was named","customer":"","address":"","items":[{"name":"short name in the language of the paper, singular","qty":1,"unit":"only h, kg, day or the like","price":0}],"discount":{"percent":0,"amount":0},"delivery":0,"tax":{"name":"VAT","percent":0,"included":false},"date":"YYYY-MM-DD","until":"YYYY-MM-DD","number":"","note":"only a condition the person wrote","labels":{}}\nprice is for one piece; if only the price for all of them together was given, use "sum" instead of "price". If lang is not one of en ${Object.keys(WORDS).join(" ")}, labels holds these words translated for a business paper: ${JSON.stringify(L.reduce((o,k)=>{ o[k]=EN[k]; return o; },{}))}`; }

/* ---------- what comes back: only what fits, and no price nobody wrote ---------- */
function read(answer,kind,said,old){ let s=String(answer||""), a=s.indexOf("{"), z=s.lastIndexOf("}"), j=null; if(a<0||z<=a) return null; s=s.slice(a,z+1);
  for(const t of [s,s.replace(/,\s*([\]}])/g,"$1").replace(/[“”]/g,'"')]) if(!j) try{ j=JSON.parse(t); }catch(_){}
  if(!j||typeof j!=="object") return null;
  const have=numbers(said+(old?" "+JSON.stringify(old):"")), real=v=>v!=null&&v!==0&&(!have.size||have.has(bare(String(v)))), P={kind,lang:/^[a-z]{2,3}(-\w+)?$/i.test(j.lang||"")?j.lang.toLowerCase():"en",labels:{},items:[]};
  if(j.labels&&typeof j.labels==="object") for(const k in EN) if(typeof j.labels[k]==="string"&&j.labels[k].trim()) P.labels[k]=S0(j.labels[k],40);
  for(const i of (Array.isArray(j.items)?j.items:[]).slice(0,60)){ if(!i||typeof i!=="object") continue; const name=S0(i.name,140), q=num(i.qty); let p=num(i.price), x={name:name.charAt(0).toUpperCase()+name.slice(1),qty:q>0?q:1,price:null}; if(!name) continue; if(i.unit&&!/^(?:x|each|pcs?|pieces?|items?|units?|st(?:k|ck|ück)?\.?|unid\w*|uds?|un|pi[eè]ces?|pz|adet|buah|шт\.?|个|個|नग|पीस|عدد|قطعة|টি)$/i.test(String(i.unit).trim())) x.unit=S0(i.unit,8);
    const all=num(i.sum); if(all!=null&&real(all)&&!(p!=null&&real(p))) x.sum=all; else if(p!=null&&(real(p)||/free|gratis/i.test(said)&&p===0)) x.price=p; P.items.push(x); }
  if(!P.items.length) P.items.push({name:"",qty:1,price:null});
  const d=j.discount||{}, t=j.tax||{}, dp=num(d.percent), da=num(d.amount), tp=num(t.percent), dl=num(j.delivery);
  if(real(dp)&&dp<=100) P.discount={percent:dp}; else if(real(da)) P.discount={amount:da};
  if(real(dl)&&dl>0) P.delivery=dl; if(real(tp)&&tp<100) P.tax={name:S0(t.name,20),percent:tp,included:t.included===true};
  const cur=S0(j.currency,3).toUpperCase(); if(/^[A-Z]{3}$/.test(cur)) P.currency=cur; else if(old&&old.currency) P.currency=old.currency;
  const low=S0(said,9e3).toLowerCase(), known=v=>v&&(old&&JSON.stringify(old).toLowerCase().includes(v.toLowerCase())||v.toLowerCase().split(/[\s,.]+/).filter(w=>w.length>1).every(w=>low.includes(w)));
  for(const k of ["customer","address","number","note"]){ const v=S0(j[k],k==="note"?400:160); if(known(v)||k==="note"&&v&&v.split(" ").some(w=>w.length>4&&low.includes(w.toLowerCase()))) P[k]=v; }
  if(iso(j.date)) P.date=j.date; if(iso(j.until)&&j.until>=(P.date||today())) P.until=j.until; if(old) for(const k of ["me","bank"]) if(old[k]) P[k]=old[k];
  P.date=P.date||old&&old.date||today(); if(kind!=="receipt") P.until=P.until||old&&old.until||plus(P.date,kind==="quote"?30:14); return P; }

/* ---------- the sums and the paper ---------- */
const R=n=>Math.round((n+Number.EPSILON*Math.sign(n))*100)/100;
function sums(P){ let ok=true; const lines=P.items.map(i=>{ const v=i.sum!=null?R(i.sum):i.price!=null?R(i.qty*i.price):null; if(v==null) ok=false; return v; }), sub=R(lines.reduce((a,b)=>a+(b||0),0));
  const disc=!P.discount?0:P.discount.percent?R(sub*P.discount.percent/100):R(Math.min(P.discount.amount,sub)), net=R(sub-disc+(P.delivery||0)), p=P.tax?P.tax.percent:0, tax=!p?0:P.tax.included?R(net-net/(1+p/100)):R(net*p/100); return {ok,lines,sub,disc,tax,total:P.tax&&!P.tax.included?R(net+tax):net}; }
function compose(P){ const b=biz(), own=P.lang==="en"?EN:WORDS[P.lang.split("-")[0]], L=k=>own?own[k]:P.labels[k]||EN[k], cur=P.currency||b.cur||"", en=P.lang==="en", tag=en?"en-"+({GBP:"GB",USD:"US",INR:"IN",AUD:"AU",CAD:"CA",NZD:"NZ",EUR:"IE",AED:"AE",ZAR:"ZA",SGD:"SG",PKR:"PK"}[cur]||(/^en-([A-Z]{2})/.exec(typeof navigator==="undefined"?"":navigator.language||"")||[])[1]||"GB"):P.lang, loc=tag+"-u-nu-latn", s=sums(P), cell=v=>String(v).replace(/\|/g,"/"), gap=k=>"["+L(k)+"]";
  let fmt,qf; try{ const own=o=>new Intl.NumberFormat(loc,Object.assign({style:"currency",currency:cur},o)); if(!cur) fmt=new Intl.NumberFormat(loc,{minimumFractionDigits:2,maximumFractionDigits:2}); else try{ fmt=own(/^(GBP|EUR|INR|JPY|PKR|BDT|TRY|RUB|BRL)$/.test(cur)?{currencyDisplay:"narrowSymbol"}:{}); }catch(_){ fmt=own(); } qf=new Intl.NumberFormat(loc,{maximumFractionDigits:3}); }catch(_){ fmt=qf=new Intl.NumberFormat("en",{maximumFractionDigits:2}); }
  const m=v=>v==null?"–":fmt.format(v).replace(/\u202f/g,"\u00a0").replace(/[\u200e\u200f\u061c]/g,""), day=d=>{ try{ return new Intl.DateTimeFormat(tag+"-u-ca-gregory-nu-latn",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}).format(new Date(d)); }catch(_){ return d; } }, pc=n=>qf.format(n)+"%";
  const me=(P.me||b.biz||b.me)?[P.me||b.biz||b.me,b.place,b.phone,b.mail,b.link,P.kind!=="quote"&&b.taxno?L("taxno")+": "+b.taxno:""].filter(Boolean).map(cell):[gap("myname")];
  const who=[P.customer||gap("name"),P.address||(P.kind==="invoice"?gap("address"):"")].filter(Boolean).map(cell);
  const when=[day(P.date)].concat(P.kind==="invoice"?[L("number")+": "+(P.number||gap("number"))]:P.number?[L("number")+": "+P.number]:[],P.kind==="receipt"?[L("paid")]:[(P.kind==="quote"?L("until"):L("pay"))+": "+day(P.until)]);
  const row=(a,v,strong)=>`| | | ${strong?"**"+a+"**":a} | ${strong?"**"+v+"**":v} |`;
  const t=[`# ${L(P.kind)}`,"",`| ${L("from")} | ${L("to")} | ${L("date")} |`,"|:---|:---|:---|",`| ${me.join("<br>")} | ${who.join("<br>")} | ${when.map(cell).join("<br>")} |`,"",
    `| ${L("item")} | ${L("qty")} | ${L("price")} | ${L("amount")} |`,"|:---|---:|---:|---:|"].concat(P.items.map((i,k)=>`| ${cell(i.name||gap("item"))} | ${qf.format(i.qty)}${i.unit?"\u00a0"+cell(i.unit):""} | ${i.price!=null?m(i.price):i.sum!=null?m(i.sum/i.qty):gap("price")} | ${m(s.lines[k])} |`));
  if(P.discount||P.delivery||P.tax) t.push(row(L("subtotal"),s.ok?m(s.sub):"–"));
  if(P.discount) t.push(row(L("discount")+(P.discount.percent?" "+pc(P.discount.percent):""),s.ok?m(-s.disc):"–"));
  if(P.delivery) t.push(row(L("delivery"),m(P.delivery)));
  const tn=P.tax&&(P.tax.name||L("tax"))+" "+pc(P.tax.percent); if(P.tax&&!P.tax.included) t.push(row(tn,s.ok?m(s.tax):"–"));
  t.push(row(L("total"),s.ok?m(s.total):"–",true)); if(P.tax&&P.tax.included) t.push(row(tn+" ("+L("included")+")",s.ok?m(s.tax):"–"));
  if(P.kind==="invoice") t.push("","## "+L("mybank"),b.bank?String(b.bank).replace(/\n+/g,"\n\n"):P.bank||gap("mybank"));
  if(P.note) t.push("",P.note); return t.join("\n"); }
/* what is still open: [key, question, kind of keyboard] */
function open(P){ const b=biz(), o=[]; if(!P.me&&!b.biz&&!b.me) o.push(["me",T("Your business name"),""]); if(!P.customer) o.push(["customer",T("Customer name"),""]); if(P.kind==="invoice"){ if(!P.address) o.push(["address",T("Customer address"),""]); if(!P.number) o.push(["number",T("Invoice number"),"",false,nextNo()]); }
  P.items.forEach((i,k)=>{ if(!i.name) o.push(["n"+k,T("What did you do or sell?"),""],["q"+k,T("Quantity"),"decimal"]); if(i.price==null&&i.sum==null) o.push(["p"+k,T("Price each")+(i.name?": "+i.name:""),"decimal"]); }); if(P.kind==="invoice"&&!b.bank&&!P.bank) o.push(["bank",T("Bank details or payment link"),""]); return o; }
/* invoice numbers follow each other: the next one is suggested, the person decides */
function nextNo(){ let last=""; try{ last=S.billNo||""; }catch(_){} const m=/^(.*?)(\d+)$/.exec(last), y=today().slice(0,4); return m&&(!/^20\d\d\D/.test(last)||last.startsWith(y))?m[1]+String(+m[2]+1).padStart(m[2].length,"0"):y+"-001"; }
function fill(P,v){ P=JSON.parse(JSON.stringify(P)); const b=biz(); for(const k in v){ const x=S0(v[k],k==="bank"?300:160), i=P.items[+k.slice(1)]; if(!x) continue;
    if(/^[nqp]\d+$/.test(k)&&i){ const n=num(x); if(k[0]==="n") i.name=x; else if(n!=null&&n>=0) i[k[0]==="q"?"qty":"price"]=n; }
    else if(k==="me"||k==="bank"){ if(b[k==="me"?"biz":"bank"]) continue; try{ S.biz=Object.assign({},S.biz,{[k==="me"?"biz":"bank"]:x}); }catch(_){ P[k]=x; } }
    else{ P[k]=x; if(k==="number"&&P.kind==="invoice") try{ S.billNo=x; }catch(_){} } } return P; }

/* ---------- the short form for everything that is open, also in letters, contracts and CVs ---------- */
const css=`#kcG .bd{padding:4px 20px 20px}#kcG .sp{margin:0 0 18px;color:var(--kd-soft,var(--muted));font-size:16px;line-height:1.45}#kcG label{display:block;margin:0 0 16px;font-size:14px;font-weight:600;color:var(--kd-text,var(--text));overflow-wrap:anywhere}
#kcG input{display:block;box-sizing:border-box;width:100%;margin-top:6px;min-height:48px;padding:12px 14px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:400;outline:0}#kcG input:focus{border-color:var(--kd-gold,#cda650)}
#kcG .sf{display:flex;gap:10px;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--kd-line,var(--line))}#kcG .sf button{flex:1;min-height:48px;border-radius:999px;border:1px solid var(--kd-rule,var(--line));background:none;color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:600;line-height:1.2;padding:0 16px;cursor:pointer}#kcG .sf .k-yes{background:var(--kd-gold,#cda650);border-color:transparent;color:var(--kd-ink,#17130a)}`;
let el=null;
function form(fields,done){ if(!el||!el.isConnected){ const st=document.createElement("style"); st.textContent=css; document.head.appendChild(st); el=document.createElement("div"); el.className="sheet"; el.id="kcG"; document.body.appendChild(el);
    const shut=()=>el.classList.remove("show"); el.addEventListener("click",e=>{ if(e.target===el||e.target.closest("[data-close]")) shut(); }); el.addEventListener("keydown",e=>{ if(e.key==="Escape"){ e.stopPropagation(); shut(); } }); el.shut=shut; }
  el.innerHTML=`<form class="card" role="dialog" aria-modal="true" aria-label="${E(T("Fill in the gaps"))}" novalidate><div class="hd"><b>${E(T("Fill in the gaps"))}</b><button type="button" class="iconbtn" data-close aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><p class="sp">${E(T("KC does not make facts up, so it left these open. Fill in what you know."))}</p>${fields.map(f=>`<label><span${f[3]?" data-noi18n":""}>${E(f[1])}</span><input name="${E(f[0])}" value="${E(f[4]||"")}" autocomplete="off" maxlength="300"${f[2]?` inputmode="${f[2]}"`:""}></label>`).join("")}</div><div class="sf"><button type="button" data-close>${E(T("Cancel"))}</button><button type="submit" class="k-yes">${E(T("Save"))}</button></div></form>`;
  el.firstChild.onsubmit=e=>{ e.preventDefault(); const v={}; el.querySelectorAll("input").forEach(i=>{ if(i.value.trim()) v[i.name]=i.value.trim(); }); el.shut(); if(Object.keys(v).length) done(v); };
  el.classList.add("show"); const i=[...el.querySelectorAll("input")].find(x=>!x.value); if(i) i.focus(); }
/* a gap in a text answers itself when "My business" knows it */
const MINE=[[/^(?:your|my|sender'?s?) (?:full )?name$/i,"me"],[/^(?:your |my )?(?:business|company|shop) name$/i,"biz"],[/^(?:your |my )?(?:business |company )?address$/i,"place"],[/^(?:your |my )?(?:phone|telephone)(?: number)?$/i,"phone"],[/^(?:your |my )?e-?mail(?: address)?$/i,"mail"],[/^(?:your |my )?website$/i,"link"]];
function gaps(text,own){ const b=biz(); return KCTools.gaps(text).map((g,k)=>{ const f=own===false?null:MINE.find(x=>x[0].test(g)); return ["g"+k,g.charAt(0).toUpperCase()+g.slice(1),/phone|telefon/i.test(g)?"tel":/e-?mail/i.test(g)?"email":"",true,f?b[f[1]]||"":"",g]; }); }
function put(text,list,v){ let t=String(text); for(const f of list) if(v[f[0]]) t=t.split("["+f[5]+"]").join(v[f[0]].replace(/\|/g,"/")); return t; }
window.kcBill={ask,read,sums,compose,open,fill,form,gaps,put,EN};
})();
