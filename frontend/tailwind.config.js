export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { ink: "#6d28d9", moss: "#a78bfa", parchment: "#10101a" },
      boxShadow: { soft: "0 6px 20px -14px rgba(0,0,0,.65)" },
      keyframes: {
        enter: {
          "0%": { opacity: "0", transform: "translateY(-3px) scale(.98)" },
          "100%": { opacity: "1", transform: "translateY(0) scale(1)" },
        },
        fade: { "0%": { opacity: "0" }, "100%": { opacity: "1" } },
      },
      animation: {
        enter: "enter 140ms cubic-bezier(.2,.7,.2,1) both",
        fade: "fade 140ms ease-out both",
      },
    },
  },
  plugins: [],
};
