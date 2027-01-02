/* KC free web search: questions about today get fresh results without any key.
   Sources, all free, keyless, open to browsers (CORS) and allowed in an app that sells a subscription (terms read on 26 Dec 2026):
     - GDELT DOC 2.0 news index (api.gdeltproject.org): headlines from world news, last few days
     - Wikipedia in the person's language: facts, background, where a place is, and its daily page of world news
     - MET Norway (api.met.no): weather for a named place. CC BY 4.0, so the source is named. (Open-Meteo is for non-commercial use only.)
     - Frankfurter (api.frankfurter.dev): exchange rates of 133 central banks, gold, silver, bitcoin
     - Crossref (api.crossref.org): scientific studies with their DOI
   How it works: when a question needs the web (the Web search toggle, deep research,
   or a question about news / today / weather / prices / scores / studies), KC first uses a search
   model if the user has one (Groq key or KC Pro). If not, it fetches results here,
   hands them to the free model with numbered sources, and adds a Sources list to the answer.
   Only the search words leave the phone, never the chat. Private profile and
   local-only mode never search. */
(function(){
"use strict";
if(window.kcFreeSearch) return;

const NEEDS=/\b(today|tonight|yesterday|tomorrow|this (week|month|year)|latest|recent(ly)?|breaking|news|headlines?|currently|current (news|events|price|rate|situation|status|president|prime minister|chief minister|ceo|champion|weather)|right now|at the moment|live (score|scores|updates?|match)|scores?|result of|results of|weather|forecast|temperature (in|at|of|today)|rain(ing)? (in|today|tomorrow)|price of|prices of|price today|gold rate|petrol price|stock price|share price|exchange rate|dollar rate|election|trending|who won|who is the (current|new)|what happened|aaj|khabar|mausam)\b/i;
/* The same in other languages. Letters of any alphabet end a word (no \b, which only knows English letters). Chinese, Japanese and Korean have no spaces to look for. */
const rx=(s,f)=>{ try{ return new RegExp(s,f); }catch(_){ return /$^/; } };   /* a very old phone knows no \p: then only the English words count */
const W=(words,flags="iu")=>rx("(?:^|[^\\p{L}\\p{M}])(?:"+words+")(?![\\p{L}\\p{M}])",flags);
const SKY="weather|forecast|mausam|wetter(?:bericht|vorhersage)?|m[ée]t[ée]o|clima(?= (?:en|em|no|na|hoy|hoje|mañana|amanhã) )|clima(?= (?:hoy|hoje|mañana|amanhã))|pron[oó]stico|previs[aã]o do tempo|tiempo (?:en|hace|hará)|cuaca|hava(?:\\s?durumu| nasıl| kaç)|погод[аеуы]|الطقس|طقس|موسم|मौसम|ਮੌਸਮ|আবহাওয়া(?:র)?|weerbericht|het weer(?= (?:in|op|morgen|vandaag|bij|van) )|che tempo|pogod[aęy]|időjárás|thời tiết|هوای|погоді|väder(?:prognos(?:en)?)?|vädret|počasí|vremea|καιρ[όο]ς?", SKY_CJK="天气|天氣|날씨";
const RATE="exchange rates?|rate|price|worth|cost|convert|wechselkurs|kurs(?:u|a|y)?|preis|umrechnen|taux(?: de change)?|cours|prix|convertir|cotizaci[oó]n|tipo de cambio|precio|cota[cç][aã]o|c[aâ]mbio|pre[cç]o|converter|harga|nilai tukar|d[oö]viz|fiyat[ıi]?(?:lar[ıi])?|kaç|курс(?:а|ы)?|цена|цены|стоит|سعر|صرف|ریٹ|قیمت|بھاؤ|रेट|भाव|कीमत|दाम|दर|ਰੇਟ|ਭਾਅ|ਕੀਮਤ|দাম|দর|হার|cambio|prezzo|árfolyam|ára|cena|koers|prijs|tỷ giá|giá|نرخ", RATE_CJK="汇率|匯率|价格|價格|金价|金價|多少|為替|レート|価格|いくら|환율|가격|시세";
const PAPER="studies (?:on|about|show|say|prove|that|find|found|link|into|of)|(?:do|any|are there|recent|new|real|scientific|show me|find|find me|what|which|published|cite|give me) studies|(?:a|any|the|new|recent) study (?:on|about|show[ns]?|that|found|proves?)|research papers?|papers (?:on|about)|scientific(?:ally)? (?:proven|evidence|paper|papers|articles?)|peer.reviewed|clinical trials?|meta.?analys[ei]s|systematic reviews?|doi|studien|wissenschaftliche[nr]?|estudios(?: cient[ií]ficos)?|art[ií]culos cient[ií]ficos|[ée]tudes scientifiques|estudos(?: cient[ií]ficos)?|artigos cient[ií]ficos|jurnal|penelitian|bilimsel|исследовани[яей]|научны[ех]|دراسات|أبحاث|تحقیقی مقالے|शोध पत्र|अध्ययन|ਖੋਜ ਪੱਤਰ|গবেষণা(?:পত্র)?", PAPER_CJK="论文|論文|研究表明|논문";
const FRESH="nachrichten|schlagzeilen|aktienkurs|goldpreis|noticias|titulares|elecciones|actualit[ée]s?|[ée]lections|not[ií]cias|manchetes|elei[cç][oõ]es|berita|pemilu|haberler[iı]?|son dakika|se[cç]im sonu[cç]lar[ıi]|новост[иейях]+|выборы|أخبار|اخبار|الأخبار|الانتخابات|خبریں|خبر|समाचार|ख़?बर(?:ें)?|चुनाव|ਖ਼ਬਰ(?:ਾਂ)?|ਖਬਰ(?:ਾਂ)?|ਚੋਣਾਂ|খবর|সংবাদ|নির্বাচন|notizie|elezioni|nieuws|wiadomo[śs]ci|h[ií]rek|новини|tin tức|nyheter", FRESH_CJK="新闻|新聞|股价|股價|选举|選挙|ニュース|株価|뉴스|주가|선거";
const isSky=W(SKY), skyCJK=new RegExp(SKY_CJK+"|天気"), isRate=W(RATE), rateCJK=new RegExp(RATE_CJK), isPaper=W(PAPER), paperCJK=new RegExp(PAPER_CJK), isNews=W("news|headlines?|"+FRESH), newsCJK=new RegExp(FRESH_CJK), needMore=W(SKY+"|"+FRESH+"|"+PAPER), needCJK=new RegExp([SKY_CJK,"の天気|天気",PAPER_CJK,FRESH_CJK].join("|"));
const STOP=new Set("a an the of in on at to for from by with and or is are was were be been what whats what's who whom which when where why how do does did can could should would will please tell me give show find search latest recent current today news about any some this that these those i my we our you your it its there here now right live update updates happened happening".split(" "));

/* The language of the question: its alphabet, else the language on screen. KC's codes are Wikipedia's codes, but for these. */
const WIKI={zht:"zh",fil:"tl"}, NEWS={de:"german",es:"spanish",fr:"french",pt:"portuguese",id:"indonesian",tr:"turkish",ru:"russian",ar:"arabic",ur:"urdu",hi:"hindi",pa:"punjabi",bn:"bengali",zh:"chinese",ja:"japanese",ko:"korean",it:"italian",vi:"vietnamese",th:"thai",fa:"persian",pl:"polish",nl:"dutch",uk:"ukrainian",ro:"romanian",hu:"hungarian",el:"greek",cs:"czech",he:"hebrew",sv:"swedish",da:"danish",no:"norwegian",fi:"finnish",bg:"bulgarian",ta:"tamil",te:"telugu",mr:"marathi",gu:"gujarati",ml:"malayalam",kn:"kannada"};
const ENGLISH=/\b(the|what|what's|whats|is|are|was|how|who|when|where|which|why|in|of|for|and|to|today|latest|news|weather|price)\b/i;
function langOf(q){ let l="en"; try{ const k=window.kcI18n; l=/^[\x00-\x7f\s’‘“”–—]*$/.test(q)&&ENGLISH.test(q)&&!/\b(das|ist|der|die|und|wie|el|la|los|que|como|est|les|des|una|qual|berapa|di|yang|bir|nedir)\b/i.test(q)?"en":String(k&&k.textLang(q)||"en").split("-")[0].toLowerCase(); if(k&&k.lang==="fil"&&l!=="en") l="tl"; }catch(_){} return /^[a-z]{2,3}$/.test(WIKI[l]||l)?WIKI[l]||l:"en"; }
const api=(l,q)=>"https://"+l+".wikipedia.org/w/api.php?format=json&origin=*&"+q;

let gdeltNext=0;
/* one question every five seconds. Stop ends the wait at once and gives the place back */
async function gdeltSlot(signal){ const w=gdeltNext-Date.now(); gdeltNext=Math.max(Date.now(),gdeltNext)+5200; if(w<=0) return !signal?.aborted;
  return new Promise(ok=>{ const end=()=>{ clearTimeout(t); signal?.removeEventListener?.("abort",end); if(signal?.aborted) gdeltNext-=5200; ok(!signal?.aborted); }, t=setTimeout(end,w); if(signal?.aborted) end(); else signal?.addEventListener?.("abort",end); }); }
async function getJSON(url, signal, ms=9000){
  const ac=new AbortController(), t=setTimeout(()=>ac.abort(),ms);
  const stop=()=>ac.abort(); signal?.addEventListener?.("abort",stop);
  try{ const r=await fetch(url,{signal:ac.signal}); if(!r.ok) throw new Error(r.status); const tx=await r.text(); try{ return JSON.parse(tx); }catch(_){ return null; } }
  finally{ clearTimeout(t); signal?.removeEventListener?.("abort",stop); }
}
function keywords(q){
  const other=langOf(q)!=="en";
  return String(q).toLowerCase().replace(/https?:\/\/\S+/g," ").replace(CJK_FILL," ").replace(/[^\p{L}\p{M}\p{N}\s-]/gu," ").split(/\s+/).filter(w=>(w.length>2||/[^\x00-\x7f]{2}/.test(w))&&!STOP.has(w)&&!(other&&FILL.has(w))).slice(0,8);
}
const gDate=s=>{ const m=/^(\d{4})(\d\d)(\d\d)T(\d\d)(\d\d)/.exec(s||""); return m?`${m[1]}-${m[2]}-${m[3]}`:""; };

async function news(q, signal){
  const kw=keywords(q), l=langOf(q); if(!kw.length) return [];
  const tries=[kw.slice(0,4), kw.slice(0,2)].filter((t,i,a)=>t.length&&(i===0||t.join()!==a[0].join()));
  for(const t of tries){
    if(!await gdeltSlot(signal)) return [];
    const query=t.map(w=>w.includes("-")?`"${w}"`:w).join(" ")+" sourcelang:"+(NEWS[l]||"english");
    let failed=false;
    const j=await getJSON("https://api.gdeltproject.org/api/v2/doc/doc?format=json&mode=artlist&maxrecords=8&sort=hybridrel&timespan=7d&query="+encodeURIComponent(query),signal).catch(()=>{ failed=true; return null; });
    if(failed) return [];   /* offline or GDELT down: don't queue a second try */
    const arts=(j&&j.articles)||[];
    const seen=new Set(), out=[];
    for(const a of arts){ const k=(a.title||"").toLowerCase().slice(0,60); if(!a.url||!a.title||seen.has(k)) continue; seen.add(k); out.push({title:a.title.trim(),url:a.url,site:a.domain||"",date:gDate(a.seendate),kind:"news"}); }
    if(out.length) return out.slice(0,6);
  }
  return [];
}
async function wiki(q, signal){
  const kw=keywords(q).slice(0,5).join(" "); if(!kw) return [];
  const ask=async l=>{ const j=await getJSON(api(l,"action=query&generator=search&gsrlimit=3&prop=extracts|info&exintro=1&explaintext=1&exlimit=3&exchars=900&inprop=url&gsrsearch="+encodeURIComponent(kw)),signal).catch(()=>null);
    return Object.values((j&&j.query&&j.query.pages)||{}).sort((a,b)=>(a.index||0)-(b.index||0)).filter(p=>p.extract).map(p=>({title:p.title+" (Wikipedia)",url:p.fullurl||("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(p.title)),site:l==="en"?"wikipedia.org":l+".wikipedia.org",text:p.extract.replace(/\s+/g," ").trim(),kind:"wiki"})); };
  const l=langOf(q), mine=await ask(l); return mine.length||l==="en"?mine:ask("en");
}
/* "What's the news?" names no subject, so there is nothing to look up. Wikipedia's editors keep a page for each day: what happened, with the newspaper behind each line. */
async function world(q, signal){
  if(!(isNews.test(q)||newsCJK.test(q)) || keywords(q).filter(w=>!isNews.test(w)&&!newsCJK.test(w)&&!/^(world|top|international|global|headline|important|main|big|biggest|major|wichtigsten|principales|internacional(?:es)?|dunia|dünya|мир[аеу]?|мировые|दुनिया|देश)$/.test(w)).length) return [];
  const day=async back=>{ const d=new Date(Date.now()-back*864e5), iso=d.toISOString().slice(0,10), page="Portal:Current events/"+d.getUTCFullYear()+" "+["January","February","March","April","May","June","July","August","September","October","November","December"][d.getUTCMonth()]+" "+d.getUTCDate();
    const j=await getJSON(api("en","action=parse&prop=wikitext&page="+encodeURIComponent(page)),signal).catch(()=>null), w=j&&j.parse&&j.parse.wikitext&&j.parse.wikitext["*"]||"", out=[];
    for(const line of w.split("\n")){ const s=/\[(https?:\/\/[^\s\]]+)\s+\(+([^\]]*?)\)+\]/.exec(line); if(!/^\*/.test(line)||!s) continue; const text=line.replace(/\[https?:[^\]]*\]/g,"").replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g,"$1").replace(/\{\{[^}]*\}\}|'{2,}|<[^>]*>|^\*+/g,"").replace(/\s+/g," ").trim(); if(text.length>30) out.push({title:text.slice(0,330),url:s[1],site:s[2].replace(/'{2,}/g,"").trim(),date:iso,kind:"news"}); }
    return out; };
  const [a,b]=await Promise.all([day(0),day(1)]); return a.concat(b).slice(0,8);
}
/* Weather. MET Norway wants to know the place as numbers: Wikipedia has them for every town, in every language and spelling. */
const FILL=new Set("wie ist das der die den dem wird es und für von heute morgen jetzt quel quelle quels fait fera temps est sera aujourd hui demain les des dans pour que qué cuál cómo como está hace hará hoy mañana ahora para por del las los una uno qual quais fazer está hoje amanhã agora dos das bagaimana apa hari ini besok sekarang yang untuk nasıl bugün yarın şimdi nedir ne bir için какая какой какие сегодня завтра сейчас будет что как ما هو هي كيف اليوم غدا الآن في حالة کیا ہے ہیں کا کی کے میں آج کل کیسا کیسی ابھی क्या है हैं का की के में आज कल कैसा कैसी कैसे अभी को से ਕੀ ਹੈ ਦਾ ਦੀ ਦੇ ਵਿੱਚ ਅੱਜ ਕੱਲ੍ਹ ਕਿਵੇਂ ਹੁਣ আজ আজকের কাল কেমন কী এখন আছে oggi domani com come sarà della nel vandaag morgen dziś jutro jest dzisiaj ma holnap milyen сьогодні".split(" "));
const CJK_FILL=/今天|明天|现在|現在|今日|明日|本周|本週|怎么样|怎麼樣|如何|是什么|是什麼|什么|多少|最新|的|の|は|を|が|どう|ですか|教えて|について|오늘|내일|지금|어때|알려줘|[？?。！，、]/g;
const PLACE_FILL=/^(az|today|tonight|tomorrow|now|current|will|there|in|at|on|like|be|it|or|a|an|im|am|à|a|au|aux|en|de|du|da|do|di|le|la|l|el|il|o|os|as|no|na|em|e|i|w|и|в|во|на|بـ|ہو|से|ਤੋਂ|weather|week|weekend|hot|cold|rain|days?|hours?|next|hourly|degrees|celsius|fahrenheit)$/i;
const sayTemp=c=>Math.round(c)+"°C ("+Math.round(c*1.8+32)+"°F)";
/* "heavyrainshowersandthunder_day" is one of 83 names: put together from the same few words */
const sayCode=s=>{ s=String(s||"").split("_")[0]; const one={clearsky:"clear sky",fair:"mostly clear",partlycloudy:"partly cloudy",cloudy:"cloudy",fog:"fog"}[s]; if(one) return one; const m=/^(light|heavy)?s{0,2}(rain|sleet|snow)(showers)?(andthunder)?$/.exec(s); return m?[m[1],m[2],m[3]].filter(Boolean).join(" ")+(m[4]?" and thunder":""):s||"—"; };
function placeIn(q){
  const m=/\b(?:in|at|for|of)\s+([\p{L}][\p{L} .'-]{1,40}?)(?:\s+(?:today|tomorrow|now|this|right|next|weather|forecast|like|on)\b|[?.!,]|$)/iu.exec(q);
  if(m&&langOf(q)==="en"&&!/^(the|this|next|my|a) /i.test(m[1])) return m[1].trim();
  if(!isSky.test(q)&&!skyCJK.test(q)) return "";
  const rest=q.replace(new RegExp(SKY_CJK+"|天気","g")," ").replace(CJK_FILL," ").replace(W(SKY,"giu")," ").replace(/\d+/g," ").split(/[^\p{L}\p{M}'’-]+/u).map(w=>w.replace(/['’]\p{L}{1,4}$/u,"").replace(/^[ld]['’]/i,"")).filter(w=>w.length>1&&!STOP.has(w.toLowerCase())&&!FILL.has(w.toLowerCase())&&!PLACE_FILL.test(w));
  return rest.slice(0,4).join(" ");
}
async function towns(place, l, signal){
  const ask=async l=>{ const j=await getJSON(api(l,"action=query&generator=search&gsrlimit=5&prop=coordinates|description&gsrsearch="+encodeURIComponent(place)),signal).catch(()=>null);
    return Object.values((j&&j.query&&j.query.pages)||{}).sort((a,b)=>(a.index||0)-(b.index||0)).filter(p=>p.coordinates&&p.coordinates[0]&&(p.coordinates[0].globe||"earth")==="earth"); };
  let L=await ask(l); if(!L.length&&l!=="en") L=await ask("en"); return L.map(p=>({town:p.title,about:p.description||"",lat:+p.coordinates[0].lat.toFixed(2),lon:+p.coordinates[0].lon.toFixed(2)}));
}
const where=async(place,l,signal)=>{ const p=(await towns(place,l,signal))[0]; return p?{name:p.town+(p.about?" ("+p.about+")":""),lat:p.lat,lon:p.lon}:null; };
/* the forecast of MET Norway as numbers: now, and day by day. kc-today.js shows it, a weather question puts it into words */
async function forecast(at, signal){
  const w=await getJSON("https://api.met.no/weatherapi/locationforecast/2.0/compact?lat="+at.lat+"&lon="+at.lon,signal).catch(()=>null), list=w&&w.properties&&w.properties.timeseries||[]; if(!list.length) return null;
  /* the service speaks UTC: the sun's own time is near enough to say which day an hour belongs to */
  const shift=Math.round(at.lon/15)*36e5, days={}, now=list.filter(x=>Date.parse(x.time)<=Date.now()).pop()||list[0], d=now.data.instant.details, soon=now.data.next_1_hours||now.data.next_6_hours||{};
  for(const x of list){ const t=new Date(Date.parse(x.time)+shift), key=t.toISOString().slice(0,10), day=days[key]=days[key]||{min:99,max:-99,rain:0,code:"",near:99}, c=x.data.instant.details.air_temperature, next=x.data.next_1_hours||x.data.next_6_hours, six=x.data.next_6_hours||x.data.next_12_hours; day.min=Math.min(day.min,c); day.max=Math.max(day.max,c); if(next) day.rain+=next.details&&next.details.precipitation_amount||0; if(six&&Math.abs(t.getUTCHours()-11)<day.near){ day.near=Math.abs(t.getUTCHours()-11); day.code=six.summary.symbol_code; } }
  return {d,soon,days,updated:w.properties.meta.updated_at.slice(0,10)};
}
async function weather(q, signal){
  if(!isSky.test(q)&&!skyCJK.test(q)&&!/\b(temperature|rain(ing)?|snow(ing)?|hot|cold) (?:is it )?(in|at|today|tomorrow)\b/i.test(q)) return [];
  const place=placeIn(q); if(!place) return [];
  const at=await where(place,langOf(q),signal); if(!at) return [];
  const f=await forecast(at,signal); if(!f) return []; const {d,soon,days,updated}=f;
  const say=Object.entries(days).slice(0,6).map(([k,v])=>`${k}: ${sayCode(v.code)}, ${sayTemp(v.min)} to ${sayTemp(v.max)}, rain or snow ${v.rain.toFixed(1)} mm`).join("; ");
  return [{title:"Weather for "+at.name+", data from MET Norway",url:"https://www.yr.no/en/forecast/daily-table/"+at.lat+","+at.lon,site:"yr.no",kind:"weather",date:updated,
    text:`Now: ${sayTemp(d.air_temperature)}, ${sayCode(soon.summary&&soon.summary.symbol_code)}, humidity ${Math.round(d.relative_humidity)}%, wind ${Math.round(d.wind_speed*3.6)} km/h. Forecast by day (the first day only counts the hours still to come): ${say}.`}];
}
/* Money: what one is worth in the other, from central banks. Names in many languages; three capital letters are always understood. */
const MONEY=[["XAU","gold(?:preis|price|en)?|oro|ouro|emas|alt[ıi]n|золот[оаоу]+|الذهب|ذهب|سون[اے]|सोन[ाे]|ਸੋਨ[ਾੇ]|সোনা(?:র)?|goud|z[łl]ot[oa]|arany|طلا|l'or","黄金|黃金|金价|金價|金価格|금값"],["XAG","silver|silber|plata|prata|perak|g[üu]m[üu][şs]|серебр[оа]|الفضة|فضة|چاندی|चा[ँं]दी|ਚਾਂਦੀ|রুপা(?:র)?|argento","白银|白銀|銀価格"],["BTC","bitcoins?|биткоин[аеы]?|بيتكوين|बिटकॉइन|বিটকয়েন","比特币|比特幣|ビットコイン|비트코인"],["ETH","ethereum|ether",""],
  ["USD","us dollars?|dollars?|d[óo]lar(?:es|ı)?|us-dollar|доллар[аыеов]*|دولار|ڈالر|डॉलर|ਡਾਲਰ|ডলার(?:ের)?|dollaro|dollari|dol[aá]r[aóy]*|\\$","美元|美金|ドル|달러"],["EUR","euros?|евро|يورو|یورو|यूरो|ਯੂਰੋ|ইউরো|€","欧元|歐元|ユーロ|유로"],["GBP","(?:british )?pounds?|pfund|livres? sterling|libras?|sterlin|фунт[аыов]*|پاؤنڈ|جنيه إسترليني|पाउंड|ਪੌਂਡ|পাউন্ড|£","英镑|英鎊|ポンド|파운드"],["INR","(?:indian )?rupees?|rupien?|roupies?|rupias? indias?|रुपय[ाेों]+|रुपए|ਰੁਪ[ਈਏਆ]+|₹","卢比|ルピー"],["PKR","pakistani rupees?|پاکستانی روپ[ےیہ]+|روپ[ےیہ]+",""],["AED","dirhams?|درهم|درہم|दिरहम|ਦਿਰਹਮ",""],["SAR","riyals?|ريال|ریال",""],["JPY","(?:japanese )?yen|иен[аы]?|येन|¥","日元|日圓|日本円|엔화"],["CNY","yuan|renminbi|юан[ьяей]+|युआन","人民币|人民幣|人民元|위안"],["HUF","forints?|forint(?:ban|ot)?",""],["TRY","(?:turkish )?lira(?:s[ıi])?|₺",""],["RUB","rubles?|roubles?|рубл[ьяейю]+|₽","卢布"],["BRL","reais|real brasileiro|brazilian reals?",""],["IDR","rupiah|rupiahs",""],["BDT","taka|টাকা(?:য়)?",""],["CHF","(?:swiss )?francs?|franken",""],["PLN","z[łl]ot(?:y|ych|ego)|злот[ыйх]+",""],["KRW","(?:south )?korean won","한국 돈"],["THB","baht",""],["VND","dong|đồng",""],["UAH","hryvnias?|грив(?:на|ни|ень)|₴",""],["NGN","naira|₦",""],["ZAR","rands?",""],["PHP","philippine pesos?",""],["MXN","mexican pesos?|pesos? mexicanos?",""],["CAD","canadian dollars?",""],["AUD","australian dollars?",""],["NZD","new zealand dollars?",""],["SGD","singapore dollars?",""],["MYR","ringgit",""],["SEK","swedish kron[ao]r?",""],["NOK","norwegian kroner?",""],["DKK","danish kroner?",""],["CZK","korun[ay]?|koruna",""],["RON","lei",""],["LKR","sri lankan rupees?",""],["NPR","nepal(?:i|ese) rupees?",""],["EGP","egyptian pounds?|جنيه",""],["KES","kenyan shillings?",""],["GHS","cedis?",""],["ILS","shekels?|₪",""]].map(([c,w,x])=>[c,rx("(?:^|[^\\p{L}\\p{M}])("+w+")(?![\\p{L}\\p{M}])","giu"),x&&new RegExp(x,"g")]);
const CODES=new Set("USD EUR GBP INR PKR AED SAR JPY CNY HUF TRY RUB BRL IDR BDT CHF PLN KRW THB VND UAH NGN ZAR PHP MXN CAD AUD NZD SGD MYR SEK NOK DKK CZK RON LKR NPR EGP KES GHS ILS HKD TWD ARS CLP COP PEN QAR KWD BHD OMR JOD MAD TND DZD XAU XAG BTC ETH BGN ISK RSD GEL AMD AZN KZT UZS TZS UGX ETB".split(" "));
const NAMES={XAU:"gold",XAG:"silver",BTC:"bitcoin",ETH:"ethereum"};
function monies(q){
  let left=" "+q+" "; const found=[];
  /* the longer name wins: "pakistani rupees" is not Indian rupees, so each name found is taken out before the next one looks */
  const many=MONEY.slice().sort((a,b)=>(/ rupees| dollars| pounds| pesos| reals|kron/.test(b[1].source)&&!/^(USD|INR|GBP)$/.test(b[0]))-(/ rupees| dollars| pounds| pesos| reals|kron/.test(a[1].source)&&!/^(USD|INR|GBP)$/.test(a[0])));
  for(const m of left.matchAll(/(^|[^A-Za-z])([A-Za-z]{3})(?![A-Za-z])/g)){ const c=m[2].toUpperCase(); if(CODES.has(c)&&(m[2]===c||(/\d\s*$/.test(left.slice(0,m.index+1))&&!/^(try|pen|mad|cop|ron)$/i.test(m[2]))||/^(usd|eur|gbp|inr|pkr|aed|huf|btc|eth|jpy|cny|idr|bdt)$/.test(m[2]))) found.push([m.index,c]); }
  for(const [c,re,x] of many) for(const r of [re,x]) if(r) left=left.replace(r,(all,...a)=>{ found.push([a[a.length-2],c]); return " ".repeat(all.length); });
  return found.sort((a,b)=>a[0]-b[0]).map(f=>f[1]).filter((c,i,a)=>a.indexOf(c)===i);
}
const near=n=>{ const a=Math.abs(n); return a>=1000?Math.round(n).toLocaleString("en-US"):a>=1?String(+n.toFixed(4)):String(+n.toPrecision(4)); };
/* A question about what money is worth, and nothing else: "a price list in euros for my bakery" and "an invoice for 500 euros and 20 dollars shipping" are work, not a question. */
const JOIN=/(^|[^\p{L}\p{M}])(to|in|into|vs|versus|is|zu|en|em|ke|ile|kaç|v|в|إلى|في|یہ|में|कितन[ेाी]|ਵਿੱਚ|ਕਿੰਨੇ|কত|how much|how many|wie ?viel|combien|cu[áa]nt[oa]s?|quant[oai]s?|berapa|сколько|كم|کتن[ےا]|hány|mennyi)(?![\p{L}\p{M}])|→|=|多少|いくら|얼마/iu;
function aboutMoney(q){
  if(q.length>160) return null; const m=monies(q); if(!m.length) return null; const asks=isRate.test(q)||rateCJK.test(q);
  let rest=q; for(const [,a,b] of MONEY){ rest=rest.replace(a," "); if(b) rest=rest.replace(b," "); } rest=rest.replace(W(RATE,"giu")," ").replace(new RegExp(RATE_CJK,"g")," ").replace(/\b[A-Z]{3}\b/g," ").replace(/[\d.,]+/g," ");
  const more=keywords(rest).filter(w=>!/^(much|many|gram|grams|gramm|gramo|tola|ounce|carat|karat|22k|24k|kitne|kitna|value|india|pakistan|dubai)$/.test(w)&&!CODES.has(w.toUpperCase())).length;
  if(m.length>1&&(asks||(/\d/.test(q)&&JOIN.test(q)))&&more<4) return {m,pair:true};
  return asks&&more<3?{m,pair:false}:null;
}
async function rates(q, signal){
  const about=aboutMoney(q); if(!about) return []; const {m,pair}=about;
  const base=m[0], metal=/^XA/.test(base), from=new Date(Date.now()-30*864e5).toISOString().slice(0,10), get=u=>getJSON("https://api.frankfurter.dev/v2/rates?base="+base+"&"+u,signal).catch(()=>null);
  const mine=pair?[m[1]]:(metal?["USD","EUR","GBP","INR","PKR","AED"]:["USD","EUR","GBP","INR","PKR","AED","CNY","JPY","BRL","TRY","RUB","IDR","BDT","HUF"]).filter(c=>c!==base), list=await get(pair?"from="+from+"&quotes="+m[1]:"quotes="+mine.join(",")); if(!Array.isArray(list)||!list.length) return [];
  const name=NAMES[base]?NAMES[base]+" (1 "+(metal?"troy ounce":base)+")":"1 "+base, last=list[list.length-1], line=[];
  if(pair){ const r=last.rate, c=last.quote, first=list[0], n=/\d[\d.,\s]*\d|\d/.exec(q), num=n&&!metal?(s=>{ s=s.replace(/\s/g,""); if(/[.,]\d{3}([.,]\d{3})*$/.test(s)&&!/[.,]\d{1,2}$/.test(s)) return +s.replace(/[.,]/g,""); const i=Math.max(s.lastIndexOf("."),s.lastIndexOf(",")); return i<0?+s:+(s.slice(0,i).replace(/[.,]/g,"")+"."+s.slice(i+1)); })(n[0]):0;
    line.push(`${name} = ${near(r)} ${c}`, `1 ${c} = ${near(1/r)} ${base}`); if(num>0&&num!==1&&isFinite(num)) line.push(`${num} ${base} = ${(num*r).toLocaleString("en-US",{maximumFractionDigits:2})} ${c}`, `${num} ${c} = ${(num/r).toLocaleString("en-US",{maximumFractionDigits:2})} ${base}`); if(metal) line.push(`1 gram = ${near(r/31.1034768)} ${c}`,`10 grams = ${near(r/3.11034768)} ${c}`); if(first.date!==last.date) line.push(`${first.date}: ${near(first.rate)} ${c} (${(100*(r/first.rate-1)).toFixed(1)}% since then)`); }
  else for(const x of list) line.push(`${name} = ${near(x.rate)} ${x.quote}`+(metal?`, 1 gram = ${near(x.rate/31.1034768)} ${x.quote}, 10 grams = ${near(x.rate/3.11034768)} ${x.quote}`:""));
  return [{title:(NAMES[base]?"Price of "+NAMES[base]:"Exchange rate of "+base)+(pair?" in "+last.quote:"")+", Frankfurter",url:"https://frankfurter.dev/",site:"frankfurter.dev",date:last.date,kind:"rate",
    text:line.join("; ")+". Reference rates, published once or a few times a day, not live trading prices"+(metal?". Pure metal on the world market: shops add tax, duty and making charges, and 22 carat is 91.6% of it.":": banks and money changers add their own margin.")}];
}
/* Studies that exist. An AI that writes a source from memory can invent it; these come from the register that gives out the DOI numbers. */
async function papers(q, signal){
  if(!isPaper.test(q)&&!paperCJK.test(q)) return [];
  const kw=q.replace(W(PAPER,"giu")," ").replace(new RegExp(PAPER_CJK,"g")," ").replace(CJK_FILL," "), words=keywords(kw).filter(w=>!/^(there|show|shows|showing|proof|evidence|research|science|link|links|source|sources|cite|list|best|summari[sz]e|help|helps|really|does|people|paper|article|articles|write)$/.test(w)); if(!words.length) return [];
  const j=await getJSON("https://api.crossref.org/works?rows=15&filter=type:journal-article,has-abstract:true&select=title,DOI,published,container-title,abstract,is-referenced-by-count&query.bibliographic="+encodeURIComponent(words.join(" ")),signal,9000).catch(()=>null);
  const plain=s=>String(s||"").replace(/<jats:title>[^<]*<\/jats:title>/g," ").replace(/<[^>]+>/g," ").replace(/&lt;[^&]*&gt;|&amp;/g," ").replace(/\s+/g," ").trim(), hit=t=>words.filter(w=>t.toLowerCase().includes(w.slice(0,6))).length;
  return ((j&&j.message&&j.message.items)||[]).map(x=>({x,title:plain((x.title||[])[0]),text:plain(x.abstract)})).filter(o=>o.title&&o.text.length>120&&!/retract|withdrawn|erratum|correction to/i.test(o.title)&&hit(o.title+" "+o.text)>=Math.min(2,words.length)).sort((a,b)=>hit(b.title)-hit(a.title)||(b.x["is-referenced-by-count"]||0)-(a.x["is-referenced-by-count"]||0)).slice(0,5)
    .map(({x,title,text})=>{ const y=((x.published||{})["date-parts"]||[[]])[0][0]||""; return {title:title.slice(0,220),url:"https://doi.org/"+x.DOI,site:plain((x["container-title"]||[])[0])||"Crossref",date:String(y),kind:"paper",text:`Study, cited ${x["is-referenced-by-count"]||0} times. From its summary: ${text.slice(0,700)}`}; });
}

/* Facts about a person, a place or an event: the best articles, and from the whole text of each only the places that speak about the question.
   The start of an article alone (wiki above) often lacks the answer. 6 seconds at most */
/* The person waits for the first word meanwhile: after five seconds KC answers with what was found so far, or without */
function lookUp(q, signal){
  const ac=new AbortController(), stop=()=>ac.abort(), got=[]; signal?.addEventListener?.("abort",stop); if(signal?.aborted) stop();
  return new Promise(ok=>{ const end=()=>{ clearTimeout(t); signal?.removeEventListener?.("abort",stop); ok([...got].filter(Boolean)); }, t=setTimeout(()=>{ end(); stop(); },5000); lookUpAll(q,ac.signal,got).then(end,end); });
}
async function lookUpAll(q, signal, got){
  const all=keywords(q), names=(String(q).match(/\s\p{Lu}[\p{L}\p{M}'’-]+/gu)||[]).map(w=>w.trim().replace(/['’]s$/,"")), tries=[all.slice(0,7).join(" "), names.slice(0,4).join(" "), all.slice(0,3).join(" ")].filter((t,i,a)=>t&&a.indexOf(t)===i);
  const find=async l=>{ for(const t of tries){ const j=await getJSON(api(l,"action=query&list=search&srlimit=3&srprop=&srsearch="+encodeURIComponent(t)),signal,3000).catch(()=>null), hits=((j&&j.query&&j.query.search)||[]).map(x=>x.title).filter(t=>!/\((?:disambiguation|Begriffsklärung|homonymie|desambiguación|desambiguação)\)/i.test(t)); if(hits.length) return hits.slice(0,2); if(signal?.aborted||!j) break; } return []; };
  const open=async(l,t,room)=>{ const j=await getJSON(api(l,"action=query&prop=extracts|info&explaintext=1&exlimit=1&inprop=url&redirects=1&titles="+encodeURIComponent(t)),signal,4000).catch(()=>null), p=Object.values((j&&j.query&&j.query.pages)||{})[0]; if(!p||!p.extract) return null;
    const x=String(p.extract).replace(/\n+==+ (?:See also|References|Notes|External links|Further reading|Einzelnachweise|Weblinks|Literatur) ==+[\s\S]*$/,""), E=window.kcEngine; return {title:p.title+" (Wikipedia)",url:p.fullurl||("https://"+l+".wikipedia.org/wiki/"+encodeURIComponent(p.title)),site:l+".wikipedia.org",kind:"wiki",text:(E?E.pick(x,q,room,600):x.slice(0,room)).replace(/^\[This file is long[^\]]*\]\n/,"").replace(/\s*\n\s*/g,"\n").trim()}; };
  let l=langOf(q), hits=await find(l); if(!hits.length&&l!=="en"&&!signal?.aborted){ l="en"; hits=await find(l); }
  await Promise.all(hits.map(async (t,i)=>{ got[i]=await open(l,t,i?1500:2800); }));
}
async function search(q, signal){
  const none=()=>[], [w,m,p,d]=await Promise.all([weather(q,signal).catch(none), rates(q,signal).catch(none), papers(q,signal).catch(none), world(q,signal).catch(none)]);
  /* a rate or a forecast is the answer by itself: no headlines that merely contain the word */
  if((w.length||m.length)&&!isNews.test(q)&&!newsCJK.test(q)&&!/\b(why|because|warum|pourquoi)\b/i.test(q)) return [...w,...m,...p];
  if(d.length) return d;
  const [n,k]=await Promise.all([p.length?[]:news(q,signal).catch(none), wiki(q,signal).catch(none)]);
  return [...w,...m,...p,...n,...k].slice(0,10);
}

const textOf=c=>typeof c==="string"?c:Array.isArray(c)?c.filter(x=>x&&x.type==="text").map(x=>x.text).join(" "):"";
function lastUser(msgs){ for(let i=msgs.length-1;i>=0;i--) if(msgs[i].role==="user") return i; return -1; }
const blocked=()=>{ try{ return S.platinum?.profile==="private" || !!window.KeyChatLocalOnly?.enabled; }catch(_){ return false; } };
function hasSearchModel(opts){ try{ return candidates({vision:!!opts.vision,search:true}).length>0; }catch(_){ return false; } }

/* Does this question need the web? */
const needs=q=>NEEDS.test(q)||needMore.test(q)||needCJK.test(q)||!!(q.length<160&&aboutMoney(q));

const orig=window.routeChat;
if(typeof orig!=="function") return;
window.routeChat=async function(messages, opts, onToken, signal){
  opts=opts||{}; onToken=onToken||(()=>{});
  const li=lastUser(messages||[]); const q=opts.ask!=null?String(opts.ask):li>=0?textOf(messages[li].content):"";   /* ask: the person's own words, when the message to the AI holds KC's instructions */
  /* Code changes the person's own files: "my number is …" or "the price is …" there is no question for the web. With "Only KC's own AI" on, words go to a search service only when Search was tapped. */
  const auto=!opts.search && !S.ownOnly && !opts.vision && !opts.noAuto && q.length<600 && needs(q.replace(/\[Attached file:[\s\S]*$/,""));
  if((!opts.search && !auto) || blocked() || !q.trim()) return orig(messages,opts,onToken,signal);
  if(hasSearchModel(opts)){
    /* the search model first; if it is busy or gone, the free sources below still answer */
    try{ return await orig(messages,{...opts,search:true},onToken,signal); }
    catch(e){ if(e&&e.stopped||signal?.aborted) throw e; onToken(""); }
  }
  onToken("_Searching the web…_");
  let items=[]; try{ items=await search(q.slice(0,300),signal); }catch(_){}
  if(signal?.aborted) return orig(messages,{...opts,search:false},onToken,signal);
  onToken("");
  /* an explicit search (toggle, deep research, research tools) that found nothing stops here, so nothing is written from memory as if it were searched */
  if(!items.length && opts.search) throw Object.assign(new Error("Web search found no results right now. Try again in a minute, or ask in other words."),{fix:"search"});
  const today=new Date().toISOString().slice(0,10);
  const block=items.length
    ? `WEB RESULTS fetched just now (${today}). Use them to answer. Cite them inline as [1], [2]. Headlines are titles only: say what they report, do not invent details beyond them. If they do not answer the question, say so plainly and do not guess.\n`+items.map((it,i)=>`[${i+1}] ${it.title} — ${it.site}${it.date?" — "+it.date:""}\n${it.url}${it.text?"\n"+it.text:""}`).join("\n\n")
    : `[Note for the assistant, never to be repeated: looking this up on the web on ${today} brought nothing. In the language the question above is written in, whatever place it is about, and in one or two short sentences of your own, say that you could not look this up just now and that asking again in a minute may work. Do not make up news, prices, weather, scores or events. If you know something about it for certain, add it and say it may be out of date.]`;
  const msgs=messages.map((m,i)=>i===li?{...m,content:typeof m.content==="string"?m.content+"\n\n"+block:Array.isArray(m.content)?m.content.concat([{type:"text",text:"\n\n"+block}]):m.content}:m);
  const r=await orig(msgs,{...opts,search:false},onToken,signal);
  /* list only the sources the answer actually used ([n] citations); none cited means none listed */
  const used=new Set(Array.from(String(r&&r.text||"").matchAll(/\[(\d{1,2})\]/g)).map(m=>+m[1]).filter(n=>n>=1&&n<=items.length));
  if(r && used.size){
    r.text=(r.text||"")+"\n\n**Sources**\n"+items.map((it,i)=>used.has(i+1)?`${i+1}. [${it.title.replace(/[\[\]]/g,"")}](${it.url})${it.date?" · "+it.date:""}`:"").filter(Boolean).join("\n");
    r.meta={...(r.meta||{}),freeSearch:items.length};
  }
  return r;
};
window.kcFreeSearch={search,lookUp,towns,forecast,langOf,news,wiki,weather,rates,papers,world,keywords,monies,placeIn,needs,NEEDS};
})();
