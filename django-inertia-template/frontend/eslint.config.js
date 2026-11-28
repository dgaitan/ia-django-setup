import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import globals from "globals";
import tseslint from "typescript-eslint";

const MAX_LINES = 300;

// Atomic design: each level may import only from the levels below it.
const LEVELS = ["atoms", "molecules", "organisms", "layouts", "pages"];

// Presentational levels receive everything through props.
const INERTIA_STATE = {
  name: "@inertiajs/react",
  importNames: ["router", "useForm", "usePage"],
  message: "Atoms and molecules take props; connect to Inertia in organisms or pages.",
};

function layerRule(files, level, paths = []) {
  const above = LEVELS.slice(LEVELS.indexOf(level) + 1);
  return {
    files,
    rules: {
      "no-restricted-imports": [
        "error",
        {
          paths,
          patterns: [
            {
              regex: `(^|/)(${above.join("|")})(/|$)`,
              message: "Atomic design: do not import from a higher level.",
            },
          ],
        },
      ],
    },
  };
}

export default tseslint.config(
  { ignores: ["dist", "node_modules"] },
  {
    files: ["**/*.{ts,tsx}"],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: { globals: globals.browser },
    plugins: { "react-hooks": reactHooks, "react-refresh": reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      "react-refresh/only-export-components": ["warn", { allowConstantExport: true }],
      "@typescript-eslint/no-explicit-any": "error",
    },
  },
  {
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/components/ui/**"],
    rules: {
      "max-lines": ["error", { max: MAX_LINES, skipBlankLines: false, skipComments: false }],
    },
  },
  layerRule(["src/components/{ui,atoms}/**"], "atoms", [INERTIA_STATE]),
  layerRule(["src/components/molecules/**"], "molecules", [INERTIA_STATE]),
  layerRule(["src/components/organisms/**"], "organisms"),
  layerRule(["src/layouts/**"], "layouts"),
  {
    // shadcn/ui files intentionally export variants next to components.
    files: ["src/components/ui/**"],
    rules: { "react-refresh/only-export-components": "off" },
  },
);
