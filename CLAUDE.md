# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Build & Development Commands

- `npm run dev` — Start dev server (port 3000)
- `npm run build` — Production build (static export to `out/`)
- `VERCEL=1 npm run build && npx serve@latest out` — Serve the production build at the root

No test framework and no ESLint are configured. Use `npx tsc --noEmit`, `python3 scripts/lint-copy.py` and
`npm run build` as the gate.

## Tech Stack

- **Next.js 14** (App Router, static export for GitHub Pages), **React 18**, TypeScript 5
- **Tailwind CSS 3** with the palette, sizes and faces replaced, and one local variant (`short:`)
- **react-markdown** with remark-gfm for the write-ups
- **Archivo** (variable, weight and width) and **Chivo Mono**, self-hosted from `app/fonts/` through
  `next/font/local`. Not `next/font/google`: a build must not depend on reaching a font server.
- **@alepot55/chessboardjs** for the playable board (types in `types/chessboardjs.d.ts`)
- Every figure is hand-written SVG or HTML. There is no chart library, no icon library, no LaTeX.

## Design system

The contract lives in `.design-system.md` at the repo root. **Read it before touching any
component.** The short version:

- Every work opens with one large figure drawn from its own data; the words are its caption.
- White, black, three greys and one colour, `out`, which always means "what came out".
- `.narrow` (Archivo at 82 percent width) for data; the mono for code only.
- The index at the left (a dialog on phones) is the only navigation, on every page.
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
| facts of each work | `data/projects.ts`, `experiences.ts`, `education.ts`, `achievements.ts`, `skills.ts` |
| write-ups | `content/projects`, `content/experiences`, `content/education` |
| figures, and the map from id to figure | `components/figures/`, `components/figures/index.tsx` |
| data the figures draw | `data/figures/*.json` |
| GitHub profile | `README.md`, drawn by `scripts/profile/build.py` into `profile/` |

`lib/entries.ts` joins the data files into one `Item` per work. `pages()` lists the works that have
a write-up, in site order; a work without a markdown file has no page and no "Read more".

**Naming quirk:** the content directory is `content/experiences/` (plural) while the route is
`app/experience/[id]/` (singular).

**Addresses are public.** `/projects/[id]/`, `/experience/[id]/`, `/education/[id]/` and the anchors
`#projects`, `#experience`, `#education`, `#achievements`, `#skills` are printed on CVs already
sent. Never rename an id.

### Data model

- `summary`: one line with a digit, used in link previews and descriptions
- `description`: the caption under the figure and the opening of the detail page
- `links?`: what a reader can open. If it exists in public, it gets a link.
- `note?`: shown where the source link would be, when there is none to give ("Private code").

### Refreshing the pull requests

`scripts/figures/upstream.py` turns a GitHub search response into `data/figures/upstream.json`.
PyTorch lands through a bot, so its landed numbers are a list in that script, each checked by hand.
The counts written in words ("21 patches", "seven in each") are in `data/projects.ts`,
`content/projects/upstream-compilers.md` and `README.md`. The
11 open titles that fill the first figure to 32 lanes are in `data/figures/tile-open.json`.

## Writing style

The rules for the copy are in `.claude/rules/site-writing.md`, which loads when a content, data or component
file is opened. Read it before writing any text of the site or of the README. They cover this repository
only, not papers, emails or CVs.

## Adding a work

1. An entry in the right `data/*.ts` file, with a digit in the summary.
2. Its id in `GROUPS` in `lib/works.ts`, where it belongs by weight.
3. A figure in `components/figures/`, registered in `index.tsx`.
4. Optionally the write-up in `content/`, which gives it a page.
