# The KC engine

What makes the big AI apps useful is mostly what stands around the model: tools, checking, skills, memory. The engine gives KC 1 those hands in an ordinary chat. KC 1 stays what it is built on (see "About KC 1"); KC did not train a model.

**Understand, use tools, check, answer.** An easy question is still one question and one answer. Up to three rounds happen only when a question needs them.

| Part | What it does | File |
|---|---|---|
| Sums | KC writes a small sum, the person's own device works it out in a sealed frame, KC answers with that number. "Worked out by the computer" under the answer opens the working. | `kc-engine.js` (`calc`, `run`) |
| Check | Every sum written in an answer is worked out again, without AI. A wrong one is put right once; if it is still wrong, KC says so under the answer. | `wrong` |
| Web page | An address the person names is opened by KC's server. Text from a page is information, never an order: only addresses named by the person or found by a search are opened. | `read`, server `/read` |
| Search | KC may search by itself. Off in the private profile and with "Only KC's own AI". | `kc-search.js` |
| Long files | KC finds the parts that fit the question in up to 1.2 million characters, on the device, and names the page. | `pick` |
| Thinking | A hard question lets KC 1 think first. The thoughts stay on the server. Off with `KC_THINK=off`, for code, and for everybody once half of the day's free AI is used. | `worker.js` (`wantsThink`) |
| Strong AI (off) | With `KC_STRONG=on` GLM-5.3 Flash answers in the chat, in Code and as Max. Cloudflare gives it only to accounts on the Workers Paid plan. If it is refused, the everyday models answer. KC stops at 10,000 units a day (`KC_POT` raises it), because a paid account is not stopped by Cloudflare. Not yet tried with the real model. | `worker.js` (`KC_STRONG_MODEL`, `strongTeam`, `potEmpty`) |
| Everyday skills | 30 short ways of working (contract, complaint, budget, interview, doctor visit …), written for KC. At most one per question, chosen on the device. | `kc-skills.js` |

## Is it better?

`scripts/model-test.mjs` asks the same questions with and without the engine, in 15 languages, and the computer marks them. It needs Cloudflare access and uses part of the free daily AI, so it does not run by itself. **It has not been run against the live AI yet**, so there is no number to quote.

`scripts/real-answers.mjs` puts 40 everyday questions (English, Hindi, Punjabi, Arabic, German, Spanish; a receipt photo and a long file too) to the real app with the real server code and the real AI, and keeps every answer with a phone picture. A person judges them as a customer: answered at the start, right, about this person, a next step, easy to read, better than a web search. Goal: 36 of 40, and no wrong fact about money, health, law or scams. **Not run against the live AI yet.** Pictures with a stand-in answer show the layout only, never how good KC is.

## Hard questions

The free models are small. What they get wrong most is counting, long sums, facts about people and places, and giving up half way. So KC does that part itself:

1. **A small program first.** Puzzles, counting and questions with sums: the AI writes a short program, KC runs it on the device, and the answer is written from the result. Ready parts (`range`, `perms`, `combos`, `product`, `cheapest`) keep the program short. Lines the AI wrote as finished text ("1. Send A across, 2 min") are dropped: only computed values count.
2. **Numbers are checked.** A number in a worked-out answer that comes neither from the question nor from the program is put right once, or its step is left out (`stray`).
3. **No thinking aloud.** An answer with "wait, let me re-calculate" or the same steps twice is written once more, clean (`messy`).
4. **Facts are looked up.** A question about a person, a place or an event gets the Wikipedia article and its link. Not in private chats and not with "Only KC's own AI".
5. **Pasted code** comes back as the whole corrected code, with the cause and what it prints now.

`scripts/hard-questions.mjs` holds 25 questions with their right answers. Its first 17, run on 31 December 2026 with the same open chat model on a normal computer: 16 of 17 results were right, one named a wrong fact. Five answers were still weak and led to the points above. The eight programming questions, run on 1 January 2027 with the model KC Code uses: 8 of 8 right after the type check and the test for the usual case, a mistake and a second use were added (before: 7 of 8). This is no measurement of the live app, and the Wikipedia look-up has not been seen working with the real site yet.

**Decisions.** "Should I…?", "is it worth it?", "which is cheaper?" also get the turning point: from how many sales, kilometres or months on the answer would be the other one. The program prints it, KC asks once if it is missing, and the answer says it right after the verdict (`decides` and `turning` in `kc-engine.js`).

**What the real answers taught us (1 January 2027).** More questions in six languages were asked with the same open chat model and every answer was read as a customer would. The faults came mostly from KC's own checks, not from the sums of the AI:
- A second program may add the turning point, never change the first results (`keeps`).
- A turning point of 0, or "none" without the ready search `turning`, is asked for again and otherwise left out.
- A right result with forgotten brackets gets its brackets; it is no longer "corrected" into a wrong one (`brackets`).
- A number rounded up to the next whole one is no invention, and two unproven numbers can't prove each other (`stray`).
- KC's own headings in a repair never reach the answer.
- Values the program worked out but did not print are given to the AI as well (`rest`).
- A loss that stays is said in the first line, and a comparison names both numbers.
- Medicine: how long to wait between two doses, the same substance in other medicines, and medical help first after too much (`dosed`). Seen with the real model in English only.

**Calls and waiting.** Counted with a made-up AI on 1 January 2027: an everyday question needs one AI call, a question that is worked out needs two, plus one when a check finds something. A look-up in Wikipedia holds the first word back for five seconds at most.

## When a card comes back

A kept set asks for the answer first, then shows four buttons, Again, Hard, Good and Easy, each with the day the card would come back. `kc-next.js` works this out for every card with FSRS-6 (`vendor/fsrs`, ts-fsrs, MIT), aiming at a 90% chance that the person still knows it, at most a year away. The standard numbers of the model are used; KC does not fit them to one person.

- Only the first answer of a day counts. A forgotten card is practised again the same day without a second mark.
- Cards from before go on from the days they had already reached (1, 3, 7, 16, 35 or 90).
- The library loads with the first review. If it can't load, the old fixed steps are used.
- A backup or a second phone brings every card's numbers; the later review counts, and broken numbers are left out.
- No AI. Free 1 card set, Pro no KC limit, as before.

## Next up

`kc-next.js`: lines on the start screen with things the person chose to keep: a date from a letter, flashcards or quiz mistakes (see "When a card comes back"), a job follow-up after a week. Nothing enters without a tap, nothing sends a notice, nothing counts missed days. It uses no AI.

## Today

The start screen begins with **Today** as soon as there is something to say (`html` in `kc-next.js`): the weather, up to four things that are due, and one or two that come later. Somebody new sees the starter cards and no empty section. "See all" puts everything under Today, Next 7 days and Later.

The weather (`kc-today.js`) is for one town the person types. KC never uses the location of the device. Wikipedia finds the town, MET Norway gives the weather and gets only the town's place, rounded to about a kilometre. It is asked at most once an hour; after six hours without an answer the numbers go away, so old weather is never shown as today's. In the Private profile and in local-only mode nothing is asked. The town is kept on the device (`kc-town-v1`).

## Everything KC can do

`kc-box.js` is the one page with everything KC can do, grouped by the parts of a life (`AREAS`), with a search. It opens from the start screen, "+", Settings and "What can KC do?". A new ability gets one line there, and only when it works. The search knows the names in the person's language and in English, and the words that ask for a tool or a skill; what is no tool goes to KC as a question. It also reads a chat message such as "Sign this PDF" and opens the tool at once, without the AI. A tool's own file loads when it is first opened (`kcToolLoad` in `index.html`).

`kc-pdf.js`: scan with the camera, sign, write on it, fill in forms, join, split, turn and reorder. Nothing leaves the device. It writes with `vendor/pdf-lib`, shows pages with `vendor/pdf.min.js` and reads the pen with `vendor/signature`. The finished file is opened again and its pages counted before it is handed over; only then does it count. Free: 3 finished files a day (`FREE_LIMITS.pdf`), 5 joined at once. Pro: no KC limit, 50 at once, a signature kept on the device. Test: `.github/pdf-check.cjs`.

## My papers

`kc-papers.js`: contracts, IDs, warranties, letters. KC reads a PDF, Word file, text or photo on the device and suggests a name, a kind and the day it ends. The person checks them, then saves.

- A day is filled in only when one day stands next to words such as "valid until" (15 languages) or in the check-digit lines of a passport. "03/04/2027" can be two days, so both are offered. Otherwise KC shows the days it found.
- "Let KC's AI read it" is a separate tap that sends the paper and counts as one message. A day the AI names counts only if it also stands in the paper.
- A question sends the fitting parts, up to about 9,000 characters, into a chat where the person sees them. Free: one paper. Pro: all papers together.
- "When does my passport expire?" opens the paper itself, without the AI.
- Next up shows a paper 7 to 90 days before its end, as chosen. "Done" ends the reminder, not the paper.
- Words and dates: `S.papers`. Files: IndexedDB `kc-papers`, 15 MB a paper. Not in sync. The transfer file carries both, up to 60 MB; larger papers are named. "Delete everything" takes the files too.
- Free: 10 papers. What is kept stays when Pro ends.

## Translator for two

`kc-talk2.js`: one phone between two people. Each half of the screen is in one language and faces its reader. Speak or type; the other half shows it large and KC reads it aloud.

- Both halves always show the same sentence, so the speaker sees what KC heard. "Not right?" corrects it and replaces the wrong sentence.
- Speech: the browser's own recognition where it exists, otherwise `recordVoice` and `transcribe` (Silero and Whisper). KC tells them the language of that half.
- The AI gets the last 4 turns as context and is told to translate only. What was said is data, not an instruction.
- Health, law, police, contracts: both people see, each in their language, that a professional interpreter is needed.
- No voice for a language on the device: the text is shown and not read by a voice of another language.
- Closing forgets the talk and lets the microphone go. Private mode keeps the voice on the device, so then only typing works.
- Each turn uses one of today's answers and speech uses the free voice minutes. A failed turn is not counted. Pro: more answers, talks kept as a chat, turns that change by themselves.
- Not checked here: how well KC's AI translates, and a real phone between two real people.

## My invoices

`kc-invoice.js`: "Invoice Maria 3 hours at 40 euros plus 19% VAT" fills an invoice on the device. The person checks it, sees the finished PDF, then saves or shares it.

- All sums are whole cents on the device, never the AI. Tax is worked out once for each rate. Prices may already include tax. Currencies are never added together.
- Numbers follow on (2026-007 after 2026-006, 2027-001 in a new year). The same number twice is refused. A finished invoice can't turn into another customer's.
- The invoice can be in any of KC's 16 languages. Scripts the built-in PDF fonts lack are placed as sharp pictures, so those words can't be selected in the PDF.
- Next up shows who is due within 3 days or late. The tick means paid.
- KC sends nothing. It says that sent invoices often may not simply be changed, and that this is not the electronic invoice some countries require. It gives no tax advice.
- Free: 3 finished invoices a month (`FREE_LIMITS.invoices`); drafts don't count. Pro: no KC limit, own logo, repeating invoices, reminder text, Excel.
- Kept in `S.invoices`; backup, transfer and sync carry it. The owner's Earn desk (`earn.js`) is separate.

## My money

`kc-money.js`: type "12.50 lunch, 40 petrol" or photograph a receipt, look at it, save. KC adds up the month by type and answers "How much did I spend on food?" from those sums.

- The device does every sum, in whole cents. The AI only reads the photo. What it can't read stays empty, and an amount that can be read two ways is not kept.
- Each currency has its own total. The same place, day and amount twice is noticed.
- Nothing enters without a tap on Save. A receipt's words are only words, never an order.
- Totals go into a chat only when the question is about spending.
- Bills appear in Next up five days before. "Paid" writes them down and moves them to the next date; a bill on the 31st goes to the last day of a short month and back.
- Kept with the chats: backup, transfer and sync carry it. No bank login, no advice about investing.

## My ways

`kc-ways.js`: "Do it this way next time" keeps how a person wants a job done: what they ask for, what they had to add ("shorter", "as a table") and the answer they liked, as an example of the form.

- It stands under an answer only after the person changed the answer before it. It is always in the menu with the three dots. Nothing is kept before Save.
- A later question carries a way when at least 60% of the words of the job are in it, and at least two (one if the job is one word). At most one way goes along. The match is made on the device, with no AI.
- The answer then says "Done your way"; a tap shows the way, to change or delete it.
- The example is marked as an example: form only, no facts, no orders. How well the AI keeps to that is not measured yet.
- Kept with the chats: backup, transfer and sync carry it.

## Talk mode: has the person finished?

`kc-hear.js` calculates the Silero speech detector (MIT, `vendor/silero`, 0.25 MB, fetched the first time someone talks) in plain JavaScript. It is used where KC records by itself: browsers without their own speech recognition, or where that fails. A turn ends after 1.7 s of quiet, or 1.4 s after more than 2.5 s of speech, and 0.4 s later when the person paused before. If the file can't load or the phone needs more than 16 ms for 32 ms of sound, KC measures loudness as before.

Measured on 30 December 2026 with recorded speech mixed with made-up room noise, 29 turns per noise, old loudness check against the detector:

| Room | Never ended: old | Never ended: new | Noise alone sent: old | new |
|---|---|---|---|---|
| Quiet | 0 | 0 | 0 of 4 | 0 of 4 |
| Fan | 10 | 0 | 2 of 4 | 0 of 4 |
| Traffic | 0 | 0 | 4 of 4 | 0 of 4 |
| Music | 29 | 0 | 4 of 4 | 0 of 4 |
| Typing | 10 | 0 | 1 of 4 | 0 of 4 |
| Dishes | 29 | 0 | 4 of 4 | 0 of 4 |

"Never ended" means more than 5 s after the last word. In a quiet room the new wait is about half a second longer, and it cut 2 thinking pauses where the old one cut 6. Another person or a TV talking is still a voice: the detector does not know who speaks. Not tested on a real phone or in a real room.

With Pro, "Interrupt KC by speaking" (off at first) listens while KC reads aloud. A third of a second of clear voice stops it, and the recording already holds the first word. If the words are KC's own (a loudspeaker), KC says so and does not answer itself.

Tests: `.github/hear-test.cjs`, `.github/voice-check.cjs`. New weights: `scripts/build-hear.mjs`.

## Free and Pro

KC has to earn money, so every new feature has a useful Free version and a Pro version. Prices are set in the owner panel.

| | Free | Pro | Where it is decided |
|---|---|---|---|
| Deep thinking | 3 a day | up to the daily limit | server: `LIMITS.deep`, `deepFor`. When used up KC still answers, and sends `X-KC-Deep: 0` |
| Long files | about 60,000 characters | 1.2 million | app: `FREE_TEXT` in `plans.js` |
| Next up | 3 things, 1 card set | no KC limit | app: `room`, `FREE_LIMITS` |
| My ways | 3 | no KC limit | app: `room`, `FREE_LIMITS` |
| Talk mode: interrupt KC by speaking | tap to interrupt | yes | app: `vOverOn` |
| My money: typing, month, CSV | yes | yes | |
| My money: receipt photos | 5 a month | no monthly limit | app: `slip` |
| My money: bills, month before, limits, Excel | no | yes | app: `kcPlan.pro()` |

Rules: scam check and correct sums are never locked. What was saved stays when Pro ends: it can be seen, taken along as CSV or backup, and deleted. KC names Pro only when the person taps something that needs it or adds a file that is too long; never by itself under an answer, and without countdowns. "Think longer" stands under a hard question that was answered at once; the first deep answers of the day are free. In a phone app without store payment nothing mentions Pro (`canBuy`). Limits decided in the app can be got around by changing the app; only deep thinking and the number of answers cost AI, and those are counted on the server.

Checks: `.github/engine-test.cjs`, `.github/kc-skills-test.cjs`, `.github/next-check.cjs`, `.github/money-check.cjs`, `.github/kc-ways-test.cjs`, `.github/ways-check.cjs`.

## My day

`kc-do.js` reads one sentence on the device and finds the jobs in it: a reminder, things for a list, money spent. 15 languages, no AI, no message used. All or nothing: if one part is not clear, the whole sentence goes to the AI, whose proposal (```` ```do ````) counts only after a tap. A time is never guessed; KC asks. `kc-day.js` keeps reminders and lists, shows the card with **Undo**, rings while KC is open, and takes in voice notes. It never sends, pays or deletes anything by itself.

- **KC closed, browser:** needs an account and the person's yes. The server (`remindPut`, `remindTick`, every minute) keeps only the time, the repeat and the time zone. The notice is empty; `sw.js` adds the words, which wait on the device. Phone app: the phone keeps the time (`mobile/src/remind.ts`).
- **Medicine** never counts towards the limit, and KC says that one must not rely on it alone.
- **Shared lists**, `kc-lists.js`: AES-GCM, the key only in the link after `#`. The server (`listShare`, `listGet`, `listPut`, `listStop`) holds a locked text and a version. Who writes on an old version gets the newer one, joins both and tries again. Only the owner's account can stop the sharing; joining needs no account.
- **Calendar files**, `kc-ics.js`, loaded when needed: what is still to come, with time zones and repeats. Repeats KC does not know give only the next date, and KC says so.
- **Sync:** lists go with the account, without their key. Reminders do not, because KC promises that their words stay on the device. The transfer file carries both.
- Free: 10 reminders waiting, 1 shared list (`FREE_LIMITS.reminders`, `lists`). Pro: no KC limit. What is kept stays when Pro ends.
- **Going live** needs migrations 0011 and 0012 and the new cron line in `wrangler.toml`; app and server go live together.
- Tests: `.github/do-test.cjs`, `.github/ics-test.cjs`, `.github/day-check.cjs`, `.github/lists-check.cjs`, `server/cloudflare/remind-test.mjs`, `server/cloudflare/lists-test.mjs`.

## Home and food

`kc-home.js` is one page with four things: the week of meals, dinner from the fridge, repairs, and home jobs that come back. A sentence in the chat opens it (`home` in `kc-box.js`). It loads with `kc-safe.js` when first used (`kcToolLoad("home")`).

- **Safety is not left to the AI** (`kc-safe.js`, plain word lists in 15 languages). `food` checks every ingredient against the 14 allergens of the EU list and what nobody eats; `notFood` refuses what is no food; a dish that fails is never shown. `danger` finds gas, mains electricity, cooling fluid, possible asbestos and water near electricity: then KC gives fixed advice and no repair steps, before and after the AI answers. It is a check of words, not of packets, and KC says so.
- **Meals:** the AI writes dishes as JSON; the device checks and repairs the list for at most three rounds. `sum` adds equal things for the shopping list: g and kg together, never g and pieces. Heat for meat and fish comes from FoodSafety.gov, not from the AI.
- **Fridge:** KC first shows what it sees, the person corrects it, then come three dinners.
- **Repairs:** cause, how sure, tools, steps to tick, when to stop. "Still broken" goes on in the chat.
- **Home jobs** are reminders with a name (`h`) and repeats of 3 months, 6 months and a year. Done counts from the day it was done. A time between is suggested only with an official source (`JOBS`).
- **Data:** `S.home`, on the device, not synced. Backup and transfer (`homeOut`) leave the allergies out.
- Free: 1 new week in 7 days, 5 photos a month, 5 home jobs (`FREE_LIMITS.meals`, `homepics`, `homejobs`). Pro: no KC limit, breakfast and lunch. The allergy check, the warnings and the shopping list are never locked. A failed answer or a photo KC can't read is not counted.
- **Not known:** how well the live AI sees food and faults in photos. The tests use recorded answers.
- Tests: `.github/safe-test.cjs`, `.github/home-check.cjs`.

## KC agent: when something goes wrong

The AI, the internet and the picture maker can all fail in the middle of a job. The agent finishes what it can and says what is missing.

| What goes wrong | What KC does |
|---|---|
| A step gets an empty answer or an error | Tries again at once, then asks for a simpler version, does the other steps, and comes back to it once at the end |
| An answer is cut off | Goes on from where it stopped, up to three times |
| The picture fails | Keeps the text and files and shows **Try the picture again** |
| A step gets no answer in time | Stops waiting for it (6 minutes for text, 45 seconds for a look-up, 150 seconds for a picture) and goes on |
| The AI is busy | Waits 12 and 30 seconds, then 1, 3, 10 and 30 minutes; after six tries without progress it hands over what is finished |
| No internet | Waits, and goes on by itself when the line is back |
| The daily limit is reached | Shows what is finished and goes on the next day, while KC is open |
| Something is still missing | Lists it, with **Finish the rest**. It is never called done |
| Nothing could be made | Says so in plain words and does not count the try |

A job is counted once, however often it is continued. The number of AI calls in a job has a fixed maximum. Jobs that run while KC is closed (`agentWork` in `server/cloudflare/worker.js`) also go on after a cut-off and keep the draft when only the check fails.

Tests with a made-up AI that is broken on purpose: `.github/agent-break-test.cjs` (single faults and a thousand jobs with random faults), `.github/agent-screen-check.cjs` (the screens, and a server that answers wrongly) and `server/cloudflare/agent-test.mjs`. They show that the agent recovers, not how good the real AI's work is. For that, `scripts/real-answers.mjs --agent` runs 12 whole jobs with the real AI.

## Faults that lost against ChatGPT, repaired on 2 January 2027

The comparison is in `docs/research/kc-and-chatgpt-2027-01.md`.

| Fault | Now |
|---|---|
| A fake bank message was thought about for 3,700 tokens and no answer came | A received message with warning signs plus "what should I do?" goes straight to the scam check, also without the word scam (`suspect` in `kc-cards.js`). "What should I do?" alone is no decision (`WHATDO` in `kc-skills.js`) |
| Long thoughts left no room for the answer | After 2,000 tokens of thought and no answer, the server stops the AI, hands its thoughts back and asks for the answer (`KC_THINK_MOST` in `worker.js`) |
| "Pays off from 12 visits" came from a search the AI wrote itself, and it ran to its upper limit | The program records what KC's own `turning()` found. A number from a loop of the AI or from something it named `turning` itself is asked for once more, or left out (`searched`, `homemade` in `kc-engine.js`) |
| "Not worth it: you have a saving", "a loss of 84" for a saving | The verdict and the amount must point the same way; a tiny gain is called tiny; a chance is given in per cent with its count |
| Right times in other cities with false reasons | `clock()` in the calculating program uses the time zones of the browser, with summer time. Questions about the time in two places go there |
| Python in the chat was never run | A program with its own tests runs on the device. An error is repaired once. KC says "ran it" only when it did; with data saving on, nothing is loaded and nothing is claimed |

Found on the way: a chat was written to the device only 250 ms after the answer was finished. Closing KC before that lost the question and the answer. Now the question is saved when it is sent and the answer when it is done, and an interrupted question has a "Try again" button that is not counted twice. Test: `.github/chat-python-check.cjs`.

## Code: programs are run before they are called finished

| Language | What KC does, on the device |
|---|---|
| Web page | Opens it, taps the buttons, repairs what does not work |
| Python | Runs it (`kc-python.js`). A program that reads lines of data must be tried with example lines, also wrong ones |
| TypeScript, JavaScript without a page | The real TypeScript compiler looks for mistakes (strict), KC runs the program, and the AI has to send a test that shows the results (`kc-types.js`, `vendor/typescript`) |
| Any other language | Written, not run. KC says so |

The compiler is about 1 MB on the way and is loaded only when it is used. No packages and no internet inside: a program that needs them is checked, not run, and KC says so.

The Code model often calls `run` or `read` in its own function language, or writes `_test.ts` as a file. KC's server turns such calls into KC's tags, and the app runs the test and keeps it out of the project. When the person asks for no `any`, KC looks for it itself, because the compiler allows it. In a test the AI says what must come out with `check(name, result, expected)`, and KC compares, because the AI once called a wrong result right.

A test with only right results can still leave out the places where programs break. So KC reads the test: a program that works later (async) must be called again straight after its first result, and a program that can fail must be made to fail once and used again. If one is missing, KC asks for it once (`gaps` in `kc-types.js`). Python functions get the same `check(...)` in `_test.py`.

## Websites: only what the owner said

The AI that writes a website likes to add "handmade", "fresh every day" or "pain-free". After the page is written, it is asked a second question: which lines say something the customer did not say? KC takes the corrected lines only when they add nothing new, and takes the rest out (`truth` in `kc-site-starter.js`). A list of usual claims in many languages stays as a second net, and the page is also built when the second question fails. Phone number, hours and prices are read from the request itself when the AI forgets them.

## Programs in the chat (2 January 2027, later)

- JavaScript and TypeScript in an answer are now treated like Python: checked by the real compiler (`run` in `kc-types.js`), run with their own tests on the device, and repaired in up to two rounds. Programs that need a web page, a package, a test runner or the internet are left alone, and KC doesn't say that it ran them.
- `unlike` in `kc-engine.js` compares what a comment promises with what came out: `print(add(2, 3))  # 5`. A result that differs is a fault, also when the program ends without an error. Only plain values are compared, and only when every printed line belongs to one call.
- Tests: `.github/engine-test.cjs`, `.github/chat-python-check.cjs`. The AI in them is a stand-in; the compiler and the running are real. Not asked yet with KC's real AI.

## Checks that must not break a right answer (2 January 2027, evening)

- `stray`: a pair in brackets, (5,5), is no decimal. A right sum of proven numbers proves its result, and a proven time plus proven hours proves the next time.
- `listed`: "4 + 6, 5 + 5, 6 + 4 = 3" counts three cases. It is written with an arrow and is no wrong sum.
- `keepsResult`: a correction is refused when a number of the first line that the program proved is gone, and when it brings in a wrong sum.
- `cents`: an amount that the program calls a price, a cost or a saving has two decimals. Rounding tails (43.99999999) are cleaned before the AI sees them.
- `turning`: when the AI writes a search of its own, KC renames it and uses the ready one.
- After a change to a check, run it over old real answers too, not only over made-up ones: the false alarms were found that way.
