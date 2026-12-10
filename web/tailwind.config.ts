import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: {
          50: "#FFFDFB",
          100: "#FFF9F5",
          200: "#FDF2EB",
          300: "#F7E5DA",
        },
        blush: {
          50: "#FFF5F8",
          100: "#FCE8EE",
          200: "#F8D7E0",
          300: "#F3B8C8",
          400: "#E89AB0",
          500: "#C96B84",
          600: "#8B3A52",
        },
        lavender: {
          50: "#F9F6FE",
          100: "#F2ECFA",
          200: "#E2D4F4",
          300: "#CEB5EC",
          400: "#A581D6",
        },
        rosegold: {
          100: "#F8EBE8",
          200: "#EED5CF",
          300: "#E3B2A6",
          400: "#C88A78",
          500: "#B76E79",
          600: "#94505B",
        },
        ink: {
          DEFAULT: "#2E2226",
          secondary: "#635057",
          muted: "#96838A",
        },
      },
      fontFamily: {
        serif: ["var(--font-cormorant)", "Georgia", "serif"],
        sans: ["var(--font-jakarta)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 10px 30px -10px rgba(139, 58, 82, 0.12)",
        card: "0 4px 20px -2px rgba(46, 34, 38, 0.06)",
        glow: "0 12px 32px -8px rgba(183, 110, 121, 0.28)",
      },
      keyframes: {
        floatSlow: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-6px)" },
        },
        fadeInUp: {
          "0%": { opacity: "0", transform: "translateY(14px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        floatSlow: "floatSlow 5s ease-in-out infinite",
        fadeInUp: "fadeInUp 0.5s ease-out forwards",
      },
    },
  },
  plugins: [],
};

export default config;
