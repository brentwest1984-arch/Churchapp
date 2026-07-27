import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#3B5BDB",
          dark: "#1E2A5A",
        },
      },
    },
  },
  plugins: [],
};

export default config;
