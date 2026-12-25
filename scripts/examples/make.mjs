/* The finished examples people can open in KC (kc-examples.js). This file holds their words; it writes examples/en.json.
     node scripts/examples/make.mjs
   Rules: invented people and shops only; every sum is right (checked below); no link to another company, their names are plain words;
   an example may only show what KC really makes for that request. {{+18}} is the date 18 days from the day it is opened, {{iso+18}} the same as 2027-01-12.
   What is in them follows what people ask AI for and what works now (research of December 2026, docs/RESEARCH-EXAMPLES.md). */
import { readFileSync, writeFileSync } from "node:fs";
const here = new URL("./", import.meta.url),
  read = f => readFileSync(new URL(f, here), "utf8"),
  block = (kind, o) => "```" + kind + "\n" + JSON.stringify(o) + "\n```";
const near = (a, b, what) => {
  if (Math.abs(a - b) > 0.006) throw new Error(`wrong sum: ${what}: ${a} is not ${b}`);
};
const u = (say, more) => ({ role: "user", content: say, ...more }),
  a = (say, more) => ({ role: "assistant", content: say, ...more }),
  file = (kind, name, topic, text) => a("", { file: { kind, name, topic, text } });

/* ---------- the sums used below ---------- */
near(40 * 2.8 + 145 + 25, 282, "quote");
near(282 * 0.3, 84.6, "deposit");
near(10.99 + 13.99 + 2.99 + 29.9, 57.87, "subscriptions");
near(57.87 * 12, 694.44, "subscriptions a year");
near(1000 * 1.05 ** 10, 1628.89, "ten years");
near(1000 * 1.05 ** 30, 4321.94, "thirty years");
near(1240 - 310 - 95 - 1240 / 3, 421.67, "Sunday");
near(60 * 4.5 + 25 * 6, 420, "stall income");
near(60 * 1.35 + 25 * 1.9 + 45 + 18, 191.5, "stall cost");

const E = {};
/* ---------- files ---------- */
E.quote = [
  u("Make a PDF quote for Dana Reed: 40 vanilla cupcakes at 2.80, a two-tier chocolate cake for 145 and delivery for 25. My bakery is Sample Bakes, 12 Mill Lane, Riverside. Ask for a 30% deposit."),
  file(
    "pdf",
    "quotation-for-your-birthday-order.pdf",
    "a quote for a birthday order",
    `# Quotation for your birthday order

**From:** Sample Bakes, 12 Mill Lane, Riverside
**To:** Dana Reed
**Valid until:** {{+14}}

## What you get

| Item | Amount | Price each | Total |
|---|---:|---:|---:|
| Vanilla cupcakes with raspberry cream | 40 | €2.80 | €112.00 |
| Two-tier chocolate cake, about 30 slices | 1 | €145.00 | €145.00 |
| Delivery and setting up | 1 | €25.00 | €25.00 |
| **Total, tax included** | | | €282.00 |

## How it works

1. **Say yes.** A short reply to this quotation is enough.
2. **Pay a deposit of €84.60** (30%). It keeps your date free.
3. **Pay the remaining €197.40** on the day, by card or bank transfer.

## Good to know

- The cake contains milk, eggs, wheat and nuts. We can leave out the nuts at no extra cost.
- You can change the number of cupcakes until five days before the party.
- If you cancel more than ten days before, you get the whole deposit back.`
  )
];
E.cv = [
  u(
    "Turn my notes into a modern one-page CV as a Word file.\n\nAlex Morgan, Riverside, alex@example.com. Now shift manager at Harbour Cafe since 2023: 9 people, I changed how we order and food waste went from 11% to 6%, new rota so nobody works more than 5 days in a row, card tips up. Before that barista at Mill Street Coffee 2020-2023, trained 12 new people, won the regional latte art contest 2022. English, Spanish. Food hygiene level 3. College diploma in hospitality 2020. I want to be a cafe manager."
  ),
  file(
    "docx",
    "alex-morgan-cv.docx",
    "my CV",
    `# Alex Morgan

**Cafe manager**
Riverside, alex@example.com

## Profile

Shift manager who runs a team of nine and makes busy cafes calmer and cheaper to run. Cut food waste almost in half within a year. Looking for a first position as cafe manager.

## Experience

### Shift manager, Harbour Cafe

2023 to now

- **Cut food waste from 11% to 6%** by changing how and when we order
- Lead a team of 9 across two shifts, seven days a week
- Wrote a new rota: nobody works more than five days in a row

### Barista, Mill Street Coffee

2020 to 2023

- **Trained 12 new colleagues** on the machine, the till and hygiene rules
- Won the regional latte art contest in 2022

## Skills

- Ordering and stock, rotas, cash and card closing
- Food hygiene, level 3
- English and Spanish

## Education

Diploma in hospitality, 2020`
  )
];
E.budget = [
  u("Make an Excel budget for one month: what I plan, what I spent and what is left. Rent 780, groceries 320, power 110, phone 25, subscriptions one by one, transport 60, eating out 90, savings 150."),
  file(
    "xlsx",
    "monthly-budget.xlsx",
    "monthly budget",
    `| Cost | Planned | Spent | Left |
|---|---|---|---|
| Rent | 780 | 780 | =B2-C2 |
| Groceries | 320 | 346.20 | =B3-C3 |
| Power and heating | 110 | 97.40 | =B4-C4 |
| Phone | 25 | 25 | =B5-C5 |
| Music streaming | 10.99 | 10.99 | =B6-C6 |
| Film streaming | 13.99 | 13.99 | =B7-C7 |
| Photo storage | 2.99 | 2.99 | =B8-C8 |
| Gym | 29.90 | 29.90 | =B9-C9 |
| Transport | 60 | 52.50 | =B10-C10 |
| Eating out | 90 | 128.30 | =B11-C11 |
| Savings | 150 | 150 | =B12-C12 |
| Total | =SUM(B2:B12) | =SUM(C2:C12) | =SUM(D2:D12) |`
  ),
  u("What stands out?"),
  a(`**Eating out is your biggest leak:** €38.30 over plan. Groceries went over too, by €26.20.

**Subscriptions look small but add up.** Music, films, photo storage and the gym cost €57.87 a month. That is **€694.44 a year**.

Three things to try next month:

1. Cancel the one you used least. The gym alone is €29.90 a month.
2. Set eating out to €110. A plan you can keep beats one you break.
3. Move the savings on the day your money arrives, not at the end.`)
];
E.slides = [
  u("Make a PowerPoint: should our bakery open on Sundays? We tested it for two months. An average Sunday brought 1240 euros, 11.40 per customer against 7.90 on weekdays. Wages 310, energy and stock 95, ingredients about a third."),
  file(
    "pptx",
    "should-we-open-on-sundays.pptx",
    "opening on Sundays",
    `# Should we open on Sundays?
Two months of testing, and what we suggest
## Sunday is worth opening for
- 1240 € average sales on a test Sunday
- About 420 € stays after wages, energy and ingredients
- The rent is paid for that day anyway
## Sunday guests spend more
- 11.40 € per customer, against 7.90 € on weekdays
- Families buy whole cakes, not single slices
- They stay longer and order a second coffee
## The extra cost is easy to plan
- Wages come to 310 € per Sunday
- Energy and extra stock add about 95 €
- Ingredients take about a third of sales
## Two things can go wrong
- The team gets tired: nobody should work every Sunday
- Rainy days bring fewer guests, so bake less and freeze dough
## Start small in March
- Open every Sunday from 9 to 13
- Bake a short list: bread, rolls and three cakes
- Look at the numbers again after three months`
  )
];
/* ---------- pictures and video ---------- */
E.picture = [u("Create an image of a small harbour at sunrise, embroidered with thick thread on brown linen"), a("", { image: "examples/pic/stitch.webp", prompt: "a small harbour at sunrise, embroidered with thick thread on brown linen" })];
E.look = [u("Make a knitted doll out of my photo", { att: [{ kind: "img", name: "dog.jpg", data: "examples/pic/dog.webp" }] }), a("", { image: "art/look-knit.webp", prompt: "Knitted doll" })];
E.logo = [u("Design a logo for Riverside Ceramics, a pottery studio"), a("", { logo: true })];
E.film = [
  u("Make an explainer video about how to spot a fake parcel text"),
  a(
    "Here is your video. Tap play to watch it with sound.\n\n" +
      block("film", {
        title: "Spot a fake parcel text in ten seconds",
        scenes: [
          { head: "Your parcel is on hold?", pic: "telephone", say: "A text says your parcel is on hold. Before you tap anything, take ten seconds." },
          { head: "First, do you expect a parcel?", points: ["Nothing ordered", "No name in the text", "A stranger's number"], pic: "suitcase", say: "Ask yourself first: do I expect a parcel at all? Real couriers usually name the shop or your order number." },
          { head: "Look at the address", points: ["post-redelivery.top is not the post", "Look just before the first slash", "A QR code hides it completely"], pic: "magnifier", say: "Now look at the web address. The part just before the first slash tells you who you are really visiting. A Q R code hides it, so do not scan it." },
          { head: "They want a tiny payment", number: "€1.99", pic: "money", say: "The trick is a very small fee. They do not want two euros. They want your card number." },
          { head: "Do this instead", points: ["Open the courier's own app", "Type the parcel number there", "Delete the text"], pic: "checklist", say: "Open the courier's own app or website yourself, type in the parcel number, and delete the text." },
          { head: "Already typed your card in?", points: ["Call your bank now", "Block the card", "Tell the police"], pic: "megaphone", say: "If you already typed in your card, call your bank right now and block it. Then tell the police. It happens to careful people too." }
        ]
      })
  )
];
/* ---------- words ---------- */
E.post = [
  u("Write an Instagram carousel for my bakery about keeping bread fresh. Slide by slide, with the caption."),
  a(`**Slide 1 (the promise)**
Your bread goes stale in the fridge.
Do this instead.

**Slide 2**
In the fridge bread goes stale faster than on the table. The cold makes the starch go hard.

**Slide 3**
Eating it in two days? Paper bag, cut side down on the board.

**Slide 4**
Three to four days? A bread box or a clean cotton bag. Never plastic: the crust goes soft and mould comes sooner.

**Slide 5**
Longer? Slice it today and freeze it today. Fresh in, fresh out.

**Slide 6**
Toast slices straight from the freezer. For a whole loaf: ten minutes at 180 °C.

**Slide 7 (one next step)**
Save this for your next loaf, and send it to the person who keeps bread in the fridge.

**Caption**
Be honest: is there bread in your fridge right now? 🍞
We bake every morning at Sample Bakes, 12 Mill Lane. Ask us to slice yours for the freezer, it's free.

#sourdough #breadtips #riverside

**Why it's built this way:** slide 1 makes one promise, every slide has one idea, and the last one asks for one thing only. Count how many people save and send it, not the likes.`)
];
E.email = [
  u("Write an email to my landlord: the heating has been broken for four days, I have a small child, I want a date for the repair. Friendly but firm."),
  a(
    `Subject: Heating not working since {{-4}}, please send a repair date

Dear Mr Novak,

The heating in flat 6, 18 Quay Street has not worked since {{-4}}. The living room was 14 °C this morning, and we have a two-year-old at home.

Please let me know by tomorrow evening on which day someone will come to repair it. I am at home every day after 16:00, and a neighbour can open the door before that.

Until it is fixed, could you lend us two electric heaters? If that is not possible, I will buy them and send you the receipt.

Thank you for your quick help.

Kind regards,
Sam Lee
Flat 6, 18 Quay Street`,
    { email: { to: [] } }
  )
];
E.translate = [
  u("Translate my menu into Spanish, French and German. Keep the prices.\n\nTomato soup with basil 6.50\nGrilled sea bass with lemon potatoes 18.90\nMushroom risotto 14.50\nWarm apple tart with vanilla ice cream 7.20"),
  a(`| English | Español | Français | Deutsch | Price |
|---|---|---|---|---:|
| Tomato soup with basil | Sopa de tomate con albahaca | Soupe de tomates au basilic | Tomatensuppe mit Basilikum | 6.50 |
| Grilled sea bass with lemon potatoes | Lubina a la parrilla con patatas al limón | Bar grillé, pommes de terre au citron | Gegrillter Wolfsbarsch mit Zitronenkartoffeln | 18.90 |
| Mushroom risotto | Risotto de setas | Risotto aux champignons | Pilzrisotto | 14.50 |
| Warm apple tart with vanilla ice cream | Tarta de manzana templada con helado de vainilla | Tarte aux pommes tiède, glace à la vanille | Warme Apfeltarte mit Vanilleeis | 7.20 |

**Two choices I made**
- *Setas* is what menus in Spain say. For guests from Latin America, write *champiñones* or *hongos*.
- In French the dish comes first and the side follows after a comma, as on menus in France.

Guests also need the allergens: the soup, the risotto and the tart usually contain milk, the tart wheat and eggs. Tell me your recipes and I'll add them.`)
];
E.podcast = [
  u("Make a podcast about why we sleep, for my daughter who is 12"),
  a(
    "Two hosts talk it through. Tap play to listen.\n\n" +
      block("podcast", {
        title: "Why do we sleep?",
        lines: [
          { who: 1, say: "If you live to be ninety, you will have slept for about thirty years. Thirty years! What for?" },
          { who: 2, say: "It feels like nothing is going on. But your brain is very busy at night." },
          { who: 1, say: "Busy with what? I'm just lying there." },
          { who: 2, say: "Sorting. During the day you learn hundreds of things. At night the brain goes through them and keeps the useful ones." },
          { who: 1, say: "So if I practise a song on the guitar and then go to bed..." },
          { who: 2, say: "You often play it better the next morning, without touching the guitar. Scientists have tested exactly that with finger exercises." },
          { who: 1, say: "What about the body?" },
          { who: 2, say: "It grows and repairs itself. A lot of growth hormone comes out during deep sleep, mostly in the first hours of the night." },
          { who: 1, say: "And how much do I need when I'm twelve?" },
          { who: 2, say: "Doctors recommend nine to twelve hours for children from six to twelve. Most get less." },
          { who: 1, say: "One tip for tonight?" },
          { who: 2, say: "Put the phone in another room half an hour before bed. Not because of magic rays. Because it is simply too interesting." }
        ]
      })
  )
];
/* ---------- learn and find out ---------- */
E.study = [
  u("Explain compound interest simply, then quiz me"),
  a(
    `**Interest on interest.** You save money and the bank pays you interest. Next year you get interest on your money *and* on last year's interest. The pile grows a little faster every year.

**An example:** you put in €1,000 at 5% and never touch it.

| After | You have |
|---|---:|
| 1 year | €1,050.00 |
| 10 years | €1,628.89 |
| 30 years | €4,321.94 |

You did nothing in all that time. The years did the work, so **starting early beats saving a lot later**.

**A trick for your head:** divide 72 by the interest rate. 72 ÷ 5 ≈ 14, so at 5% your money doubles in about 14 years.

It works against you as well: a credit card at 24% doubles what you owe in about three years.

` +
      block("quiz", {
        title: "Compound interest",
        questions: [
          { q: "You save €1,000 at 10%. How much is it after two years?", right: "€1,210", wrong: ["€1,200", "€1,100", "€1,020"], why: "€1,100 after the first year. Then 10% of €1,100 is €110, not €100." },
          { q: "Money grows at 6% a year. When has it about doubled?", right: "After 12 years", wrong: ["After 6 years", "After 17 years", "After 30 years"], why: "72 divided by 6 is 12." },
          { q: "What helps most?", right: "Starting ten years earlier", wrong: ["Checking your account every day", "Saving only in good months", "Changing banks often"], why: "Every extra year earns interest on all the interest before it." }
        ]
      })
  ),
  u("Now make a mind map of it"),
  a(
    block("mindmap", {
      title: "Compound interest",
      branches: [
        { name: "What it is", points: ["Interest on interest", "Grows faster every year"] },
        { name: "What makes it big", points: ["Time", "The interest rate", "Leaving it alone"] },
        { name: "Rule of 72", points: ["72 ÷ rate = years to double", "At 6%: 12 years"] },
        { name: "When it hurts", points: ["Credit cards", "Late payments"] }
      ]
    })
  )
];
E.research = [
  u("/research Carousels or Reels: what should a small shop post on Instagram in 2027?"),
  a(`## Carousels or Reels in 2027?

**Short answer:** post both, for different jobs. Reels bring new people. Carousels get more from the people who already follow you. If you only have time for one, start with one carousel a week.

### What the numbers say

| | Carousels | Reels |
|---|---|---|
| Engagement by followers | 0.50% | 0.48% |
| Likes and comments | about 9% more than Reels | |
| New people reached | lower | higher |

The difference in engagement is small. The difference in reach is the reason to keep making Reels.

### What works in a carousel

1. **Slide 1 is a promise,** not your logo: "Your bread goes stale in the fridge."
2. **One idea per slide,** in letters you can read without zooming.
3. **The last slide asks for one thing:** save it, send it or visit.

### A week you can keep up

- **Tuesday:** a carousel that answers a question customers ask in the shop
- **Friday:** a Reel under 30 seconds that shows something being made
- **Every day:** answer the comments

### What I'm not sure about

These numbers come from companies that sell social media tools, and big accounts count for a lot in them. Your own last ten posts tell you more. Open the insights and compare saves and shares, not likes.

### Sources

1. Socialinsider, Instagram benchmarks 2026: engagement rate by format
2. SociaVault, study of 4,052 posts from 170 accounts, 2026: likes and comments
3. Avika Dixit, Instagram trends for 2027 for small businesses, December 2026: how to build the slides
4. WebKing, Instagram's 2027 playbook, December 2026: reach by format`)
];
E.chart = [
  u("Draw a chart of what people built with AI in 2026: 38% software to run a business, 36% websites and landing pages, 26% phone apps (survey by Emergent)"),
  a(
    block("chart", { type: "bar", title: "What people built with AI in 2026", labels: ["Software to run a business", "Websites and landing pages", "Phone apps"], series: [{ name: "Share", values: [38, 36, 26] }], unit: "%" }) +
      "\n\n**Business tools have passed websites.** Three out of four projects are something a small company uses or shows to customers."
  )
];
E.scam = [
  u("Is this a scam? POST: Your parcel could not be delivered because the house number is missing. Scan the QR code or pay €1.99 within 24 hours: https://post-redelivery.top/hu"),
  a(
    `**Yes, this is a scam.** Don't scan the code and don't pay.

**How you can tell**
- The address ends in **post-redelivery.top**. That is not a post office.
- It rushes you: "within 24 hours".
- It wants a very small amount. The €1.99 is bait, they are after your card number.
- A QR code in a text message has only one use: hiding where it leads.

**What to do now**
1. Delete the message. Don't answer, not even with "stop".
2. Expecting a parcel? Open the courier's own app and type in the parcel number there.
3. Already entered your card? Call your bank now and block it.`,
    { check: true }
  )
];
E.letter = [
  u("Explain this letter and tell me what to do: Riverside City Council, Parking Services. Penalty charge notice RC-20418. Vehicle parked in a residents' bay without a permit. Amount due 70.00. Reduced to 35.00 if paid within 14 days of this letter. If you believe the notice was issued wrongly you may challenge it in writing within 28 days, enclosing evidence."),
  a(
    `**It's a parking fine.** The council says your car stood in a residents' space without a permit.

**What it costs**
- **35.00** if you pay within 14 days
- 70.00 after that

**You have two choices**
1. **Pay.** Use the number **RC-20418**, so they know it's yours. Keep the receipt.
2. **Object.** Write to them within 28 days and add proof: a photo of the sign, your permit, or a ticket.

**Be careful:** you don't have to do both. Many councils still accept the lower amount if you object within the 14 days and lose. Ask them before you count on it.

Want me to write the objection for you?

` + block("deadline", { date: "{{iso+14}}", what: "Pay the parking fine RC-20418 at the lower price" })
  )
];
E.form = [
  u("Help me fill in this form: change of address, city office"),
  a(
    "This tells the city that you have moved. I ask you one question at a time. At the end you get a sheet to copy from.\n\n" +
      block("form", {
        title: "Change of address",
        fields: [
          { label: "Family name", ask: "What is your family name?", help: "Write it as in your passport", type: "text" },
          { label: "First names", ask: "What are your first names?", help: "All of them, as in your passport", type: "text" },
          { label: "Date of birth", ask: "When were you born?", type: "date", format: "DD/MM/YYYY" },
          { label: "Moving date", ask: "On which day did you move?", help: "The day you got the keys, or your first night there", type: "date", format: "DD/MM/YYYY" },
          { label: "New address", ask: "What is your new address?", help: "Street, number, flat, postcode, city", type: "text" },
          { label: "Main or second home", ask: "Do you live there most of the time?", type: "choice", options: [{ say: "Yes, it's my main home", write: "Main home" }, { say: "No, only sometimes", write: "Second home" }] },
          { label: "Signature", ask: "Sign it by hand on the paper", type: "sign" }
        ],
        bring: ["Passport or identity card", "Rental contract, or a letter from your landlord"]
      })
  )
];
/* ---------- KC works for you ---------- */
const job = "Plan our stall at the Saturday market. We have 200 euros and want to sell lemonade and brownies.";
const stall = `## Saturday market stall: the plan

**You need about €191.50 and can take in €420.00.** That leaves **€228.50** if you sell everything, and you are even after selling a little under half.

### What to buy

| | Amount | Cost each | Cost | Price | Income |
|---|---:|---:|---:|---:|---:|
| Lemonade, 0.4 l | 60 | €1.35 | €81.00 | €4.50 | €270.00 |
| Brownies | 25 | €1.90 | €47.50 | €6.00 | €150.00 |
| Stall fee | 1 | €45.00 | €45.00 | | |
| Cups, napkins, sign | 1 | €18.00 | €18.00 | | |
| **Total** | | | €191.50 | | €420.00 |

### When to do what

- **Wednesday:** ask the market office about the food rules and an allergen list
- **Thursday:** buy lemons, sugar, cups and ice packs
- **Friday evening:** bake the brownies, squeeze the lemons, pack the car
- **Saturday 7:00:** set up. Bring €60 in change and a card reader

### Message for your customers

> Saturday, 9 to 14, at the market in Riverside: fresh lemonade and warm brownies. Come before 11 and get two brownies for €10. Until they're gone!

### Please check

The stall fee and the prices of the ingredients are my guesses. Write me the real ones and I'll work it out again.`;
E.agent = [
  u(job),
  a(stall, {
    agent: {
      goal: job,
      title: "Saturday market stall",
      done: ["The cost is under 200 euros", "A price for both products", "A list of what to do on which day", "A message to customers"],
      checks: [true, true, true, true],
      why: ["191.50 euros in all", "4.50 and 6.00 euros", "Wednesday to Saturday", "Ready to copy"],
      steps: [
        ["Work out what fits into 200 euros", "calc", "answer", "60 lemonades and 25 brownies cost 128.50, with fee and cups 191.50"],
        ["Set prices and see what is left", "calc", "answer", "420.00 in, 228.50 left"],
        ["Write down what to do on which day", "write", "answer", "Four days, from the food rules to setting up"],
        ["Write a message to customers", "write", "answer", "One short text with a reason to come early"]
      ]
    }
  })
];
E.task = [
  u("Every Monday at 8:00: five post ideas for my bakery for this week, with the first line of each"),
  a(`**Five ideas for this week**

1. **Behind the counter** (Reel, 20 seconds)
   "4:12 in the morning. This is what your croissant looks like now."
2. **A question we get every day** (carousel)
   "Can I freeze sourdough? Yes. But slice it first."
3. **Choose for us** (story with a poll)
   "One of these two leaves the shelf on Friday. You decide."
4. **One product, one reason** (photo)
   "We put orange peel in the brownies. Here's why."
5. **Say thank you** (photo of a regular, ask first)
   "Tom has been coming every Saturday since 2019. Same table, same order."

**Do the first one today.** It needs only your phone and one morning. Answer every comment the same day.`)
];
E.interview = [
  u("Practise a job interview with me. I'm applying for shift manager in a cafe. Ask one question at a time and tell me how I did."),
  a("Good, let's start. I'm the owner, you've just sat down.\n\n**We're full, two people call in sick on a Saturday morning. What do you do in the first ten minutes?**"),
  u("I would call other people from the team and ask who can come, and I would work at the counter myself."),
  a(`**What was good:** you act at once, and you help out yourself. Owners like that.

**What was missing:** the guests. For ten minutes nobody knows why it's slow. Say what you tell them.

**A stronger answer:** "First I tell the team who does what: one at the till, one at the machine, me on the floor. Then I call two people from the list. We take three dishes off the menu for an hour, and I tell the guests at the door that it takes 15 minutes today."

It has an order, a number and something you give up. That is what they remember.

**Next question: tell me about a time you made a mistake at work.**`)
];
const site = {
  lang: "en", kind: "pottery studio", brand: "Riverside Ceramics", eyebrow: "Pottery studio, open Thursday to Sunday", headline: "Cups that feel like someone made them", lead: "Stoneware for every day, thrown and glazed by hand in small batches.", cta: "Reserve a piece",
  offerTitle: "This month from the kiln", offers: [{ title: "Speckled mug", text: "Deep blue glaze, holds 350 ml.", price: "€28" }, { title: "Serving bowl", text: "Off-white, raw clay rim, 28 cm.", price: "€64" }, { title: "Bud vase", text: "Rust red, for one good branch.", price: "€36" }],
  storyTitle: "One wheel, two hands", story: "Every piece starts as a kilo of clay on the same wheel. It dries for a week, is fired twice, and is signed underneath.", reasons: ["Safe in the dishwasher", "Repairs for as long as we are open", "No two are the same"],
  contactTitle: "Come and hold one", contactText: "Send a message and we keep the piece for you until the weekend.", hours: "Thursday to Sunday, 10 to 17", address: "4 Sample Quay, Riverside", whatsapp: "15550100200", photos: {}
};
const code = {
  website: { ask: "Build a website for my pottery studio Riverside Ceramics: mugs 28, bowls 64, vases 36. Open Thursday to Sunday, 10 to 17. Warm and handmade.", say: "Your website is ready: one page with your three pieces and prices, your story, the opening hours and a button that opens WhatsApp. Tap **Preview** to see it. Say \"another style\" and I show you others.", site, look: "craft", photos: { hero: "hero", story: "story", offers: { "Speckled mug": "cup", "Serving bowl": "bowl", "Bud vase": "vase" } } },
  app: { ask: "Build an app for my cleaning business: customers see the price at once, and I see my bookings and what I earn this week", say: "Your app is ready. **Price** works out the price while you choose rooms and extras. **Bookings** keeps every job on this phone, by day. **Week** shows what you earn. Tap **Preview** to try it, everything works.", files: { "index.html": read("app.html"), "script.js": read("app.js") }, title: "Cleaning: prices and bookings" },
  game: { ask: "Make a small game: stack the falling blocks as high as you can, one finger is enough", say: "Your game is ready. Tap when the block is above the tower. What hangs over falls off, so the tower gets thinner. Land three in a row exactly and it grows again. Your best score is saved.", files: { "index.html": read("game.html"), "script.js": read("game.js") }, title: "Stack game" }
};
writeFileSync(new URL("../../examples/en.json", here), JSON.stringify({ chats: E, code }) + "\n");
console.log(Object.keys(E).length + " chats, " + Object.keys(code).length + " code examples");
