/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  // after a tap a finger leaves no hover behind
  future: { hoverOnlyWhenSupported: true },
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
      section: ["clamp(1.875rem, 1.5rem + 1.6vw, 2.75rem)", { lineHeight: "1.08", letterSpacing: "-0.026em" }],
      page: ["clamp(2.125rem, 1.4rem + 2.9vw, 3.75rem)", { lineHeight: "1.02", letterSpacing: "-0.032em" }],
    },
    extend: {
      maxWidth: { read: "38rem" },
      spacing: { bar: "3.5rem" },
    },
  },
}
