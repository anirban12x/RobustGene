import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      borderRadius: {
        none: "0px",
        sm: "0px",
        DEFAULT: "0px",
        md: "0px",
        lg: "0px",
        xl: "0px",
        full: "0px",
      },
      colors: {
        background: "#FFFFFF",
        surface: "#F1F5F9",
        ink: "#0F172A",
        muted: "#475569",
        rule: "#CBD5E1",
        baseline: "#1D4ED8",
        swi: "#B45309",
        apt: "#6D28D9",
        robust: "#0F766E",
        top10: "#047857",
        demoted: "#BE123C",
        neutralGene: "#64748B",
      },
      fontFamily: {
        sans: ["var(--font-ibm-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-ibm-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
