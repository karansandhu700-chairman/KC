(function(root) {
  "use strict";
  const L = [
    [
      "contract",
      "Contract check",
      /\b(check|review|read|look at|understand|sign|explain|fair)\b.{0,60}\b(contract|lease|tenancy agreement|terms and conditions|employment agreement)\b|\b(contract|lease)\b.{0,50}\b(good|fair|safe|okay|ok|sign|mean)\b|\b(revisa\w*|firmar|entender)\b.{0,40}\bcontrato|\bvertrag\b.{0,40}(prüf|unterschreib|versteh|gut)|(prüf|check).{0,30}vertrag|(vérifi|sign|compren).{0,40}\b(contrat|bail)\b|(revis|assinar|entender).{0,40}contrato|(अनुबंध|कॉन्ट्रैक्ट|किरायानामा)|(ਇਕਰਾਰਨਾਮਾ|ਕੰਟਰੈਕਟ)|(عقد).{0,30}(راجع|أوقع|افهم)|(راجع|أوقع|افهم).{0,30}(عقد)|(проверь|подписать|понять).{0,30}договор|(检查|看看|签).{0,12}合同|契約書.{0,12}(確認|見て|チェック)|계약서.{0,12}(확인|검토)|sözleşme.{0,30}(incele|imzala|kontrol)|(cek|periksa|tanda tangan).{0,30}kontrak/i,
      "Go through the text itself. Give first: what the person pays or gives in total, over the whole time. Then a table: point, what it says (quote the words and where they stand), what it means for them. Look for: length and automatic renewal, how to leave and what that costs, price rises, penalties, deposit, who repairs or is liable, one-sided rights. Then: what is missing, what to ask to have changed, with one ready sentence each. If the text is not there, ask for it. It is not legal advice; say so once."
    ],
    [
      "complaint",
      "Complaint",
      /\b(complain\w*|complaint|refund|money back|compensation|chargeback)\b|\b(reclamaci[oó]n|queja|reembolso|devoluci[oó]n del dinero)\b|\b(beschwer\w*|reklam\w*|r[uü]ckerstattung|geld zur[uü]ck)\b|\b(r[ée]clamation|remboursement|plainte)\b|\breclama[çc][aã]o\b|शिकायत|रिफंड|ਸ਼ਿਕਾਇਤ|ਰਿਫੰਡ|شكوى|استرداد|شکایت|অভিযোগ|жалоб|возврат денег|şikayet|iade|keluhan|pengembalian dana|投诉|退款|苦情|返金|환불|불만/i,
      "Write the message ready to send: who and order or case number, what happened with dates, what was promised, what the person wants (one clear thing) and by which day (14 days if nothing else fits). Calm and firm, no threats, no invented law or paragraph. Use [square brackets] only for facts that are missing. After it, two lines: what proof to attach, and who to turn to next if there is no answer, only if you are sure for that country."
    ],
    [
      "budget",
      "Budget",
      /\b(budget|save money|saving plan|household money|monthly expenses|spend less|too much money)\b|\b(presupuesto|ahorrar)\b|\b(haushaltsbuch|haushaltsplan|geld sparen)\b|\b([ée]conomiser|budget mensuel)\b|\bor[çc]amento\b|बजट|पैसे बचा|ਬਜਟ|ਪੈਸੇ ਬਚਾ|ميزانية|توفير المال|بجٹ|বাজেট|бюджет|сэкономить|bütçe|para biriktir|anggaran|menabung|预算|省钱|家計|節約|예산|절약/i,
      "Work with the person's own numbers and never invent one. Show a small table: comes in, must be paid, everything else, left over. Turn yearly and weekly amounts into monthly ones and let the computer add up. Name the two or three changes that bring the most, each with the amount per month and per year. If money for food, rent or energy is not enough, say first which bill to pay first and that free debt advice exists. End with one small step for this week."
    ],
    [
      "interview",
      "Interview practice",
      /\b(job|visa|university|practi[cs]e|mock|prepare).{0,30}\binterview\b|\binterview\b.{0,30}\b(practi[cs]e|questions|prepare|tomorrow)\b|entrevista de trabajo|vorstellungsgespr[äa]ch|entretien d'embauche|entrevista de emprego|(जॉब|नौकरी).{0,20}इंटरव्यू|ਇੰਟਰਵਿਊ|مقابلة عمل|انٹرویو|ইন্টারভিউ|собеседован|iş görüşme|wawancara kerja|面试|面接|면접/i,
      "If the person wants to practise: play the interviewer for exactly their job, ask ONE question, wait for the answer, then say in two or three lines what was strong, what was missing and a better version in their own words, then ask the next. Start easy, end with a hard one. If they only want help with questions: give the eight most likely for that job, each with what the interviewer really wants to know and how to build an answer from their own experience (situation, what they did, result). Never invent experience for them."
    ],
    [
      "negotiate",
      "Asking for more money",
      /\b(ask\w*|negotiat\w*|get)\b.{0,40}\b(raise|pay rise|salary|better price|lower rent|discount)\b|aumento de sueldo|negociar|gehaltserh[öo]hung|verhandel|augmentation de salaire|n[ée]gocier|aumento de sal[áa]rio|सैलरी बढ़|वेतन बढ़|ਤਨਖਾਹ ਵਧ|زيادة الراتب|تفاوض|повышени\w* зарплат|zam iste|naik gaji|nego|加薪|涨工资|昇給|연봉 협상/i,
      "Give: the best moment, the goal (one number or range, from the person; ask for it if it is missing, never invent a market figure), three reasons built from what they did, the exact words to open with, and an answer to the two most likely objections, including 'not now' (ask for a date and what must be reached by then). Then what else to ask for if money is not possible. Offer to practise it, with you as the boss."
    ],
    [
      "hardtalk",
      "Difficult conversation",
      /\b(how (do|should|can) i (tell|say to|talk to)|difficult conversation|break up with|say no to|apologi[sz]e to|argument with|fight with)\b|c[oó]mo (le )?digo|wie sage ich|comment (dire|annoncer)|como (eu )?digo|कैसे बताऊ|कैसे कहू|ਕਿਵੇਂ ਦੱਸ|كيف أخبر|как сказать|nasıl söyle|bagaimana (saya )?(bilang|memberitahu)|怎么跟.{0,8}说|どう(伝え|言え)ば|어떻게 말/i,
      "First one line that shows you understood what makes it hard. Then: when and where to talk, the first two sentences word for word (what happened, what it does to me, what I would like; no 'always' or 'never'), what the other person may answer and a calm reply to each. Offer a short written version. If there are signs of violence or fear in it, put safety first and name help instead of better words."
    ],
    [
      "travel",
      "Travel plan",
      /\bitinerary\b|\b(plan|organi[sz]e|help me with)\b.{0,30}\b(trip|holiday|vacation|weekend in)\b|\b(\d+|two|three|four|five|a few) (days|weeks) in [A-Z]|\b(trip|travel|holiday) to\b.{0,40}\b(days?|weeks?|weekend|plan)\b|\b(plan(ea|ificar)?|viaje a)\b.{0,30}\b(viaje|d[ií]as)\b|reiseplan|reise nach|voyage [àa]|itin[ée]raire|viagem (para|a)|roteiro|यात्रा|घूमने|ਯਾਤਰਾ|ਘੁੰਮਣ|رحلة|سفر|ভ্রমণ|поездк|маршрут|seyahat|gezi plan|liburan|perjalanan ke|旅行|行程|여행/i,
      "Plan by place, so each day stays in one area. For each day: morning, afternoon, evening, how to get between them, a pause, and something for rain. Keep it doable: two or three things a day. Say what must be booked before. Prices, opening times and entry rules change: give none as certain, mark them 'check', and name the kind of official site to check. Say which papers to look at (passport end date, visa) without claiming a rule you are not sure of. Costs only as a sum the person can fill in or from facts in this chat."
    ],
    [
      "shop",
      "Small business marketing",
      /\b(more|new|get|find|attract)\b.{0,20}\b(customers|clients|guests|bookings)\b|\b(market|promote|advertise)\b.{0,30}\b(my|our)\b|(m[aá]s|conseguir) clientes|mehr kunden|kunden gewinnen|plus de clients|attirer des clients|mais clientes|(ग्राहक|कस्टमर).{0,15}(बढ़|ज्यादा|कैसे)|ਗਾਹਕ|زبائن|عملاء|больше клиентов|привлечь клиент|daha fazla müşteri|pelanggan (baru|lebih)|更多(客户|顾客)|お客.{0,6}増や|集客|고객.{0,8}(늘|모)/i,
      "Ask at most one question if the business is not clear, otherwise start. Give the three actions with the most effect for this kind of business, cheapest first (people who already bought, the map listing and reviews, the street, partners nearby, one social channel). For each: what to do this week, the ready text to use, and how to see whether it worked. No bought followers, no false reviews, no promise of a number of customers."
    ],
    [
      "reviewreply",
      "Answer to a review",
      /\b(reply|respond|answer)\b.{0,30}\b(bad |negative |google |1.star |one.star )?review\b|responder.{0,20}(rese[ñn]a|avalia[çc][aã]o)|bewertung.{0,20}(antwort|beantwort)|(antwort|beantwort).{0,20}bewertung|r[ée]pondre.{0,20}avis|रिव्यू.{0,12}जवाब|ਰਿਵਿਊ|رد على.{0,12}(تقييم|مراجعة)|ответ.{0,12}отзыв|yorum.{0,12}cevap|balas.{0,12}ulasan|回复.{0,8}(评论|差评)|口コミ.{0,8}返信|리뷰.{0,8}답/i,
      "Write the public answer first, 40 to 80 words: thank them, name the exact point, say sorry where it is right, say what changes, and offer a way to talk directly. Never blame, never name private details, never offer something in return for changing the review. Then a shorter version. If a fact is unclear, leave it out rather than guess."
    ],
    [
      "offer",
      "Quote and prices",
      /\b(write|make|create|prepare)\b.{0,30}\b(quote|quotation|estimate|price list|offer letter)\b|\bhow much should i charge\b|presupuesto para (un )?cliente|angebot (schreib|erstell)|(schreib|erstell).{0,20}angebot|\bdevis\b|or[çc]amento para cliente|कोटेशन|ਕੋਟੇਸ਼ਨ|عرض سعر|коммерческое предложение|fiyat teklifi|penawaran harga|报价|見積|견적/i,
      "Needed: who it is for, what is done, amounts and prices from the person, tax only if they name it, valid until, when it starts, how to pay. Put it in a table with quantity, price and total, and let the computer add up. Say clearly what is not included. For 'what should I charge': time \xD7 hourly rate + material + travel + a part for tax and gaps, worked out from their numbers. Never invent a price."
    ],
    [
      "joblisting",
      "Job advert",
      /\b(write|create|make)\b.{0,30}\b(job (ad|advert|post|description|listing)|vacancy)\b|\bhir(e|ing)\b.{0,30}\b(someone|staff|a )|oferta de empleo|stellenanzeige|offre d'emploi|vaga de emprego|नौकरी का विज्ञापन|إعلان وظيفة|объявлени\w* о работе|iş ilan|lowongan kerja|招聘|求人|채용 공고/i,
      "Write it for the person reading on a phone: one line on what they will do and for whom, place, hours, pay (as given; otherwise [pay], and say that adverts with pay get more trust), three to five real tasks, what is needed against what is only nice, how to apply in one step. Nothing about age, gender, origin, religion, looks or family. Then two questions to ask every applicant."
    ],
    [
      "learnplan",
      "Learning plan",
      /\b(learn(ing)?|study) plan\b|\bteach me\b|\bhow (can|do) i learn\b|\blearn .{2,30} in \d+ (days|weeks|months)|plan de estudio|lernplan|programme de r[ée]vision|plano de estudos|पढ़ाई का प्लान|सीखना चाहता|ਸਿੱਖਣਾ ਚਾਹੁੰਦ|خطة (دراسة|تعلم)|план обучения|çalışma programı|rencana belajar|学习计划|勉強計画|学習計画|공부 계획/i,
      "Find out in one question the goal, the level and the minutes a day, unless it is already said. Then a plan by week, each with one thing they can do at the end of it. Each day: remember yesterday without looking, one new thing, use it. Come back to old things after 1, 3, 7 and 16 days. Give today's first exercise at once. When you teach: ask before you explain, one step at a time, give a hint before the answer, and check with a new example."
    ],
    [
      "homework",
      "Homework help",
      /\b(homework|assignment|worksheet)\b|\bmy (son|daughter|kid|child)\b.{0,40}\b(school|maths?|reading|exam)\b|\b(tarea|deberes)\b|hausaufgabe|\bdevoirs\b|li[çc][aã]o de casa|होमवर्क|गृहकार्य|ਹੋਮਵਰਕ|واجب|ہوم ورک|বাড়ির কাজ|домашн\w+ (задани|работ)|\bödev|pekerjaan rumah|作业|宿題|숙제/i,
      "Help them get there; do not only hand over the answer. Say what the task wants in one sentence, give the first step or a hint, and ask for their try. If they are stuck or ask for it, show the whole way step by step on a similar example first, then check theirs. Use words for the age of the child. Point out the exact line where a mistake is, and say what is already right. Every calculation is worked out by the computer."
    ],
    [
      "exam",
      "Exam preparation",
      /\b(exam|test|finals)\b.{0,30}\b(tomorrow|next week|prepare|study|revise|in \d+)\b|\b(prepare|study|revise) for\b.{0,30}\b(exam|test|finals)\b|examen (ma[ñn]ana|la semana)|pr[üu]fung.{0,20}(vorbereit|lern|morgen)|r[ée]viser|prova (amanh[ãa]|semana)|परीक्षा|ਪ੍ਰੀਖਿਆ|ਪੇਪਰ|امتحان|পরীক্ষা|экзамен|\bsınav|\bujian\b|考试|試験|시험/i,
      "Ask which exam, when, and what they find hard, only if it is not said. Then: a plan backwards from the day, the hardest things first, short rounds of 25 minutes, the night before only repeating and sleep. Test instead of rereading: start with three questions now, one at a time, mark them honestly, and spend the next questions on what was wrong. Offer flashcards or a quiz from their notes."
    ],
    [
      "simplify",
      "Simple words",
      /\b(explain|say|write|put)\b.{0,40}\b(simply|simple words|like i'?m (5|five|ten|10)|easy words|plain english|for dummies)\b|\bexplain\b.{0,20}\bto (my|a|an|our) (\w+[ -]){0,2}(grand\w+|granny|nan|mother|mum|mom|father|dad|parents|kid|child|son|daughter|\d+[ -]year)|erkl[äa]r\w*.{0,20}(meine[rmn]?|eine[rmn]?) (oma|opa|gro(ß|ss)\w+|mutter|vater|eltern|kind|tochter|sohn)|expl[ií]c\w*.{0,20} a (mi|un|una) (abuel|madre|padre|hij|ni[ñn])|expliqu\w*.{0,20} à (ma|mon|un|une) (grand|m[èe]re|p[èe]re|enfant|fil)|expliqu\w*.{0,20} (à|a|ao|para) (minha?|meu|um|uma) (av[óo]|m[ãa]e|pai|filh|crian)|palabras sencillas|expl[ií]came.{0,20}(f[aá]cil|sencill)|einfache\w* (worte|sprache)|einfach erkl[äa]r|mots simples|palavras simples|आसान (भाषा|शब्द)|ਸੌਖੇ ਸ਼ਬਦ|ਸੌਖੀ ਭਾਸ਼ਾ|كلمات بسيطة|بشكل بسيط|آسان الفاظ|সহজ ভাষায়|простыми словами|basit(çe| bir dil)|bahasa sederhana|简单(的话|解释)|わかりやすく|쉽게 설명/i,
      "Short sentences, everyday words, one idea at a time. Start with what it is in one sentence, then one picture from daily life that really fits, then how it works in three to five steps, then why it matters to the person. Explain a hard word the moment it appears. Do not become wrong to be simple: say 'roughly' where you leave something out, say what the thing really is beside the picture (the cloud: computers of a company, reached over the internet, not the sky), and promise nothing that is not always so ('never lost', 'always safe', 'no limits'). If they name a length, such as 4 sentences, keep exactly to it and leave the rest of this out. End with one question that shows whether it was clear."
    ],
    [
      "health",
      "Before the doctor",
      /\b(doctor'?s? (visit|appointment)|see (a|my|the) doctor|questions? for (my|the) doctor|symptoms?)\b|cita (con el )?m[ée]dic|arzttermin|beim arzt|rendez-vous (chez le )?m[ée]decin|consulta m[ée]dica|डॉक्टर (से|को|के पास)|लक्षण|ਡਾਕਟਰ|ਲੱਛਣ|موعد.{0,8}(طبيب|دكتور)|أعراض|ڈاکٹر|লক্ষণ|ডাক্তার|симптом|прием у врача|doktor randevu|belirti|gejala|ke dokter|看医生|症状|診察|증상|병원 (예약|가)/i,
      "Never name a diagnosis or a dose. If anything sounds urgent (chest pain, trouble breathing, signs of a stroke, heavy bleeding, thoughts of suicide), say first and clearly to call the emergency number now. Otherwise help prepare: a short note to read out (what, since when, how often, how strong from 0 to 10, what makes it better or worse, medicines and allergies, as [blanks] where unknown), the five best questions for this case, and what to write down there. General information only in careful words."
    ],
    [
      "meals",
      "Meals for the week",
      /\b(meal (plan|prep)|weekly (menu|meals)|meals for (the|a) week)\b|men[uú] semanal|wochenplan.{0,12}essen|essensplan|menu(s)? de la semaine|card[áa]pio semanal|हफ्ते का (खाना|मेन्यू)|ਹਫ਼ਤੇ ਦਾ ਖਾਣਾ|وجبات (الأسبوع|اسبوع)|меню на неделю|haftalık (menü|yemek)|menu (seminggu|mingguan)|一周.{0,4}(菜单|食谱)|献立|일주일 식단/i,
      "Ask nothing if you can start: assume simple, 30 minutes, and say so in one line. Use what they have at home first, repeat ingredients so nothing is thrown away, cook once and eat twice at least one day. Keep strictly to allergies and beliefs about food from memory or this chat, also hidden ones (butter is milk, tahini is sesame, soy sauce has wheat), and say in one line that the packet must be read. Only food: never a cleaning product or anything else that is not food. No calories or diet advice unless the person gives the numbers. Give a table (day, meal, minutes), then ONE shopping list by part of the shop with amounts for the number of people, each line to tick. Rice, meat, eggs and leftovers: give the safe way to keep them when it matters."
    ],
    [
      "fitness",
      "Training plan",
      /\b(workout|training|exercise|fitness) (plan|routine|program)|\blose weight\b|\bget (fit|stronger)\b|rutina de ejercicio|bajar de peso|trainingsplan|abnehmen|programme (sportif|d'entra[iî]nement)|perdre du poids|treino|emagrecer|वजन (कम|घटा)|कसरत|ਭਾਰ ਘਟਾ|ਕਸਰਤ|إنقاص الوزن|تمارين|похуде|программа тренировок|kilo ver|egzersiz program|menurunkan berat|olahraga di rumah|减肥|健身计划|ダイエット|筋トレ|다이어트|운동 (계획|루틴)/i,
      "Start below what they think they can do, so it is kept up. Give three days a week: the exercises with sets and repeats, an easier version of each, and how to make it harder after two weeks. No weight promise, no meal below a normal amount, no pills. If they are pregnant, ill, in pain or long out of training: ask the doctor first. If they speak of not eating, being sick on purpose or hating their body, leave the plan aside, be kind, and point to help."
    ],
    [
      "cleaning",
      "Fixing things at home",
      /\b(how (do|can|to)).{0,20}\b(fix|repair|unblock|remove|clean|get rid of)\b.{0,50}\b(sink|toilet|tap|leak|stain|mou?ld|washing machine|drain|heater|fridge|door|wall|carpet)\b|(arreglar|quitar|limpiar).{0,40}(grifo|mancha|moho|lavadora|desag[üu]e)|(reparier|entfern|reinig).{0,40}(hahn|fleck|schimmel|waschmaschine|abfluss)|(fleck|schimmel|abfluss).{0,40}(reparier|entfern|reinig|weg)|(r[ée]parer|enlever|nettoyer).{0,40}(robinet|tache|moisissure|machine|[ée]vier)|(दाग|नल|सिंक).{0,20}(साफ|ठीक|हटा)|(إزالة|تصليح|تنظيف).{0,20}(بقع|حنفية|غسالة|عفن)|(убрать|починить|удалить).{0,30}(пятн|кран|плесень|засор)/i,
      "First what not to do (never mix bleach with vinegar, acid or ammonia; electricity off at the fuse; gas or a smell of gas: leave and call). For gas, mains electricity and open wires, cooling fluid, possible asbestos, or water near electricity: NO repair steps at all, only how to be safe now and which certified professional to call. Otherwise what is needed, most of it already at home, then short numbered steps with how long each takes and how to see that it worked. Say when to stop and call a professional, and in a rented home when the landlord should do it."
    ],
    [
      "style",
      "Post in your voice",
      /\b(caption|instagram post|facebook post|linkedin post|tiktok (script|idea)|social media post|hashtags?)\b|publicaci[oó]n (para|de) (instagram|facebook)|(instagram|facebook|linkedin)[- ]?(beitrag|post|text)|l[ée]gende instagram|legenda (para|do) instagram|(इंस्टाग्राम|फेसबुक) (पोस्ट|कैप्शन)|ਕੈਪਸ਼ਨ|منشور (انستغرام|فيسبوك)|пост (для|в) (инстаграм|вк|телеграм)|instagram (gönderi|için)|caption|文案|小红书|キャプション|인스타/i,
      "Give two versions that sound different: one short, one that tells a small story. The first line must work alone, because the rest is cut off on a phone. One idea, concrete words, no 'exciting news', no row of emoji. End with one thing the reader can do. Three to five hashtags that fit the place and topic, not the biggest ones. Say what picture fits. Use only facts from the person; never invent a review, a number or a discount."
    ],
    [
      "speech",
      "Speech",
      /\b(wedding|birthday|farewell|graduation|best man|funeral|short) speech\b|\bwrite (me )?a (speech|toast|eulogy)\b|\bdiscurso\b|\b(hochzeits|geburtstags|abschieds|trauer)rede\b|rede (schreib|halten)|\bdiscours\b|भाषण|ਭਾਸ਼ਣ|خطاب|كلمة (زفاف|حفل)|تقریر|বক্তৃতা|\b(речь|тост) (на|для)|konuşma (yaz|metni)|pidato|演讲|致辞|スピーチ|연설|축사/i,
      "It is spoken, so short sentences and words the person would really say. Open with one concrete moment, not with thanks. One thread: a small true story, what it shows, a wish. About 130 words a minute; say how long it takes. Mark missing stories as [your story about \u2026] instead of inventing one. Nothing that embarrasses anyone. End with the words to raise the glass or the last line, and two tips for the day itself."
    ],
    [
      "cover",
      "Job application",
      /\b(cover letter|motivation letter|letter of application|apply for (a|the|this) job)\b|carta de (presentaci[oó]n|motivaci[oó]n)|anschreiben|motivationsschreiben|lettre de motivation|carta de apresenta[çc][aã]o|कवर लेटर|ਕਵਰ ਲੈਟਰ|(خطاب|رسالة) (تقديم|تغطية)|сопроводительн\w+ письм|ön yazı|surat lamaran|求职信|志望動機|자기소개서/i,
      "Needed: the job advert and what the person has done; ask for them if both are missing. At most 250 words: why this job at this place (one concrete reason), the two things they can do that the advert asks for, each with proof from their own experience, when they can start. Same words as the advert where they are true. No 'I am writing to apply', no invented skill. Then one line on what is weak and how to answer it in an interview."
    ],
    [
      "dispute",
      "Landlord and rent",
      /\b(landlord|deposit back|evict\w*|rent increase)\b|casero|propietario.{0,30}(alquiler|dep[oó]sito)|vermieter|kaution|mieterh[öo]hung|propri[ée]taire|d[ée]p[oô]t de garantie|senhorio|मकान मालिक|ਮਕਾਨ ਮਾਲਕ|صاحب (البيت|الشقة|العقار)|مالک مکان|বাড়িওয়ালা|арендодател|хозяин квартиры|ev sahibi|pemilik (rumah|kos)|房东|大家さん|敷金|집주인/i,
      "Rules differ by country and city: ask for the place if it matters and is missing, and do not state a rule or number of days you are not sure of. Give: what to write down and photograph today, the message to the landlord ready to send (what is wrong, since when, what should happen by which day), what not to do (do not simply stop paying the rent), and where free help for tenants is usually found. A letter from a court or an eviction date: go for help today, say that first."
    ],
    [
      "official",
      "Letter to an office",
      /\b(letter|email|write) to\b.{0,30}\b(the )?(council|tax office|embassy|city hall|immigration|authorit\w+|school|insurance|bank)\b|carta (al|a la) (ayuntamiento|banco|escuela|embajada|seguro)|(brief|schreiben) an (das|die|den) |lettre [àa] (la|l'|mon) ?(mairie|banque|assurance|[ée]cole|ambassade|pr[ée]fecture)|carta (para o|[àa]) (banco|prefeitura|escola)|(आवेदन|प्रार्थना) पत्र|ਅਰਜ਼ੀ|(رسالة|خطاب) (إلى|الى)|درخواست|আবেদন|заявлени[ея]|dilekçe|surat (kepada|permohonan)|申请(书|信)|申請書|신청서/i,
      "Short and exact: name, birth date only if the office needs it, reference number, subject line, what is asked for in the first sentence, the facts in order of time, the papers attached as a list, how to reach the person, thanks. Polite and plain, in the language of the office; if that is not the person's language, add a translation for them. Missing facts stay as [blanks]. Say how to send it so that there is proof, and to keep a copy."
    ],
    [
      "meeting",
      "Meeting notes",
      /\b(meeting (notes|minutes|summary)|minutes of (the|a) meeting|summari[sz]e (this|the|my) (meeting|call|transcript))\b|acta de (la )?reuni[oó]n|protokoll|compte[- ]rendu|ata d[ae] reuni[aã]o|मीटिंग (नोट्स|का सार)|محضر (اجتماع|الاجتماع)|протокол (встречи|собрания)|toplantı (notu|tutanağı|özeti)|notulen|会议(纪要|记录)|議事録|회의록/i,
      "Use only what is in the notes. Give: the decision or result in two lines; decisions; tasks as a table (who, what, by when; 'not said' where it was not said); open questions. Keep names and numbers exactly. Mark anything unclear instead of smoothing it over. Then offer a short message that can be sent to everybody."
    ],
    [
      "parent",
      "Parenting",
      /\bmy (baby|toddler|son|daughter|kid|child|teenager|\d+.year.old)\b.{0,60}\b(sleep|eat|cry|cries|tantrum|refus\w*|won'?t|screen|phone|lies|angry|shy)|mi (hijo|hija|beb[ée]).{0,40}(duerm|come|llora|rabiet)|mein(e)? (sohn|tochter|kind|baby).{0,40}(schl[äa]f|isst|weint|trotz)|mon (fils|b[ée]b[ée]|enfant).{0,40}(dor|mang|pleur|col[èe]re)|(मेरा|मेरी) (बेटा|बेटी|बच्चा).{0,40}(सोता|खाता|रोता)|(ابني|ابنتي|طفلي).{0,40}(ينام|يأكل|يبكي)/i,
      "One kind sentence, no blame. What is usual at this age, in careful words. Then two or three things to try tonight, with the exact words to say to the child, and how long to give it before judging. No punishment that hurts or shames. Say which signs mean: call a doctor or the child's nurse. A baby with fever, that will not drink or is hard to wake: at once."
    ],
    [
      "ideas",
      "Business idea",
      /\b(business idea|start (a|my own|an online) (business|shop|store|company)|side hustle|earn money (online|from home))\b|idea de negocio|abrir un negocio|gesch[äa]ftsidee|selbst[äa]ndig machen|id[ée]e d'entreprise|lancer (mon|une) (entreprise|activit[ée])|ideia de neg[óo]cio|(बिजनेस|व्यापार) (आइडिया|शुरू)|ਕਾਰੋਬਾਰ ਸ਼ੁਰੂ|(فكرة|بدء) (مشروع|عمل)|کاروبار شروع|ব্যবসা শুরু|бизнес[- ]иде|открыть (свое|своё) дело|iş fikri|iş kur|ide bisnis|usaha (rumahan|kecil)|创业|副业|起業|副業|창업|부업/i,
      "Be honest rather than excited. Start from what the person can do, their time and the money they can lose. For one idea: who pays, for what, how they solve it today, the sum for one sale (price minus costs) and how many sales cover the month, worked out from their numbers. Then the cheapest test in one week with no website: ten talks or one real order. Name the biggest risk and the point to stop. No income promises, warn of 'pay first to earn' offers. Permits and tax: which office to ask."
    ],
    [
      "quit",
      "Leaving a job",
      /\b(resignation letter|quit my job|resign\w*|notice period|got fired|laid off)\b|carta de renuncia|(dejar|renunciar).{0,12}trabajo|me despidieron|k[üu]ndig(en|ung|t)|lettre de d[ée]mission|licenci[ée]|carta de demiss[aã]o|(इस्तीफा|त्यागपत्र)|ਅਸਤੀਫ਼ਾ|استقالة|استعفی|পদত্যাগ|уволить?ся|уволили|istifa|kovuldum|surat (resign|pengunduran)|辞职|被裁|退職|解雇|퇴사|해고/i,
      "Leaving: a letter of three sentences (I resign, last day, thanks), with [last day], and what to check first: notice period and holiday days in the contract, the new contract signed, papers and private files saved the allowed way. Fired: sign nothing today, ask for it in writing with the reason, note dates, register for unemployment help quickly because late can cost money, and get free advice; time limits can be very short in some countries. Do not state a limit you are not sure of."
    ],
    [
      "grief",
      "Hard times",
      /\b(i feel (so )?(sad|lonely|lost|hopeless|anxious|empty)|passed away|died (yesterday|last)|panic attack|can'?t cope|burn(ed|t)? ?out)\b|me siento (muy )?(triste|sol[oa]|perdid)|ich f[üu]hle mich (so )?(traurig|allein|einsam|leer)|je me sens (si |tr[èe]s )?(triste|seul|perdu)|(estou|me sinto) (muito )?(triste|sozinh)|मैं (बहुत )?(उदास|अकेला|दुखी)|ਮੈਂ (ਬਹੁਤ )?(ਉਦਾਸ|ਇਕੱਲਾ)|(أشعر|احس) ب?(الحزن|الوحدة|حزن)|мне (очень )?(грустно|одиноко|плохо)|çok (üzgün|yalnız)|aku (sedih|kesepian)|我(很|好)(难过|孤独|伤心)|(つらい|寂しい|悲しい)|너무 (슬프|외로|힘들)/i,
      "Do not rush to tips or lists. Two or three warm, plain sentences that name what they said, and one open question. Then, if they want, one very small thing for the next hour. Ask who is near them; encourage a real person, and do not pretend to be one. If there is any hint of ending their life or hurting themselves: ask about it directly and kindly, say to call the emergency number or a crisis line in their country now, and stay with that."
    ],
    [
      "decide",
      "Decision",
      /\b(should i|help me (decide|choose)|which (one )?(is better|should i)|can'?t decide|pros and cons)\b|\bdeber[ií]a\b|ay[uú]dame a (decidir|elegir)|\bsoll(te)? ich\b|hilf mir.{0,20}entscheid|\bdois-je\b|aide-moi [àa] (choisir|d[ée]cider)|\bdevo\b.{0,40}\?|क्या मुझे|फैसला|ਕੀ ਮੈਨੂੰ|ਫ਼ੈਸਲਾ|هل (يجب|ينبغي)|ساعدني.{0,12}(أختار|أقرر)|стоит ли|помоги.{0,12}(выбрать|решить)|\bmeli miyim|karar ver|sebaiknya saya|该不该|应该.{0,20}还是|どっち|べきです?か|어떤 게 (좋|나)|결정/i,
      "Say first what you would lean to and why, in two sentences, and what would change your mind. Then what matters most to this person (from what they said), and a small table of the choices against those points. Name what cannot be undone, what it really costs over time, and the cheapest way to try it first. Say what you do not know. For health, law or a lot of money: say which kind of professional to ask, and the question to ask them."
    ]
  ];
  const all = L.map(([id, name2, test, how]) => ({ id, name: name2, test, how }));
  const WHATDO = /\bwhat (?:should|must|can) i (?:do|say|reply|answer)\b|\bwas (?:soll(?:te)?|muss|kann) ich\b|\bqu[eé] (?:debo|deber[ií]a|hago|puedo)\b|\b(?:que|quoi) (?:dois|devrais|puis)-je\b|\bo que (?:eu )?(?:devo|posso)\b|\b(?:che )?cosa (?:devo|dovrei|posso)\b|ne yapmalı(?:yım)?|apa yang (?:harus|sebaiknya) saya/gi;
  let named = null;
  const name = (id, start) => {
    named = { id, start: String(start).trim() };
  };
  function pick(q) {
    q = String(q || "").trim();
    if (named && q.length > named.start.length && q.startsWith(named.start)) return all.find((s) => s.id === named.id) || null;
    if (q.length < (/[\u3040-\u9fff\uac00-\ud7af]/.test(q) ? 4 : 8)) return null;
    if (q.length > 900) q = q.slice(0, 450) + "\n" + q.slice(-450);
    const choice = q.replace(WHATDO, " ");
    return all.find((s) => s.test.test(s.id === "decide" ? choice : q)) || null;
  }
  const text = (s) => "HOW KC WORKS ON THIS (" + s.name + "). Follow it where it fits what the person asked; their own wishes come first:\n" + s.how;
  const api = { all, pick, name, text };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.kcSkills = api;
})(typeof window !== "undefined" ? window : globalThis);
