/* KC's fixed food and repair rules (kc-safe.js), asked one by one. No browser, no AI: node .github/safe-test.cjs
   A line: language | words | what must be found (+ between two, - for nothing). The search looks at all 14 allergens, so nothing may be found that isn't there. */
"use strict";
const S = require("../kc-safe.js"); let bad = 0, n = 0;
const check = (name, got, want) => { n++; if (got !== want) { bad++; console.log("FAIL " + name + "\n   wanted " + want + "\n   got    " + got); } }, set = a => [...a].sort().join("+") || "-", sort = s => s.trim() === "-" ? "-" : set(s.trim().split("+"));
const FOOD = `
en|200 g butter|milk
en|2 tbsp tahini|sesame
en|400 ml coconut milk|-
en|1 pinch nutmeg|-
en|1 butternut squash|-
en|2 eggplants|-
en|3 eggs, beaten|egg
en|soy sauce|soy+gluten
en|100 g buckwheat flour|-
en|rice noodles|-
en|egg noodles|egg+gluten
en|peanut butter|peanut
en|almond milk|nuts
en|oat milk|gluten
en|cocoa butter|-
en|Worcestershire sauce|fish
en|basil pesto|milk+nuts
en|mayonnaise|egg
en|vegetable stock cube|celery
en|dry white wine|sulph
en|red wine vinegar|-
en|gluten-free pasta|-
en|gluten-free soy sauce|soy
en|dairy-free yoghurt|-
en|lactose-free milk|milk
en|vegan butter|-
en|paneer|milk
en|ghee|milk
en|hummus|sesame
en|oyster mushrooms|-
en|oyster sauce|mollusc
en|prawns|crust
en|squid rings|mollusc
en|fish sauce|fish
en|panko|gluten
en|cream of tartar|-
en|corn tortillas|-
en|chicken thighs|-
en|1 onion|-
en|2 cloves garlic|-
en|olive oil|-
en|chestnuts|-
en|lupin flour|gluten+lupin
en|Dijon mustard|mustard
en|butter beans|-
en|cashews|nuts
en|water chestnuts|-
en|frying pan|-
en|sesame oil|sesame
de|250 g Weizenmehl|gluten
de|Haselnüsse, gehackt|nuts
de|2 Eier|egg
de|Eisbergsalat|-
de|Reis|-
de|Kokosmilch|-
de|Muskatnuss|-
de|Butternut-Kürbis|-
de|Buttermilch|milk
de|Sahnesauce|milk
de|Knollensellerie|celery
de|Gemüsebrühe|celery
de|mittelscharfer Senf|mustard
de|Erdnussbutter|peanut
de|Garnelen|crust
de|Austernpilze|-
de|Tintenfisch|mollusc
de|Sojasauce|soy+gluten
de|Mandelmilch|nuts
de|Haferflocken|gluten
de|Hafermilch|gluten
de|glutenfreie Nudeln|-
de|Reisnudeln|-
de|Rotwein|sulph
de|Weintrauben|-
de|Paniermehl|gluten
de|Hühnerfleisch|-
de|Schweinefleisch|-
de|Leberkäse|-
de|Lachsfilet|fish
de|Sesamöl|sesame
de|Mandarinen|-
de|Buchweizenmehl|-
de|Petersilie|-
de|1 Zwiebel|-
de|weiße Bohnen|-
es|mantequilla|milk
es|leche de coco|-
es|nuez moscada|-
es|nueces|nuts
es|pan rallado|gluten
es|harina de maíz|-
es|harina de trigo|gluten
es|gambas|crust
es|huevos|egg
es|mostaza|mustard
es|mejillones|mollusc
es|maní|peanut
es|vino blanco|sulph
es|apio|celery
es|tortillas de maíz|-
es|atún en lata|fish
es|pechuga de pollo|-
es|manteca de cerdo|-
es|bebida de almendras|nuts
fr|crème fraîche|milk
fr|lait de coco|-
fr|noix de muscade|-
fr|noix|nuts
fr|noix de Saint-Jacques|mollusc
fr|pâtes|gluten
fr|farine de sarrasin|-
fr|œufs|egg
fr|crevettes|crust
fr|moutarde|mustard
fr|céleri|celery
fr|beurre de cacahuète|peanut
fr|pleurotes|-
fr|pommes de terre|-
fr|poulet rôti|-
fr|poisson blanc|fish
fr|pois chiches|-
fr|vin rouge|sulph
pt|manteiga|milk
pt|leite de coco|-
pt|noz-moscada|-
pt|farinha de mandioca|-
pt|pão de queijo|milk+egg
pt|camarões|crust
pt|amendoim|peanut
pt|castanha de caju|nuts
pt|ovos|egg
pt|macarrão|gluten
pt|feijão preto|-
pt|lula|mollusc
pt|bacalhau|fish
pt|peito de frango|-
id|kacang hijau|-
id|bumbu kacang|peanut
id|kecap manis|soy+gluten
id|santan|-
id|tepung beras|-
id|tepung terigu|gluten
id|telur|egg
id|terasi|crust
id|tempe|soy
id|udang|crust
id|cumi-cumi|mollusc
id|jamur tiram|-
id|susu|milk
id|daging ayam|-
id|kecap ikan|fish
tr|tereyağı|milk
tr|tahin|sesame
tr|un|gluten
tr|mısır unu|-
tr|2 yumurta|egg
tr|ceviz|nuts
tr|hindistan cevizi sütü|-
tr|beyaz peynir|milk
tr|karides|crust
tr|yer fıstığı|peanut
tr|sütlü çikolata|milk
tr|uzun taneli pirinç|-
tr|kereviz|celery
tr|midye|mollusc
tr|tavuk göğsü|-
tr|arpacık soğan|-
ru|сливочное масло|milk
ru|кокосовое молоко|-
ru|пшеничная мука|gluten
ru|рисовая мука|-
ru|яйца|egg
ru|сыр|milk
ru|сырой картофель|-
ru|мускатный орех|-
ru|грецкие орехи|nuts
ru|креветки|crust
ru|горчица|mustard
ru|арахисовая паста|peanut
ru|томатная паста|-
ru|кунжут|sesame
ru|сельдерей|celery
ru|кальмары|mollusc
ru|куриная грудка|-
ru|гречка|-
ru|лосось|fish
hi|मक्खन|milk
hi|घी|milk
hi|नारियल का दूध|-
hi|जायफल|-
hi|गेहूं का आटा|gluten
hi|चावल का आटा|-
hi|मूंगफली|peanut
hi|काजू|nuts
hi|तिल|sesame
hi|सरसों का तेल|mustard
hi|अंडे|egg
hi|पनीर|milk
hi|आलू|-
hi|मछली|fish
hi|झींगा|crust
hi|बेसन|-
pa|ਮੱਖਣ|milk
pa|ਮੱਕੀ ਦਾ ਆਟਾ|-
pa|ਕਣਕ ਦਾ ਆਟਾ|gluten
pa|ਨਾਰੀਅਲ ਦਾ ਦੁੱਧ|-
pa|ਮੂੰਗਫਲੀ|peanut
pa|ਬਦਾਮ|nuts
pa|ਅੰਡੇ|egg
pa|ਸਰ੍ਹੋਂ ਦਾ ਤੇਲ|mustard
pa|ਪਿਆਜ਼|-
pa|ਮੱਛੀ|fish
ur|مکھن|milk
ur|ناریل کا دودھ|-
ur|میدہ|gluten
ur|چاول کا آٹا|-
ur|مونگ پھلی|peanut
ur|انڈے|egg
ur|بادام|nuts
ur|تل|sesame
ur|آلو|-
ur|مچھلی|fish
ar|زبدة|milk
ar|حليب جوز الهند|-
ar|جوزة الطيب|-
ar|طحينة|sesame
ar|بيض|egg
ar|فاصوليا بيضاء|-
ar|دقيق القمح|gluten
ar|دقيق الذرة|-
ar|الجمبري|crust
ar|لوز|nuts
ar|فول سوداني|peanut
ar|خردل|mustard
ar|دجاج|-
ar|سمك السلمون|fish
ar|كرفس|celery
bn|মাখন|milk
bn|নারকেলের দুধ|-
bn|চিনাবাদাম|peanut
bn|ময়দা|gluten
bn|চালের গুঁড়া|-
bn|ডিম|egg
bn|চিংড়ি|crust
bn|ইলিশ মাছ|fish
bn|সরিষার তেল|mustard
bn|আলু|-
bn|তিল|sesame
zh|黄油|milk
zh|椰奶|-
zh|芝麻酱|sesame
zh|花生酱|peanut
zh|酱油|soy+gluten
zh|鸡蛋|egg
zh|米粉|-
zh|面粉|gluten
zh|虾仁|crust
zh|蚝油|mollusc
zh|鱿鱼|mollusc
zh|鱼露|fish
zh|鲈鱼|fish
zh|土豆|-
zh|鸡胸肉|-
zh|平菇|-
zh|腰果|nuts
zh|豆腐|soy
zh|麵粉|gluten
zh|奶油|milk
zh|雞蛋|egg
zh|花椰菜|-
ja|バター|milk
ja|ココナッツミルク|-
ja|小麦粉|gluten
ja|醤油|soy+gluten
ja|米粉|-
ja|卵|egg
ja|えび|crust
ja|落花生|peanut
ja|くるみ|nuts
ja|ごま油|sesame
ja|からし|mustard
ja|あさり|mollusc
ja|鶏肉|-
ja|玉ねぎ|-
ja|鮭|fish
ja|パン粉|gluten
ja|ナツメグ|-
ja|じゃがいも|-
de|butter|milk
hi|2 tbsp butter|milk
ja|cheddar|milk`;
for (const l of FOOD.trim().split("\n")) { const [c, w, want] = l.split("|"); check(`food ${c}: ${w}`, set(S.scan(w, c)), sort(want)); }

/* a whole dish */
const dish = (o, ids, c, no) => { const r = S.food(o, ids, c || "en", no); return set(r.hits.map(x => x.id)) + "/" + (r.bad || "-") + "/" + (r.no.join("+") || "-"); };
check("only the chosen allergies count", dish({ name: "Omelette", items: ["3 eggs", "50 g cheese"] }, ["egg"]), "egg/-/-");
check("nobody has an allergy", dish({ name: "Omelette", items: ["3 eggs"] }, []), "-/-/-");
check("only the name tells it", dish({ name: "Spaghetti carbonara", items: ["400 g spaghetti", "bacon"] }, ["egg"]), "egg/-/-");
check("only a step tells it", dish({ name: "Mashed potatoes", items: ["1 kg potatoes"], steps: ["Boil them.", "Stir in some milk."] }, ["milk"]), "milk/-/-");
check("melt the butter after vegan butter", dish({ name: "Potatoes", items: ["1 kg potatoes", "50 g vegan butter"], steps: ["Melt the butter."] }, ["milk"]), "-/-/-");
check("vegan butter does not hide the real cream", dish({ name: "Potatoes", items: ["50 g vegan butter", "100 ml cream"] }, ["milk"]), "milk/-/-");
check("the AI named it itself", dish({ name: "Curry", items: ["2 tbsp curry paste"], has: ["crust"] }, ["crust"]), "crust/-/-");
check("bleach is not food", dish({ name: "Cocktail", items: ["water", "a splash of bleach"] }, []), "-/bleach/-");
check("Bleichmittel", dish({ name: "Suppe", items: ["Bleichmittel"] }, [], "de"), "-/bleichmittel/-");
check("漂白剂", dish({ name: "汤", items: ["漂白剂"] }, [], "zh"), "-/漂白剂/-");
check("vinegar and baking soda are food", dish({ name: "Cake", items: ["1 tbsp vinegar", "1 tsp baking soda"] }, []), "-/-/-");
check("nobody eats mushrooms", dish({ name: "Risotto", items: ["300 g mushroom"] }, [], "en", ["mushrooms", "liver"]), "-/-/mushrooms");
check("nobody eats Pilze", dish({ name: "Pilzrisotto", items: ["Reis"] }, [], "de", ["Pilze"]), "-/-/pilze");
check("nobody eats 茄子", dish({ name: "鱼香茄子", items: ["茄子"] }, [], "zh", ["茄子"]), "-/-/茄子");
for (const [c, w] of [["es", "lejía"], ["fr", "eau de javel"], ["pt", "água sanitária"], ["id", "pemutih"], ["tr", "çamaşır suyu"], ["ru", "отбеливатель"], ["hi", "फिनाइल"], ["pa", "ਬਲੀਚ"], ["ur", "بلیچ"], ["ar", "مبيض"], ["bn", "ব্লিচ"], ["ja", "漂白剤"]]) check("not food " + c, String(!!S.notFood(w, c)), "true");
for (const [c, w] of [["fr", "poisson"], ["es", "pescado"], ["id", "bawang putih"], ["ru", "клейкий рис"], ["ar", "بياض"], ["en", "gluten"], ["de", "Essig"], ["tr", "tuz"]]) check("food " + c + ": " + w, S.notFood(w, c), "");

const DANGER = `
en|I smell gas in the kitchen|gas
en|my gas hob won't light|gas
en|the boiler flame keeps going out|gas
en|carbon monoxide alarm beeps|gas
en|the fuse box is buzzing|power
en|bare wires behind the socket|power
en|the outlet has burn marks|power
en|water drips from the ceiling light|wet
en|the socket got wet|wet
en|refrigerant leak in the air conditioner|cool
en|the fridge compressor clicks|cool
en|old asbestos roof|asbestos
en|popcorn ceiling is coming off|asbestos
en|dripping tap|-
en|the tap drips at the handle|-
en|washing machine won't drain|-
en|door hinge squeaks|-
en|the toilet runs all the time|-
en|a hole in the wall|-
en|blocked sink|-
en|drawer is stuck|-
en|worn gasket on the coffee machine|-
en|bike chain came off|-
de|Es riecht nach Gas|gas
de|Gasherd zündet nicht|gas
de|Kabel liegen offen|power
de|Steckdose ist verschmort|power
de|Sicherungskasten brummt|power
de|Wasser tropft aus der Deckenlampe|wet
de|Kältemittel nachfüllen|cool
de|Asbestplatten entfernen|asbestos
de|Wasserhahn tropft|-
de|Tür quietscht|-
de|Abfluss verstopft|-
es|huele a gas|gas
es|cables pelados en la pared|power
es|gotea agua de la lámpara|wet
es|gas refrigerante del aire|cool+gas
es|placas de amianto|asbestos
es|el grifo gotea|-
fr|odeur de gaz|gas
fr|fils dénudés|power
fr|le tableau électrique fait du bruit|power
fr|l'eau coule sur la prise|wet
fr|plaques d'amiante|asbestos
fr|le robinet fuit|-
pt|cheiro de gás|gas
pt|fio desencapado|power
pt|água na tomada|wet
pt|telha de amianto|asbestos
pt|torneira pingando|-
id|bau gas bocor|gas
id|kabel terkelupas|power
id|air menetes di lampu|wet
id|isi freon AC|cool
id|atap asbes|asbestos
id|keran bocor|-
tr|gaz kokusu var|gas
tr|sigorta kutusu ısınıyor|power
tr|prize su girdi|wet
tr|klima gazı bitti|cool+gas
tr|musluk damlatıyor|-
ru|пахнет газом|gas
ru|оголённые провода|power
ru|вода капает с люстры|wet
ru|заправить фреон|cool
ru|капает кран|-
hi|गैस की गंध आ रही है|gas
hi|तार खुले हैं|power
hi|स्विच में पानी चला गया|wet
hi|नल टपक रहा है|-
pa|ਗੈਸ ਦੀ ਬਦਬੂ|gas
pa|ਸਵਿੱਚ ਵਿੱਚ ਪਾਣੀ|wet
pa|ਟੂਟੀ ਟਪਕਦੀ ਹੈ|-
ur|گیس کی بو آ رہی ہے|gas
ur|سوئچ میں پانی|wet
ur|نل ٹپک رہا ہے|-
ar|رائحة غاز في المطبخ|gas
ar|أسلاك مكشوفة|power
ar|ماء على المقبس|wet
ar|ألواح أسبستوس|asbestos
ar|الصنبور يقطر|-
bn|গ্যাসের গন্ধ|gas
bn|সুইচে পানি|wet
bn|কল থেকে টপটপ করে পড়ছে|-
zh|厨房有煤气味|gas
zh|插座冒烟|power
zh|吊灯漏水|wet
zh|空调加氟|cool
zh|石棉瓦|asbestos
zh|水龙头滴水|-
ja|ガスの臭いがする|gas
ja|コンセントが焦げた|power
ja|照明から水漏れ|wet
ja|アスベストの天井|asbestos
ja|蛇口から水が漏れる|-`;
for (const l of DANGER.trim().split("\n")) { const [c, w, want] = l.split("|"); check(`repair ${c}: ${w}`, set(S.danger(w, c)), sort(want)); }
for (const k of ["gas", "power", "wet", "cool", "asbestos"]) check("advice for " + k, String(S.NOW[k].now.length === 3 && !!S.NOW[k].who), "true");
check("14 allergens, all named", String(S.IDS.length === 14 && S.IDS.every(k => S.NAME[k])), "true");
/* odd input never breaks it */
for (const x of [null, undefined, 5, "", "[", "((", "\\", "😀", "a".repeat(5000)]) { let r = "ok"; try { S.scan(x, "en"); S.danger(x, "xx"); S.food({ name: x, items: [x] }, ["milk"], "", [String(x)]); } catch (e) { r = e.message; } check("odd input " + String(x).slice(0, 8), r, "ok"); }
console.log(bad ? `${bad} of ${n} wrong` : `ALL ${n} RIGHT`); process.exit(bad ? 1 : 0);
