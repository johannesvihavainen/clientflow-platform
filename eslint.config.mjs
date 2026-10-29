// @ts-check
import { default as configFlat } from "eslint-plugin-react";
import eslintParser from "@typescript-eslint/parser";
import tseslint from '@typescript-eslint/eslint-plugin';
const reactHooks = require('eslint-plugin-react-hooks');

/** @type {import('eslint').Linter.FlatConfig[]} */
export default [
  configFlat,
  next.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    languageOptions: {
      sourceType: "module",
    },
  },
];
