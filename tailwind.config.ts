import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        stone: "#4B5563",
        mist: "#9CA3AF",
        line: "#E5E7EB",
        paper: "#FAFAFA",
        seal: "#111111",
        rust: "#B42318",
        "rust-soft": "#FEF3F2",
      },
      fontFamily: {
        display: ['"Space Grotesk Variable"', "sans-serif"],
        body: ['"Inter Variable"', "sans-serif"],
        mono: ['"IBM Plex Mono"', "monospace"],
      },
      letterSpacing: {
        widest: "0.2em",
        ultra: "0.28em",
      },
      transitionTimingFunction: {
        smooth: "cubic-bezier(0.4, 0, 0.2, 1)",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        fadeUp: "fadeUp 0.5s cubic-bezier(0.4, 0, 0.2, 1) both",
      },
    },
  },
  plugins: [],
};
export default config;
