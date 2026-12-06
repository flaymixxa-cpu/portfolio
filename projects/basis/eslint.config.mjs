import js from "@eslint/js";
import astro from "eslint-plugin-astro";
import tseslint from "typescript-eslint";

export default [
  { ignores: [".astro/**", "dist/**", "artifacts/**", "playwright-report/**"] },
  { ...js.configs.recommended, files: ["**/*.js", "**/*.mjs"] },
  ...tseslint.configs.recommended,
  ...astro.configs["flat/recommended"],
  {
    files: ["**/*.mjs", "**/*.js"],
    languageOptions: { globals: { process: "readonly", URL: "readonly" } },
  },
];
