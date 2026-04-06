import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        aionex: {
          bg: "#090B12",
          panel: "#111622",
          border: "#273049",
          neon: "#37E7D7",
          violet: "#846AFF",
          text: "#D7DDF0",
          muted: "#92A0C4"
        }
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      boxShadow: {
        neon: "0 0 22px rgba(55, 231, 215, 0.18)"
      }
    }
  },
  plugins: []
};

export default config;
