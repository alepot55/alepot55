# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

- `npm run dev` — Start dev server (port 3000)
- `npm run build` — Production build (static export to `out/`)
- `VERCEL=1 npm run build && npx serve@latest out` — Serve the production build at the root

No test framework and no ESLint are configured. Use `npx tsc --noEmit`, `python3 scripts/lint-copy.py` and
`npm run build` as the gate. After a change to `components/transitions.tsx` or to the height of a page, also
`scripts/check-navigation.js`: it needs Playwright and four minutes, and checks that "back" returns to the exact place.
After a change to `lib/chess/`, `components/play/` or `data/figures/chess.json`, also `scripts/check-play.mjs`: alone it
checks the rules and the engine, and with the address of a build it plays there like a visitor with a phone.

## Tech Stack

- **Next.js 14** (App Router, static export for GitHub Pages), **React 18**, TypeScript 5
- **Tailwind CSS 3** with the palette, sizes and faces replaced
- **react-markdown** with remark-gfm for the write-ups
- **Archivo** (variable, weight and width) and **Chivo Mono**, self-hosted from `app/fonts/` through
  `next/font/local`, cut to what the site uses by `scripts/fonts.py`. Not `next/font/google`: a build must not depend on reaching a font server.
- **@alepot55/chessboardjs** for the playable board (types in `types/chessboardjs.d.ts`)
- Every figure is hand-written SVG or HTML. There is no chart library, no icon library, no LaTeX.

## Design system

The contract lives in `.design-system.md` at the repo root. **Read it before touching any
component.** The short version:

- Every work is its name, one large figure drawn from its own data, and what the figure shows.
- One 12-column grid on every page: words in columns 1 to 4, figures in 5 to 12.
- The first screen is a person at the left and a plate at the right: the surname, the figures and the row in force meet the frame in
  the same places at every width. The lengths that say where are at the top of its rules in `app/globals.css`.
- White, black, a few greys and one colour, `out`, which always means "what came out".
- Two themes on the same names. Never write a hex in a component: `bg-ink`, `fill-out`, `text-paper` are right by day and at night.
- `.narrow` (Archivo at 82 percent width) for data; the mono for code only.
- The bar on top (tabs and an index dialog on phones) is the navigation of every page. The footer
  lists every work.
- The owner reads the site on an Android phone: look at 360 and 412 px first.
- **No invented numbers, in figures either.** If the data is missing the figure is not drawn.

## Architecture

Fully static export (`output: "export"` in next.config.mjs):
- `basePath` and `assetPrefix` are `/alepot55` only on GitHub Pages: production builds that set
  `VERCEL` (preview deployments) and local dev serve from the root
- `trailingSlash: true`, `images.unoptimized: true`
- Deployed via GitHub Actions (`.github/workflows/nextjs.yml`) to GitHub Pages on a push to `main`

### Where things are

| what | where |
| --- | --- |
| order of the site, sections, layout of each work | `lib/works.ts` |
| first screen: its works and words, its figures, which one is on the plate, the flight between them, where it all stands | `PLATES` in `components/hero.tsx`, `lib/list-figures.ts`, `components/stage.tsx`, `lib/flight.ts`, "the first screen" in `app/globals.css` |
| facts of each work | `data/projects.ts`, `experiences.ts`, `education.ts`, `achievements.ts`, `skills.ts` |
| write-ups | `content/projects`, `content/experiences`, `content/education` |
| figures, and the map from id to figure | `components/figures/`, `index.tsx` for the works, `openings.tsx` for the ones larger on their own page, `sections.tsx` for the write-ups |
| data the figures draw | `data/figures/*.json` |
| maps and long lines, as files | `public/figures/`, drawn by `scripts/figures/still.py`, once for each theme |
| colours of the two themes | `.day` and `.night` in `app/globals.css` |
| which theme a page wears, and Dark Reader | `lib/theme.ts` |
| `/play/`, a board to play on, linked from the page of Chessboard.js | `app/play/`, `components/play/`, rules and engine in `lib/chess/engine.ts`, positions in `data/figures/chess.json` |
| GitHub profile | `README.md` and `profile/`, both written by `scripts/profile/build.py` from the words in `scripts/profile/words.md` |
| link previews (one with words only, for BCG X) and tab icon | `public/`, drawn by `scripts/profile/site.py` |

`lib/entries.ts` joins the data files into one `Item` per work. `pages()` lists the works that have
a write-up, in site order; a work without a markdown file has no page and no "Read more".

In a write-up, `::figure name` on the line under a `##` heading puts that figure beside the section, and
`::work id` puts another work there. A name that does not exist stops the build.

**Naming quirk:** the content directory is `content/experiences/` (plural) while the route is
`app/experience/[id]/` (singular).

**Addresses are public.** `/projects/[id]/`, `/experience/[id]/`, `/education/[id]/` and the anchors
`#projects`, `#experience`, `#education`, `#achievements`, `#skills` are printed on CVs already
sent. Never rename an id.

### Data model

- `summary`: one line with a digit, used in link previews and descriptions
- `brief`: the words beside the figure on the home page, at most 58 words, checked by the linter
- `description`: the opening of the detail page
- `links?`: what a reader can open. If it exists in public, it gets a link.
- `note?`: shown where the source link would be, when there is none to give ("Private code").

### Refreshing the pull requests

`scripts/figures/upstream.py` turns a GitHub search response into `data/figures/upstream.json`.
PyTorch lands through a bot, so its landed numbers are a list in that script, each checked by hand.
The counts written in words ("21 patches", "seven in each") are in `data/projects.ts`,
`content/projects/upstream-compilers.md`, `scripts/profile/words.md` and `SCENES` in `scripts/profile/build.py`. The
11 open titles that fill the tile of the automata page to 32 lanes are in `data/figures/tile-open.json`.
The calendar of the patches on the first screen draws `data/figures/landed.json`, which the same script writes: the
project, the number, the day opened and the day landed of each.

## Writing style

The rules for the copy are in `.claude/rules/site-writing.md`, which loads when a content, data or component
file is opened. Read it before writing any text of the site or of the README. They cover this repository
only, not papers, emails or CVs.

## Adding a work

1. An entry in the right `data/*.ts` file, with a digit in the summary and a `brief`.
2. Its id in `GROUPS` in `lib/works.ts`, where it belongs by weight.
3. A figure in `components/figures/`, registered in `index.tsx`.
4. Optionally the write-up in `content/`, which gives it a page.
