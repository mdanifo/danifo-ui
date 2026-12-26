// The same lint the consuming apps run: ESLint's recommended rules, React, the
// rules of hooks (including the React Compiler checks) and accessibility. CI
// fails on any warning, so an app that lints its own code never inherits a
// finding from the library.
import js from "@eslint/js";
import globals from "globals";
import react from "eslint-plugin-react";
import reactHooks from "eslint-plugin-react-hooks";
import jsxA11y from "eslint-plugin-jsx-a11y";

export default [
  { ignores: ["dist/", "demo/dist/", "coverage/", "node_modules/", "test-results/", "playwright-report/"] },
  js.configs.recommended,
  react.configs.flat.recommended,
  react.configs.flat["jsx-runtime"],
  reactHooks.configs.flat.recommended,
  jsxA11y.flatConfigs.recommended,
  {
    files: ["**/*.{js,jsx,mjs}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: { ...globals.browser },
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    settings: { react: { version: "detect" } },
    rules: {
      // Props are documented in the README; there is no PropTypes or TypeScript.
      "react/prop-types": "off",
      "no-unused-vars": ["error", { argsIgnorePattern: "^_", varsIgnorePattern: "^_" }],
      eqeqeq: ["error", "always"],
      "no-console": "error",
    },
  },
  {
    files: ["**/*.test.{js,jsx}", "src/test-setup.js"],
    languageOptions: { globals: { ...globals.node, ...globals.vitest } },
  },
  {
    // Node scripts, configs and the Playwright suite.
    files: ["*.config.js", "scripts/**", "e2e/**"],
    languageOptions: { globals: { ...globals.node } },
    rules: { "no-console": "off" },
  },
];
