import next from "eslint-config-next";

const config = [
  { ignores: [".next/**", ".open-next/**", "out/**", "node_modules/**", "test-results/**", "playwright-report/**", "next-env.d.ts", "cloudflare-env.d.ts"] },
  ...next,
];

export default config;
