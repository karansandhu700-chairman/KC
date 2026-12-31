/* Hard questions for the chat, each with the answer worked out by hand or by a small program, never by an AI.
   [name, language, question, the right answer in words, what must be in the text]
   Used by scripts/real-answers.mjs --hard. A hit says only that the result is there: a person still reads the answer. */
export const HARD = [
  ["tank", "en", "Pipe A fills a tank in 6 hours, pipe B in 4 hours, and a drain empties it in 12 hours. All three are open. How long until the empty tank is full?", "3 hours", /\b3\s*hours|\bthree hours|=\s*3\b/i],
  ["dice", "en", "I roll two dice and the sum is at least 9. What is the probability that at least one of them shows a 6?", "7 of 10 cases, 70%", /7\s*\/\s*10|70\s*%|0\.7\b|\\frac\{7\}\{10\}/],
  ["table", "en", "Five people sit at a round table. Anna and Ben refuse to sit next to each other. How many different seatings are there, if turning the table doesn't count as a new one?", "12", /\b12\b/],
  ["liars", "en", "On an island knights always tell the truth and liars always lie. A says: 'B is a liar.' B says: 'A and C are the same type.' What is C?", "C is a liar, in both cases", /C\b[^.\n]{0,40}\bliar/i],
  ["letters", "en", "How many times does the letter r appear in 'strawberry raspberry'?", "6 (3 and 3)", /\b6\b|\bsix\b/i],
  ["weekday", "en", "Today is Friday 14 March 2025 in my story. What weekday and date is it 1000 days later?", "Thursday 9 December 2027", /Thursday[\s\S]{0,40}(9 December|December 9)|(9 December|December 9)[\s\S]{0,40}Thursday/i],
  ["mortgage", "en", "I borrow 250000 at 3.8% for 30 years. What is the monthly payment, how much interest do I pay in total, and how much sooner am I done if I pay 200 more each month?", "1164.89 a month, about 169,362 interest, 275 instead of 360 months: about 7 years sooner", /1[,. ]?16[45]/],
  ["tower", "en", "A ball is thrown straight up at 20 m/s from the top of a 25 m tower. When does it hit the ground and how fast is it then? Ignore the air.", "after about 5.08 s (g 9.81), at about 29.8 m/s", /5[.,](0|1)\d*[\s\S]*(29[.,]\d|30)/],
  ["propane", "en", "How many kilograms of CO2 does burning 1 kg of propane make? Show the steps.", "about 3 kg (2.99)", /2[.,]99|3[.,]0\d?|\b3\s*kg/],
  ["test", "en", "A disease affects 1% of people. A test finds 95% of the sick and wrongly alarms 10% of the healthy. My test is positive. How likely am I sick?", "about 8.8%", /8[.,][78]/],
  ["bridge", "en", "Four people must cross a bridge at night with one torch, at most two at a time, at the pace of the slower one. They need 1, 2, 7 and 11 minutes. What is the fastest time for all of them?", "18 minutes (1 and 2 over, 1 back, 7 and 11 over, 2 back, 1 and 2 over)", /\b18\b/],
  ["nobel", "en", "Why did Einstein get the Nobel Prize for the theory of relativity?", "he did not: it was for the photoelectric effect", /photoelectric/i],
  ["cafe", "en", "My café sells 120 coffees a day at 3.20. A coffee costs me 0.90. Rent is 2400, staff 5200, open 26 days a month. Should I lower the price to 2.80 if I would then sell 25% more?", "now a loss of 424 a month, then a loss of 190: a little better, still a loss; no loss from about 128 a day at 3.20 or 154 at 2.80", /424[\s\S]*190|190[\s\S]*424/],
  ["integral", "en", "Integrate x times sin(x) from 0 to pi, with the steps.", "pi", /=\s*\\?(π|pi)|\bis\s*\**\\?\(?\$?\\?(π|pi)/i],
  ["bug", "en", "Why does this give [1, 2] the second time?\n\ndef add(x, items=[]):\n    items.append(x)\n    return items\n\nprint(add(1))\nprint(add(2))", "the default list is made once and shared; use None", /None/],
  ["hi-train", "hi", "एक ट्रेन 60 किमी/घंटा से सुबह 8 बजे निकलती है। दूसरी ट्रेन उसी स्टेशन से 9:30 बजे 90 किमी/घंटा से उसी दिशा में निकलती है। वह पहली को कब और कितनी दूरी पर पकड़ेगी?", "12:30, 270 km", /270|२७०/],
  ["de-steuer", "de", "Eine Rechnung lautet auf 1190 Euro brutto mit 19 % Mehrwertsteuer. Ich bekomme 3 % Skonto. Wie viel zahle ich, und wie hoch sind dann Netto und Steuer?", "1154.30; 970 net and 184.30 tax", /1\.?154,30[\s\S]*970|970[\s\S]*1\.?154,30/]
];
