(function() {
  if (window.kcBill) return;
  const T = (s, ...a) => window.kcI18n ? kcI18n.t(s, ...a) : s.replace(/\{(\d)\}/g, (m, n) => a[n - 1] != null ? a[n - 1] : m), E = (s) => String(s == null ? "" : s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const EN = { quote: "Quotation", invoice: "Invoice", receipt: "Receipt", from: "From", to: "For", date: "Date", until: "Valid until", pay: "Pay by", paid: "Paid", number: "Number", item: "Description", qty: "Quantity", price: "Price each", amount: "Amount", subtotal: "Subtotal", discount: "Discount", delivery: "Delivery", tax: "Tax", included: "included", total: "Total", name: "Customer name", address: "Customer address", myname: "Your business name", mybank: "Bank details", taxno: "Tax number" };
  const WORDS = {}, ORDER = Object.keys(EN);
  `es:Presupuesto|Factura|Recibo|De|Para|Fecha|V\xE1lido hasta|Fecha de vencimiento|Pagado|N\xFAmero|Descripci\xF3n|Cantidad|Precio unitario|Importe|Subtotal|Descuento|Env\xEDo|Impuesto|incluido|Total|Nombre del cliente|Direcci\xF3n del cliente|Nombre de tu negocio|Datos bancarios|N\xFAmero fiscal
fr:Devis|Facture|Re\xE7u|De|Pour|Date|Valable jusqu'au|\xC9ch\xE9ance|Pay\xE9|Num\xE9ro|Description|Quantit\xE9|Prix unitaire|Montant|Sous-total|Remise|Livraison|Taxe|incluse|Total|Nom du client|Adresse du client|Nom de votre entreprise|Coordonn\xE9es bancaires|Num\xE9ro fiscal
de:Angebot|Rechnung|Quittung|Von|F\xFCr|Datum|G\xFCltig bis|Zahlbar bis|Bezahlt|Nummer|Beschreibung|Menge|Einzelpreis|Betrag|Zwischensumme|Rabatt|Lieferung|Steuer|enthalten|Gesamtbetrag|Name des Kunden|Adresse des Kunden|Name deines Gesch\xE4fts|Bankverbindung|Steuernummer
pt:Or\xE7amento|Fatura|Recibo|De|Para|Data|V\xE1lido at\xE9|Vencimento|Pago|N\xFAmero|Descri\xE7\xE3o|Quantidade|Pre\xE7o unit\xE1rio|Valor|Subtotal|Desconto|Entrega|Imposto|inclu\xEDdo|Total|Nome do cliente|Endere\xE7o do cliente|Nome do seu neg\xF3cio|Dados banc\xE1rios|N\xFAmero fiscal
it:Preventivo|Fattura|Ricevuta|Da|Per|Data|Valido fino al|Scadenza|Pagato|Numero|Descrizione|Quantit\xE0|Prezzo unitario|Importo|Subtotale|Sconto|Consegna|Imposta|inclusa|Totale|Nome del cliente|Indirizzo del cliente|Nome della tua attivit\xE0|Coordinate bancarie|Partita IVA
ar:\u0639\u0631\u0636 \u0633\u0639\u0631|\u0641\u0627\u062A\u0648\u0631\u0629|\u0625\u064A\u0635\u0627\u0644|\u0645\u0646|\u0625\u0644\u0649|\u0627\u0644\u062A\u0627\u0631\u064A\u062E|\u0635\u0627\u0644\u062D \u062D\u062A\u0649|\u062A\u0627\u0631\u064A\u062E \u0627\u0644\u0627\u0633\u062A\u062D\u0642\u0627\u0642|\u0645\u062F\u0641\u0648\u0639|\u0627\u0644\u0631\u0642\u0645|\u0627\u0644\u0648\u0635\u0641|\u0627\u0644\u0643\u0645\u064A\u0629|\u0633\u0639\u0631 \u0627\u0644\u0648\u062D\u062F\u0629|\u0627\u0644\u0645\u0628\u0644\u063A|\u0627\u0644\u0645\u062C\u0645\u0648\u0639 \u0627\u0644\u0641\u0631\u0639\u064A|\u0627\u0644\u062E\u0635\u0645|\u0627\u0644\u062A\u0648\u0635\u064A\u0644|\u0627\u0644\u0636\u0631\u064A\u0628\u0629|\u0645\u0634\u0645\u0648\u0644\u0629|\u0627\u0644\u0625\u062C\u0645\u0627\u0644\u064A|\u0627\u0633\u0645 \u0627\u0644\u0639\u0645\u064A\u0644|\u0639\u0646\u0648\u0627\u0646 \u0627\u0644\u0639\u0645\u064A\u0644|\u0627\u0633\u0645 \u0646\u0634\u0627\u0637\u0643 \u0627\u0644\u062A\u062C\u0627\u0631\u064A|\u0627\u0644\u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0628\u0646\u0643\u064A\u0629|\u0627\u0644\u0631\u0642\u0645 \u0627\u0644\u0636\u0631\u064A\u0628\u064A
hi:\u0915\u094B\u091F\u0947\u0936\u0928|\u092C\u093F\u0932|\u0930\u0938\u0940\u0926|\u0935\u093F\u0915\u094D\u0930\u0947\u0924\u093E|\u0917\u094D\u0930\u093E\u0939\u0915|\u0924\u093E\u0930\u0940\u0916|\u0907\u0938 \u0924\u093E\u0930\u0940\u0916 \u0924\u0915 \u092E\u093E\u0928\u094D\u092F|\u092D\u0941\u0917\u0924\u093E\u0928 \u0915\u0940 \u0905\u0902\u0924\u093F\u092E \u0924\u093E\u0930\u0940\u0916|\u092D\u0941\u0917\u0924\u093E\u0928 \u0939\u094B \u0917\u092F\u093E|\u0928\u0902\u092C\u0930|\u0935\u093F\u0935\u0930\u0923|\u092E\u093E\u0924\u094D\u0930\u093E|\u090F\u0915 \u0915\u093E \u0926\u093E\u092E|\u0930\u0915\u092E|\u0909\u092A-\u092F\u094B\u0917|\u091B\u0942\u091F|\u0921\u093F\u0932\u0940\u0935\u0930\u0940|\u091F\u0948\u0915\u094D\u0938|\u0936\u093E\u092E\u093F\u0932|\u0915\u0941\u0932|\u0917\u094D\u0930\u093E\u0939\u0915 \u0915\u093E \u0928\u093E\u092E|\u0917\u094D\u0930\u093E\u0939\u0915 \u0915\u093E \u092A\u0924\u093E|\u0906\u092A\u0915\u0947 \u092C\u093F\u091C\u093C\u0928\u0947\u0938 \u0915\u093E \u0928\u093E\u092E|\u092C\u0948\u0902\u0915 \u0915\u0940 \u091C\u093E\u0928\u0915\u093E\u0930\u0940|\u091F\u0948\u0915\u094D\u0938 \u0928\u0902\u092C\u0930
pa:\u0A15\u0A4B\u0A1F\u0A47\u0A38\u0A3C\u0A28|\u0A2C\u0A3F\u0A71\u0A32|\u0A30\u0A38\u0A40\u0A26|\u0A35\u0A47\u0A1A\u0A23 \u0A35\u0A3E\u0A32\u0A3E|\u0A17\u0A3E\u0A39\u0A15|\u0A24\u0A3E\u0A30\u0A40\u0A16\u0A3C|\u0A07\u0A38 \u0A24\u0A3E\u0A30\u0A40\u0A16\u0A3C \u0A24\u0A71\u0A15 \u0A35\u0A48\u0A27|\u0A2D\u0A41\u0A17\u0A24\u0A3E\u0A28 \u0A26\u0A40 \u0A06\u0A16\u0A3C\u0A30\u0A40 \u0A24\u0A3E\u0A30\u0A40\u0A16\u0A3C|\u0A2D\u0A41\u0A17\u0A24\u0A3E\u0A28 \u0A39\u0A4B \u0A17\u0A3F\u0A06|\u0A28\u0A70\u0A2C\u0A30|\u0A35\u0A47\u0A30\u0A35\u0A3E|\u0A2E\u0A3E\u0A24\u0A30\u0A3E|\u0A07\u0A71\u0A15 \u0A26\u0A40 \u0A15\u0A40\u0A2E\u0A24|\u0A30\u0A15\u0A2E|\u0A09\u0A2A-\u0A1C\u0A4B\u0A5C|\u0A1B\u0A4B\u0A1F|\u0A21\u0A3F\u0A32\u0A40\u0A35\u0A30\u0A40|\u0A1F\u0A48\u0A15\u0A38|\u0A38\u0A3C\u0A3E\u0A2E\u0A32|\u0A15\u0A41\u0A71\u0A32|\u0A17\u0A3E\u0A39\u0A15 \u0A26\u0A3E \u0A28\u0A3E\u0A2E|\u0A17\u0A3E\u0A39\u0A15 \u0A26\u0A3E \u0A2A\u0A24\u0A3E|\u0A24\u0A41\u0A39\u0A3E\u0A21\u0A47 \u0A15\u0A3E\u0A30\u0A4B\u0A2C\u0A3E\u0A30 \u0A26\u0A3E \u0A28\u0A3E\u0A2E|\u0A2C\u0A48\u0A02\u0A15 \u0A26\u0A40 \u0A1C\u0A3E\u0A23\u0A15\u0A3E\u0A30\u0A40|\u0A1F\u0A48\u0A15\u0A38 \u0A28\u0A70\u0A2C\u0A30
ur:\u06A9\u0648\u0679\u06CC\u0634\u0646|\u0628\u0644|\u0631\u0633\u06CC\u062F|\u0641\u0631\u0648\u062E\u062A \u06A9\u0646\u0646\u062F\u06C1|\u06AF\u0627\u06C1\u06A9|\u062A\u0627\u0631\u06CC\u062E|\u0627\u0633 \u062A\u0627\u0631\u06CC\u062E \u062A\u06A9 \u062F\u0631\u0633\u062A|\u0627\u062F\u0627\u0626\u06CC\u06AF\u06CC \u06A9\u06CC \u0622\u062E\u0631\u06CC \u062A\u0627\u0631\u06CC\u062E|\u0627\u062F\u0627 \u06C1\u0648 \u06AF\u06CC\u0627|\u0646\u0645\u0628\u0631|\u062A\u0641\u0635\u06CC\u0644|\u062A\u0639\u062F\u0627\u062F|\u0641\u06CC \u0639\u062F\u062F \u0642\u06CC\u0645\u062A|\u0631\u0642\u0645|\u062C\u0632\u0648\u06CC \u06A9\u0644|\u0631\u0639\u0627\u06CC\u062A|\u0688\u06CC\u0644\u06CC\u0648\u0631\u06CC|\u0679\u06CC\u06A9\u0633|\u0634\u0627\u0645\u0644|\u06A9\u0644|\u06AF\u0627\u06C1\u06A9 \u06A9\u0627 \u0646\u0627\u0645|\u06AF\u0627\u06C1\u06A9 \u06A9\u0627 \u067E\u062A\u06C1|\u0622\u067E \u06A9\u06D2 \u06A9\u0627\u0631\u0648\u0628\u0627\u0631 \u06A9\u0627 \u0646\u0627\u0645|\u0628\u06CC\u0646\u06A9 \u06A9\u06CC \u062A\u0641\u0635\u06CC\u0644\u0627\u062A|\u0679\u06CC\u06A9\u0633 \u0646\u0645\u0628\u0631
bn:\u0995\u09CB\u099F\u09C7\u09B6\u09A8|\u0987\u09A8\u09AD\u09AF\u09BC\u09C7\u09B8|\u09B0\u09B8\u09BF\u09A6|\u09AC\u09BF\u0995\u09CD\u09B0\u09C7\u09A4\u09BE|\u0997\u09CD\u09B0\u09BE\u09B9\u0995|\u09A4\u09BE\u09B0\u09BF\u0996|\u09AE\u09C7\u09AF\u09BC\u09BE\u09A6|\u09AA\u09B0\u09BF\u09B6\u09CB\u09A7\u09C7\u09B0 \u09B6\u09C7\u09B7 \u09A4\u09BE\u09B0\u09BF\u0996|\u09AA\u09B0\u09BF\u09B6\u09CB\u09A7\u09BF\u09A4|\u09A8\u09AE\u09CD\u09AC\u09B0|\u09AC\u09BF\u09AC\u09B0\u09A3|\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3|\u098F\u0995\u099F\u09BF\u09B0 \u09A6\u09BE\u09AE|\u099F\u09BE\u0995\u09BE\u09B0 \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3|\u0989\u09AA\u09AE\u09CB\u099F|\u099B\u09BE\u09A1\u09BC|\u09A1\u09C7\u09B2\u09BF\u09AD\u09BE\u09B0\u09BF|\u0995\u09B0|\u0985\u09A8\u09CD\u09A4\u09B0\u09CD\u09AD\u09C1\u0995\u09CD\u09A4|\u09AE\u09CB\u099F|\u0997\u09CD\u09B0\u09BE\u09B9\u0995\u09C7\u09B0 \u09A8\u09BE\u09AE|\u0997\u09CD\u09B0\u09BE\u09B9\u0995\u09C7\u09B0 \u09A0\u09BF\u0995\u09BE\u09A8\u09BE|\u0986\u09AA\u09A8\u09BE\u09B0 \u09AC\u09CD\u09AF\u09AC\u09B8\u09BE\u09B0 \u09A8\u09BE\u09AE|\u09AC\u09CD\u09AF\u09BE\u0982\u0995\u09C7\u09B0 \u09A4\u09A5\u09CD\u09AF|\u0995\u09B0 \u09A8\u09AE\u09CD\u09AC\u09B0
id:Penawaran harga|Faktur|Kuitansi|Dari|Untuk|Tanggal|Berlaku hingga|Jatuh tempo|Lunas|Nomor|Keterangan|Jumlah|Harga satuan|Harga total|Subtotal|Diskon|Pengiriman|Pajak|termasuk|Total|Nama pelanggan|Alamat pelanggan|Nama usaha Anda|Rekening bank|Nomor pajak
tr:Fiyat teklifi|Fatura|Makbuz|G\xF6nderen|Al\u0131c\u0131|Tarih|Ge\xE7erlilik tarihi|Son \xF6deme tarihi|\xD6dendi|Numara|A\xE7\u0131klama|Miktar|Birim fiyat|Tutar|Ara toplam|\u0130ndirim|Teslimat|Vergi|dahil|Toplam|M\xFC\u015Fteri ad\u0131|M\xFC\u015Fteri adresi|\u0130\u015Fletmenizin ad\u0131|Banka bilgileri|Vergi numaras\u0131
ru:\u041A\u043E\u043C\u043C\u0435\u0440\u0447\u0435\u0441\u043A\u043E\u0435 \u043F\u0440\u0435\u0434\u043B\u043E\u0436\u0435\u043D\u0438\u0435|\u0421\u0447\u0451\u0442|\u041A\u0432\u0438\u0442\u0430\u043D\u0446\u0438\u044F|\u041E\u0442|\u041A\u043E\u043C\u0443|\u0414\u0430\u0442\u0430|\u0414\u0435\u0439\u0441\u0442\u0432\u0438\u0442\u0435\u043B\u044C\u043D\u043E \u0434\u043E|\u041E\u043F\u043B\u0430\u0442\u0438\u0442\u044C \u0434\u043E|\u041E\u043F\u043B\u0430\u0447\u0435\u043D\u043E|\u041D\u043E\u043C\u0435\u0440|\u041E\u043F\u0438\u0441\u0430\u043D\u0438\u0435|\u041A\u043E\u043B\u0438\u0447\u0435\u0441\u0442\u0432\u043E|\u0426\u0435\u043D\u0430 \u0437\u0430 \u0435\u0434\u0438\u043D\u0438\u0446\u0443|\u0421\u0443\u043C\u043C\u0430|\u041F\u0440\u043E\u043C\u0435\u0436\u0443\u0442\u043E\u0447\u043D\u044B\u0439 \u0438\u0442\u043E\u0433|\u0421\u043A\u0438\u0434\u043A\u0430|\u0414\u043E\u0441\u0442\u0430\u0432\u043A\u0430|\u041D\u0430\u043B\u043E\u0433|\u0432\u043A\u043B\u044E\u0447\u0451\u043D|\u0418\u0442\u043E\u0433\u043E|\u0418\u043C\u044F \u043A\u043B\u0438\u0435\u043D\u0442\u0430|\u0410\u0434\u0440\u0435\u0441 \u043A\u043B\u0438\u0435\u043D\u0442\u0430|\u041D\u0430\u0437\u0432\u0430\u043D\u0438\u0435 \u0432\u0430\u0448\u0435\u0433\u043E \u0431\u0438\u0437\u043D\u0435\u0441\u0430|\u0411\u0430\u043D\u043A\u043E\u0432\u0441\u043A\u0438\u0435 \u0440\u0435\u043A\u0432\u0438\u0437\u0438\u0442\u044B|\u041D\u0430\u043B\u043E\u0433\u043E\u0432\u044B\u0439 \u043D\u043E\u043C\u0435\u0440
zh:\u62A5\u4EF7\u5355|\u8D26\u5355|\u6536\u636E|\u5356\u65B9|\u5BA2\u6237|\u65E5\u671F|\u6709\u6548\u671F\u81F3|\u4ED8\u6B3E\u671F\u9650|\u5DF2\u4ED8\u6B3E|\u7F16\u53F7|\u9879\u76EE|\u6570\u91CF|\u5355\u4EF7|\u91D1\u989D|\u5C0F\u8BA1|\u6298\u6263|\u914D\u9001\u8D39|\u7A0E|\u5DF2\u542B|\u5408\u8BA1|\u5BA2\u6237\u59D3\u540D|\u5BA2\u6237\u5730\u5740|\u60A8\u7684\u5546\u5BB6\u540D\u79F0|\u94F6\u884C\u4FE1\u606F|\u7A0E\u53F7
ja:\u898B\u7A4D\u66F8|\u8ACB\u6C42\u66F8|\u9818\u53CE\u66F8|\u767A\u884C\u8005|\u5B9B\u5148|\u65E5\u4ED8|\u6709\u52B9\u671F\u9650|\u304A\u652F\u6255\u671F\u9650|\u652F\u6255\u6E08\u307F|\u756A\u53F7|\u54C1\u76EE|\u6570\u91CF|\u5358\u4FA1|\u91D1\u984D|\u5C0F\u8A08|\u5272\u5F15|\u914D\u9001\u6599|\u7A0E|\u8FBC\u307F|\u5408\u8A08|\u304A\u5BA2\u69D8\u540D|\u304A\u5BA2\u69D8\u306E\u4F4F\u6240|\u304A\u5E97\u30FB\u4F1A\u793E\u306E\u540D\u524D|\u632F\u8FBC\u5148|\u767B\u9332\u756A\u53F7`.split("\n").forEach((l) => {
    const i = l.indexOf(":");
    WORDS[l.slice(0, i)] = l.slice(i + 1).split("|").reduce((o, w, k) => {
      o[ORDER[k]] = w;
      return o;
    }, {});
  });
  const S0 = (v, n) => String(v == null ? "" : v).replace(/\s+/g, " ").trim().slice(0, n || 160), biz = () => {
    try {
      return S.biz || {};
    } catch (_) {
      return {};
    }
  };
  const num = (v) => {
    if (typeof v === "number") return isFinite(v) ? v : null;
    const s = String(v == null ? "" : v).replace(/[^\d.,-]/g, "");
    if (!/\d/.test(s)) return null;
    const i = Math.max(s.lastIndexOf("."), s.lastIndexOf(",")), n = i < 0 ? +s : s.length - i - 1 === 3 && s.indexOf(s[i]) === i && s[i] === "," ? +s.replace(/,/g, "") : +(s.slice(0, i).replace(/[.,]/g, "") + "." + s.slice(i + 1));
    return isFinite(n) ? n : null;
  };
  const bare = (s) => String(s).replace(/\p{Nd}/gu, (c) => {
    for (let z = c.codePointAt(0), k = 0; k < 10; k++) {
      if (!/\p{Nd}/u.test(String.fromCodePoint(z - k - 1))) return k;
    }
    return c;
  }).replace(/\D/g, "").replace(/^0+(?=\d)/, "").replace(/0+$/, "");
  const numbers = (t) => new Set((String(t || "").match(/\p{Nd}[\p{Nd}.,' \u00a0\u202f]*/gu) || []).reduce((a, x) => a.concat([bare(x)], x.trim().split(/[ \u00a0\u202f]+/).map(bare)), []).filter(Boolean));
  const iso = (d) => /^\d{4}-\d\d-\d\d$/.test(d || "") && !isNaN(Date.parse(d)) ? d : "", today = () => {
    const d = /* @__PURE__ */ new Date();
    return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  }, plus = (d, n) => new Date(Date.parse(d) + n * 864e5).toISOString().slice(0, 10);
  function ask(kind, text, old) {
    const L = Object.keys(EN).filter((k) => !["quote", "invoice", "receipt"].includes(k) || k === kind);
    return (old ? `This is a ${EN[kind].toLowerCase()} as data:
${JSON.stringify(old)}

The person wants this change: ${text}

Reply with the whole JSON object after the change and nothing else.` : `Read this request for a ${EN[kind].toLowerCase()} and reply with one JSON object and nothing else.

REQUEST: ${text || "the one talked about in this conversation"}`) + `

Copy only what the person said. Never calculate and never add a price, date, name, tax or condition that is not there: leave that key out.
{"lang":"two-letter code of the language of the request, or of the language they want the paper in","currency":"three-letter code, only if a currency was named","customer":"","address":"","items":[{"name":"short name in the language of the paper, singular","qty":1,"unit":"only h, kg, day or the like","price":0}],"discount":{"percent":0,"amount":0},"delivery":0,"tax":{"name":"VAT","percent":0,"included":false},"date":"YYYY-MM-DD","until":"YYYY-MM-DD","number":"","note":"only a condition the person wrote","labels":{}}
price is for one piece; if only the price for all of them together was given, use "sum" instead of "price". If lang is not one of en ${Object.keys(WORDS).join(" ")}, labels holds these words translated for a business paper: ${JSON.stringify(L.reduce((o, k) => {
      o[k] = EN[k];
      return o;
    }, {}))}`;
  }
  function read(answer, kind, said, old) {
    let s = String(answer || ""), a = s.indexOf("{"), z = s.lastIndexOf("}"), j = null;
    if (a < 0 || z <= a) return null;
    s = s.slice(a, z + 1);
    for (const t2 of [s, s.replace(/,\s*([\]}])/g, "$1").replace(/[“”]/g, '"')]) if (!j) try {
      j = JSON.parse(t2);
    } catch (_) {
    }
    if (!j || typeof j !== "object") return null;
    const have = numbers(said + (old ? " " + JSON.stringify(old) : "")), real = (v) => v != null && v !== 0 && (!have.size || have.has(bare(String(v)))), P = { kind, lang: /^[a-z]{2,3}(-\w+)?$/i.test(j.lang || "") ? j.lang.toLowerCase() : "en", labels: {}, items: [] };
    if (j.labels && typeof j.labels === "object") {
      for (const k in EN) if (typeof j.labels[k] === "string" && j.labels[k].trim()) P.labels[k] = S0(j.labels[k], 40);
    }
    for (const i of (Array.isArray(j.items) ? j.items : []).slice(0, 60)) {
      if (!i || typeof i !== "object") continue;
      const name = S0(i.name, 140), q = num(i.qty);
      let p = num(i.price), x = { name: name.charAt(0).toUpperCase() + name.slice(1), qty: q > 0 ? q : 1, price: null };
      if (!name) continue;
      if (i.unit && !/^(?:x|each|pcs?|pieces?|items?|units?|st(?:k|ck|ück)?\.?|unid\w*|uds?|un|pi[eè]ces?|pz|adet|buah|шт\.?|个|個|नग|पीस|عدد|قطعة|টি)$/i.test(String(i.unit).trim())) x.unit = S0(i.unit, 8);
      const all = num(i.sum);
      if (all != null && real(all) && !(p != null && real(p))) x.sum = all;
      else if (p != null && (real(p) || /free|gratis/i.test(said) && p === 0)) x.price = p;
      P.items.push(x);
    }
    if (!P.items.length) P.items.push({ name: "", qty: 1, price: null });
    const d = j.discount || {}, t = j.tax || {}, dp = num(d.percent), da = num(d.amount), tp = num(t.percent), dl = num(j.delivery);
    if (real(dp) && dp <= 100) P.discount = { percent: dp };
    else if (real(da)) P.discount = { amount: da };
    if (real(dl) && dl > 0) P.delivery = dl;
    if (real(tp) && tp < 100) P.tax = { name: S0(t.name, 20), percent: tp, included: t.included === true };
    const cur = S0(j.currency, 3).toUpperCase();
    if (/^[A-Z]{3}$/.test(cur)) P.currency = cur;
    else if (old && old.currency) P.currency = old.currency;
    const low = S0(said, 9e3).toLowerCase(), known = (v) => v && (old && JSON.stringify(old).toLowerCase().includes(v.toLowerCase()) || v.toLowerCase().split(/[\s,.]+/).filter((w) => w.length > 1).every((w) => low.includes(w)));
    for (const k of ["customer", "address", "number", "note"]) {
      const v = S0(j[k], k === "note" ? 400 : 160);
      if (known(v) || k === "note" && v && v.split(" ").some((w) => w.length > 4 && low.includes(w.toLowerCase()))) P[k] = v;
    }
    if (iso(j.date)) P.date = j.date;
    if (iso(j.until) && j.until >= (P.date || today())) P.until = j.until;
    if (old) {
      for (const k of ["me", "bank"]) if (old[k]) P[k] = old[k];
    }
    P.date = P.date || old && old.date || today();
    if (kind !== "receipt") P.until = P.until || old && old.until || plus(P.date, kind === "quote" ? 30 : 14);
    return P;
  }
  const R = (n) => Math.round((n + Number.EPSILON * Math.sign(n)) * 100) / 100;
  function sums(P) {
    let ok = true;
    const lines = P.items.map((i) => {
      const v = i.sum != null ? R(i.sum) : i.price != null ? R(i.qty * i.price) : null;
      if (v == null) ok = false;
      return v;
    }), sub = R(lines.reduce((a, b) => a + (b || 0), 0));
    const disc = !P.discount ? 0 : P.discount.percent ? R(sub * P.discount.percent / 100) : R(Math.min(P.discount.amount, sub)), net = R(sub - disc + (P.delivery || 0)), p = P.tax ? P.tax.percent : 0, tax = !p ? 0 : P.tax.included ? R(net - net / (1 + p / 100)) : R(net * p / 100);
    return { ok, lines, sub, disc, tax, total: P.tax && !P.tax.included ? R(net + tax) : net };
  }
  function compose(P) {
    const b = biz(), own = P.lang === "en" ? EN : WORDS[P.lang.split("-")[0]], L = (k) => own ? own[k] : P.labels[k] || EN[k], cur = P.currency || b.cur || "", en = P.lang === "en", tag = en ? "en-" + ({ GBP: "GB", USD: "US", INR: "IN", AUD: "AU", CAD: "CA", NZD: "NZ", EUR: "IE", AED: "AE", ZAR: "ZA", SGD: "SG", PKR: "PK" }[cur] || (/^en-([A-Z]{2})/.exec(typeof navigator === "undefined" ? "" : navigator.language || "") || [])[1] || "GB") : P.lang, loc = tag + "-u-nu-latn", s = sums(P), cell = (v) => String(v).replace(/\|/g, "/"), gap = (k) => "[" + L(k) + "]";
    let fmt, qf;
    try {
      const own2 = (o) => new Intl.NumberFormat(loc, Object.assign({ style: "currency", currency: cur }, o));
      if (!cur) fmt = new Intl.NumberFormat(loc, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
      else try {
        fmt = own2(/^(GBP|EUR|INR|JPY|PKR|BDT|TRY|RUB|BRL)$/.test(cur) ? { currencyDisplay: "narrowSymbol" } : {});
      } catch (_) {
        fmt = own2();
      }
      qf = new Intl.NumberFormat(loc, { maximumFractionDigits: 3 });
    } catch (_) {
      fmt = qf = new Intl.NumberFormat("en", { maximumFractionDigits: 2 });
    }
    const m = (v) => v == null ? "\u2013" : fmt.format(v).replace(/\u202f/g, "\xA0").replace(/[\u200e\u200f\u061c]/g, ""), day = (d) => {
      try {
        return new Intl.DateTimeFormat(tag + "-u-ca-gregory-nu-latn", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(d));
      } catch (_) {
        return d;
      }
    }, pc = (n) => qf.format(n) + "%";
    const me = P.me || b.biz || b.me ? [P.me || b.biz || b.me, b.place, b.phone, b.mail, b.link, P.kind !== "quote" && b.taxno ? L("taxno") + ": " + b.taxno : ""].filter(Boolean).map(cell) : [gap("myname")];
    const who = [P.customer || gap("name"), P.address || (P.kind === "invoice" ? gap("address") : "")].filter(Boolean).map(cell);
    const when = [day(P.date)].concat(P.kind === "invoice" ? [L("number") + ": " + (P.number || gap("number"))] : P.number ? [L("number") + ": " + P.number] : [], P.kind === "receipt" ? [L("paid")] : [(P.kind === "quote" ? L("until") : L("pay")) + ": " + day(P.until)]);
    const row = (a, v, strong) => `| | | ${strong ? "**" + a + "**" : a} | ${strong ? "**" + v + "**" : v} |`;
    const t = [
      `# ${L(P.kind)}`,
      "",
      `| ${L("from")} | ${L("to")} | ${L("date")} |`,
      "|:---|:---|:---|",
      `| ${me.join("<br>")} | ${who.join("<br>")} | ${when.map(cell).join("<br>")} |`,
      "",
      `| ${L("item")} | ${L("qty")} | ${L("price")} | ${L("amount")} |`,
      "|:---|---:|---:|---:|"
    ].concat(P.items.map((i, k) => `| ${cell(i.name || gap("item"))} | ${qf.format(i.qty)}${i.unit ? "\xA0" + cell(i.unit) : ""} | ${i.price != null ? m(i.price) : i.sum != null ? m(i.sum / i.qty) : gap("price")} | ${m(s.lines[k])} |`));
    if (P.discount || P.delivery || P.tax) t.push(row(L("subtotal"), s.ok ? m(s.sub) : "\u2013"));
    if (P.discount) t.push(row(L("discount") + (P.discount.percent ? " " + pc(P.discount.percent) : ""), s.ok ? m(-s.disc) : "\u2013"));
    if (P.delivery) t.push(row(L("delivery"), m(P.delivery)));
    const tn = P.tax && (P.tax.name || L("tax")) + " " + pc(P.tax.percent);
    if (P.tax && !P.tax.included) t.push(row(tn, s.ok ? m(s.tax) : "\u2013"));
    t.push(row(L("total"), s.ok ? m(s.total) : "\u2013", true));
    if (P.tax && P.tax.included) t.push(row(tn + " (" + L("included") + ")", s.ok ? m(s.tax) : "\u2013"));
    if (P.kind === "invoice") t.push("", "## " + L("mybank"), b.bank ? String(b.bank).replace(/\n+/g, "\n\n") : P.bank || gap("mybank"));
    if (P.note) t.push("", P.note);
    return t.join("\n");
  }
  function open(P) {
    const b = biz(), o = [];
    if (!P.me && !b.biz && !b.me) o.push(["me", T("Your business name"), ""]);
    if (!P.customer) o.push(["customer", T("Customer name"), ""]);
    if (P.kind === "invoice") {
      if (!P.address) o.push(["address", T("Customer address"), ""]);
      if (!P.number) o.push(["number", T("Invoice number"), "", false, nextNo()]);
    }
    P.items.forEach((i, k) => {
      if (!i.name) o.push(["n" + k, T("What did you do or sell?"), ""], ["q" + k, T("Quantity"), "decimal"]);
      if (i.price == null && i.sum == null) o.push(["p" + k, T("Price each") + (i.name ? ": " + i.name : ""), "decimal"]);
    });
    if (P.kind === "invoice" && !b.bank && !P.bank) o.push(["bank", T("Bank details or payment link"), ""]);
    return o;
  }
  function nextNo() {
    let last = "";
    try {
      last = S.billNo || "";
    } catch (_) {
    }
    const m = /^(.*?)(\d+)$/.exec(last), y = today().slice(0, 4);
    return m && (!/^20\d\d\D/.test(last) || last.startsWith(y)) ? m[1] + String(+m[2] + 1).padStart(m[2].length, "0") : y + "-001";
  }
  function fill(P, v) {
    P = JSON.parse(JSON.stringify(P));
    const b = biz();
    for (const k in v) {
      const x = S0(v[k], k === "bank" ? 300 : 160), i = P.items[+k.slice(1)];
      if (!x) continue;
      if (/^[nqp]\d+$/.test(k) && i) {
        const n = num(x);
        if (k[0] === "n") i.name = x;
        else if (n != null && n >= 0) i[k[0] === "q" ? "qty" : "price"] = n;
      } else if (k === "me" || k === "bank") {
        if (b[k === "me" ? "biz" : "bank"]) continue;
        try {
          S.biz = Object.assign({}, S.biz, { [k === "me" ? "biz" : "bank"]: x });
        } catch (_) {
          P[k] = x;
        }
      } else {
        P[k] = x;
        if (k === "number" && P.kind === "invoice") try {
          S.billNo = x;
        } catch (_) {
        }
      }
    }
    return P;
  }
  const css = `#kcG .bd{padding:4px 20px 20px}#kcG .sp{margin:0 0 18px;color:var(--kd-soft,var(--muted));font-size:16px;line-height:1.45}#kcG label{display:block;margin:0 0 16px;font-size:14px;font-weight:600;color:var(--kd-text,var(--text));overflow-wrap:anywhere}
#kcG input{display:block;box-sizing:border-box;width:100%;margin-top:6px;min-height:48px;padding:12px 14px;border:1px solid var(--kd-rule,var(--line));border-radius:12px;background:var(--kd-ground,var(--bg));color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:400;outline:0}#kcG input:focus{border-color:var(--kd-gold,#cda650)}
#kcG .sf{display:flex;gap:10px;padding:12px 20px calc(14px + env(safe-area-inset-bottom,0px));border-top:1px solid var(--kd-line,var(--line))}#kcG .sf button{flex:1;min-height:48px;border-radius:999px;border:1px solid var(--kd-rule,var(--line));background:none;color:var(--kd-text,var(--text));font-family:inherit;font-size:16px;font-weight:600;line-height:1.2;padding:0 16px;cursor:pointer}#kcG .sf .k-yes{background:var(--kd-gold,#cda650);border-color:transparent;color:var(--kd-ink,#17130a)}`;
  let el = null;
  function form(fields, done) {
    if (!el || !el.isConnected) {
      const st = document.createElement("style");
      st.textContent = css;
      document.head.appendChild(st);
      el = document.createElement("div");
      el.className = "sheet";
      el.id = "kcG";
      document.body.appendChild(el);
      const shut = () => el.classList.remove("show");
      el.addEventListener("click", (e) => {
        if (e.target === el || e.target.closest("[data-close]")) shut();
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          e.stopPropagation();
          shut();
        }
      });
      el.shut = shut;
    }
    el.innerHTML = `<form class="card" role="dialog" aria-modal="true" aria-label="${E(T("Fill in the gaps"))}" novalidate><div class="hd"><b>${E(T("Fill in the gaps"))}</b><button type="button" class="iconbtn" data-close aria-label="${E(T("Close"))}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="bd"><p class="sp">${E(T("KC does not make facts up, so it left these open. Fill in what you know."))}</p>${fields.map((f) => `<label><span${f[3] ? " data-noi18n" : ""}>${E(f[1])}</span><input name="${E(f[0])}" value="${E(f[4] || "")}" autocomplete="off" maxlength="300"${f[2] ? ` inputmode="${f[2]}"` : ""}></label>`).join("")}</div><div class="sf"><button type="button" data-close>${E(T("Cancel"))}</button><button type="submit" class="k-yes">${E(T("Save"))}</button></div></form>`;
    el.firstChild.onsubmit = (e) => {
      e.preventDefault();
      const v = {};
      el.querySelectorAll("input").forEach((i2) => {
        if (i2.value.trim()) v[i2.name] = i2.value.trim();
      });
      el.shut();
      if (Object.keys(v).length) done(v);
    };
    el.classList.add("show");
    const i = [...el.querySelectorAll("input")].find((x) => !x.value);
    if (i) i.focus();
  }
  const MINE = [[/^(?:your|my|sender'?s?) (?:full )?name$/i, "me"], [/^(?:your |my )?(?:business|company|shop) name$/i, "biz"], [/^(?:your |my )?(?:business |company )?address$/i, "place"], [/^(?:your |my )?(?:phone|telephone)(?: number)?$/i, "phone"], [/^(?:your |my )?e-?mail(?: address)?$/i, "mail"], [/^(?:your |my )?website$/i, "link"]];
  function gaps(text, own) {
    const b = biz();
    return KCTools.gaps(text).map((g, k) => {
      const f = own === false ? null : MINE.find((x) => x[0].test(g));
      return ["g" + k, g.charAt(0).toUpperCase() + g.slice(1), /phone|telefon/i.test(g) ? "tel" : /e-?mail/i.test(g) ? "email" : "", true, f ? b[f[1]] || "" : "", g];
    });
  }
  function put(text, list, v) {
    let t = String(text);
    for (const f of list) if (v[f[0]]) t = t.split("[" + f[5] + "]").join(v[f[0]].replace(/\|/g, "/"));
    return t;
  }
  window.kcBill = { ask, read, sums, compose, open, fill, form, gaps, put, EN };
})();
