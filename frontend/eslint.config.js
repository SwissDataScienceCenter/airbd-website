import js from "@eslint/js";
import { defineConfig } from "eslint/config";
import reactPlugin from "eslint-plugin-react";
import reactHooksPlugin from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

/** * @type { Partial<import("@eslint/core").RuleConfig> } */
const jsRules = {
  "no-eval": "error",
  "no-unused-vars": "off",
  "no-console": "warn",
  "react/prop-types": "off",
  "react/jsx-indent": [0],
  "max-nested-callbacks": ["warn", 3],
  "no-alert": "error",
  "no-else-return": "warn",
  "no-unsafe-finally": "off",
  "react-hooks/rules-of-hooks": "error",
  "react-hooks/exhaustive-deps": "warn",
  "react/react-in-jsx-scope": "off",
  "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
  "no-restricted-imports": [
    "error",
    {
      paths: [
        {
          name: "cn",
          message:
            'Use `import { cn } from "@/lib/utils";` instead: it carries the custom type-* class config.',
        },
      ],
    },
  ],
};

export default defineConfig(
  {
    ignores: [
      "build/",
      ".react-router/",
      "node_modules/",
      "playwright-report/",
      "test-results/",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: {
      react: reactPlugin,
      "react-hooks": reactHooksPlugin,
    },
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    settings: {
      react: { version: "detect" },
    },
    rules: {
      ...reactPlugin.configs.recommended.rules,
      ...reactHooksPlugin.configs.recommended.rules,
      ...jsRules,
    },
  },
  eslintConfigPrettier,
);
