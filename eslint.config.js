import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default tseslint.config(
  { ignores: ["dist", "dev-dist", "public/data"] },
  js.configs.recommended,
  ...tseslint.configs.strict,
);
