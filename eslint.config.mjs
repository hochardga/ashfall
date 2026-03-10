import nextVitals from "eslint-config-next/core-web-vitals";

const config = [
  ...nextVitals,
  {
    ignores: [
      ".next/**",
      "coverage/**",
      "convex/_generated/**",
      "node_modules/**",
      "next-env.d.ts"
    ]
  }
];

export default config;
