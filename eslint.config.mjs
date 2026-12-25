/* Real mistakes only, no style rules. Names that are never defined are found by .github/undef-check.cjs, because all of
   KC's scripts share one page. */
import js from "@eslint/js";
import globals from "globals";

const mistakes = {
  ...js.configs.recommended.rules,
  "no-undef": "off",
  "no-unused-vars": "off",
  "no-empty": "off",
  "no-cond-assign": "off",
  "no-control-regex": "off",
  "no-useless-escape": "off",
  "no-prototype-builtins": "off",
  "no-useless-assignment": "off",
  "preserve-caught-error": "off",
  "no-redeclare": "off",
  "no-self-compare": "error",
  "no-unreachable-loop": "error",
  "no-template-curly-in-string": "off",
  "no-new-func": "off",
  /* loading a frame again, a typed hard space and a list of accents are meant that way here */
  "no-self-assign": ["error", { props: false }],
  "no-irregular-whitespace": "off",
  "no-misleading-character-class": "off",
  "no-regex-spaces": "off",
};
/* the scripts written inside a page, each with as many empty lines before it as in the page, so line numbers stay right */
const pages = {
  preprocess: (text) =>
    [...text.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)]
      .filter((m) => !/\bsrc=|type="(?!module|text\/javascript)/i.test(m[1]))
      .map((m, i) => ({
        text: "\n".repeat(text.slice(0, m.index + m[0].indexOf(">")).split("\n").length - 1) + m[2],
        filename: i + (/type="module"/i.test(m[1]) ? ".mjs" : ".js"),
      })),
  postprocess: (found) => found.flat(),
};
export default [
  {
    ignores: [
      "node_modules/",
      "mobile/",
      "android/",
      "legacy/",
      "legacy.html",
      "vendor/",
      "skills/",
      ".claude/",
      "demo/",
      "marketing/",
      "*.zip",
      "**/*.min.js",
    ],
  },
  {
    files: ["**/*.{js,cjs,mjs}"],
    linterOptions: { reportUnusedDisableDirectives: "off" },
    languageOptions: { ecmaVersion: 2024, globals: { ...globals.browser, ...globals.node } },
    rules: mistakes,
  },
  { files: ["**/*.html"], processor: pages },
  { files: ["**/*.js"], languageOptions: { sourceType: "script" } },
  { files: ["**/*.cjs"], languageOptions: { sourceType: "commonjs" } },
  {
    files: ["**/*.mjs", "server/**/*.js", "relay-worker.js", "scripts/orb-entry.js", "scripts/publish/pages-worker.js"],
    languageOptions: { sourceType: "module" },
  },
];
