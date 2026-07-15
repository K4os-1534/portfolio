import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#000000",
        secondary: "#CB2957",
        tertiary: "#DDDDDD",
        quaternary: "#EEEEEE",
        surface: "#0d0d0d",
        "surface-2": "#1a1a1a",
        "secondary-subtle": "rgba(203, 41, 87, 0.12)",
        "secondary-border": "rgba(203, 41, 87, 0.25)",
        "tertiary-muted": "rgba(221, 221, 221, 0.4)",
      },
      fontFamily: {
        mono: ["var(--font-jetbrains-mono)", "Fira Code", "IBM Plex Mono", "monospace"],
        sans: ["var(--font-inter)", "var(--font-dm-sans)", "system-ui", "sans-serif"],
      },
      animation: {
        "pulse-dot": "pulse-dot 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "fade-in": "fade-in 0.5s ease forwards",
        "slide-up": "slide-up 0.4s ease forwards",
        "glow-pulse": "glow-pulse 3s ease-in-out infinite",
        "scan-line": "scan-line 4s linear infinite",
        "blink": "blink 1s step-end infinite",
        "type": "type 3.5s steps(40, end) forwards",
      },
      keyframes: {
        "pulse-dot": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.3" },
        },
        "fade-in": {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        "slide-up": {
          from: { opacity: "0", transform: "translateY(16px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        "glow-pulse": {
          "0%, 100%": { boxShadow: "0 0 8px rgba(203, 41, 87, 0.2)" },
          "50%": { boxShadow: "0 0 24px rgba(203, 41, 87, 0.5)" },
        },
        "scan-line": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100vh)" },
        },
        "blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
        "type": {
          from: { width: "0" },
          to: { width: "100%" },
        },
      },
      backgroundImage: {
        "grid-pattern": "radial-gradient(rgba(203, 41, 87, 0.08) 1px, transparent 1px)",
      },
      backgroundSize: {
        "grid": "32px 32px",
      },
      typography: {
        DEFAULT: {
          css: {
            color: "#DDDDDD",
            "h1, h2, h3, h4": { color: "#EEEEEE" },
            a: { color: "#CB2957" },
            strong: { color: "#EEEEEE" },
            code: {
              color: "#CB2957",
              fontFamily: "var(--font-jetbrains-mono), monospace",
              backgroundColor: "rgba(203, 41, 87, 0.1)",
              padding: "0.1em 0.3em",
              borderRadius: "3px",
            },
            "code::before": { content: '""' },
            "code::after": { content: '""' },
            blockquote: {
              borderLeftColor: "#CB2957",
              color: "#DDDDDD",
            },
            hr: { borderColor: "#1a1a1a" },
            pre: {
              backgroundColor: "#0d0d0d",
              border: "1px solid #1a1a1a",
            },
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
