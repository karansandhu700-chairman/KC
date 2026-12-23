# KC design

One idea: **brass, graphite and paper.** Brass is the KC mark's own metal. Graphite is the quiet room around it. Paper is what KC hands over: a finished quotation, CV or invoice. The sign-in screen started it; `kc-design.css` and `kc-design.js` carry it through the app.

## Tokens (all in `kc-design.css`)

| Name | Dark | Light | Used for |
|---|---|---|---|
| `--kd-gold` | `#cda650` | same | the brass plate, the main button, the chosen option |
| `--kd-ink` | `#14110a` | same | words on brass |
| `--kd-ground` | `#0f1115` | `#f6f5f2` | the page |
| `--kd-plate` | `#17191e` | `#ffffff` | cards, the message box |
| `--kd-line` / `--kd-rule` | `#282b31` / `#3b3d42` | `#dfdcd4` / `#c4c0b5` | hairlines / control edges |
| `--kd-text` / `--kd-soft` | `#f1ebdd` / `#a9a392` | `#17161a` / `#65625a` | words |
| `--kd-mark` | `#e3c987` | `#80601a` | small gold icons and links, readable on their ground |
| `--kd-bar` | `#cda650` | `#a47a22` | chart bars |

Headings: Bricolage Grotesque 600. Everything else: Inter / the phone's own font. Corners: 6 to 10 px for controls and cards, 14 px for the message box.

## Rules

1. Brass is a solid surface, never a glow or a gradient ball. One brass plate per screen, and at most one brass button in view.
2. Controls are flat with one hairline. No glass, no blur, no shadow under cards. This is also why KC scrolls smoothly on old phones and laptops.
3. The result is always drawn as paper, so people see what they will get before they ask.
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
| The light on the brass, the paper drawings, the light round the message box | KC's own code | KC |

Not used: HorizonX (paid subscription), Kobra (free for personal use only).

## Try a change

`python3 -m http.server 8765 --bind 127.0.0.1`, then `ONLY=design node .github/store-rules-check.cjs`.
