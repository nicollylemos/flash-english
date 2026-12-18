import type { Config } from "tailwindcss";

/** Cada cor aponta para uma variável CSS; o modo escuro só troca os valores (ver globals.css). */
const v = (name: string) => `rgb(var(--${name}) / <alpha-value>)`;
const scale = (name: string, shades: number[]) => Object.fromEntries(shades.map((s) => [s, v(`${name}-${s}`)]));

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-montserrat)", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "var(--font-montserrat)", "system-ui", "sans-serif"],
      },
      colors: {
        page: v("page"),
        ink: v("ink"),
        muted: v("muted"),
        line: v("line"),
        accent: "#2563EB",
        white: v("white"),
        slate: scale("slate", [50, 100, 300, 400, 500, 600, 700, 800, 900]),
        emerald: scale("emerald", [50, 200, 400, 600, 700, 800]),
        red: scale("red", [50, 200, 300, 500, 600, 700, 800]),
        amber: scale("amber", [50, 100, 200, 600, 700]),
        sky: scale("sky", [50, 700]),
      },
      boxShadow: {
        card: "0 1px 2px rgb(var(--shadow) / 0.04), 0 8px 24px rgb(var(--shadow) / 0.06)",
      },
    },
  },
  plugins: [],
};

export default config;
