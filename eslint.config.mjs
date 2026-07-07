import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    rules: {
      // Types must come from @/lib/schemas, never from data files directly
      "no-restricted-imports": ["error", {
        patterns: [
          {
            group: ["@/store/*", "*/store/*"],
            message: "State lives in @/lib/store — import useDirectoryStore from there.",
          },
        ],
        paths: [
          {
            name: "@/data/entities",
            importNames: ["Entity"],
            message: "Import type Entity from @/lib/schemas instead.",
          },
          {
            name: "@/data/credentials",
            importNames: ["Credential", "CredentialType", "SyncFrequencyDays"],
            message: "Import these types from @/lib/schemas instead.",
          },
          {
            name: "@/data/users",
            importNames: ["User"],
            message: "Import type User from @/lib/schemas instead.",
          },
        ],
      }],
    },
  },
]);

export default eslintConfig;
