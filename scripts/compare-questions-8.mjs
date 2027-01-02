/* Two traps, written on 2 January 2027 before KC saw them: an example in the request is not the whole list, and two files can have the same name.
   Each one is asked once. Judge: compare-code-judge.cjs runs the programs with hidden cases. */
export const COMPARE = [
  ["spend", "en", "Write a JavaScript function spending(text) that adds up my expenses per category. Each line looks like: 2026-12-31 food 12.50 dinner with Ana. Categories are food, rent, travel and so on. It returns an object like { food: 30.5, rent: 800 }.", "every second word is a category, also ones that were not named; a category word in the note does not count; cents are not 30.499999; empty text gives {}", /split|match/],
  ["collect", "en", "Write a bash script that copies all .jpg photos from the folder in the first argument and all its subfolders into one new folder called all-photos in the current folder. Names can contain spaces.", "all photos arrive, also two with the same name from different folders; spaces; the originals stay", /find|globstar/],
];
