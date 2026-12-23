/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        policeBlue: "#003366",
        policeGold: "#FFD700",
        policeGreen: "#28a745",
        policeRed: "#dc3545",
        ink: {
          950: "#050b16",
          900: "#080e19",
          800: "#0d141f",
          700: "#151c27",
          600: "#19202c",
        },
        aurora: {
          gold: "#f6c453",
          amber: "#ffdf9f",
          cobalt: "#0040cb",
          indigo: "#5b6cff",
          mint: "#7dffc4",
        },
      },
      fontFamily: {
        sans: ["var(--font-jakarta)", "var(--font-inter)", "sans-serif"],
        heading: ["var(--font-playfair)", "var(--font-poppins)", "serif"],
        display: ["var(--font-playfair)", "Georgia", "serif"],
      },
      boxShadow: {
        gold: "0 18px 50px -18px rgba(246, 196, 83, 0.55)",
        aurora: "0 30px 80px -30px rgba(91, 108, 255, 0.45)",
      },
      keyframes: {
        auroraFloat: {
          "0%, 100%": { transform: "translate3d(0, 0, 0) scale(1)" },
          "50%": { transform: "translate3d(0, -24px, 0) scale(1.06)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "0% 50%" },
          "50%": { backgroundPosition: "100% 50%" },
          "100%": { backgroundPosition: "0% 50%" },
        },
      },
      animation: {
        aurora: "auroraFloat 14s ease-in-out infinite",
        shimmer: "shimmer 8s ease infinite",
      },
    },
  },
  plugins: [],
};
