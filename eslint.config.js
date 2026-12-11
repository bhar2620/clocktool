// ESLint flat config for ClockTool. Each rule enforces a convention in docs/decisions/0017.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import unicorn from "eslint-plugin-unicorn";
import sonarjs from "eslint-plugin-sonarjs";
import importX from "eslint-plugin-import-x";
import barrelFiles from "eslint-plugin-barrel-files";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

const codeFiles = ["**/*.{ts,tsx,js,mjs}"];
const appFiles = ["src/**/*.{ts,tsx}"];
const configurationFiles = ["*.config.{ts,js,mjs}", "e2e/wdio.config.js"];

// Unicorn's defaults include three that shorten words (application to app, configuration to
// config). Turn those off and point the abbreviations at the full word instead.
const fullWordReplacements = {
  application: false,
  applications: false,
  configuration: false,
  config: { configuration: true },
  cfg: { config: false, configuration: true },
  conf: { config: false, configuration: true },
};

export default tseslint.config(
  { ignores: ["dist/**", "src-tauri/**", "node_modules/**", "coverage/**", ".claude/**", "tmp/**"] },

  js.configs.recommended,
  ...tseslint.configs.recommended,

  {
    files: codeFiles,
    plugins: { unicorn, sonarjs, "import-x": importX, "barrel-files": barrelFiles },
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      "unicorn/filename-case": ["error", { case: "kebabCase" }],
      "unicorn/name-replacements": [
        "error",
        { replacements: fullWordReplacements, allowList: { tsconfig: true } },
      ],
      "max-lines": ["error", { max: 600, skipBlankLines: true, skipComments: true }],
      complexity: ["error", 10],
      "max-depth": ["error", 3],
      "max-params": ["error", 3],
      "max-lines-per-function": ["error", { max: 80, skipBlankLines: true, skipComments: true }],
      "sonarjs/cognitive-complexity": ["error", 15],
      "no-nested-ternary": "error",
      "import-x/no-default-export": "error",
      // Threshold 0: any file whose re-exports outnumber its own declarations is a barrel.
      "barrel-files/avoid-barrel-files": ["error", { amountOfExportsToConsiderModuleAsBarrel: 0 }],
      "no-empty": ["error", { allowEmptyCatch: false }],
      "id-length": ["error", { min: 2, exceptions: ["i", "j", "k", "_"], properties: "never" }],
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-non-null-assertion": "error",
      "@typescript-eslint/ban-ts-comment": "error",
    },
  },

  {
    files: appFiles,
    extends: [...tseslint.configs.recommendedTypeChecked],
    plugins: { "react-hooks": reactHooks },
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "no-console": ["error", { allow: ["warn", "error"] }],
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/naming-convention": [
        "error",
        {
          selector: "variable",
          types: ["boolean"],
          format: ["PascalCase"],
          prefix: ["is", "has", "should", "can", "did", "will"],
        },
      ],
    },
  },

  {
    // Tools find these files by their fixed names, such as vite.config.ts.
    files: configurationFiles,
    rules: {
      "import-x/no-default-export": "off",
      "unicorn/name-replacements": [
        "error",
        { replacements: fullWordReplacements, checkFilenames: false, allowList: { config: true } },
      ],
    },
  },

  {
    files: ["e2e/**/*.js"],
    languageOptions: {
      globals: { ...globals.mocha, browser: "readonly", $: "readonly", $$: "readonly", expect: "readonly" },
    },
  },
);
