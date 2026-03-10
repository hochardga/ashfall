import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: "var(--color-ink)",
        ember: "var(--color-ember)",
        brass: "var(--color-brass)",
        mist: "var(--color-mist)",
        veil: "var(--color-veil)",
        panel: "var(--color-panel)",
        panelStrong: "var(--color-panel-strong)",
        border: "var(--color-border)",
        success: "var(--color-success)",
        warning: "var(--color-warning)"
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"]
      },
      boxShadow: {
        dossier: "0 18px 60px rgba(10, 10, 10, 0.28)"
      },
      backgroundImage: {
        "case-grid":
          "radial-gradient(circle at top, rgba(214, 180, 122, 0.12), transparent 42%), linear-gradient(180deg, rgba(255,255,255,0.03), rgba(0,0,0,0.08))"
      }
    }
  },
  plugins: []
};

export default config;
