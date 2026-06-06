/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eef4ff", 100: "#dbe7ff", 200: "#bdd1ff", 300: "#90b0ff",
          400: "#5b84fb", 500: "#3a5ef0", 600: "#2442d6", 700: "#1e35ad",
          800: "#1f3089", 900: "#1f2e6e",
        },
        accent: { 500: "#ff3b3b", 600: "#e21f1f" },
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "Avenir", "Helvetica", "Arial", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(16,24,40,.06), 0 8px 24px -12px rgba(16,24,40,.18)",
        lift: "0 12px 40px -12px rgba(36,66,214,.35)",
      },
      keyframes: {
        "slide-in": { from: { transform: "translateX(100%)" }, to: { transform: "translateX(0)" } },
        "fade-in": { from: { opacity: "0" }, to: { opacity: "1" } },
        "pop": { "0%": { transform: "scale(.96)", opacity: "0" }, "100%": { transform: "scale(1)", opacity: "1" } },
      },
      animation: {
        "slide-in": "slide-in .28s cubic-bezier(.22,1,.36,1)",
        "fade-in": "fade-in .2s ease-out",
        "pop": "pop .22s cubic-bezier(.22,1,.36,1)",
      },
    },
  },
  plugins: [],
};
