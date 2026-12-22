/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  content: [
    "./*.html",
    "./js/**/*.js"
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563eb",
        secondary: "#10b981",
        "background-light": "#f8fafc",
        "background-dark": "#0f172a",
        "surface-light": "#ffffff",
        "surface-dark": "#1e293b",
        "card-dark": "rgba(30, 41, 59, 0.75)",
        "card-light": "rgba(255, 255, 255, 0.85)"
      },
      fontFamily: {
        "serif-display": ["'DM Serif Display'", "Georgia", "serif"],
        jakarta: ["'Plus Jakarta Sans'", "sans-serif"],
        display: ["'Plus Jakarta Sans'", "'Outfit'", "'Clash Display'", "sans-serif"],
        body: ["'Plus Jakarta Sans'", "'Inter'", "'Satoshi'", "sans-serif"],
        sans: ["'Plus Jakarta Sans'", "'Inter'", "'Satoshi'", "sans-serif"],
        mono: ["'Fira Code'", "monospace"]
      },
      borderRadius: {
        DEFAULT: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.5rem",
        "2xl": "2rem",
        full: "9999px"
      }
    }
  }
};
