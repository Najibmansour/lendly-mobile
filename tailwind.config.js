const { hairlineWidth } = require("nativewind/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: "class",
  presets: [require("nativewind/preset")],
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
    "./src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      fontSize: {
        xs: ["0.875rem", { lineHeight: "1.125rem" }],
        sm: ["1rem", { lineHeight: "1.375rem" }],
        base: ["1.125rem", { lineHeight: "1.625rem" }],
        lg: ["1.25rem", { lineHeight: "1.875rem" }],
        xl: ["1.375rem", { lineHeight: "1.875rem" }],
        "2xl": ["1.625rem", { lineHeight: "2.125rem" }],
        "3xl": ["2rem", { lineHeight: "2.375rem" }],
        "4xl": ["2.375rem", { lineHeight: "2.625rem" }],
        "5xl": ["3.25rem", { lineHeight: "1" }],
        "6xl": ["4rem", { lineHeight: "1" }],
        "7xl": ["4.75rem", { lineHeight: "1" }],
        "8xl": ["6.25rem", { lineHeight: "1" }],
        "9xl": ["8.5rem", { lineHeight: "1" }],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Notion-inspired colors
        notion: {
          purple: "hsl(var(--notion-purple))",
          "purple-active": "hsl(var(--notion-purple-active))",
          "warm-white": "hsl(var(--notion-warm-white))",
          "warm-gray-500": "hsl(var(--notion-warm-gray-500))",
          "warm-gray-300": "hsl(var(--notion-warm-gray-300))",
          "deep-navy": "hsl(var(--notion-deep-navy))",
          teal: "hsl(var(--notion-teal))",
          green: "hsl(var(--notion-green))",
          orange: "hsl(var(--notion-orange))",
          pink: "hsl(var(--notion-pink))",
          brown: "hsl(var(--notion-brown))",
          "badge-bg": "hsl(var(--notion-badge-bg))",
          "badge-text": "hsl(var(--notion-badge-text))",
        },
      },
      borderWidth: {
        hairline: hairlineWidth(),
      },
      boxShadow: {
        card: "var(--shadow-card)",
        deep: "var(--shadow-deep)",
      },
      borderRadius: {
        notion: "0.75rem", // 12px for cards
      },
    },
  },
  plugins: [],
};
