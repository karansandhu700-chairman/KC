# KC and ChatGPT: the same 10 questions

2 January 2027. Questions and right answers: `scripts/compare-questions.mjs`, saved before any answer was read (commit eec0d0b).

- **KC:** the version of that commit (not live) with its free chat model, Gemma 4 26B, run on an ordinary computer. Each question once, in its own chat.
- **ChatGPT:** GPT-6.3 Astra, Medium, in the iPhone app, a model of the paid plans. All 10 questions in one message.

**ChatGPT was better 7 times, 3 were even, KC was never better.**

| Question | KC | ChatGPT | Better |
|---|---|---|---|
| Dinner | Good; doesn't say what to do with raw rice | Good; says it | ChatGPT, slightly |
| Message to a neighbour | Good | Good | Even |
| Bank text | Right advice with a clumsy table, doesn't call it a scam plainly; came only after the tool's limit of 30 minutes | Right, short, with the local helpline | ChatGPT |
| Goosebumps | Right | Right | Even |
| Fridge | Right numbers, but "No, it is not worth it: you have a saving of 10" contradicts itself | Right; explains why the old one should stay | ChatGPT |
| Gym | 384 against 468 and 5 visits are right; "or 12 visits a month at 39" is false; a saving is called a loss | Right, with a table | ChatGPT |
| Balls | Right, but only as 0.4643 | Right, as a fraction and in per cent | ChatGPT, slightly |
| Time zones (Spanish) | 10:00 and 23:00 are right; the reason is false ("Madrid is 10 hours ahead of New York"; it is 6, and Tokyo is 7 ahead of Madrid) | Right | ChatGPT |
| Inflation for a child | Good, exactly 5 sentences | Good, exactly 5 sentences | Even |
| Python | Right in 2,007 of 2,007 cases on one day; its own test over midnight stops with an error | Right in all 2,007 cases, refuses times over midnight and says so | ChatGPT |

Five of KC's ten answers had no real fault: dinner, neighbour, goosebumps, balls, inflation.

## Where the faults come from

1. **Bank text:** "What should I do?" was taken for a big decision. The AI thought until its room was used up (3,700 tokens, no answer); the rescue step then wrote one.
2. **Gym:** the AI wrote its own search for the turning point, in the wrong direction, and KC believed it.
3. **Fridge:** nobody checks that "yes" or "no" fits the amount behind it.
4. **Time zones:** not worked out by a program, so the reason was not checked.
5. **Python:** code in the chat is not run before it is shown; in KC Code it is.

## Limits

Ten questions show a direction, they prove nothing for all questions. One person's judgement, not blind: the answers were known by name. Speed was not measured: the test computer is far slower than the real servers, and nobody timed the live apps.
