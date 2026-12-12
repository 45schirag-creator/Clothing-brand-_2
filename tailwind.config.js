/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        studio: "var(--studio-bg, #F4F4F2)",
        ink: "var(--ink-primary, #111111)",
        muted: "var(--ink-secondary, #6B7280)",
        accent: "var(--accent-color, #4ADE00)",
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
