import { defineConfig } from "eslint/config";
import js from "@eslint/js";
import eslintReact from "@eslint-react/eslint-plugin";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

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
  tseslint.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    extends: [eslintReact.configs["recommended-typescript"]],
    languageOptions: {
      parserOptions: {
        ecmaFeatures: { jsx: true },
      },
    },
    rules: {
      "no-eval": "error",
      "no-console": "warn",
      "max-nested-callbacks": ["warn", 3],
      "no-alert": "error",
      "no-else-return": "warn",
      "no-unsafe-finally": "off",
      "@eslint-react/no-array-index-key": "off",
      "@eslint-react/no-use-context": "off",
      "@eslint-react/no-context-provider": "off",
      "@eslint-react/rules-of-hooks": "error",
      "@eslint-react/exhaustive-deps": "warn",
      "@eslint-react/no-missing-component-display-name": "warn",
      "@eslint-react/dom-no-unsafe-target-blank": "error",
      "@eslint-react/refs": "error",
      "@eslint-react/globals": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_" },
      ],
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
    },
  },
  eslintConfigPrettier,
);
