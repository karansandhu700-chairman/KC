---
name: kc-motion
description: Add or change motion in the KC app (menus, sheets, tabs, numbers, thinking states, charts). Use whenever a KC screen needs an animation, a transition, a loading or thinking state, or when an existing one feels wrong. Works with the Transitions.dev skill for recipes.
---

# Motion in KC

KC is plain HTML, CSS and JavaScript. No React, no Tailwind, no animation library. All motion lives in `kc-design.css` and `kc-design.js`. Read `docs/DESIGN.md` first.

## Get the recipes

The recipes come from Transitions.dev and are installed on the developer's machine, not saved in this public repository (its terms allow use in products, not republishing the collection):

```
npx skills add Jakubantalik/transitions.dev
```

Then ask for the recipe by name, for example "use the transitions-dev skill: add the toast recipe to KC's toast". Do not commit the folders it creates (`.claude/skills/transitions-*`, `.agents/`).

## Fit a recipe to KC

1. Take the timing and the idea, then write it on KC's own elements. Do not paste the recipe's `:root` block or its `t-` classes.
2. Easing is `var(--kd-ease)`. Durations: 150 ms for words, 250 ms for menus and sliding choices, 320 ms for paper rising, at most 550 ms for a chart.
3. Animate `transform` and `opacity` only. Never `height`, `box-shadow` or `backdrop-filter`: they made KC slow on laptops.
4. Every animation sits inside `@media (prefers-reduced-motion: no-preference)`, or checks `still()` in JavaScript.
5. Anything that repeats must stop when it is off screen or the tab is hidden.
6. When a page opens, only its pictures move: they rise once (`kdRise`, up to 600 ms, one after the other on the start screen). Cards lift their picture when pressed or pointed at. Words and controls never move on load.

## What exists already

| Need | Use |
|---|---|
| KC is working | `kcDesign.thinking(words, tool)` returns the orb and the words; `kcDesign.say(element, words)` changes the words in place |
| An orb anywhere | `<canvas data-orb="solving" data-size="26">`, then `kcDesign.wake()`. States: working, searching, solving, listening, connecting, weaving, composing, breathing, shaping |
| One choice out of a few | a `.seg` inside a `.sheet`: the chosen option slides by itself |
| A number that matters | `pop()` in `kc-design.js` |

## Before you finish

Run `ONLY=design node .github/store-rules-check.cjs` with the local server on, and look at the screen in the dark and light themes at 390 px and 1366 px.
