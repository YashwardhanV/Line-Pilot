/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Text and surfaces.
        ink: "#111827",
        muted: "#545A6E",
        canvas: "#F3F4FA",
        line: "#E2E4EF",
        "line-soft": "#EEF0F6",
        // The dark sidebar and the "now serving" boards.
        night: "#141627",
        "night-raised": "#23264A",
        "night-muted": "#A9AEC4",
        // Product accent, plus aqua for accents that sit on the dark surfaces.
        violet: "#5B4FE8",
        "violet-deep": "#4F43D9",
        aqua: "#A7F3E3",
      },
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["Space Grotesk", "Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
