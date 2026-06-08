import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    // constants.ts holds difficulty color classes (bg-mudah, text-rumit-fg, …)
    // as strings; without scanning lib, Tailwind's JIT drops those utilities.
    "./src/lib/**/*.{js,ts,jsx,tsx}",
  ],
  // Safety net: these are built from data, so guarantee they're always emitted.
  safelist: [
    "bg-mudah",
    "bg-sedang",
    "bg-sulit",
    "bg-rumit",
    "text-mudah-fg",
    "text-sedang-fg",
    "text-sulit-fg",
    "text-rumit-fg",
  ],
  theme: {
    extend: {
      colors: {
        // Difficulty palette (Connections-inspired)
        mudah: {
          DEFAULT: "#f2c84b", // yellow — difficulty 1
          fg: "#3a2f00",
        },
        sedang: {
          DEFAULT: "#8fc04e", // green — difficulty 2
          fg: "#10300a",
        },
        sulit: {
          DEFAULT: "#6aa3e0", // blue — difficulty 3
          fg: "#06203f",
        },
        rumit: {
          DEFAULT: "#b07ad1", // purple — difficulty 4
          fg: "#2c0a3d",
        },
        // Accent (theme-aware via CSS vars)
        brand: "var(--brand)",
        "brand-strong": "var(--brand-strong)",
        "brand-ink": "var(--brand-ink)",
      },
      fontFamily: {
        // Clean, modern geometric-ish sans.
        sans: [
          "ui-sans-serif",
          "system-ui",
          "-apple-system",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Arial",
          "sans-serif",
        ],
      },
      boxShadow: {
        tile: "var(--shadow)",
        press: "var(--shadow-press)",
      },
      keyframes: {
        shake: {
          "0%, 100%": { transform: "translateX(0)" },
          "20%": { transform: "translateX(-6px)" },
          "40%": { transform: "translateX(6px)" },
          "60%": { transform: "translateX(-4px)" },
          "80%": { transform: "translateX(4px)" },
        },
        pop: {
          "0%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.08)" },
          "100%": { transform: "scale(1)" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        shake: "shake 0.4s ease-in-out",
        pop: "pop 0.25s ease-in-out",
        "fade-in": "fade-in 0.25s ease-out",
      },
    },
  },
  plugins: [],
};

export default config;
