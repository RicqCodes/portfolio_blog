/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        night: { DEFAULT: "#070c17", 2: "#0e1829" },
        sea: "#0f1f33",
        paper: { DEFAULT: "#f3ecdf", 2: "#e6dcc8" },
        ink: "#0a0f1c",
        amber: { DEFAULT: "#ffb347", deep: "#b86f12" },
        port: "#ff4d3d",
        starboard: "#a6f05a",
        rust: "#c2441d",
        line: "rgba(243, 236, 223, 0.14)",
      },
      fontFamily: {
        sans: ['"Instrument Sans"', "system-ui", "sans-serif"],
        wide: ["Anybody", "sans-serif"],
        stencil: ['"Big Shoulders Stencil"', "Impact", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      borderRadius: {
        harbour: "18px",
      },
    },
  },
  plugins: [],
};
