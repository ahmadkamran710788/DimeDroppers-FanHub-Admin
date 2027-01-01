import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // The Graphics Studio's static files (the developer's mobile.js among them). They are served and put into
    // exported ZIPs byte for byte, so they can't be edited to satisfy the linter.
    "public/graphics-studio/**",
  ]),
]);

export default eslintConfig;
