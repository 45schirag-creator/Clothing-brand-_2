/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: "rgb(var(--studio-rgb, 244 244 242) / <alpha-value>)",
        ink: "rgb(var(--ink-rgb, 17 17 17) / <alpha-value>)",
        muted: "rgb(var(--muted-rgb, 107 114 128) / <alpha-value>)",
        accent: "rgb(var(--accent-rgb, 74 222 0) / <alpha-value>)",
        hairline: "#E5E5E0",
      },
      fontFamily: {
        display: ["'Syne'", "'Space Grotesk'", "sans-serif"],
        sans: ["'Inter'", "system-ui", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
}
