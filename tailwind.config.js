/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1C1F1D",
          soft: "#33372F",
        },
        paper: {
          DEFAULT: "#F6F4EE",
          dim: "#EDE9DE",
        },
        slate: {
          DEFAULT: "#5B6660",
          light: "#8B948C",
        },
        amber: {
          DEFAULT: "#E8A33D",
          dark: "#B87C22",
          bg: "#FBEBD1",
        },
        signal: {
          DEFAULT: "#C1432D",
          dark: "#8F2F1F",
          bg: "#F6DCD5",
        },
        verdant: {
          DEFAULT: "#3F6E52",
          dark: "#2C4E3A",
          bg: "#DDE8DE",
        },
        clay: {
          DEFAULT: "#A85C32",
        },
      },
      fontFamily: {
        display: ["'Fraunces'", "serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'IBM Plex Mono'", "monospace"],
      },
      borderRadius: {
        sm: "2px",
        DEFAULT: "3px",
        md: "4px",
        lg: "6px",
      },
      boxShadow: {
        ledger: "0 1px 0 0 rgba(28,31,29,0.08)",
      },
    },
  },
  plugins: [],
};
