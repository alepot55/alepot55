/** the same names for a large mark, which is dimmer at night than a word or a line. The green has four steps */
const AREAS = {
  ink: "var(--ink-area)",
  rest: "var(--rest-area)",
  line: "var(--line-area)",
  wall: "var(--wall)",
  out: { DEFAULT: "var(--out)", 1: "var(--out-1)", 2: "var(--out-2)", 4: "var(--out-4)" },
}

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: {
    files: ["./{app,components}/**/*.tsx", "./lib/works.ts"],
    // "!first" in a condition is not the class "first" made important, which Tailwind would write for each of its rules
    transform: { tsx: (source) => source.replace(/(?<!:)!(?=[a-z])/g, " ") },
  },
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
      rest: "var(--rest)",
      line: "var(--line)",
      field: "var(--field)",
      mat: "var(--mat)",
      out: "var(--out-text)",
    },
    // a name can be two values: an area is dimmer than a word at night, and text-paper is white on green
    textColor: ({ theme }) => ({ ...theme("colors"), paper: "var(--on, var(--paper))" }),
    backgroundColor: ({ theme }) => ({ ...theme("colors"), ...AREAS }),
    fill: ({ theme }) => ({ ...theme("colors"), ...AREAS }),
    fontFamily: {
      // the part with the accents goes first, or an accent would fall to the face that stands in for the other part
      sans: ["var(--font-sans-latin)", "var(--font-sans)", "Arial", "sans-serif"],
      mono: ["var(--font-mono-latin)", "var(--font-mono)", "ui-monospace", "Menlo", "monospace"],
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
      spacing: { bar: "var(--bar)", side: "var(--page-side)" },
      // the times of app/styles/theme.css. The numbers of Tailwind are not used
      transitionDuration: { DEFAULT: "var(--hand)", turn: "var(--turn)", go: "var(--go)" },
      transitionTimingFunction: { DEFAULT: "var(--ease)" },
    },
  },
}
