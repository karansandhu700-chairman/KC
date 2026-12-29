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
| Everyday skills | 30 short ways of working (contract, complaint, budget, interview, doctor visit …), written for KC. At most one per question, chosen on the device. | `kc-skills.js` |

## Is it better?

`scripts/model-test.mjs` asks the same questions with and without the engine, in 15 languages, and the computer marks them. It needs Cloudflare access and uses part of the free daily AI, so it does not run by itself. **It has not been run against the live AI yet**, so there is no number to quote.

## Next up

`kc-next.js`: at most three lines on the start screen with things the person chose to keep: a date from a letter, flashcards or quiz mistakes (back after 1, 3, 7, 16, 35 and 90 days), a job follow-up after a week. Nothing enters without a tap, nothing sends a notice, nothing counts missed days. It uses no AI.

Checks: `.github/engine-test.cjs`, `.github/kc-skills-test.cjs`, `.github/next-check.cjs`.
