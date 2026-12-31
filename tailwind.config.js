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
        sans: ["var(--font-jakarta)", "sans-serif"],
        heading: ["var(--font-nunito)", "sans-serif"],
        display: ["var(--font-nunito)", "sans-serif"],
      },
      boxShadow: {
        gold: "0 6px 0 #8f6600, 0 16px 28px rgba(0, 0, 0, 0.36), inset 0 2px 0 rgba(255, 255, 255, 0.75)",
        aurora: "0 30px 80px -30px rgba(91, 108, 255, 0.45)",
        clay: "0 8px 0 #02060e, 0 24px 44px rgba(0, 0, 0, 0.38), inset 2px 2px 0 rgba(255, 255, 255, 0.09), inset -4px -5px 12px rgba(0, 0, 0, 0.35)",
        "clay-sm": "0 5px 0 #02060e, 0 14px 24px rgba(0, 0, 0, 0.3), inset 2px 2px 0 rgba(255, 255, 255, 0.1), inset -3px -3px 8px rgba(0, 0, 0, 0.32)",
        insetClay: "inset 3px 4px 9px rgba(0, 0, 0, 0.46), inset -2px -2px 5px rgba(255, 255, 255, 0.06)",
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
