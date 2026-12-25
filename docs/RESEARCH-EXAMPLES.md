# What the finished examples are based on (December 2026)

KC shows one finished example for everything it can do (`examples/en.json`, written by `scripts/examples/make.mjs`, opened by `kc-examples.js`).
Each one was chosen from what people really ask AI for and what works now. No example copies another product's template: the words, shops and numbers are KC's own.

| Example | Why this one | Source |
|---|---|---|
| Website, business app, small game | People build software to run a business (38%), websites and landing pages (36%) and phone apps (26%); games are 17.7% of listed projects | [Emergent](https://emergent.sh/news/emergent-releases-how-the-world-vibe-coded-2026), [VibeCodingList](https://vibecodinglist.com/blog/vibe-coding-project-categories-2026) |
| Price calculator inside the app | Calculators get the most visits per app | [Taskade](https://www.taskade.com/blog/vibe-apps-directory) |
| Website with prices, hours and one clear button | What local customers look for first | [GoDaddy](https://www.godaddy.com/resources/skills/homepage-elements-small-business-website), [Whitespark](https://whitespark.ca/blog/6-must-have-elements-for-a-high-converting-local-business-website/) |
| Handmade look of the website, stitched picture | Handmade, stitched and imperfect looks lead the 2027 design reports | [Canva](https://www.canva.com/newsroom/news/canva-2027-design-trends/), [Tilda](https://tilda.education/en/web-design-trends-2027) |
| Slides whose titles say the point | One point per slide, the headline is the conclusion | [24slides](https://24slides.com/presentbetter/best-presentation-design-trends), [Pitch](https://pitch.com/blog/presentation-design-tips) |
| One-page CV with measured results | One column, newest first, numbers instead of duties | [J&J careers](https://www.careers.jnj.com/en/employee-stories/career-tips/what-s-the-best-resume-format-in-2027/), [ApplyGoat](https://applygoat.com/blogs/resume-trends-2027-what-changes-in-january-and-what-stays-the) |
| Budget with subscriptions | Budget and bill trackers are the most used spreadsheets | [Tiller](https://tiller.com/google-sheets-templates/) |
| Instagram carousel, research report | Carousels 0.50% and Reels 0.48% engagement; the first slide is a promise, the last one asks for one thing | [Avika Dixit](https://avikadixit.com/instagram-trends-for-2027-for-small-businesses/), [WebKing](https://www.webking.com/lab/instagram-s-2027-playbook-which-formats-actually-drive-business) |
| Scam check, explainer video | Fake parcel texts with QR codes are among the most common scams this winter | [Google](https://blog.google/innovation-and-ai/technology/safety-security/fraud-scams-advisory-december-2026/) |
| Letters, emails, translation, lesson, interview | About three quarters of AI chats are practical advice, finding out and writing | [OpenAI](https://openai.com/index/how-people-are-using-chatgpt/) |
| KC agent job that asks for a check at the end | Collecting information is the top job; many want a stop before anything is sent | [rtrvr](https://rtrvr.ai/blog/what-people-ask-ai-agents-to-automate) |

## Keeping them up to date

1. Change the words in `scripts/examples/make.mjs` (all sums are checked there) and run `node scripts/examples/make.mjs`.
2. Run `node scripts/examples/pics.cjs <id>` with the app running, to photograph the new result.
3. Run `node .github/examples-check.cjs`.
