/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#effaf4", 100: "#d8f3e2", 500: "#15945d",
          600: "#0f7a4b", 700: "#0d603e", 900: "#103c2c"
        }
      },
      boxShadow: { soft: "0 12px 36px rgba(17, 39, 29, .08)" }
    }
  },
  plugins: []
};