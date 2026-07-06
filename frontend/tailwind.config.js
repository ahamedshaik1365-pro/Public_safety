export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        ink: "#101318",
        saffron: "#ff9f1c",
        signal: "#00a7a7",
        danger: "#e5484d",
      },
      boxShadow: {
        soft: "0 18px 60px rgba(16, 19, 24, 0.14)",
      },
    },
  },
  plugins: [],
};
