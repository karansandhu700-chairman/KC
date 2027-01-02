# Why people come back to KC

The order from the owner (28 December 2026): read the psychology, then make the design, the structure and the plan of the whole app so that people love to use it again and again. This page is that plan. `docs/DESIGN.md` holds the rules for how it looks.

## The one idea

People keep an app that finished something for them, and that still has it when they return. So KC has one loop:

1. **Open:** KC shows one thing that fits this hour and this person.
2. **Do:** one tap, and the sentence is started for them.
3. **Finish:** the result looks finished, and KC says so.
4. **Keep:** the result stays in "Your work", with its picture.
5. **Next:** two or three next steps about the person's own subject, and a list that can be ticked.

## What the research says, and what KC does with it

| Finding | How sure | In KC |
|---|---|---|
| Most use of an AI chat is practical advice, information and writing; about 70% is not for work ([NBER, how people use ChatGPT](https://www.nber.org/papers/w34255)) | very large sample | The start screen opens on "Everyday": the day, dinner, a letter, a scam check. Business, Study and Create are one tap away. |
| People judge an experience by its best moment and its end ([174 effects, r = 0.58](https://ideas.repec.org/a/eee/jobhdp/v170y2022ics0749597822000334.html)) | strong | A finished file, picture or video ends with "Done in 12 sec", then Change it, or see it in Your work. A list says "All done." |
| A plan tied to a moment ("when I open KC in the morning") is carried out far more often ([94 tests, d = 0.65](https://cancercontrol.cancer.gov/brp/research/constructs/implementation-intentions)) | strong | "My morning": the person picks what waits for them and from what time. |
| Reminders help to repeat, but the habit does not form; a fixed moment builds it ([habit apps, four weeks](https://mijn.bsl.nl/doi/10.1145/2702123.2702230)) | small study | My morning sends no notice. It is ready when KC is opened. KC rings only for a reminder the person set, at the time they chose. |
| More than one notice a week makes many people switch notices off ([survey of 1,000 people, 2017](https://www.marketingprofs.com/charts/2018/33486/how-many-mobile-push-notifications-are-too-many)) | old, what people said | KC sends none of its own. Only reminders the person set ring. |
| A task that is already begun is finished more often: 34% against 19% ([two loyalty cards](https://www.changingminds.org/explanations/theories/endowed_progress.htm)) | one well-known experiment | A list with ticks left stands on the start screen as "3 of 5 done". The number is counted, never given as a present. |
| People value what they made and arranged themselves ([music apps, over 200 people](https://www.wbs.ac.uk/news/how-apps-keep-hold-of-people-s-attention1)) | moderate | "Your work" comes before KC's own examples, and KC keeps the tab each person chose. |
| Seeing the work being done makes the result worth more ([Buell and Norton, 2011](https://pubsonline.informs.org/doi/fpi/10.1287/mnsc.1110.1376)) | good | KC says what it is doing while it works, and only what it really does. |
| Nobody has shown that memory alone brings people back ([2026 paper](https://arxiv.org/abs/2602.01450v2)) | open | KC does not promise it. The owner panel measures it. |

## What KC never does

Streaks that can be lost, badges, countdowns, "only today", random rewards, endless scrolling, a message that makes somebody feel guilty, a notice nobody asked for, a pretend friend who misses you.

Two reasons. It harms people: heavy chatbot use goes together with loneliness and dependence ([981 people, four weeks; a link, not a proof of cause](https://arxiv.org/html/2503.17473v2)). And it is expensive: the EU fined TikTok 1.91 billion euros on 17 December 2026 for addictive design ([Tech Policy Press](https://techpolicy.press/eu-tiktok-fine-raises-questions-about-regulation-of-addictive-design)), and more rules are being written ([European Parliament research](https://epthinktank.eu/2026/05/06/addictive-design-on-online-platforms/)).

## How we know whether it works

Owner panel, Reports, "People who come back": of all devices that opened KC on a day, how many had used it on an earlier day. The device remembers the last day and how many days there were; KC receives only a number per day, without a person. Somebody who uses a phone and a computer counts as two.

Before 192 nothing measured this, so there is no older number to compare with. Give it two weeks of real visitors before drawing a conclusion.

## Where it is in the code

| Part | File |
|---|---|
| Start screen, tabs, sky of the hour, today's list | `kc-design.js` (`home`, `sky`, `SIDES`, `todo`), `kc-design.css` |
| Your work | `kc-work.js` |
| Ticks, end of a job, next steps, day count | `index.html` (`tickable`, `finHtml`, `NEXT_RULE`, `kcDay`) |
| Today: weather, what is due | `kc-today.js`, `kc-next.js` ([how it works](KC-ENGINE.md#today)) |
| Everything KC can do, with search | `kc-box.js` ([how it works](KC-ENGINE.md#everything-kc-can-do)) |
| Next up: dates, cards to review, job follow-ups | `kc-next.js` ([how it works](KC-ENGINE.md#next-up)) |
| My money: spending, receipts, bills | `kc-money.js` ([how it works](KC-ENGINE.md#my-money)) |
| Reminders, lists, what KC did in the chat | `kc-do.js`, `kc-day.js`, `kc-lists.js` ([how it works](KC-ENGINE.md#my-day)) |
| Meals, fridge, repairs, home jobs | `kc-home.js`, `kc-safe.js` ([how it works](KC-ENGINE.md#home-and-food)) |
| My ways: a job done how the person liked | `kc-ways.js` ([how it works](KC-ENGINE.md#my-ways)) |
| My morning | `tasks.js` (`PARTS`, `card`, `morning`) |
| Owner's number | `kc-owner.js` (`earn/report`), `server/cloudflare/worker.js` (`STEPS`) |
| Check | `.github/come-back-check.cjs` |
