const plugin = require("tailwindcss/plugin")

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    // replaced, not extended: these are the only colours, sizes and faces there are
    colors: {
      transparent: "transparent",
      current: "currentColor",
      paper: "var(--paper)",
      ink: "var(--ink)",
      mute: "var(--mute)",
      line: "var(--line)",
      field: "var(--field)",
      out: "var(--out)",
    },
    fontFamily: {
      sans: ["var(--font-sans)", "Arial", "sans-serif"],
      mono: ["var(--font-mono)", "ui-monospace", "Menlo", "monospace"],
    },
    fontSize: {
      data: ["0.8125rem", { lineHeight: "1.35" }],
      note: ["0.9375rem", { lineHeight: "1.45" }],
      body: ["1.0625rem", { lineHeight: "1.55" }],
      lead: ["1.3125rem", { lineHeight: "1.42", letterSpacing: "-0.006em" }],
      work: ["1.625rem", { lineHeight: "1.14", letterSpacing: "-0.018em" }],
      page: ["clamp(2.25rem, 1.4rem + 3.2vw, 4rem)", { lineHeight: "1", letterSpacing: "-0.03em" }],
    },
    extend: {
      maxWidth: { read: "38rem" },
      spacing: { bar: "3.5rem" },
    },
  },
  plugins: [
    // a laptop window, where the index has to fit beside the page. A variant and not a screen:
    // one raw screen in the theme switches off every max-* variant.
    plugin(({ addVariant }) => addVariant("short", "@media (min-width: 1024px) and (max-height: 940px)")),
  ],
}
