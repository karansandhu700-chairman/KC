# KC design

One idea: **graphite rooms, five bright colours, real pictures.** Every kind of work has one colour and one 3D picture, and they are the same on every screen, so people find things by eye. The room around them stays graphite (or paper white in the light theme), and it stays calm wherever people read or type. Brass is the KC mark's own metal, kept for the one main action on a screen. `kc-design.css` holds colours and sizes. Since January 2027 KC follows Apple's design rules for everything that is touched: `kc-apple.css` (loaded last) holds the material, the lists, the bars and the pressing, `kc-touch.js` the swipes.

## Tokens (all in `kc-design.css`)

| Name | Dark | Light | Used for |
|---|---|---|---|
| `--kd-gold` | `#cda650` | same | the main button, a switch that is on, the KC mark |
| `--kd-ink` | `#14110a` | same | words on brass |
| `--kd-ground` | `#0f1115` | `#f6f5f2` | the page |
| `--kd-plate` | `#1c1f26` | `#ffffff` | cards, the message box |
| `--kd-line` / `--kd-rule` | `#282b31` / `#3b3d42` | `#dfdcd4` / `#c4c0b5` | hairlines / control edges |
| `--kd-text` / `--kd-soft` | `#f1ebdd` / `#a9a392` | `#17161a` / `#65625a` | words |
| `--kd-mark` | `#e3c987` | `#80601a` | small gold icons and links, readable on their ground |
| `--kd-bar` | `#cda650` | `#a47a22` | chart bars |

## Few choices

A person who opens KC for the first time does not know what they want from a list. Every extra line makes the next choice slower, so a new line needs a reason and an old line has to go.

| Place | What it holds | Limit |
|---|---|---|
| Menu | the places where work happens: New chat, Your work, Projects, KC agent, the chats. Scheduled tasks are inside KC agent. At the bottom the person's name (opens the account) and the gear (opens Settings). Owner panel only while the owner is signed in. | 3 lines |
| Settings, first page | three groups: how KC looks and behaves; safety, apps and Advanced; help, sharing and About. "Upgrade to Pro" stands above them for people without Pro. | 11 lines, one phone screen |
| Settings, Advanced | models, keys, skills, Studio: KC works well without them, and the page says so | none |
| Start screen | four tabs (Everyday, Business, Study, Create) with three starters each. Below: today's list and the last chat, a morning that is ready, and Your work. | 4 tabs, 3 pictures, 2 lines, 1 morning card |
| End of a job | "Done in …" and Change something, for a finished file, picture or video | 1 line |
| Next steps | under the last answer, about the person's own subject | 3 |
| A file in the chat | its preview | 330 px high |
| Under an answer | Copy, Read aloud, Share, Try again, More | 5 icons |

- One way to each thing. The same screen is never listed in the menu and in Settings.
- Colour marks the work (starters, documents, projects). The menu uses plain line icons in the text colour. In Settings each kind of line has a small tile in one of the five colours, as on an iPhone.
- A value beside a line says something useful ("2 connected"). Never "Off" beside something about safety.
- People come back because their work is here: Your work, the last chat, today's list, what KC remembers. The plan and the research are in `docs/COME-BACK.md`. Never streaks, badges, countdowns, "only today", or a message that makes them feel guilty.
- `.github/keychat-check.cjs` counts the lines in the menu and on the first page of Settings and fails when there are more.

## Colours and pictures

| Class | Colour | Words on it | What it stands for |
|---|---|---|---|
| `kd-w-pink` | `#ff8ba4` | ink | documents, files, memory |
| `kd-w-coral` | `#ff704e` | ink | images, projects, voice |
| `kd-w-green` | `#0f7444` | white | websites, apps, privacy |
| `kd-w-blue` | `#2b5be0` | white | research, CVs, plans and account |
| `kd-w-sun` | `#f0b942` | ink | learning, agents, schedules |

Each class sets `--w` (the colour), `--w2` (the light behind the object) and `--wi` (the words, at least 4.5 to 1).

- `kcDesign.pic("clock")` gives a picture. `kcDesign.scene("clock","sun","Words")` gives the banner at the top of a page. A card is any element with `kd-card kd-w-<colour>`, a `<b>`, a `<span>` and a picture.
- The pictures are in `art/`: WebP with a clear background and their own soft shadow, 300 px high, about 5 to 28 KB each. They were made for KC in Blender. The file name is the name to use.
- A picture never holds anything up: it loads after the words, only when its page is seen, and is kept on the phone after that. A phone that cannot show it keeps the coloured card (and the paper drawing on the start screen).
- If a picture changes, change the `?v=` in `pic()`.
- A page with nothing on it yet gets a banner, never an empty black screen. A chat stays plain.

## The scale

Only these values. Anything else is a mistake.

| What | Values |
|---|---|
| Text size | 12, 14, 16, 18, 24, 28 (page titles), 34, 40 px, and 56 px for the greeting on a computer. Nothing below 12. |
| Weight | 400 for reading, 500 to 600 for buttons and labels, 800 for headlines |
| Corners | 8 (small tiles), 12, 20 (cards, lists), 24 (message box, menus), 28 (sheets, windows), and a full pill (999 px) for buttons and tabs |
| Tap area | 44 px high for anything a finger presses (40 px for the row of small icons under a message) |
| Page column | 720 px (`--kd-col`), the same on every page |

Headlines use Bricolage Grotesque 800, one file in `fonts/`. Everything else uses the phone's own font.

Every page has the same header: a large title at the start that steps back when the page is scrolled, a round close button at the end (36 px to see, 44 px to hit), and a back arrow only when there is a page to go back to.

Fields: one kind everywhere, a filled plate without an edge; the gold edge comes while you type, a grey one when the phone asks for more contrast. Small texts in Settings start where the text of the rows starts (14 px in). On a computer every tool opens as a window of at most 680 px; only KC agent, Code and the drawing board take the whole screen.

## Touch (Apple, "Designing Fluid Interfaces")

- Pressing answers at once: 4 % smaller within 100 ms, back softly. Lines in a list only darken.
- Chats and answers run on under the top bar and the message box. `kc-touch.js` measures both, so the last line always stands free.
- Lists are plates without borders (20 px corners), lines between rows start where the words start.
- Menus grow from the button that opened them. Sheets rise, follow the finger, give a little upwards and can be thrown away. Settings, Plans, Resume and the account are windows over KC on a computer.
- On phones a swipe opens and shuts the menu, and goes back a page in Settings. Anything that moves sideways itself (tables, tabs) keeps its own swipe.
- `.github/touch-check.cjs` checks all of this with real touches.

## Rules

1. Brass is a solid colour, never a glow or a gradient. One brass button per screen: the main action.
2. Material only where something floats over the page: the message box, the note above it and the + menu. Never material on material, never behind a list or a card, and never animated. Weak phones, Battery saver, "reduce transparency" and "more contrast" get solid plates (`ka-plain`).
3. Pictures show things people know: a cash register, a clock, a cake. Never a robot, a brain or a glowing ball for "AI".
4. Words are left-aligned (right-aligned in Arabic and Urdu), in sentence case. No labels in capitals.
5. Numbers on screen are counted, never made up. With nothing to count, say what will appear there.
6. Every new word goes in all 14 `lang/*.js` files. Check 320 px in German and 390 px in Arabic.
7. Motion answers something the person did, or shows KC is working. It stops when nobody is looking and holds still for people who ask for less motion. See `.claude/skills/kc-motion/SKILL.md`.

## Where things come from

| Part | Source | Licence |
|---|---|---|
| The thinking orb | `thinking-orbs` 0.3.2 by Jakub Antalik, drawing engine only, no React: `vendor/thinking-orbs/` | MIT |
| Sliding choice, changing words, landing numbers, menu opening | timing and approach from Transitions.dev, written for KC's own elements | free to use in products; the collection itself is not copied here |
| Striped bars with a solid cap | the look follows Evil Charts, drawn here as plain SVG | MIT |
| The paper drawings, the light round the message box | KC's own code | KC |
| The objects in the 3D pictures | models from polyhaven.com; the papers, poster, website and KC mark in them are KC's own | CC0 |
| The rules for touch, material and lists | `skills/apple-design` and `skills/mobile-native` in emilkowalski/skills, after Apple's talks and guidelines; KC's own code | MIT |
| Bricolage Grotesque (800) | `@fontsource/bricolage-grotesque` 5.3.2 | OFL 1.1 |

Not used: HorizonX (paid subscription), Kobra (free for personal use only).

## Try a change

`python3 -m http.server 8765 --bind 127.0.0.1`, then `ONLY=design node .github/store-rules-check.cjs`.
