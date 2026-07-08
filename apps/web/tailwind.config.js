/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#1C3A2B", mid: "#2D5A3D" },
        moss: "#4A7C59",
        sage: "#8DB89A",
        cream: "#F4EFE6",
        amber: "#D4A843",
        rose: "#C2697A",
        navy: "#1E3A5F",
      },
      fontFamily: {
        voice: ["Georgia", "serif"],
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
};
