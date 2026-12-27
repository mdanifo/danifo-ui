// The SCSS an app imports compiles, and the dark-mode contrast check in
// scss/_dark.scss stops a build whose accent text would fail WCAG AA. Each case
// compiles all of Bootstrap (about 3 s), so the list stays short.
import { compileString } from "sass";

const options = {
  loadPaths: ["scss", "node_modules"],
  quietDeps: true,
  silenceDeprecations: ["import"],
  logger: { warn() {}, debug() {} },
};
const compile = (prelude, after = "") =>
  compileString(`${prelude}\n@import "base";\n@import "fonts";\n${after}`, options).css;

const cases = [
  ["an app's brand colour compiles with the fonts", "$primary: #1c7c54;", (css) => css.includes("@font-face")],
  ["a dark brand colour stops the build, naming the fix", "$primary: #8c1d2f;", null,
    /dark-mode primary text \(rgb\(186, 119, 130\)\) is 4\.29:1 on #232733, under 4\.5:1.*\$primary-text-emphasis-dark/s],
  ["every accent is checked, not only primary", "$danger: #7f1d1d;", null, /dark-mode danger text/],
  ["a lighter dark tint set by the app passes", "$primary: #8c1d2f; $primary-text-emphasis-dark: #f08a9b;",
    (css) => css.includes("--bs-primary: #f08a9b")],
  ["the check can be switched off", "$primary: #8c1d2f; $dui-dark-contrast-check: false;", () => true],
  ["the threshold is the app's to raise", "$dui-dark-min-contrast: 7;", null, /under 7:1/],
  ["the aliases follow the theme's tokens", "$primary: #8c1d2f; $primary-text-emphasis-dark: #f08a9b;",
    (css) => css.includes("--accent: var(--bs-primary)") && css.includes("--accent-contrast: #fff")
      && css.includes("--accent-contrast: #12141a"), null, '@import "aliases";'],
];

let failed = 0;
for (const [name, prelude, passes, throws, after] of cases) {
  let ok;
  try {
    const css = compile(prelude, after);
    ok = !throws && passes(css);
  } catch (error) {
    ok = Boolean(throws) && throws.test(error.message);
    if (!ok) console.error(error.message);
  }
  console.log(`${ok ? "ok  " : "FAIL"} ${name}`);
  if (!ok) failed += 1;
}
process.exit(failed ? 1 : 0);
