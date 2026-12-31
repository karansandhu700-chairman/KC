(function(root) {
  "use strict";
  if (root.kcDo) return;
  const MIN = 6e4, B = "(?<![\\p{L}\\p{M}\\p{Nd}])", Z = "(?![\\p{L}\\p{M}])", rx = (s, f) => new RegExp(s, f || "iu"), w = (s) => B + "(?:" + s + ")" + Z;
  const latin = (s) => String(s == null ? "" : s).replace(/\p{Nd}/gu, (c) => {
    const n = c.codePointAt(0);
    if (n < 58) return c;
    let z = n;
    while (n - z < 9 && /\p{Nd}/u.test(String.fromCodePoint(z - 1))) z--;
    return String(n - z);
  });
  const L = {
    en: {
      go: "remind me|set (?:me )?a reminder|don'?t let me forget",
      no: "what|how|who|why|where|which|of|whether|if|that i(?:'m| am)|again",
      to: "today",
      tm: "tomorrow",
      at2: "(?:the )?day after tomorrow",
      ton: "tonight",
      mo: "in the morning|(?:this )?morning",
      no12: "at noon|noon|at midday|midday|lunchtime",
      af: "in the afternoon|(?:this )?afternoon",
      ev: "in the evening|(?:this )?evening",
      ni: "at night",
      ev1: "every|each",
      dy: "daily|every ?day",
      wk: "weekly|every week",
      mt: "monthly|every month",
      wd: "(?:on |every )?weekdays|every weekday",
      day: ["sundays?", "mondays?", "tuesdays?", "wednesdays?", "thursdays?", "fridays?", "saturdays?"],
      next: "on|next|this",
      inn: "in",
      one: "an?|one",
      half: "in half an hour",
      u: ["min(?:ute)?s?", "hours?|hrs?", "days?", "weeks?"],
      at: "at|by|around",
      ap: 1,
      cut: "to|about|that|for|on|at|and|please|i (?:have|need|must) to|i should|me",
      tail: "on|at|and|please|for|to",
      list: ["(?:please )?(?:put|add|write|stick)\\s+(?<x>.+?)\\s+(?:on|to|onto|in)\\s+(?:the|my|our)\\s+(?:(?<n>[\\p{L}' ]{2,24}?)\\s+)?list"],
      art: "some|the|an?"
    },
    de: {
      go: "erinner(?:e|t|n sie)? (?:mich|uns)(?: bitte)?(?: daran)?|stell(?:e)? (?:mir )?eine erinnerung",
      no: "was|wie|wer|warum|wo|welche\\p{L}*|ob",
      to: "heute",
      tm: "morgen",
      at2: "\xFCbermorgen",
      ton: "heute abend|heute nacht",
      mo: "morgens|am morgen|fr\xFCh|vormittags?|am vormittag",
      no12: "mittags?|am mittag|zu mittag",
      af: "nachmittags?|am nachmittag",
      ev: "abends?|am abend",
      ni: "nachts",
      ev1: "jede[nrs]?",
      dy: "t\xE4glich|jeden tag",
      wk: "w\xF6chentlich|jede woche",
      mt: "monatlich|jeden monat",
      wd: "werktags|jeden werktag",
      day: ["sonntags?", "montags?", "dienstags?", "mittwochs?", "donnerstags?", "freitags?", "samstags?|sonnabends?"],
      next: "am|n\xE4chsten|kommenden|diesen",
      inn: "in",
      one: "eine[rmn]?|ein",
      half: "in einer halben stunde",
      u: ["min(?:ute)?n?", "stunden?|std", "tage?n?", "wochen?"],
      at: "um|gegen|bis",
      af2: "uhr",
      h24: 1,
      cut: "daran|dass ich|an|zu|bitte|und|um|am|f\xFCr|mich|den|die|das",
      tail: "um|am|und|bitte|soll|muss",
      list: ["(?:bitte )?(?:setz|setze|schreib|schreibe|pack|packe|tu|f\xFCge|f\xFCg)\\s+(?:bitte )?(?<x>.+?)\\s+(?:auf|zu|zur|in)\\s+(?:(?:die|meine|unsere|der|meiner)\\s+)?(?<n>[\\p{L}-]{2,24}?)?-?liste(?: hinzu)?"],
      art: "etwas|noch|den|die|das|einen?|eine"
    },
    es: {
      go: "recu[\xE9e]rdame|recordarme|ponme un recordatorio|av[i\xED]same",
      no: "qu[\xE9e]|c[\xF3o]mo|qui[\xE9e]n|por qu[\xE9e]|d[\xF3o]nde|cu[\xE1a]l|si",
      to: "hoy",
      tm: "ma\xF1ana",
      at2: "pasado ma\xF1ana",
      ton: "esta noche",
      mo: "(?:por|de|en) la ma\xF1ana|esta ma\xF1ana",
      no12: "al mediod[i\xED]a|a mediod[i\xED]a",
      af: "(?:por|de|en) la tarde|esta tarde",
      ev: "(?:por|de|en) la noche",
      ni: "",
      ev1: "cada|todos los",
      dy: "todos los d[i\xED]as|cada d[i\xED]a|a diario|diariamente",
      wk: "cada semana|todas las semanas",
      mt: "cada mes|todos los meses",
      wd: "entre semana",
      day: ["domingos?", "lunes", "martes", "mi[\xE9e]rcoles", "jueves", "viernes", "s[\xE1a]bados?"],
      next: "el|este|el pr[\xF3o]ximo",
      inn: "en|dentro de",
      one: "una?",
      half: "en media hora|dentro de media hora",
      u: ["min(?:uto)?s?", "horas?", "d[i\xED]as?", "semanas?"],
      at: "a las?|sobre las?",
      cut: "que tengo que|que|de|para|a|y|por favor",
      tail: "a|y|el|por favor",
      list: ["(?:por favor )?(?:pon|a\xF1ade|agrega|apunta|anota|mete)\\s+(?<x>.+?)\\s+(?:en|a)\\s+(?:la|mi|nuestra)\\s+lista(?: de(?: la| las| los)? (?<n>[\\p{L} ]{2,24}))?"],
      art: "la|el|los|las|una?|unos|unas"
    },
    fr: {
      go: "rappelle[- ]?moi|rappelez[- ]?moi|fais[- ]?moi penser",
      no: "ce que|comment|qui|pourquoi|o[\xF9u]|quel\\p{L}*|si",
      to: "aujourd['\u2019]hui",
      tm: "demain",
      at2: "apr\xE8s[- ]demain",
      ton: "ce soir|cette nuit",
      mo: "le matin|du matin|ce matin|matin",
      no12: "\xE0 midi|midi",
      af: "l['\u2019]apr\xE8s[- ]midi|de l['\u2019]apr\xE8s[- ]midi|cet apr\xE8s[- ]midi|apr\xE8s[- ]midi",
      ev: "le soir|du soir|soir",
      ni: "",
      ev1: "chaque|tous les",
      dy: "tous les jours|chaque jour",
      wk: "chaque semaine|toutes les semaines",
      mt: "chaque mois|tous les mois",
      wd: "en semaine",
      day: ["dimanches?", "lundis?", "mardis?", "mercredis?", "jeudis?", "vendredis?", "samedis?"],
      next: "le|ce",
      inn: "dans|d['\u2019]ici",
      one: "une?",
      half: "dans une demi-heure|dans une demie heure",
      u: ["min(?:ute)?s?", "heures?", "jours?", "semaines?"],
      at: "\xE0|vers",
      af2: "h|heures?",
      h24: 1,
      cut: "que je dois|qu['\u2019]il faut|de|d['\u2019]|\xE0|que|et|pour|s['\u2019]il te pla\xEEt",
      tail: "\xE0|et|le|s['\u2019]il te pla\xEEt",
      list: ["(?:mets|ajoute|\xE9cris|note|mettez|ajoutez)\\s+(?<x>.+?)\\s+(?:sur|\xE0|dans)\\s+(?:la|ma|notre)\\s+liste(?: (?:de |des |du |d['\u2019])(?:la )?(?<n>[\\p{L} ]{2,24}))?"],
      art: "du|des|de la|de l['\u2019]|la|les|une?|le"
    },
    pt: {
      go: "(?:me )?lembr[ae](?:-me| me)?|(?:me )?avisa(?:-me)?",
      no: "o que|como|quem|por que|onde|qual|se",
      to: "hoje",
      tm: "amanh\xE3",
      at2: "depois de amanh\xE3",
      ton: "hoje \xE0 noite|esta noite",
      mo: "de manh\xE3|da manh\xE3|pela manh\xE3",
      no12: "ao meio-dia|meio-dia|ao meio dia",
      af: "\xE0 tarde|da tarde|de tarde",
      ev: "\xE0 noite|da noite|de noite",
      ni: "",
      ev1: "cada|todo|toda|todos os|todas as",
      dy: "todos os dias|todo dia|cada dia|diariamente",
      wk: "toda semana|todas as semanas",
      mt: "todo m\xEAs|todos os meses",
      wd: "dias \xFAteis",
      day: ["domingos?", "segundas?(?:-feiras?)?", "ter\xE7as?(?:-feiras?)?", "quartas?(?:-feiras?)?", "quintas?(?:-feiras?)?", "sextas?(?:-feiras?)?", "s\xE1bados?"],
      next: "na|no|pr\xF3xima|pr\xF3ximo",
      inn: "em|daqui a|dentro de",
      one: "uma?",
      half: "em meia hora|daqui a meia hora",
      u: ["min(?:uto)?s?", "horas?", "dias?", "semanas?"],
      at: "\xE0s|\xE0|as|pelas",
      af2: "h|horas",
      cut: "que eu preciso|que|de|para|a|e|por favor",
      tail: "\xE0s|\xE0|e|na|no|por favor",
      list: ["(?:p\xF5e|ponha|coloca|coloque|adiciona|adicione|anota|bota)\\s+(?<x>.+?)\\s+(?:na|\xE0|em)\\s+(?:minha |nossa )?lista(?: (?:de|do|da|das) (?<n>[\\p{L} ]{2,24}))?"],
      art: "o|a|os|as|uma?|uns|umas"
    },
    it: {
      go: "ricordami|ricordamelo|avvisami",
      no: "cosa|come|chi|perch[\xE9e]|dove|quale|se|che cosa",
      to: "oggi",
      tm: "domani",
      at2: "dopodomani",
      ton: "stasera|stanotte",
      mo: "di mattina|la mattina|del mattino|mattina|stamattina",
      no12: "a mezzogiorno|mezzogiorno",
      af: "di pomeriggio|del pomeriggio|nel pomeriggio|pomeriggio",
      ev: "di sera|la sera|sera",
      ni: "",
      ev1: "ogni|tutti i",
      dy: "ogni giorno|tutti i giorni",
      wk: "ogni settimana",
      mt: "ogni mese",
      wd: "nei giorni feriali",
      day: ["domenica", "luned[\xECi]", "marted[\xECi]", "mercoled[\xECi]", "gioved[\xECi]", "venerd[\xECi]", "sabato"],
      next: "di|il|la|prossimo|prossima",
      inn: "tra|fra|in",
      one: "un['\u2019]?|una|uno",
      half: "tra mezz['\u2019]ora|fra mezz['\u2019]ora",
      u: ["min(?:ut[io])?", "or[ae]", "giorn[io]", "settiman[ae]"],
      at: "alle|all['\u2019]|verso le",
      h24: 1,
      cut: "che devo|di|che|a|e|per favore",
      tail: "alle|e|per favore",
      list: ["(?:metti|aggiungi|scrivi|segna)\\s+(?<x>.+?)\\s+(?:nella|alla|sulla|in)\\s+(?:mia |nostra )?lista(?: (?:di|del|della|dei|delle) (?<n>[\\p{L} ]{2,24}))?"],
      art: "il|lo|la|i|gli|le|un|una|del|dello|della|dei"
    },
    id: {
      go: "ingatkan (?:saya|aku|gue)|ingetin (?:saya|aku|gue)|ingatkan",
      no: "apa|bagaimana|siapa|kenapa|mengapa|di mana|yang mana",
      to: "hari ini",
      tm: "besok",
      at2: "lusa",
      ton: "malam ini|nanti malam",
      mo: "pagi ini|pagi",
      no12: "siang|tengah hari",
      af: "sore ini|nanti sore|sore",
      ev: "malam",
      ni: "",
      ev1: "setiap|tiap",
      dy: "setiap hari|tiap hari",
      wk: "setiap minggu|tiap minggu",
      mt: "setiap bulan|tiap bulan",
      wd: "",
      day: ["minggu", "senin", "selasa", "rabu", "kamis", "jum'?at", "sabtu"],
      next: "hari|pada hari",
      inn: "dalam",
      one: "satu|se",
      half: "(?:dalam )?setengah jam lagi|dalam setengah jam",
      u: ["menit", "jam", "hari", "minggu"],
      ago: "lagi",
      at: "jam|pukul",
      cut: "untuk|agar|supaya|buat|pada|tolong|ya",
      tail: "pada|ya|tolong|dalam",
      list: ["(?:tolong )?(?:tambahkan|masukkan|tulis|taruh|tambah)\\s+(?<x>.+?)\\s+(?:ke dalam|ke|di|dalam)\\s+daftar(?: (?<n>(?!saya)[\\p{L} ]{2,24}?))?(?: saya)?"],
      art: ""
    },
    tr: {
      go: "(?:bana )?hat\u0131rlat(?:\u0131r m\u0131s\u0131n|sana|\u0131n)?|(?:bana )?hat\u0131rlatma (?:kur|ekle)",
      end: 1,
      no: "",
      to: "bug\xFCn",
      tm: "yar\u0131n",
      at2: "\xF6b\xFCr g\xFCn|ertesi g\xFCn",
      ton: "bu ak\u015Fam|bu gece",
      mo: "sabah|sabahleyin",
      no12: "\xF6\u011Flen|\xF6\u011Fle",
      af: "\xF6\u011Fleden sonra",
      ev: "ak\u015Fam|ak\u015Famleyin",
      ni: "gece",
      ev1: "her",
      dy: "her g\xFCn",
      wk: "her hafta",
      mt: "her ay",
      wd: "hafta i\xE7i",
      day: ["pazar(?: g\xFCn\xFC)?", "pazartesi(?: g\xFCn\xFC)?", "sal\u0131(?: g\xFCn\xFC)?", "\xE7ar\u015Famba(?: g\xFCn\xFC)?", "per\u015Fembe(?: g\xFCn\xFC)?", "cuma(?: g\xFCn\xFC)?", "cumartesi(?: g\xFCn\xFC)?"],
      next: "bu|gelecek",
      inn: "",
      one: "bir",
      half: "yar\u0131m saat sonra",
      u: ["dakika", "saat", "g\xFCn", "hafta"],
      ago: "sonra|i\xE7inde",
      at: "saat",
      suf: "['\u2019]?(?:[dt][ae]|[yn]?[ae])",
      h24: 1,
      cut: "bana|l\xFCtfen|ve",
      tail: "bana|l\xFCtfen|ve|i\xE7in|diye",
      list: ["(?<x>.+?)\\s+(?:(?<n>\\p{L}{2,24})\\s+)?(?:listesine|listeme|listeye|listemize)\\s+(?:ekle|yaz|koy|ekler misin)", "(?:(?<n>\\p{L}{2,24})\\s+)?(?:listesine|listeme|listeye|listemize)\\s+(?<x>.+?)\\s+(?:ekle|yaz|koy|ekler misin)"],
      art: ""
    },
    ru: {
      go: "\u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430[\u0439\u0438](?:\u0442\u0435)?(?: \u043C\u043D\u0435)?|\u043D\u0430\u043F\u043E\u043C\u043D\u0438(?:\u0442\u0435)?(?: \u043C\u043D\u0435)?|\u043F\u043E\u0441\u0442\u0430\u0432\u044C \u043D\u0430\u043F\u043E\u043C\u0438\u043D\u0430\u043D\u0438\u0435",
      no: "\u0447\u0442\u043E (?:\u0442\u0430\u043A\u043E\u0435|\u0431\u044B\u043B\u043E|\u044F|\u043C\u044B|\u043E\u043D|\u043E\u043D\u0430|\u043E\u043D\u0438)|\u043A\u0430\u043A|\u043A\u0442\u043E|\u043F\u043E\u0447\u0435\u043C\u0443|\u0433\u0434\u0435|\u043A\u0430\u043A\u043E\u0439|\u043A\u0430\u043A\u0430\u044F|\u043A\u0430\u043A\u0438\u0435",
      to: "\u0441\u0435\u0433\u043E\u0434\u043D\u044F",
      tm: "\u0437\u0430\u0432\u0442\u0440\u0430",
      at2: "\u043F\u043E\u0441\u043B\u0435\u0437\u0430\u0432\u0442\u0440\u0430",
      ton: "\u0441\u0435\u0433\u043E\u0434\u043D\u044F \u0432\u0435\u0447\u0435\u0440\u043E\u043C|\u0441\u0435\u0433\u043E\u0434\u043D\u044F \u043D\u043E\u0447\u044C\u044E",
      mo: "\u0443\u0442\u0440\u043E\u043C|\u0443\u0442\u0440\u0430",
      no12: "\u0432 \u043F\u043E\u043B\u0434\u0435\u043D\u044C|\u0434\u043D\u0451\u043C \u0432 \u043E\u0431\u0435\u0434|\u0432 \u043E\u0431\u0435\u0434",
      af: "\u0434\u043D\u0451\u043C|\u0434\u043D\u0435\u043C|\u0434\u043D\u044F",
      ev: "\u0432\u0435\u0447\u0435\u0440\u043E\u043C|\u0432\u0435\u0447\u0435\u0440\u0430",
      ni: "\u043D\u043E\u0447\u044C\u044E",
      ev1: "\u043A\u0430\u0436\u0434(?:\u044B\u0439|\u0443\u044E|\u043E\u0435)|\u043F\u043E",
      dy: "\u043A\u0430\u0436\u0434\u044B\u0439 \u0434\u0435\u043D\u044C|\u0435\u0436\u0435\u0434\u043D\u0435\u0432\u043D\u043E",
      wk: "\u043A\u0430\u0436\u0434\u0443\u044E \u043D\u0435\u0434\u0435\u043B\u044E|\u0435\u0436\u0435\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u043E",
      mt: "\u043A\u0430\u0436\u0434\u044B\u0439 \u043C\u0435\u0441\u044F\u0446|\u0435\u0436\u0435\u043C\u0435\u0441\u044F\u0447\u043D\u043E",
      wd: "\u043F\u043E \u0431\u0443\u0434\u043D\u044F\u043C",
      day: ["\u0432\u043E\u0441\u043A\u0440\u0435\u0441\u0435\u043D\u044C[\u0435\u044F\u044E\u044F\u043C]+", "\u043F\u043E\u043D\u0435\u0434\u0435\u043B\u044C\u043D\u0438\u043A\\p{L}*", "\u0432\u0442\u043E\u0440\u043D\u0438\u043A\\p{L}*", "\u0441\u0440\u0435\u0434[\u0430\u0443\u0435\u044B]\u043C?", "\u0447\u0435\u0442\u0432\u0435\u0440\u0433\\p{L}*", "\u043F\u044F\u0442\u043D\u0438\u0446[\u0430\u0443\u0435\u044B]\\p{L}*", "\u0441\u0443\u0431\u0431\u043E\u0442[\u0430\u0443\u0435\u044B]\\p{L}*"],
      next: "\u0432|\u0432\u043E",
      inn: "\u0447\u0435\u0440\u0435\u0437",
      one: "\u043E\u0434\u0438\u043D|\u043E\u0434\u043D\u0443",
      half: "\u0447\u0435\u0440\u0435\u0437 \u043F\u043E\u043B\u0447\u0430\u0441\u0430|\u0447\u0435\u0440\u0435\u0437 \u043F\u043E\u043B \u0447\u0430\u0441\u0430",
      hour: "\u0447\u0435\u0440\u0435\u0437 \u0447\u0430\u0441",
      u: ["\u043C\u0438\u043D\u0443\u0442[\u0443\u044B]?|\u043C\u0438\u043D", "\u0447\u0430\u0441(?:\u0430|\u043E\u0432)?", "\u0434\u043D\u044F|\u0434\u043D\u0435\u0439|\u0434\u0435\u043D\u044C", "\u043D\u0435\u0434\u0435\u043B[\u044E\u0438\u044C]"],
      at: "\u0432|\u043A|\u043E\u043A\u043E\u043B\u043E",
      af2: "\u0447\u0430\u0441(?:\u0430|\u043E\u0432)",
      h24: 1,
      cut: "\u043C\u043D\u0435|\u0447\u0442\u043E \u043D\u0430\u0434\u043E|\u0447\u0442\u043E \u043D\u0443\u0436\u043D\u043E|\u0447\u0442\u043E\u0431\u044B \u044F|\u043E|\u043E\u0431|\u043F\u0440\u043E|\u0438|\u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430",
      tail: "\u0432|\u0438|\u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430",
      list: ["(?:\u043F\u043E\u0436\u0430\u043B\u0443\u0439\u0441\u0442\u0430 )?(?:\u0434\u043E\u0431\u0430\u0432\u044C|\u0437\u0430\u043F\u0438\u0448\u0438|\u0432\u043D\u0435\u0441\u0438|\u0434\u043E\u0431\u0430\u0432\u044C\u0442\u0435|\u0432\u043F\u0438\u0448\u0438)\\s+(?<x>.+?)\\s+\u0432\\s+(?:\u043C\u043E\u0439 |\u043D\u0430\u0448 )?\u0441\u043F\u0438\u0441\u043E\u043A(?: (?<n>[\\p{L} ]{2,24}))?"],
      art: ""
    },
    hi: {
      go: "(?:\u092E\u0941\u091D\u0947 )?(?:\u0915\u0940 |\u0915\u093E )?\u092F\u093E\u0926 (?:\u0926\u093F\u0932\u093E|\u0926\u093F\u0932\u0935\u093E|\u0915\u0930\u093E|\u0915\u0930\u0935\u093E)(?:\u0928\u093E|\u0913|\u090F\u0902|\u090F\u0901|\u0910\u0902|\u0907\u090F|\u0907\u090F\u0917\u093E|\u0924\u0947 \u0930\u0939\u0928\u093E)?(?: \u0926\u094B| \u0926\u0947\u0928\u093E| \u0926\u0940\u091C\u093F\u090F| \u0926\u0947\u0902)?|(?:\u092E\u0941\u091D\u0947 )?\u0930\u093F\u092E\u093E\u0907\u0902\u0921 (?:\u0915\u0930\u094B|\u0915\u0930\u0928\u093E|\u0915\u0930 \u0926\u094B)|(?:\u0915\u093E )?\u0930\u093F\u092E\u093E\u0907\u0902\u0921\u0930 (?:\u0932\u0917\u093E\u0913|\u0932\u0917\u093E \u0926\u094B|\u0938\u0947\u091F \u0915\u0930\u094B)",
      end: 1,
      no: "",
      to: "\u0906\u091C",
      tm: "\u0915\u0932",
      at2: "\u092A\u0930\u0938\u094B\u0902",
      ton: "\u0906\u091C \u0930\u093E\u0924|\u0906\u091C \u0936\u093E\u092E",
      mo: "\u0938\u0941\u092C\u0939|\u0938\u0935\u0947\u0930\u0947",
      no12: "\u0926\u094B\u092A\u0939\u0930",
      af: "\u0926\u094B\u092A\u0939\u0930 \u092C\u093E\u0926|\u0926\u094B\u092A\u0939\u0930 \u0915\u0947 \u092C\u093E\u0926",
      ev: "\u0936\u093E\u092E",
      ni: "\u0930\u093E\u0924",
      ev1: "\u0939\u0930|\u092A\u094D\u0930\u0924\u094D\u092F\u0947\u0915",
      dy: "\u0930\u094B\u091C\u093C\u093E\u0928\u093E|\u0930\u094B\u091C\u093C|\u0930\u094B\u091C|\u0939\u0930 \u0926\u093F\u0928|\u092A\u094D\u0930\u0924\u093F\u0926\u093F\u0928",
      wk: "\u0939\u0930 \u0939\u092B\u093C?\u093C?\u0924\u0947|\u0939\u0930 \u0938\u092A\u094D\u0924\u093E\u0939",
      mt: "\u0939\u0930 \u092E\u0939\u0940\u0928\u0947",
      wd: "",
      day: ["\u0930\u0935\u093F\u0935\u093E\u0930|\u0907\u0924\u0935\u093E\u0930", "\u0938\u094B\u092E\u0935\u093E\u0930", "\u092E\u0902\u0917\u0932\u0935\u093E\u0930", "\u092C\u0941\u0927\u0935\u093E\u0930", "\u0917\u0941\u0930\u0941\u0935\u093E\u0930|\u092C\u0943\u0939\u0938\u094D\u092A\u0924\u093F\u0935\u093E\u0930|\u0935\u0940\u0930\u0935\u093E\u0930", "\u0936\u0941\u0915\u094D\u0930\u0935\u093E\u0930", "\u0936\u0928\u093F\u0935\u093E\u0930"],
      next: "\u0907\u0938|\u0905\u0917\u0932\u0947",
      inn: "",
      one: "\u090F\u0915",
      half: "\u0906\u0927\u0947 \u0918\u0902\u091F\u0947 (?:\u092E\u0947\u0902|\u092C\u093E\u0926)",
      u: ["\u092E\u093F\u0928\u091F(?:\u094B\u0902)?", "\u0918\u0902\u091F\u0947|\u0918\u0923\u094D\u091F\u0947|\u0918\u0902\u091F\u093E|\u0918\u0902\u091F\u094B\u0902", "\u0926\u093F\u0928(?:\u094B\u0902)?", "\u0939\u092B\u093C\u094D\u0924\u0947|\u0939\u092B\u094D\u0924\u0947|\u0938\u092A\u094D\u0924\u093E\u0939"],
      ago: "\u092E\u0947\u0902|\u092C\u093E\u0926|\u0915\u0947 \u092C\u093E\u0926",
      at: "",
      af2: "\u092C\u091C\u0947",
      suf: "",
      aft: "\u0915\u094B|\u092E\u0947\u0902|\u092A\u0930",
      cut: "\u092E\u0941\u091D\u0947|\u0915\u0943\u092A\u092F\u093E|\u0914\u0930|\u0915\u094B|\u0915\u093F",
      tail: "\u092E\u0941\u091D\u0947|\u0915\u0940|\u0915\u093E|\u0915\u0947 \u0932\u093F\u090F|\u0915\u0947 \u0932\u093F\u092F\u0947|\u0915\u093F|\u0915\u094B|\u0914\u0930|\u092C\u093E\u0930\u0947 \u092E\u0947\u0902|\u0915\u0943\u092A\u092F\u093E",
      list: ["(?<x>.+?)\\s+(?:\u0915\u094B\\s+)?(?:(?:\u092E\u0947\u0930\u0940|\u0939\u092E\u093E\u0930\u0940)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})(?: \u0915\u0940| \u0935\u093E\u0932\u0940)?\\s+)?(?:\u0938\u0942\u091A\u0940|\u0932\u093F\u0938\u094D\u091F|\u0932\u093F\u0938\u094D\u200D\u091F)\\s+(?:\u092E\u0947\u0902|\u092A\u0930)\\s+(?:\u0921\u093E\u0932|\u091C\u094B\u0921\u093C|\u091C\u094B\u0921\u093C|\u0932\u093F\u0916|\u0930\u0916|\u0910\u0921 \u0915\u0930|\u090F\u0921 \u0915\u0930|\u0936\u093E\u092E\u093F\u0932 \u0915\u0930)[\\p{L}\\p{M}]*(?:\\s+(?:\u0926\u094B|\u0926\u0947\u0928\u093E|\u0926\u0940\u091C\u093F\u090F|\u0932\u094B))?", "(?:(?:\u092E\u0947\u0930\u0940|\u0939\u092E\u093E\u0930\u0940)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})(?: \u0915\u0940| \u0935\u093E\u0932\u0940)?\\s+)?(?:\u0938\u0942\u091A\u0940|\u0932\u093F\u0938\u094D\u091F)\\s+(?:\u092E\u0947\u0902|\u092A\u0930)\\s+(?<x>.+?)\\s+(?:\u0921\u093E\u0932|\u091C\u094B\u0921\u093C|\u091C\u094B\u0921\u093C|\u0932\u093F\u0916|\u0930\u0916|\u0910\u0921 \u0915\u0930|\u090F\u0921 \u0915\u0930|\u0936\u093E\u092E\u093F\u0932 \u0915\u0930)[\\p{L}\\p{M}]*(?:\\s+(?:\u0926\u094B|\u0926\u0947\u0928\u093E|\u0926\u0940\u091C\u093F\u090F|\u0932\u094B))?"],
      art: ""
    },
    pa: {
      go: "(?:\u0A2E\u0A48\u0A28\u0A42\u0A70 )?(?:\u0A26\u0A40 |\u0A26\u0A3E )?\u0A2F\u0A3E\u0A26 (?:\u0A15\u0A30\u0A35\u0A3E|\u0A15\u0A30\u0A3E|\u0A26\u0A3F\u0A35\u0A3E|\u0A26\u0A35\u0A3E)[\\p{L}\\p{M}]*(?: \u0A26\u0A3F\u0A13| \u0A26\u0A3F\u0A09| \u0A26\u0A47\u0A23\u0A3E| \u0A26\u0A47\u0A35\u0A40\u0A02)?",
      end: 1,
      no: "",
      to: "\u0A05\u0A71\u0A1C",
      tm: "\u0A15\u0A71\u0A32\u0A4D\u0A39|\u0A15\u0A71\u0A32|\u0A2D\u0A32\u0A15\u0A47",
      at2: "\u0A2A\u0A30\u0A38\u0A4B\u0A02",
      ton: "\u0A05\u0A71\u0A1C \u0A30\u0A3E\u0A24|\u0A05\u0A71\u0A1C \u0A38\u0A3C\u0A3E\u0A2E",
      mo: "\u0A38\u0A35\u0A47\u0A30\u0A47|\u0A38\u0A35\u0A47\u0A30",
      no12: "\u0A26\u0A41\u0A2A\u0A39\u0A3F\u0A30\u0A47|\u0A26\u0A41\u0A2A\u0A39\u0A3F\u0A30",
      af: "\u0A26\u0A41\u0A2A\u0A39\u0A3F\u0A30 \u0A2C\u0A3E\u0A05\u0A26|\u0A26\u0A41\u0A2A\u0A39\u0A3F\u0A30 \u0A24\u0A4B\u0A02 \u0A2C\u0A3E\u0A05\u0A26",
      ev: "\u0A38\u0A3C\u0A3E\u0A2E|\u0A38\u0A3C\u0A3E\u0A2E\u0A40\u0A02",
      ni: "\u0A30\u0A3E\u0A24",
      ev1: "\u0A39\u0A30",
      dy: "\u0A30\u0A4B\u0A1C\u0A3C\u0A3E\u0A28\u0A3E|\u0A30\u0A4B\u0A1C\u0A3C|\u0A30\u0A4B\u0A1C|\u0A39\u0A30 \u0A30\u0A4B\u0A1C\u0A3C|\u0A39\u0A30 \u0A26\u0A3F\u0A28",
      wk: "\u0A39\u0A30 \u0A39\u0A2B\u0A3C\u0A24\u0A47|\u0A39\u0A30 \u0A39\u0A2B\u0A3C\u0A24\u0A47|\u0A39\u0A30 \u0A39\u0A2B\u0A24\u0A47",
      mt: "\u0A39\u0A30 \u0A2E\u0A39\u0A40\u0A28\u0A47",
      wd: "",
      day: ["\u0A10\u0A24\u0A35\u0A3E\u0A30", "\u0A38\u0A4B\u0A2E\u0A35\u0A3E\u0A30", "\u0A2E\u0A70\u0A17\u0A32\u0A35\u0A3E\u0A30", "\u0A2C\u0A41\u0A71\u0A27\u0A35\u0A3E\u0A30", "\u0A35\u0A40\u0A30\u0A35\u0A3E\u0A30", "\u0A38\u0A3C\u0A41\u0A71\u0A15\u0A30\u0A35\u0A3E\u0A30|\u0A38\u0A3C\u0A41\u0A71\u0A15\u0A30\u0A35\u0A3E\u0A30", "\u0A38\u0A3C\u0A28\u0A40\u0A35\u0A3E\u0A30|\u0A38\u0A3C\u0A28\u0A40\u0A35\u0A3E\u0A30|\u0A38\u0A3C\u0A28\u0A3F\u0A71\u0A1A\u0A30\u0A35\u0A3E\u0A30"],
      next: "\u0A07\u0A38|\u0A05\u0A17\u0A32\u0A47",
      inn: "",
      one: "\u0A07\u0A71\u0A15|\u0A07\u0A15",
      half: "\u0A05\u0A71\u0A27\u0A47 \u0A18\u0A70\u0A1F\u0A47 (?:\u0A35\u0A3F\u0A71\u0A1A|\u0A35\u0A3F\u0A1A|\u0A2C\u0A3E\u0A05\u0A26)",
      u: ["\u0A2E\u0A3F\u0A70\u0A1F(?:\u0A3E\u0A02)?", "\u0A18\u0A70\u0A1F\u0A47|\u0A18\u0A70\u0A1F\u0A3E|\u0A18\u0A70\u0A1F\u0A3F\u0A06\u0A02", "\u0A26\u0A3F\u0A28(?:\u0A3E\u0A02)?", "\u0A39\u0A2B\u0A3C\u0A24\u0A47|\u0A39\u0A2B\u0A3C\u0A24\u0A47|\u0A39\u0A2B\u0A24\u0A47"],
      ago: "\u0A35\u0A3F\u0A71\u0A1A|\u0A35\u0A3F\u0A1A|\u0A2C\u0A3E\u0A05\u0A26|\u0A24\u0A4B\u0A02 \u0A2C\u0A3E\u0A05\u0A26",
      at: "",
      af2: "\u0A35\u0A1C\u0A47",
      aft: "\u0A28\u0A42\u0A70|\u0A24\u0A47",
      cut: "\u0A2E\u0A48\u0A28\u0A42\u0A70|\u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47|\u0A05\u0A24\u0A47|\u0A24\u0A47|\u0A28\u0A42\u0A70",
      tail: "\u0A2E\u0A48\u0A28\u0A42\u0A70|\u0A26\u0A40|\u0A26\u0A3E|\u0A32\u0A08|\u0A28\u0A42\u0A70|\u0A05\u0A24\u0A47|\u0A2C\u0A3E\u0A30\u0A47",
      list: ["(?<x>.+?)\\s+(?:\u0A28\u0A42\u0A70\\s+)?(?:(?:\u0A2E\u0A47\u0A30\u0A40|\u0A38\u0A3E\u0A21\u0A40)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})(?: \u0A26\u0A40| \u0A35\u0A3E\u0A32\u0A40)?\\s+)?(?:\u0A38\u0A42\u0A1A\u0A40|\u0A32\u0A3F\u0A38\u0A1F)\\s+(?:\u0A35\u0A3F\u0A71\u0A1A|\u0A35\u0A3F\u0A1A|'\u0A1A|\u0A24\u0A47|\u0A09\u0A71\u0A24\u0A47)\\s+(?:\u0A2A\u0A3E|\u0A1C\u0A4B\u0A5C|\u0A32\u0A3F\u0A16|\u0A30\u0A71\u0A16)[\\p{L}\\p{M}]*(?:\\s+(?:\u0A26\u0A3F\u0A13|\u0A26\u0A3F\u0A09|\u0A26\u0A47|\u0A26\u0A47\u0A23\u0A3E|\u0A32\u0A13))?", "(?:(?:\u0A2E\u0A47\u0A30\u0A40|\u0A38\u0A3E\u0A21\u0A40)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})(?: \u0A26\u0A40| \u0A35\u0A3E\u0A32\u0A40)?\\s+)?(?:\u0A38\u0A42\u0A1A\u0A40|\u0A32\u0A3F\u0A38\u0A1F)\\s+(?:\u0A35\u0A3F\u0A71\u0A1A|\u0A35\u0A3F\u0A1A|'\u0A1A|\u0A24\u0A47|\u0A09\u0A71\u0A24\u0A47)\\s+(?<x>.+?)\\s+(?:\u0A2A\u0A3E|\u0A1C\u0A4B\u0A5C|\u0A32\u0A3F\u0A16|\u0A30\u0A71\u0A16)[\\p{L}\\p{M}]*(?:\\s+(?:\u0A26\u0A3F\u0A13|\u0A26\u0A3F\u0A09|\u0A26\u0A47|\u0A26\u0A47\u0A23\u0A3E|\u0A32\u0A13))?"],
      art: ""
    },
    ur: {
      go: "(?:\u0645\u062C\u06BE\u06D2 )?(?:\u06A9\u06CC |\u06A9\u0627 )?\u06CC\u0627\u062F (?:\u062F\u0644\u0627|\u06A9\u0631\u0627|\u06A9\u0631\u0648\u0627)\\p{L}*(?: \u062F\u0648| \u062F\u06CC\u0646\u0627| \u062F\u06CC\u06BA| \u062F\u06CC\u062C\u06CC\u06D2)?",
      end: 1,
      no: "",
      to: "\u0622\u062C",
      tm: "\u06A9\u0644",
      at2: "\u067E\u0631\u0633\u0648\u06BA",
      ton: "\u0622\u062C \u0631\u0627\u062A|\u0622\u062C \u0634\u0627\u0645",
      mo: "\u0635\u0628\u062D|\u0633\u0648\u06CC\u0631\u06D2",
      no12: "\u062F\u0648\u067E\u06C1\u0631",
      af: "\u062F\u0648\u067E\u06C1\u0631 \u06A9\u06D2 \u0628\u0639\u062F|\u0633\u06C1 \u067E\u06C1\u0631",
      ev: "\u0634\u0627\u0645",
      ni: "\u0631\u0627\u062A",
      ev1: "\u06C1\u0631",
      dy: "\u0631\u0648\u0632\u0627\u0646\u06C1|\u0631\u0648\u0632|\u06C1\u0631 \u0631\u0648\u0632|\u06C1\u0631 \u062F\u0646",
      wk: "\u06C1\u0631 \u06C1\u0641\u062A\u06D2",
      mt: "\u06C1\u0631 \u0645\u06C1\u06CC\u0646\u06D2",
      wd: "",
      day: ["\u0627\u062A\u0648\u0627\u0631", "\u067E\u06CC\u0631|\u0633\u0648\u0645\u0648\u0627\u0631", "\u0645\u0646\u06AF\u0644", "\u0628\u062F\u06BE", "\u062C\u0645\u0639\u0631\u0627\u062A", "\u062C\u0645\u0639\u06C1|\u062C\u0645\u0639\u06D2", "\u06C1\u0641\u062A\u06C1"],
      next: "\u0627\u0633|\u0627\u06AF\u0644\u06D2",
      inn: "",
      one: "\u0627\u06CC\u06A9",
      half: "\u0622\u062F\u06BE\u06D2 \u06AF\u06BE\u0646\u0679\u06D2 (?:\u0645\u06CC\u06BA|\u0628\u0639\u062F)",
      u: ["\u0645\u0646\u0679|\u0645\u0646\u0679\u0648\u06BA", "\u06AF\u06BE\u0646\u0679\u06D2|\u06AF\u06BE\u0646\u0679\u06C1|\u06AF\u06BE\u0646\u0679\u0648\u06BA", "\u062F\u0646|\u062F\u0646\u0648\u06BA", "\u06C1\u0641\u062A\u06D2|\u06C1\u0641\u062A\u06C1"],
      ago: "\u0645\u06CC\u06BA|\u0628\u0639\u062F|\u06A9\u06D2 \u0628\u0639\u062F",
      at: "",
      af2: "\u0628\u062C\u06D2",
      aft: "\u06A9\u0648|\u067E\u0631",
      cut: "\u0645\u062C\u06BE\u06D2|\u0628\u0631\u0627\u06C1 \u06A9\u0631\u0645|\u0627\u0648\u0631|\u06A9\u0648|\u06A9\u06C1",
      tail: "\u0645\u062C\u06BE\u06D2|\u06A9\u06CC|\u06A9\u0627|\u06A9\u06D2 \u0644\u06CC\u06D2|\u06A9\u06D2 \u0644\u0626\u06D2|\u06A9\u06C1|\u06A9\u0648|\u0627\u0648\u0631|\u0628\u0627\u0631\u06D2 \u0645\u06CC\u06BA",
      list: ["(?<x>.+?)\\s+(?:\u06A9\u0648\\s+)?(?:(?:\u0645\u06CC\u0631\u06CC|\u06C1\u0645\u0627\u0631\u06CC)\\s+)?(?:(?<n>\\p{L}{2,24})(?: \u06A9\u06CC| \u0648\u0627\u0644\u06CC)?\\s+)?(?:\u0641\u06C1\u0631\u0633\u062A|\u0644\u0633\u0679)\\s+(?:\u0645\u06CC\u06BA|\u067E\u0631)\\s+(?:\u0688\u0627\u0644|\u0634\u0627\u0645\u0644|\u0644\u06A9\u06BE|\u0631\u06A9\u06BE|\u062C\u0648\u0691)\\p{L}*(?:\\s+(?:\u06A9\u0631\u0648|\u062F\u0648|\u06A9\u0631\u06CC\u06BA|\u062F\u06CC\u06BA|\u06A9\u0631 \u062F\u0648|\u06A9\u0631 \u062F\u06CC\u06BA))?", "(?:(?:\u0645\u06CC\u0631\u06CC|\u06C1\u0645\u0627\u0631\u06CC)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})(?: \u06A9\u06CC| \u0648\u0627\u0644\u06CC)?\\s+)?(?:\u0641\u06C1\u0631\u0633\u062A|\u0644\u0633\u0679)\\s+(?:\u0645\u06CC\u06BA|\u067E\u0631)\\s+(?<x>.+?)\\s+(?:\u0688\u0627\u0644|\u0634\u0627\u0645\u0644|\u0644\u06A9\u06BE|\u0631\u06A9\u06BE|\u062C\u0648\u0691)\\p{L}*(?:\\s+(?:\u06A9\u0631\u0648|\u062F\u0648|\u06A9\u0631\u06CC\u06BA|\u062F\u06CC\u06BA|\u06A9\u0631 \u062F\u0648|\u06A9\u0631 \u062F\u06CC\u06BA))?"],
      art: ""
    },
    ar: {
      go: "(?:\u0645\u0646 \u0641\u0636\u0644\u0643 )?\u0630\u0643[\u0651]?\u0631(?:\u0646\u064A|\u064A\u0646\u064A)|(?:\u0645\u0646 \u0641\u0636\u0644\u0643 )?\u0646\u0628[\u0651]?\u0647\u0646\u064A",
      no: "\u0645\u0627|\u0645\u0627\u0630\u0627|\u0643\u064A\u0641|\u0645\u0646 \u0647\u0648|\u0645\u0646 \u0647\u064A|\u0644\u0645\u0627\u0630\u0627|\u0623\u064A\u0646|\u0623\u064A|\u0647\u0644",
      to: "\u0627\u0644\u064A\u0648\u0645",
      tm: "\u063A\u062F\u0627|\u063A\u062F\u064B\u0627|\u063A\u062F\u0627\u064B|\u0628\u0643\u0631\u0629|\u0628\u0643\u0631\u0627",
      at2: "\u0628\u0639\u062F \u063A\u062F|\u0628\u0639\u062F \u0627\u0644\u063A\u062F",
      ton: "\u0627\u0644\u0644\u064A\u0644\u0629|\u0647\u0630\u0627 \u0627\u0644\u0645\u0633\u0627\u0621",
      mo: "\u0635\u0628\u0627\u062D\u0627|\u0635\u0628\u0627\u062D\u064B\u0627|\u0635\u0628\u0627\u062D\u0627\u064B|\u0641\u064A \u0627\u0644\u0635\u0628\u0627\u062D|\u0627\u0644\u0635\u0628\u062D",
      no12: "\u0638\u0647\u0631\u0627|\u0638\u0647\u0631\u064B\u0627|\u0638\u0647\u0631\u0627\u064B|\u0639\u0646\u062F \u0627\u0644\u0638\u0647\u0631|\u0648\u0642\u062A \u0627\u0644\u0638\u0647\u0631",
      af: "\u0628\u0639\u062F \u0627\u0644\u0638\u0647\u0631|\u0639\u0635\u0631\u0627|\u0639\u0635\u0631\u064B\u0627|\u0639\u0635\u0631\u0627\u064B",
      ev: "\u0645\u0633\u0627\u0621|\u0645\u0633\u0627\u0621\u064B|\u0645\u0633\u0627\u0621\u0627|\u0641\u064A \u0627\u0644\u0645\u0633\u0627\u0621",
      ni: "\u0644\u064A\u0644\u0627|\u0644\u064A\u0644\u064B\u0627|\u0644\u064A\u0644\u0627\u064B",
      ev1: "\u0643\u0644",
      dy: "\u064A\u0648\u0645\u064A\u0627|\u064A\u0648\u0645\u064A\u064B\u0627|\u064A\u0648\u0645\u064A\u0627\u064B|\u0643\u0644 \u064A\u0648\u0645",
      wk: "\u0643\u0644 \u0623\u0633\u0628\u0648\u0639|\u0643\u0644 \u0627\u0633\u0628\u0648\u0639|\u0623\u0633\u0628\u0648\u0639\u064A\u0627|\u0623\u0633\u0628\u0648\u0639\u064A\u064B\u0627",
      mt: "\u0643\u0644 \u0634\u0647\u0631|\u0634\u0647\u0631\u064A\u0627|\u0634\u0647\u0631\u064A\u064B\u0627",
      wd: "",
      day: ["(?:\u064A\u0648\u0645 )?(?:\u0627\u0644)?\u0623\u062D\u062F|(?:\u064A\u0648\u0645 )?\u0627\u0644\u0627\u062D\u062F", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u0627\u062B\u0646\u064A\u0646|(?:\u064A\u0648\u0645 )?\u0627\u0644\u0625\u062B\u0646\u064A\u0646|(?:\u0643\u0644 )?\u0627\u062B\u0646\u064A\u0646", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u062B\u0644\u0627\u062B\u0627\u0621|\u062B\u0644\u0627\u062B\u0627\u0621", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u0623\u0631\u0628\u0639\u0627\u0621|(?:\u064A\u0648\u0645 )?\u0627\u0644\u0627\u0631\u0628\u0639\u0627\u0621|\u0623\u0631\u0628\u0639\u0627\u0621", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u062E\u0645\u064A\u0633|\u062E\u0645\u064A\u0633", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u062C\u0645\u0639\u0629|\u062C\u0645\u0639\u0629", "(?:\u064A\u0648\u0645 )?\u0627\u0644\u0633\u0628\u062A|\u0633\u0628\u062A"],
      next: "\u0641\u064A|\u064A\u0648\u0645",
      inn: "\u0628\u0639\u062F|\u062E\u0644\u0627\u0644",
      one: "",
      hour: "\u0628\u0639\u062F \u0633\u0627\u0639\u0629|\u062E\u0644\u0627\u0644 \u0633\u0627\u0639\u0629",
      half: "\u0628\u0639\u062F \u0646\u0635\u0641 \u0633\u0627\u0639\u0629|\u062E\u0644\u0627\u0644 \u0646\u0635\u0641 \u0633\u0627\u0639\u0629",
      u: ["\u062F\u0642\u064A\u0642\u0629|\u062F\u0642\u0627\u0626\u0642|\u062F\u0642\u0627\u064A\u0642", "\u0633\u0627\u0639\u0629|\u0633\u0627\u0639\u0627\u062A", "\u064A\u0648\u0645|\u0623\u064A\u0627\u0645|\u0627\u064A\u0627\u0645|\u064A\u0648\u0645\u0627|\u064A\u0648\u0645\u064B\u0627", "\u0623\u0633\u0628\u0648\u0639|\u0623\u0633\u0627\u0628\u064A\u0639|\u0627\u0633\u0628\u0648\u0639"],
      at: "(?:\u0641\u064A )?(?:\u062A\u0645\u0627\u0645 )?\u0627\u0644\u0633\u0627\u0639\u0629|\u0639\u0644\u0649 \u0627\u0644\u0633\u0627\u0639\u0629",
      cut: "\u0623\u0646|\u0627\u0646|\u0628\u0623\u0646|\u0628|\u0641\u064A|\u0648|\u0645\u0646 \u0641\u0636\u0644\u0643|\u0644\u064A",
      tail: "\u0641\u064A|\u0648|\u0645\u0646 \u0641\u0636\u0644\u0643|\u0639\u0644\u0649",
      list: ["(?:\u0645\u0646 \u0641\u0636\u0644\u0643 )?(?:\u0623\u0636\u0641|\u0627\u0636\u0641|\u0636\u0639|\u0627\u0643\u062A\u0628|\u0633\u062C\u0644|\u062D\u0637|\u0636\u064A\u0641)\\s+(?<x>.+?)\\s+(?:\u0625\u0644\u0649|\u0627\u0644\u0649|\u0641\u064A|\u0639\u0644\u0649|\u0644)\\s*(?:\u0627\u0644\u0642\u0627\u0626\u0645\u0629|\u0642\u0627\u0626\u0645\u062A\u064A|\u0642\u0627\u0626\u0645\u062A\u0646\u0627|\u0642\u0627\u0626\u0645\u0629(?: (?<n>[\\p{L}\\p{M} ]{2,24}))?|\u0627\u0644\u0644\u0633\u062A\u0629)"],
      art: ""
    },
    bn: {
      go: "(?:\u0986\u09AE\u09BE\u0995\u09C7 )?(?:\u0995\u09A5\u09BE )?\u09AE\u09A8\u09C7 \u0995\u09B0\u09BF(?:\u09AF\u09BC\u09C7|\u09AF\u09BC\u09C7)(?: (?:\u09A6\u09BE\u0993|\u09A6\u09BF\u0993|\u09A6\u09C7\u09AC\u09C7\u09A8|\u09A6\u09BF\u09A8|\u09A6\u09BF\u09AF\u09BC\u09CB|\u09A6\u09BF\u09AC\u09C7|\u09A6\u09C7\u09AC\u09C7|\u09A6\u09BF\u09AF\u09BC\u09C7 \u09A6\u09BE\u0993))?",
      end: 1,
      no: "",
      to: "\u0986\u099C|\u0986\u099C\u0995\u09C7",
      tm: "\u0995\u09BE\u09B2|\u0986\u0997\u09BE\u09AE\u09C0\u0995\u09BE\u09B2|\u0995\u09BE\u09B2\u0995\u09C7",
      at2: "\u09AA\u09B0\u09B6\u09C1",
      ton: "\u0986\u099C \u09B0\u09BE\u09A4\u09C7|\u0986\u099C \u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE\u09AF\u09BC|\u0986\u099C \u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE\u09AF\u09BC",
      mo: "\u09B8\u0995\u09BE\u09B2\u09C7|\u09B8\u0995\u09BE\u09B2",
      no12: "\u09A6\u09C1\u09AA\u09C1\u09B0\u09C7|\u09A6\u09C1\u09AA\u09C1\u09B0",
      af: "\u09AC\u09BF\u0995\u09C7\u09B2\u09C7|\u09AC\u09BF\u0995\u09BE\u09B2\u09C7|\u09AC\u09BF\u0995\u09C7\u09B2|\u09AC\u09BF\u0995\u09BE\u09B2",
      ev: "\u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE\u09AF\u09BC|\u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE\u09AF\u09BC|\u09B8\u09A8\u09CD\u09A7\u09CD\u09AF\u09BE",
      ni: "\u09B0\u09BE\u09A4\u09C7|\u09B0\u09BE\u09A4",
      ev1: "\u09AA\u09CD\u09B0\u09A4\u09BF",
      dy: "\u09AA\u09CD\u09B0\u09A4\u09BF\u09A6\u09BF\u09A8|\u09B0\u09CB\u099C",
      wk: "\u09AA\u09CD\u09B0\u09A4\u09BF \u09B8\u09AA\u09CD\u09A4\u09BE\u09B9\u09C7",
      mt: "\u09AA\u09CD\u09B0\u09A4\u09BF \u09AE\u09BE\u09B8\u09C7",
      wd: "",
      day: ["(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09B0\u09AC\u09BF\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09B8\u09CB\u09AE\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09AE\u0999\u09CD\u0997\u09B2\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09AC\u09C1\u09A7\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09AC\u09C3\u09B9\u09B8\u09CD\u09AA\u09A4\u09BF\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09B6\u09C1\u0995\u09CD\u09B0\u09AC\u09BE\u09B0\u09C7?", "(?:\u09AA\u09CD\u09B0\u09A4\u09BF )?\u09B6\u09A8\u09BF\u09AC\u09BE\u09B0\u09C7?"],
      next: "\u098F\u0987|\u0986\u0997\u09BE\u09AE\u09C0",
      inn: "",
      one: "\u098F\u0995",
      half: "\u0986\u09A7(?:\u09BE)? \u0998\u09A3\u09CD\u099F\u09BE (?:\u09AA\u09B0\u09C7|\u09AA\u09B0)",
      u: ["\u09AE\u09BF\u09A8\u09BF\u099F", "\u0998\u09A3\u09CD\u099F\u09BE|\u0998\u09A8\u09CD\u099F\u09BE", "\u09A6\u09BF\u09A8", "\u09B8\u09AA\u09CD\u09A4\u09BE\u09B9"],
      ago: "\u09AA\u09B0\u09C7|\u09AA\u09B0|\u09AE\u09A7\u09CD\u09AF\u09C7|\u098F\u09B0 \u09AE\u09A7\u09CD\u09AF\u09C7",
      at: "",
      af2: "\u099F\u09BE\u09AF\u09BC|\u099F\u09BE\u09AF\u09BC|\u099F\u09BE\u09B0 \u09B8\u09AE\u09AF\u09BC|\u099F\u09BE",
      glue: 1,
      cut: "\u0986\u09AE\u09BE\u0995\u09C7|\u09A6\u09AF\u09BC\u09BE \u0995\u09B0\u09C7|\u098F\u09AC\u0982|\u0986\u09B0|\u09AF\u09C7",
      tail: "\u0986\u09AE\u09BE\u0995\u09C7|\u0995\u09A5\u09BE|\u09B0 \u0995\u09A5\u09BE|\u099C\u09A8\u09CD\u09AF|\u098F\u09AC\u0982|\u0986\u09B0|\u09AF\u09C7",
      list: ["(?<x>.+?)\\s+(?:(?:\u0986\u09AE\u09BE\u09B0|\u0986\u09AE\u09BE\u09A6\u09C7\u09B0)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})\\s+)?(?:\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09AF\u09BC|\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09AF\u09BC|\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09A4\u09C7|\u09B2\u09BF\u09B8\u09CD\u099F\u09C7)\\s+(?:\u09AF\u09CB\u0997|\u09B2\u09C7\u0996|\u09B2\u09BF\u0996|\u09B0\u09BE\u0996|\u09A6\u09BE\u0993|\u09A6\u09BF\u09AF\u09BC\u09C7)[\\p{L}\\p{M}]*(?:\\s+(?:\u0995\u09B0\u09CB|\u0995\u09B0|\u0995\u09B0\u09C1\u09A8|\u09A6\u09BE\u0993|\u09B0\u09BE\u0996\u09CB|\u09A6\u09BF\u09A8))?", "(?:(?:\u0986\u09AE\u09BE\u09B0|\u0986\u09AE\u09BE\u09A6\u09C7\u09B0)\\s+)?(?:(?<n>[\\p{L}\\p{M}]{2,24})\\s+)?(?:\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09AF\u09BC|\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09AF\u09BC|\u09A4\u09BE\u09B2\u09BF\u0995\u09BE\u09A4\u09C7|\u09B2\u09BF\u09B8\u09CD\u099F\u09C7)\\s+(?<x>.+?)\\s+(?:\u09AF\u09CB\u0997|\u09B2\u09C7\u0996|\u09B2\u09BF\u0996|\u09B0\u09BE\u0996|\u09A6\u09BE\u0993|\u09A6\u09BF\u09AF\u09BC\u09C7)[\\p{L}\\p{M}]*(?:\\s+(?:\u0995\u09B0\u09CB|\u0995\u09B0|\u0995\u09B0\u09C1\u09A8|\u09A6\u09BE\u0993|\u09B0\u09BE\u0996\u09CB|\u09A6\u09BF\u09A8))?"],
      art: ""
    },
    zh: {
      go: "(?:\u8BF7|\u8ACB)?(?:\u8BB0\u5F97|\u8A18\u5F97)?\u63D0\u9192(?:\u6211|\u4E00\u4E0B\u6211)(?:\u4E00\u4E0B)?|(?:\u8BF7|\u8ACB)?(?:\u522B|\u5225)\u8BA9\u6211\u5FD8(?:\u4E86|\u8BB0)",
      no: "\u4EC0\u4E48|\u4EC0\u9EBC|\u600E\u4E48|\u600E\u9EBC|\u8C01|\u8AB0|\u4E3A\u4EC0\u4E48|\u70BA\u4EC0\u9EBC|\u54EA",
      cjk: 1,
      to: "\u4ECA\u5929",
      tm: "\u660E\u5929",
      at2: "\u540E\u5929|\u5F8C\u5929",
      ton: "\u4ECA\u665A|\u4ECA\u5929\u665A\u4E0A",
      mo: "\u65E9\u4E0A|\u4E0A\u5348|\u65E9\u6668|\u6E05\u6668",
      no12: "\u4E2D\u5348",
      af: "\u4E0B\u5348",
      ev: "\u665A\u4E0A|\u508D\u665A",
      ni: "\u591C\u91CC|\u591C\u88E1",
      ev1: "\u6BCF|\u6BCF\u4E2A|\u6BCF\u500B",
      dy: "\u6BCF\u5929|\u6BCF\u65E5|\u5929\u5929",
      wk: "\u6BCF\u5468|\u6BCF\u9031|\u6BCF\u661F\u671F|\u6BCF\u4E2A\u661F\u671F|\u6BCF\u500B\u661F\u671F",
      mt: "\u6BCF\u6708|\u6BCF\u4E2A\u6708|\u6BCF\u500B\u6708",
      wd: "\u5DE5\u4F5C\u65E5",
      day: ["(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)[\u65E5\u5929]", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u4E00", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u4E8C", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u4E09", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u56DB", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u4E94", "(?:\u5468|\u9031|\u661F\u671F|\u793C\u62DC|\u79AE\u62DC)\u516D"],
      next: "\u8FD9|\u9019|\u672C|\u4E0B\u4E2A|\u4E0B\u500B",
      inn: "",
      one: "\u4E00",
      half: "\u534A(?:\u4E2A|\u500B)?(?:\u5C0F\u65F6|\u5C0F\u6642|\u949F\u5934|\u9418\u982D)(?:\u540E|\u5F8C|\u4EE5\u540E|\u4EE5\u5F8C|\u4E4B\u540E|\u4E4B\u5F8C)",
      u: ["\u5206\u949F|\u5206\u9418", "(?:\u4E2A|\u500B)?(?:\u5C0F\u65F6|\u5C0F\u6642|\u949F\u5934|\u9418\u982D)", "\u5929", "(?:\u4E2A|\u500B)?(?:\u661F\u671F|\u5468|\u9031)"],
      ago: "\u540E|\u5F8C|\u4EE5\u540E|\u4EE5\u5F8C|\u4E4B\u540E|\u4E4B\u5F8C",
      at: "",
      af2: "\u70B9\u949F|\u9EDE\u9418|\u70B9|\u9EDE|\u65F6|\u6642",
      cut: "\u6211|\u8981|\u53BB|\u5728|\u548C|\u8BF7|\u8ACB|\u8BB0\u5F97|\u8A18\u5F97",
      tail: "\u5728|\u548C|\u7684\u65F6\u5019|\u7684\u6642\u5019|\u8BF7|\u8ACB|\uFF0C|\u65F6|\u6642",
      list: ["(?:\u8BF7|\u8ACB|\u5E2E\u6211|\u5E6B\u6211)?(?:\u628A|\u5C06|\u5C07)?(?<x>.+?)(?:\u52A0\u5230|\u52A0\u5165|\u52A0\u8FDB|\u52A0\u9032|\u6DFB\u52A0\u5230|\u653E\u5230|\u653E\u8FDB|\u653E\u9032|\u5199\u5230|\u5BEB\u5230|\u5199\u8FDB|\u5BEB\u9032|\u8BB0\u5230|\u8A18\u5230|\u52A0\u5728|\u5199\u5728|\u5BEB\u5728)(?:\u6211\u7684|\u6211\u4EEC\u7684|\u6211\u5011\u7684)?(?<n>[\\p{Script=Han}]{1,6}?)?(?:\u6E05\u5355|\u6E05\u55AE|\u5217\u8868|\u5355\u5B50|\u55AE\u5B50)(?:\u91CC|\u88E1|\u88CF|\u4E0A|\u4E2D|\u91CC\u9762|\u88E1\u9762)?", "(?:\u8BF7|\u8ACB|\u5E2E\u6211|\u5E6B\u6211)?(?:\u5728|\u5F80)?(?:\u6211\u7684|\u6211\u4EEC\u7684|\u6211\u5011\u7684)?(?<n>[\\p{Script=Han}]{1,6}?)?(?:\u6E05\u5355|\u6E05\u55AE|\u5217\u8868|\u5355\u5B50|\u55AE\u5B50)(?:\u91CC\u9762|\u88E1\u9762|\u91CC|\u88E1|\u88CF|\u4E0A|\u4E2D)(?:\u52A0\u4E0A|\u52A0\u5165|\u6DFB\u52A0|\u5199\u4E0A|\u5BEB\u4E0A|\u8BB0\u4E0A|\u8A18\u4E0A|\u52A0|\u5199|\u5BEB)(?<x>.+)"],
      art: ""
    },
    ja: {
      go: "(?:\u3092|\u3063\u3066|\u3068|\u306E(?:\u3053\u3068)?\u3092?|\u3053\u3068\u3092|\u3088\u3046\u306B?|\u306E\u3092)?(?:\u30EA\u30DE\u30A4\u30F3\u30C9(?:\u3057\u3066)?|\u601D\u3044\u51FA\u3055\u305B\u3066|\u77E5\u3089\u305B\u3066|\u901A\u77E5\u3057\u3066|\u30EA\u30DE\u30A4\u30F3\u30C0\u30FC\u3092(?:\u8A2D\u5B9A|\u30BB\u30C3\u30C8)\u3057\u3066)(?:\u304F\u3060\u3055\u3044|\u304F\u308C|\u306D|\u307B\u3057\u3044|\u4E0B\u3055\u3044)?",
      end: 1,
      cjk: 1,
      no: "",
      to: "\u4ECA\u65E5|\u672C\u65E5|\u304D\u3087\u3046",
      tm: "\u660E\u65E5|\u3042\u3057\u305F|\u3042\u3059",
      at2: "\u660E\u5F8C\u65E5|\u3042\u3055\u3063\u3066",
      ton: "\u4ECA\u591C|\u4ECA\u6669",
      mo: "\u5348\u524D|\u671D",
      no12: "\u6B63\u5348|\u304A\u663C|\u663C",
      af: "\u5348\u5F8C",
      ev: "\u5915\u65B9|\u591C|\u6669",
      ni: "\u6DF1\u591C",
      ev1: "\u6BCE\u9031",
      dy: "\u6BCE\u65E5|\u6BCE\u671D|\u6BCE\u6669",
      wk: "\u6BCE\u9031",
      mt: "\u6BCE\u6708",
      wd: "\u5E73\u65E5",
      day: ["\u65E5\u66DC\u65E5?", "\u6708\u66DC\u65E5?", "\u706B\u66DC\u65E5?", "\u6C34\u66DC\u65E5?", "\u6728\u66DC\u65E5?", "\u91D1\u66DC\u65E5?", "\u571F\u66DC\u65E5?"],
      next: "\u4ECA\u9031\u306E?|\u6765\u9031\u306E?|\u6B21\u306E",
      inn: "",
      one: "\u4E00",
      half: "(?:30\u5206|\u534A\u6642\u9593)\u5F8C",
      u: ["\u5206", "\u6642\u9593", "\u65E5", "\u9031\u9593"],
      ago: "\u5F8C",
      at: "",
      af2: "\u6642",
      aft: "\u306B|\u306E|\u306F|\u307E\u3067",
      cut: "\u306B|\u3001|\u306E|\u306F|\u3068",
      tail: "\u3092|\u306B|\u3001|\u306E|\u3053\u3068|\u3063\u3066|\u3068|\u3088\u3046",
      list: ["(?<x>.+?)(?:\u3092|\u3082)(?:\u79C1\u306E)?(?<n>[\\p{L}\u30FC]{1,10}?)?(?:\u306E)?\u30EA\u30B9\u30C8\u306B(?:\u8FFD\u52A0|\u5165\u308C|\u66F8\u3044|\u52A0\u3048|\u8DB3\u3057|\u306E\u305B|\u8F09\u305B)[\\p{L}\u30FC]*(?:\u304F\u3060\u3055\u3044|\u4E0B\u3055\u3044)?", "(?:\u79C1\u306E)?(?<n>[\\p{L}\u30FC]{1,10}?)?(?:\u306E)?\u30EA\u30B9\u30C8\u306B(?<x>.+?)\u3092(?:\u8FFD\u52A0|\u5165\u308C|\u66F8\u3044|\u52A0\u3048|\u8DB3\u3057|\u306E\u305B|\u8F09\u305B)[\\p{L}\u30FC]*(?:\u304F\u3060\u3055\u3044|\u4E0B\u3055\u3044)?"],
      art: ""
    }
  };
  L.zht = L.zh;
  const CODES = Object.keys(L).filter((c) => c !== "zht");
  const LONG = {
    en: ["every (?:3|three) months|every third month|quarterly|every quarter|once a quarter", "every (?:6|six) months|every sixth month|every half[- ]year|half[- ]yearly|twice a year", "every year|each year|yearly|annually|once a year|every (?:12|twelve) months"],
    de: ["alle (?:3|drei) monate|viertelj\xE4hrlich|jedes (?:quartal|vierteljahr)|einmal im quartal", "alle (?:6|sechs) monate|halbj\xE4hrlich|jedes halb(?:e )?jahr|zweimal im jahr", "jedes jahr|j\xE4hrlich|einmal im jahr|alle (?:12|zw\xF6lf) monate"],
    es: ["cada (?:3|tres) meses|cada trimestre|trimestralmente", "cada (?:6|seis) meses|cada medio a\xF1o|cada semestre|dos veces al a\xF1o", "cada a\xF1o|todos los a\xF1os|anualmente|una vez al a\xF1o"],
    fr: ["tous les (?:3|trois) mois|chaque trimestre", "tous les (?:6|six) mois|chaque semestre|deux fois par an", "chaque ann\xE9e|tous les ans|une fois par an"],
    pt: ["(?:a )?cada (?:3|tr\xEAs) meses|todo trimestre|trimestralmente", "(?:a )?cada (?:6|seis) meses|todo semestre|duas vezes por ano", "todo ano|todos os anos|(?:a )?cada ano|anualmente|uma vez por ano"],
    it: ["ogni (?:3|tre) mesi|ogni trimestre", "ogni (?:6|sei) mesi|ogni semestre|due volte all['\u2019]anno", "ogni anno|tutti gli anni|una volta all['\u2019]anno"],
    id: ["(?:se)?tiap (?:3|tiga) bulan(?: sekali)?|(?:3|tiga) bulan sekali", "(?:se)?tiap (?:6|enam) bulan(?: sekali)?|(?:6|enam) bulan sekali", "(?:se)?tiap tahun|setahun sekali"],
    tr: ["(?:her )?(?:3|\xFC\xE7) ayda bir|her (?:3|\xFC\xE7) ayda", "(?:her )?(?:6|alt\u0131) ayda bir|her (?:6|alt\u0131) ayda|y\u0131lda iki kez", "her y\u0131l|her sene|(?:y\u0131lda|senede) bir(?: kez)?"],
    ru: ["\u043A\u0430\u0436\u0434\u044B[\u0435\u0445] (?:3|\u0442\u0440\u0438) \u043C\u0435\u0441\u044F\u0446\u0430|\u0440\u0430\u0437 \u0432 (?:3|\u0442\u0440\u0438) \u043C\u0435\u0441\u044F\u0446\u0430|\u043A\u0430\u0436\u0434\u044B\u0439 \u043A\u0432\u0430\u0440\u0442\u0430\u043B|\u0440\u0430\u0437 \u0432 \u043A\u0432\u0430\u0440\u0442\u0430\u043B|\u0435\u0436\u0435\u043A\u0432\u0430\u0440\u0442\u0430\u043B\u044C\u043D\u043E", "\u043A\u0430\u0436\u0434\u044B[\u0435\u0445] (?:6|\u0448\u0435\u0441\u0442\u044C) \u043C\u0435\u0441\u044F\u0446\u0435\u0432|\u0440\u0430\u0437 \u0432 (?:6|\u0448\u0435\u0441\u0442\u044C) \u043C\u0435\u0441\u044F\u0446\u0435\u0432|\u0440\u0430\u0437 \u0432 \u043F\u043E\u043B\u0433\u043E\u0434\u0430|\u043A\u0430\u0436\u0434\u044B\u0435 \u043F\u043E\u043B\u0433\u043E\u0434\u0430", "\u043A\u0430\u0436\u0434\u044B\u0439 \u0433\u043E\u0434|\u0440\u0430\u0437 \u0432 \u0433\u043E\u0434|\u0435\u0436\u0435\u0433\u043E\u0434\u043D\u043E"],
    hi: ["\u0939\u0930 (?:3|\u0924\u0940\u0928) \u092E\u0939\u0940(?:\u0928\u0947|\u0928\u094B\u0902)(?: \u092E\u0947\u0902| \u092A\u0930| \u092C\u093E\u0926)?|\u0939\u0930 \u0924\u093F\u092E\u093E\u0939\u0940", "\u0939\u0930 (?:6|\u091B\u0939|\u091B\u0903|\u091B) \u092E\u0939\u0940(?:\u0928\u0947|\u0928\u094B\u0902)(?: \u092E\u0947\u0902| \u092A\u0930| \u092C\u093E\u0926)?|\u0939\u0930 \u091B\u092E\u093E\u0939\u0940", "\u0939\u0930 \u0938\u093E\u0932|\u0939\u0930 \u0935\u0930\u094D\u0937|\u0938\u093E\u0932\u093E\u0928\u093E|\u092A\u094D\u0930\u0924\u093F\u0935\u0930\u094D\u0937|\u0938\u093E\u0932 \u092E\u0947\u0902 \u090F\u0915 \u092C\u093E\u0930"],
    pa: ["\u0A39\u0A30 (?:3|\u0A24\u0A3F\u0A70\u0A28) \u0A2E\u0A39\u0A40(?:\u0A28\u0A47|\u0A28\u0A3F\u0A06\u0A02)(?: \u0A2C\u0A3E\u0A05\u0A26| \u0A35\u0A3F\u0A71\u0A1A)?", "\u0A39\u0A30 (?:6|\u0A1B\u0A47) \u0A2E\u0A39\u0A40(?:\u0A28\u0A47|\u0A28\u0A3F\u0A06\u0A02)(?: \u0A2C\u0A3E\u0A05\u0A26| \u0A35\u0A3F\u0A71\u0A1A)?", "\u0A39\u0A30 \u0A38\u0A3E\u0A32|\u0A38\u0A3E\u0A32\u0A3E\u0A28\u0A3E|\u0A38\u0A3E\u0A32 \u0A35\u0A3F\u0A71\u0A1A \u0A07\u0A71\u0A15 \u0A35\u0A3E\u0A30"],
    ur: ["\u06C1\u0631 (?:3|\u062A\u06CC\u0646) (?:\u0645\u06C1\u06CC\u0646\u06D2|\u0645\u0627\u06C1)(?: \u0628\u0639\u062F| \u0645\u06CC\u06BA)?", "\u06C1\u0631 (?:6|\u0686\u06BE|\u0686\u06BE\u06D2) (?:\u0645\u06C1\u06CC\u0646\u06D2|\u0645\u0627\u06C1)(?: \u0628\u0639\u062F| \u0645\u06CC\u06BA)?", "\u06C1\u0631 \u0633\u0627\u0644|\u0633\u0627\u0644\u0627\u0646\u06C1|\u0633\u0627\u0644 \u0645\u06CC\u06BA \u0627\u06CC\u06A9 \u0628\u0627\u0631"],
    ar: ["\u0643\u0644 (?:3|\u062B\u0644\u0627\u062B\u0629|\u062B\u0644\u0627\u062B) (?:\u0623\u0634\u0647\u0631|\u0627\u0634\u0647\u0631|\u0634\u0647\u0648\u0631)", "\u0643\u0644 (?:6|\u0633\u062A\u0629|\u0633\u062A) (?:\u0623\u0634\u0647\u0631|\u0627\u0634\u0647\u0631|\u0634\u0647\u0648\u0631)|\u0643\u0644 \u0646\u0635\u0641 \u0633\u0646\u0629|\u0645\u0631\u062A\u064A\u0646 \u0641\u064A \u0627\u0644\u0633\u0646\u0629", "\u0643\u0644 \u0633\u0646\u0629|\u0643\u0644 \u0639\u0627\u0645|\u0633\u0646\u0648\u064A\u064B\u0627|\u0633\u0646\u0648\u064A\u0627\u064B|\u0633\u0646\u0648\u064A\u0627|\u0645\u0631\u0629 \u0641\u064A \u0627\u0644\u0633\u0646\u0629"],
    bn: ["\u09AA\u09CD\u09B0\u09A4\u09BF (?:3|\u09A4\u09BF\u09A8) \u09AE\u09BE\u09B8\u09C7|(?:3|\u09A4\u09BF\u09A8) \u09AE\u09BE\u09B8 (?:\u09AA\u09B0 ?\u09AA\u09B0|\u0985\u09A8\u09CD\u09A4\u09B0)", "\u09AA\u09CD\u09B0\u09A4\u09BF (?:6|\u099B\u09AF\u09BC) \u09AE\u09BE\u09B8\u09C7|(?:6|\u099B\u09AF\u09BC) \u09AE\u09BE\u09B8 (?:\u09AA\u09B0 ?\u09AA\u09B0|\u0985\u09A8\u09CD\u09A4\u09B0)", "\u09AA\u09CD\u09B0\u09A4\u09BF ?\u09AC\u099B\u09B0|\u09AC\u099B\u09B0\u09C7 \u098F\u0995\u09AC\u09BE\u09B0"],
    zh: ["\u6BCF(?:\u9694)?(?:3|\u4E09)(?:\u4E2A|\u500B)\u6708|\u6BCF\u5B63\u5EA6?", "\u6BCF(?:\u9694)?(?:6|\u516D)(?:\u4E2A|\u500B)\u6708|\u6BCF\u534A\u5E74", "\u6BCF\u5E74|\u6BCF\u4E00\u5E74"],
    ja: ["(?:3|\u4E09)(?:\u304B|\u30F6|\u30AB|\u30B1|\u30F5|\uFF76)\u6708(?:\u3054\u3068|\u6BCE|\u304A\u304D)\u306B?|\u56DB\u534A\u671F\u3054\u3068\u306B?", "(?:6|\u516D)(?:\u304B|\u30F6|\u30AB|\u30B1|\u30F5|\uFF76)\u6708(?:\u3054\u3068|\u6BCE|\u304A\u304D)\u306B?|\u534A\u5E74\u3054\u3068\u306B?", "\u6BCE\u5E74|(?:1|\u4E00)\u5E74\u3054\u3068\u306B?|\u5E74\u306B(?:1|\u4E00)[\u56DE\u5EA6]"]
  };
  LONG.zht = LONG.zh;
  const STEP = { month: 1, m3: 3, m6: 6, year: 12 };
  const MONTHS = {};
  const months = (c) => MONTHS[c] || (MONTHS[c] = Array.from({ length: 12 }, (_, i) => {
    const S = /* @__PURE__ */ new Set();
    for (const o of [{ month: "long" }, { month: "short" }, { month: "long", day: "numeric" }]) try {
      const x = new Intl.DateTimeFormat(c === "zht" ? "zh-Hant" : c, { ...o, numberingSystem: "latn", timeZone: "UTC" }).formatToParts(new Date(Date.UTC(2026, i, 5))).find((p) => p.type === "month");
      if (x && !/^\d+月?$/.test(x.value)) S.add(x.value.replace(/\.$/, "").toLowerCase());
    } catch (_2) {
    }
    return [...S].filter((x) => x.length > 2).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|");
  }));
  const word = (l, s) => l.cjk ? "(?:" + s + ")" : w(s);
  function when(text, code, now) {
    var _a;
    const l = L[code];
    let t = " " + text + " ", hit;
    const take = (s, f) => {
      if (!s) return null;
      const m = rx(s, f).exec(t);
      if (m) t = t.slice(0, m.index) + " \0 " + t.slice(m.index + m[0].length);
      return m;
    };
    const base = new Date(now), out = { r: "", at: 0, on: false }, N = "(\\d{1,3})", sp = l.cjk ? "\\s*" : "\\s*", ago = l.ago ? sp + "(?:" + l.ago + ")" + (l.cjk ? "" : Z) : "", inn = l.inn ? (l.cjk ? "" : B) + "(?:" + l.inn + ")\\s+" : l.cjk ? "" : B;
    ["m3", "m6", "year"].forEach((r, i) => {
      if (!out.r && LONG[code] && take(word(l, LONG[code][i]))) out.r = r;
    });
    const add = (n, k) => {
      const d = new Date(now);
      if (k < 2) return now + n * (k ? 60 : 1) * MIN;
      d.setDate(d.getDate() + n * (k === 3 ? 7 : 1));
      d.setSeconds(0, 0);
      return d.getTime();
    };
    if (take(word(l, l.half))) return { ...out, at: add(30, 0), rest: t };
    if (l.hour && take(word(l, l.hour))) return { ...out, at: add(1, 1), rest: t };
    for (let k = 0; k < 4; k++) {
      const u = "(?:" + l.u[k] + ")" + (l.cjk && !l.ago ? "" : l.cjk ? "" : Z);
      hit = (l.inn || l.ago) && take(inn + (l.one ? "(?:" + N + "|(?:" + l.one + "))" : N) + sp + u + (l.ago && !l.inn ? ago : l.ago ? "(?:" + ago + ")?" : ""));
      if (!hit && l.inn && l.ago) hit = take(B + N + sp + u + ago);
      if (hit) {
        const n = hit[1] ? +hit[1] : 1;
        if (!n || n > [600, 200, 366, 60][k]) return null;
        out.at = add(n, k);
        if (k < 2) return { ...out, rest: t };
        out.on = true;
        break;
      }
    }
    let day = null, part = "", wdN = -1;
    const D = (n) => {
      const d = new Date(base);
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() + n);
      return d;
    };
    if (out.at) {
      const n = Math.round((new Date(out.at).setHours(0, 0, 0, 0) - D(0)) / 864e5);
      day = D(n);
    }
    if (out.r) {
    } else if (l.wd && take(word(l, l.wd))) out.r = "wd";
    else if (code === "ja" && (hit = take("\u6BCE\u671D|\u6BCE\u6669"))) {
      out.r = "day";
      part = hit[0] === "\u6BCE\u671D" ? "mo" : "ev";
    } else {
      for (let i = 0; i < 7 && wdN < 0; i++) if (take((l.cjk ? "" : B) + "(?:" + l.ev1 + ")\\s*(?:" + l.day[i] + ")" + (l.cjk ? "" : Z))) {
        wdN = i;
        out.r = "week";
      }
      if (wdN < 0 && code === "en" && (hit = take(B + "(?:on )?(sun|mon|tues|wednes|thurs|fri|satur)days" + Z))) {
        wdN = ["sun", "mon", "tues", "wednes", "thurs", "fri", "satur"].indexOf(hit[1].toLowerCase());
        out.r = "week";
      }
      if (wdN < 0) out.r = take(word(l, l.dy)) ? "day" : take(word(l, l.wk)) ? "week" : take(word(l, l.mt)) ? "month" : "";
    }
    if (code === "en" && !out.r && (hit = take(B + "every (morning|evening|night|afternoon)" + Z))) {
      out.r = "day";
      part = { morning: "mo", evening: "ev", night: "ev", afternoon: "af" }[hit[1].toLowerCase()];
    }
    if (!day) {
      if (take(word(l, l.at2))) day = D(2);
      else if (code !== "es" && take(word(l, l.ton))) {
        day = D(0);
        part = part || "ev";
      } else if (code === "es" && take(w(l.ton))) {
        day = D(0);
        part = "ev";
      }
    }
    const parts = () => {
      for (const [k, s] of [["af", l.af], ["no", l.no12], ["mo", l.mo], ["ev", l.ev], ["ni", l.ni]]) if (!part && s && take(word(l, s))) part = k;
    };
    if (code === "es") parts();
    if (code === "de" && !day && take(B + "morgen (?=fr\xFCh|vormittag|mittag|nachmittag|abend)")) day = D(1);
    if (!day && take(word(l, l.tm))) day = D(1);
    if (!day && take(word(l, l.to))) day = D(0);
    parts();
    if (!day && wdN < 0) {
      for (let i = 0; i < 7 && wdN < 0; i++) if (take((l.cjk ? "" : B) + "(?:(?:" + l.next + ")\\s*)?(?:" + l.day[i] + ")" + (l.cjk ? "" : Z))) wdN = i;
    }
    if (!day && (hit = take("(?<![\\d.,])(20\\d\\d)-(\\d{1,2})-(\\d{1,2})(?!\\d)"))) {
      day = new Date(+hit[1], hit[2] - 1, +hit[3]);
      if (day.getMonth() !== hit[2] - 1) return null;
    }
    if (!day) {
      let m = 0, d = 0, y = 0;
      const M = months(code);
      if (l.cjk && (hit = take("(?:(20\\d\\d)\u5E74)?(\\d{1,2})\u6708(\\d{1,2})[\u65E5\u53F7\u865F]"))) {
        y = +hit[1] || 0;
        m = +hit[2];
        d = +hit[3];
      } else if (/^(de|ru|tr)$/.test(code) && (hit = take("(?<![\\d:.,])(?:(?:am|\u0432)\\s+)?(\\d{1,2})\\.(\\d{1,2})\\.(20\\d\\d)?(?!\\d)"))) {
        d = +hit[1];
        m = +hit[2];
        y = +hit[3] || 0;
      } else for (let i = 0; i < 12 && !m; i++) if (M[i]) {
        const X = "(?:" + M[i] + ")\\.?" + (code === "tr" ? "(?:['\u2019]\\p{L}{1,3})?" : "") + Z;
        if (hit = take("(?<![\\d:.,])(?:(?:on|on the|am|el|le|em|il|pada|tanggal|\u0641\u064A)\\s+)?(\\d{1,2})(?:st|nd|rd|th|er|\xBA|\\.)?\\s*(?:of |de |)" + X + "(?:\\s*(?:de\\s+)?(20\\d\\d))?")) {
          d = +hit[1];
          m = i + 1;
          y = +hit[2] || 0;
        } else if (code === "en" && (hit = take(B + "(?:on )?" + X + "\\s+(\\d{1,2})(?:st|nd|rd|th)?(?![\\d:])(?:,?\\s*(20\\d\\d))?"))) {
          m = i + 1;
          d = +hit[1];
          y = +hit[2] || 0;
        }
      }
      if (m) {
        const y0 = y || base.getFullYear();
        day = new Date(y0, m - 1, d);
        if (day.getMonth() !== m - 1) return null;
        if (!y && day < D(0)) day = new Date(y0 + 1, m - 1, d);
      }
    }
    let h = -1, mi = 0, sure = false;
    const at = l.at ? "(?:(?:" + l.at + ")\\s*)" : "", suf = l.suf || "", edge = l.cjk ? "" : "(?<![\\p{L}\\p{M}\\d.,:/])", stop = "(?![\\d:%\u20AC$\xA3\u20B9]|[.,]\\d)" + (l.cjk || l.glue ? "" : Z);
    if (hit = take(edge + (at ? at + "?" : "") + "(\\d{1,2})(?:[:.](\\d\\d))?\\s*(a\\.?m\\.?|p\\.?m\\.?)(?![\\p{L}])")) {
      h = +hit[1];
      mi = +hit[2] || 0;
      if (h < 1 || h > 12) return null;
      h = h % 12 + (/^p/i.test(hit[3]) ? 12 : 0);
      sure = true;
    } else if (hit = take(edge + (at ? at + "?" : "") + "(\\d{1,2}):(\\d\\d)" + suf.replace(/^(.+)$/, "(?:$1)?") + (l.af2 && !l.glue ? "(?:\\s*(?:" + l.af2 + "))?" : "") + (l.cjk ? "" : Z))) {
      h = +hit[1];
      mi = +hit[2];
    } else if (l.af2 && (hit = take(edge + (at ? at + "?" : "") + "(\\d{1,2})\\s*(?:" + l.af2 + ")\\s*(?:(\\d\\d)" + (l.cjk ? "\u5206" : "") + "|(\u534A))?" + (l.cjk || l.glue ? "" : Z)))) {
      h = +hit[1];
      mi = hit[3] ? 30 : +hit[2] || 0;
    } else if (code === "de" && (hit = take(B + "(?:um )?halb (\\d{1,2})" + Z))) {
      h = +hit[1] - 1;
      mi = 30;
    } else if (at && (hit = take(B + at + "(\\d{1,2})(?:\\.(\\d\\d))?" + (suf ? "(?:" + suf + ")?" : "") + stop))) {
      h = +hit[1];
      mi = +hit[2] || 0;
    } else if (code === "tr" && (hit = take("(?<![\\p{L}\\d.,:])(\\d{1,2})['\u2019][dt][ae]" + Z))) h = +hit[1];
    else if (part && !l.cjk && (hit = take("(?<![\\p{L}\\p{M}\\d.,:/\u20AC$\xA3\u20B9])(?:\0 +)(\\d{1,2})(?=\\s|$)(?!\\s*[%\u20AC$\xA3\u20B9])"))) h = +hit[1];
    if (h > 23 || mi > 59) return null;
    parts();
    if (l.aft) t = t.replace(rx("\0\\s*(?:" + l.aft + ")" + (l.cjk ? "" : Z), "giu"), "\0");
    if (h < 0 && !part && !day && wdN < 0 && !out.r) return { ...out, rest: t };
    if (h >= 0 && !sure && h < 13 && part) {
      if (part === "mo") h = h === 12 ? 0 : h;
      else if (part === "no") h = h < 6 ? h + 12 : h;
      else if (part === "af" || part === "ev") h = h === 12 ? part === "af" ? 12 : 0 : h < 12 ? h + 12 : h;
      else h = h >= 7 && h < 12 ? h + 12 : h === 12 ? 0 : h;
      sure = true;
    }
    if (h > 12 || h === 0) sure = true;
    const today = !day && wdN < 0, set = (d, H) => {
      const x2 = new Date(d);
      x2.setHours(H, mi, 0, 0);
      return x2.getTime();
    };
    if (h < 0) h = (_a = { mo: 8, no: 12, af: 15, ev: 19, ni: 21 }[part]) != null ? _a : 9;
    else if (!sure) {
      const first = !day || +day === +D(0);
      if (wdN < 0 && !out.r && first) {
        const c = [h, h + 12].filter((x2) => x2 >= 6 && x2 < 24 && set(D(0), x2) > now);
        h = c.length ? c[0] : h < 6 ? h + 12 : h;
      } else if (h < (l.h24 ? 5 : 7)) h += 12;
    }
    if (wdN >= 0) {
      let n = (wdN - base.getDay() + 7) % 7;
      if (!n && set(D(0), h) <= now) n = 7;
      day = D(n);
    }
    let x = set(day || D(0), h);
    if (x <= now) {
      if (today && !out.at) {
        x = set(D(1), h);
        if (out.r === "wd") while (/^[06]$/.test(new Date(x).getDay())) x += 864e5;
      } else if (out.r) x = after(x, out.r, now);
      else return null;
    }
    if (out.r === "wd") while (/^[06]$/.test(new Date(x).getDay())) {
      const d = new Date(x);
      d.setDate(d.getDate() + 1);
      x = d.getTime();
    }
    return { r: out.r, at: x, on: true, rest: t };
  }
  function after(at, r, now, dom) {
    if (!r) return 0;
    const s = new Date(at), day = dom || s.getDate();
    let d = new Date(at), i = 0;
    do {
      if (STEP[r]) {
        const m = new Date(s.getFullYear(), s.getMonth() + STEP[r] * ++i, 1, s.getHours(), s.getMinutes());
        d = new Date(m.getFullYear(), m.getMonth(), Math.min(day, new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()), s.getHours(), s.getMinutes());
      } else {
        d = new Date(s.getFullYear(), s.getMonth(), s.getDate() + (r === "week" ? 7 : 1) * ++i, s.getHours(), s.getMinutes());
      }
    } while ((d.getTime() <= now || r === "wd" && /^[06]$/.test(d.getDay())) && i < 4e3);
    return d.getTime();
  }
  const SEP = /(\s*[,;،؛、，；\n]+\s*(?:(?:and|und|y|e|et|ed|dan|ve|и|और|ਅਤੇ|ਤੇ|اور|و|এবং|আর|然后|然後|还有|還有|そして|それと)(?=\s|$|[\u3040-\u9fff]))?\s*|\s+(?:and then|and|und dann|und|y|e|et|ed|dan|ve|и|और|ਅਤੇ|اور|এবং|আর)\s+|\s+و(?=أضف|ذك|ضع|سجل|اكتب|نب))/iu;
  const POLITE = /^(?:(?:hey |hi |hello |ok |okay )?(?:kc|kay ?see)[,! ]+)?(?:(?:can|could|would|will) you (?:please )?|please |pls |kannst du (?:bitte )?|könntest du (?:bitte )?|bitte |puedes |podrías |por favor,? |peux[- ]tu |pourrais[- ]tu |pode |você pode |puoi |per favore |bisakah kamu |tolong |можешь |пожалуйста,? |कृपया |क्या तुम |ਕਿਰਪਾ ਕਰਕੇ |براہ کرم |من فضلك |দয়া করে |请|請|麻烦你?)/iu;
  const TALK = /\b(?:write|draft|explain|translate|summari[sz]e|poem|essay|example|sentence|email|e-mail|letter|story|schreib(?:e)? (?:mir )?(?:einen?|eine)|übersetze?|erkläre?|escribe(?:me)? una?|traduce|explica|écris[- ]moi|traduis|explique|escreva|traduza)\b/iu;
  const FROM = {}, GO = {};
  for (const c of CODES) {
    const l = L[c];
    GO[c] = rx(l.cjk ? "(?:" + l.go + ")" : B + "(?:" + l.go + ")" + (l.end ? "" : Z));
    FROM[c] = l.list.map((s) => rx("^" + s + "[.!\u3002\uFF01\\s]*$"));
  }
  GO.zht = GO.zh;
  FROM.zht = FROM.zh;
  const SHOP = "shopping|grocery|groceries|to[- ]?do|packing|einkaufs|einkauf|to-?do-?|pack|compras?|compra|courses|spesa|belanja|al\u0131\u015Fveri\u015F|\u043F\u043E\u043A\u0443\u043F\u043E\u043A|\u043F\u043E\u043A\u0443\u043F\u043A\u0438|\u0916\u0930\u0940\u0926\u093E\u0930\u0940|\u0916\u093C\u0930\u0940\u0926\u093E\u0930\u0940|\u0915\u093F\u0930\u093E\u0928\u0947|\u0A16\u0A30\u0A40\u0A26\u0A26\u0A3E\u0A30\u0A40|\u062E\u0631\u06CC\u062F\u0627\u0631\u06CC|\u0633\u0648\u062F\u06D2|\u0627\u0644\u062A\u0633\u0648\u0642|\u0627\u0644\u0645\u0634\u062A\u0631\u064A\u0627\u062A|\u0995\u09C7\u09A8\u09BE\u0995\u09BE\u099F\u09BE|\u09AC\u09BE\u099C\u09BE\u09B0\u09C7\u09B0|\u8D2D\u7269|\u8CFC\u7269|\u4E70\u83DC|\u8CB7\u83DC|\u8CB7\u3044\u7269";
  const HEAD = rx("^(?:(?:my |meine |mi |ma |minha |la mia )?(?<n>(?:" + SHOP + "))[ -]?(?:list|liste)|(?:lista|liste|daftar|\u0441\u043F\u0438\u0441\u043E\u043A) (?:de la |de las |della |des |de |das |da )?(?<m>" + SHOP + ")|(?<k>(?:" + SHOP + "))(?: \u0915\u0940| \u0A26\u0A40| \u06A9\u06CC|\u306E)?\\s?(?:\u0938\u0942\u091A\u0940|\u0932\u093F\u0938\u094D\u091F|\u0A38\u0A42\u0A1A\u0A40|\u0A32\u0A3F\u0A38\u0A1F|\u0641\u06C1\u0631\u0633\u062A|\u0644\u0633\u0679|\u09A4\u09BE\u09B2\u09BF\u0995\u09BE|\u6E05\u5355|\u6E05\u55AE|\u30EA\u30B9\u30C8|listesi)|\u0642\u0627\u0626\u0645\u0629 (?<a>" + SHOP + "))\\s*[:\uFF1A]\\s*(?<x>[^?\uFF1F\u061F]+)$");
  const JOIN = /\s*(?:[,;،؛、，；\n]+|\s(?:and|und|y|e|et|ed|dan|ve|и|और|ਅਤੇ|ਤੇ|اور|এবং|আর|&|\+)\s|(?<=[\u3040-\u9fff])(?:和|跟|と)(?=[\u3040-\u9fff])|\sو(?=\S{2}))\s*/iu;
  const tidy = (s, l) => {
    s = s.replace(/\u0000/g, " ").replace(/\s+/g, " ").trim();
    if (l.cjk) s = s.replace(/\s+/g, "");
    for (let i = 0; i < 6; i++) {
      const a = s;
      s = s.replace(/^[\s,.:;!،、，。-]+|[\s,.:;!،、，。-]+$/gu, "");
      const c = rx("^(?:" + l.cut + ")" + (l.cjk ? "" : "(?:" + Z + "|(?<=['\u2019]))\\s*")), e = rx((l.cjk ? "" : B) + "(?:" + l.tail + ")$");
      if (l.cut) s = s.replace(c, "");
      if (l.tail) s = s.replace(e, "");
      if (s === a) break;
    }
    return s;
  };
  const cap = (s, c) => s ? s[0].toLocaleUpperCase(c === "tr" ? "tr" : "en") + s.slice(1) : s;
  const STORY = /(?<!\p{L})(?:(?:the )?(?:day|night|week|month|hours?|minutes?) (?:before|after|earlier|later)|on the (?:\d|first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|last)\S*|(?:every )?other (?:day|week)|unless|except|but not|(?:am )?(?:tag|abend|woche|stunde)n? (?:davor|vorher|bevor|danach)|außer|el día (?:antes|anterior|después)|la víspera|excepto|la veille|le (?:jour|lendemain)(?: \S+)? (?:avant|après)|sauf|(?:o |no )?dia (?:antes|anterior|seguinte)|na véspera|exceto|накануне|кроме|bir gün önce|sehari sebelum|kecuali)(?!\p{L})|एक दिन पहले|اليوم السابق|قبل يوم|前一天|前の日|前日/iu;
  const TITLE = {
    hi: (s, g) => /की याद/.test(g) ? s.replace(/ने$/, "\u0928\u093E") : s,
    ur: (s, g) => /کی یاد/.test(g) ? s.replace(/نے$/, "\u0646\u0627") : s,
    pa: (s, g) => /ਦੀ ਯਾਦ/.test(g) && !/ਸਾਬਣ$/.test(s) ? s.replace(/ਣ$/, "\u0A23\u0A3E").replace(/([ਰੜਲ])ਨ$/, "$1\u0A28\u0A3E") : s,
    bn: (s, g) => /কথা/.test(g) ? s.replace(/ানোর$/, "\u09BE\u09A8\u09CB").replace(/ার$/, "\u09BE") : s.replace(/করতে$/, "\u0995\u09B0\u09BE"),
    tr: (s) => /(?:^|\s)(?:elma|dolma|sarma|dondurma|kıyma)yı$/iu.test(s) ? s : s.replace(/ma(?:yı|mı)$/, "mak").replace(/me(?:yi|mi)$/, "mek"),
    ar: (s) => s.replace(/^ب(?=ال(?!ون|طو)|إ|أخذ|موعد|دفع|شحن|فحص|تناول|شراء|غسل|زيارة|حجز|تنظيف|سقي|قراءة|كتابة|رمي|تغيير|تبديل|إصلاح|صيانة|مراجعة|تجديد)/, "")
  };
  function remind(seg, code, now) {
    var _a;
    const l = L[code], m = GO[code].exec(seg);
    if (!m) return null;
    const before = seg.slice(0, m.index), rest = seg.slice(m.index + m[0].length);
    if (!l.end && tidy(before, l) && !((_a = when(before, code, now)) == null ? void 0 : _a.at)) return null;
    if (l.no && rx("^[\\s,]*(?:" + l.no + ")" + (l.cjk ? "" : Z)).test(rest)) return null;
    const t = when(before + (l.cjk ? "" : " ") + rest, code, now);
    if (!t) return { bad: 1 };
    let left = tidy(t.rest, l);
    if (code === "de") left = left.replace(/(?<=\p{L})zu(?=\p{Ll}+(?:en|ern|eln)$)/u, (z, i, s) => /(?:^|\s)(?:ab|an|auf|aus|bei|ein|her|hin|los|mit|nach|vor|weg|zurück|zusammen|raus|rein|runter|hoch|rüber|frei|fertig|fest|heim|um|unter|durch|statt|teil|bereit|sauber|kennen|spazieren|einkaufen|vorbei|weiter|auseinander|zu)$/iu.test(s.slice(0, i)) ? "" : z).replace(/(^|\s)zu (?=\p{Ll}+(?:en|ern|eln|un)$)/u, "$1");
    const what = cap(TITLE[code] ? TITLE[code](left, m[0]) : left, code);
    if (t.at && (STORY.test(what) || what.split(/\s+/).length > 16 || l.cjk && what.length > 40)) return { bad: 1 };
    if (!what || what.length > 140 || /\p{L}|\p{N}/u.test(what) === false) return null;
    return { k: "remind", w: what, at: t.at, r: t.r };
  }
  function listed(seg, code) {
    for (const r of FROM[code]) {
      const m = r.exec(seg);
      if (!m) continue;
      const l = L[code], x = m.groups.x.split(JOIN).map((s) => tidy(s, { ...l, cut: "", tail: "" })).map((s) => l.art ? s.replace(rx("^(?:" + l.art + ")(?:\\s+|(?<=['\u2019]))"), "") : s).filter(Boolean);
      if (!x.length || x.length > 30 || x.some((s) => /^(?:क्या|कौन|ਕੀ|ਕਿਹੜਾ|کیا|কী|কি|ne|什么|什麼|啥|何|なに)(?![\p{L}\p{M}])|^(?:什么|什麼)/iu.test(s)) || x.some((s) => s.length > 60 || s.split(/\s+/).length > 7)) return null;
      return { k: "list", n: String(m.groups.n || "").replace(/[-\s]+$/, "").trim(), items: x.map((i) => cap(i, code)) };
    }
    return null;
  }
  function parse(text, o) {
    o = o || {};
    const now = o.now || Date.now();
    let t = latin(text).normalize("NFC").replace(/[\u200b\u200e\u200f\u202a-\u202e]/g, "").replace(/[’`]/g, "'").trim();
    if (!t || t.length > 300) return null;
    const p = POLITE.exec(t);
    if (p) {
      t = t.slice(p[0].length).replace(/[?？؟]+\s*$/, "");
    }
    if (/[?？؟]|```|https?:/.test(t)) return null;
    t = t.replace(/[.!。！\s]+$/, "");
    const h = HEAD.exec(t);
    if (h) {
      const x = h.groups.x.split(JOIN).map((s) => s.trim()).filter(Boolean);
      if (x.length > 30 || x.some((s) => s.length > 60 || s.split(/\s+/).length > 7)) return null;
      return { acts: [{ k: "list", n: (h.groups.n || h.groups.m || h.groups.k || h.groups.a).trim(), items: x.map((i) => cap(i, o.lang)) }] };
    }
    const S = t.split(SEP), order = [o.lang].concat(CODES).filter((c, i, a) => L[c] && a.indexOf(c) === i), opener = /^(?:put|add|write|stick|setze?|schreibe?|packe?|tu|füge?|pon|añade|agrega|apunta|anota|mete|mets|ajoute|note|mettez|ajoutez|põe|ponha|coloca|coloque|adiciona|adicione|bota|metti|aggiungi|scrivi|segna|tambahkan|masukkan|tulis|taruh|tambah|добавь|добавьте|запиши|внеси|впиши|أضف|اضف|ضع|اكتب|سجل|حط|ضيف|把|将|將)(?![\p{L}\p{M}])|^[把将將]|^(?:在|往)[^，,]{0,8}(?:清单|清單|列表|单子|單子)/iu;
    const kind = (s) => {
      for (const c of order) if (GO[c].test(s)) return L[c].end && GO[c].exec(s).index + GO[c].exec(s)[0].length >= s.length - 1 ? "end" : "go";
      if (opener.test(s)) return "go";
      for (const c of order) if (L[c].end && FROM[c].some((r) => r.test(s))) return "end";
      if (o.spend && o.spend(s)) return "own";
      return "";
    };
    const G = [];
    let wait = "";
    for (let i = 0; i < S.length; i += 2) {
      const s = S[i], j = S[i - 1] || "", k = kind(s) || (wait && kind(wait + j + s) === "end" ? "end" : "");
      if (!s.trim()) continue;
      if (k === "end") {
        G.push(wait + (wait ? j : "") + s);
        wait = "";
      } else if (k) {
        if (wait) return null;
        G.push(s);
        G.open = k === "go";
      } else if (G.length && G.open && !wait) G[G.length - 1] += j + s;
      else wait += (wait ? j : "") + s;
      if (k === "end") G.open = false;
    }
    if (wait || !G.length || G.length > 6) return null;
    const acts = [];
    for (const g of G) {
      let a = null;
      const lc = order.filter((c) => GO[c].test(g));
      for (const c of lc) {
        a = remind(g, c, now);
        if (a) break;
      }
      if (a && a.bad) return null;
      if (!a) for (const c of order) {
        a = listed(g, c);
        if (a) break;
      }
      if (!a && o.spend) {
        const e = o.spend(g);
        if (e) a = { k: "spend", e };
      }
      if (!a) return null;
      if (a.k !== "remind" && TALK.test(g)) return null;
      acts.push(a);
    }
    if (acts.length && !(acts[0].k === "remind") && TALK.test(t.slice(0, 30))) return null;
    return { acts };
  }
  function quick(text, lang, now) {
    let t = latin(text).normalize("NFC").replace(/[’`]/g, "'").replace(/\s+/g, " ").trim().slice(0, 200);
    const order = [lang].concat(CODES).filter((c, i, a) => L[c] && a.indexOf(c) === i);
    for (const c of order) {
      const m = GO[c].exec(t);
      if (m) {
        t = (t.slice(0, m.index) + " " + t.slice(m.index + m[0].length)).trim();
        break;
      }
    }
    let bad = false;
    for (const c of order) {
      const x = when(t, c, now || Date.now());
      if (!x) {
        if (c === order[0]) bad = true;
        continue;
      }
      if (x.at) {
        const w2 = cap(tidy(x.rest, L[c]), c);
        return { w: w2 || cap(t, lang), at: x.at, r: x.r };
      }
      if (bad) break;
    }
    return bad ? null : { w: cap(t.replace(/[\s,.]+$/, ""), lang), at: 0, r: "" };
  }
  const hint = (text, lang) => {
    const t = latin(text).normalize("NFC").replace(/[’`]/g, "'").trim();
    return t.length < 900 && !/^(?:how|what|why|who|is|are|does|can i|wie|was|warum|cómo|qué|comment|como|come|cosa|как|что)(?!\p{L})/iu.test(t) && [lang, "en"].some((c) => GO[c] && GO[c].test(t));
  };
  root.kcDo = { parse, quick, hint, when, after, L, SHOP: rx("^(?:" + SHOP + ")$") };
  if (typeof module === "object" && module.exports) module.exports = root.kcDo;
})(typeof window === "undefined" ? globalThis : window);
