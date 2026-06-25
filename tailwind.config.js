/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      colors: {
        surface: {
          0: "#0a0a0f",
          1: "#12121a",
          2: "#1a1a26",
          3: "#222232",
          4: "#2a2a3e",
        },
        accent: {
          DEFAULT: "#6c63ff",
          dim: "#4a44cc",
          glow: "rgba(108,99,255,0.15)",
        },
        muted: "#6b7280",
        border: "#2a2a3e",
        text: {
          primary: "#f0f0ff",
          secondary: "#9494b8",
          dim: "#5a5a7a",
        },
        danger: "#ef4444",
        warn: "#f59e0b",
        success: "#22c55e",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4,0,0.6,1) infinite",
        "fade-in": "fadeIn 0.3s ease-out",
        "slide-up": "slideUp 0.3s ease-out",
        "spin-slow": "spin 2s linear infinite",
        dots: "dots 1.4s infinite ease-in-out",
      },
      keyframes: {
        fadeIn: { from: { opacity: 0 }, to: { opacity: 1 } },
        slideUp: { from: { opacity: 0, transform: "translateY(12px)" }, to: { opacity: 1, transform: "translateY(0)" } },
        dots: {
          "0%, 80%, 100%": { transform: "scale(0.6)", opacity: 0.4 },
          "40%": { transform: "scale(1)", opacity: 1 },
        },
      },
      boxShadow: {
        accent: "0 0 24px rgba(108,99,255,0.2)",
        "accent-lg": "0 0 48px rgba(108,99,255,0.25)",
      },
    },
  },
  plugins: [],
};
