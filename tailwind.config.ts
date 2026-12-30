import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{js,ts,jsx,tsx,mdx}", "./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-body)"],
        serif: ["var(--font-editorial)"],
      },
      colors: {
        background: "var(--color-canvas)",
        foreground: "var(--color-text)",
        link: "var(--color-link)",
        muted: { foreground: "var(--color-text-muted)" },
        ring: "hsl(var(--ring))",
      },
      spacing: Object.fromEntries([1, 2, 3, 4, 5, 6, 7, 8, 12, 18].map(n => [n, `var(--space-${n})`])),
      maxWidth: { "3xl": "var(--content-profile)" },
      fontSize: {
        sm: "var(--text-sm)", base: "var(--text-body)",
        xl: ["var(--text-heading)", "var(--leading-heading)"],
      },
    },
  },
};
export default config;
