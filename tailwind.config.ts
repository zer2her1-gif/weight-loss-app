import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-body)", "ui-sans-serif", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#effaf4",
          100: "#d9f2e3",
          200: "#b6e5cb",
          300: "#86d1ab",
          400: "#4fb687",
          500: "#2c9b6c",
          600: "#1e7d56",
          700: "#196447",
          800: "#17503b",
          900: "#144232",
          950: "#09251c",
        },
        ink: {
          50: "#f6f7f7",
          100: "#e3e6e5",
          200: "#c7cdcb",
          300: "#a2aaa7",
          400: "#7c8683",
          500: "#626b68",
          600: "#4d5452",
          700: "#404644",
          800: "#363b39",
          900: "#1e2321",
          950: "#0c100f",
        },
      },
      borderRadius: {
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        soft: "0 1px 2px rgba(12, 16, 15, 0.04), 0 8px 24px -12px rgba(12, 16, 15, 0.12)",
        lift: "0 2px 4px rgba(12, 16, 15, 0.04), 0 18px 40px -16px rgba(12, 16, 15, 0.18)",
        glow: "0 0 0 1px rgba(44, 155, 108, 0.15), 0 12px 32px -12px rgba(44, 155, 108, 0.45)",
      },
      keyframes: {
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.55" },
        },
      },
      animation: {
        "fade-up": "fade-up 0.5s cubic-bezier(0.16, 1, 0.3, 1) both",
        shimmer: "shimmer 1.6s infinite",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
