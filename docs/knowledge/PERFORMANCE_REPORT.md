# Speed and memory

Measured on 26 December 2026 on the squeezed copy that visitors get (`scripts/publish/build.mjs`), with a real Chromium on a computer that acts as a slow phone. No picture of a real phone's speed: a real phone still has to confirm it.

## First visit

| Situation | First picture | Biggest part | Usable | Things that jump (limit 0.1) | Files | Loaded |
|---|---|---|---|---|---|---|
| Phone, chip 4x slower, slow 4G (1.6 Mbit/s) | 0.9 s | 1.9 s | 1.6 s | 0 | 77 | 793 KB |
| Phone, chip 4x slower, normal 4G (9 Mbit/s) | 0.4 s | 0.6 s | 0.6 s | 0 | 77 | 793 KB |
| Laptop, cable | 0.1 s | 0.2 s | 0.2 s | 0.05 | 79 | 862 KB |

Google calls a page good when the biggest part is there within 2.5 s and less than 0.1 jumps.

## Memory

3.3 MB at the start, 4.2 MB with a chat of 200 messages (drawn in 61 ms), 4.5 MB after opening Settings 20 times and still 4.5 MB after 40 times: no leak found there.

## Fixed on this day

- Returning people saw an old plain start screen for up to half a second, then the real one. The page now waits for the real one, and shows the plain one only when the design file never arrives.
- New people briefly saw three old tabs. Now Chat and Code from the first picture on.
- An old welcome card was drawn under the sign-in screen. It now opens only when the sign-in screen is missing.
- Jumps on phones: 0.17 before, 0 after. On computers: 0.12 before, 0.05 after.

## Not measured

Battery, a real cheap Android phone, a real iPhone, countries far away from Cloudflare's nearest place.
