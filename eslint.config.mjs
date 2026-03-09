import nextVitals from "eslint-config-next";

const eslintConfig = [
  ...nextVitals,
  {
    ignores: [".next/**", "convex/_generated/**", "node_modules/**"],
  },
];

export default eslintConfig;
