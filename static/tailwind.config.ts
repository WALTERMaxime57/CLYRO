import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"], // couvre app/, components/, etc.
  theme: { extend: {} },
  plugins: [],
};

export default config;