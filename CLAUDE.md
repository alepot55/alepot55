# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

| | |
| --- | --- |
| `npm run dev` | dev server, port 3000 |
| `npm test` | words, numbers, public addresses, rules and engine of the chess page. 17 seconds, no browser |
| `npm run types` | TypeScript |
| `VERCEL=1 npm run build` | static export to `out/`, at the root. Without `VERCEL` it is the build for GitHub Pages, under `/alepot55` |
| `npm run browser` | what only a browser can tell, on the build in `out/`. A part of it: `npm run browser -- pages`, `navigation`, `moves`, `plate`, `play`, `tools`, `weight` |
| `npm run check` | test, build and browser: the gate before a push. `.github/workflows/site.yml` runs the same on a pull request |
| `npm run new-work -- <id> "<name>" --in models` | starts a work: its folder, its place in the order, its figure |

- `pages`: every page at five widths. Nothing fails to load, nothing sticks out at the side, every link and anchor leads somewhere, axe finds nothing.
- `navigation`: "back" returns to the exact place. Run it after a change to `components/site/transitions.tsx` or to the height of a page.
- `moves`: one page is gone before the next is seen, and nothing changes as the move stops. Run it after a change to `app/styles/motion.css` or to a figure that is on two pages.
- `plate`: the figures of the first screen do not move by a pixel, on five real screens.
- `play`: the chess page, played as a visitor with a phone does.
- `tools`: the search by tool on the home page: the works that use a tool stay, and nothing moves.
- `weight`: what a phone downloads on each page before any scroll. `ALL=1` before it prints every page.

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
  the same places at every width. The lengths that say where are at the top of `app/styles/hero.css`.
- A pale page, white grounds for the figures, dark ink, a few greys and one colour, `out`, which always means "what came out".
- Two themes on the same names. Never write a hex in a component: `bg-ink`, `fill-out`, `text-paper` are right by day and at night.
- `.narrow` (Archivo at 82 percent width) for data; the mono for code only.
- The bar on top (tabs and an index dialog on phones) is the navigation of every page. The footer
  lists every work.
- The owner reads the site on an Android phone: look at 360 and 412 px first.
- **No invented numbers, in figures either.** If the data is missing the figure is not drawn.

## Architecture

A static export (`output: "export"`), at two addresses with the same pages:

- **https://alessandropotenza.com** is Vercel, which builds every push to `main` at the root. It is the canonical one (`lib/site.ts`).
- **https://alepot55.github.io/alepot55** is GitHub Pages, from `.github/workflows/site.yml`, under a prefix (`next.config.mjs`). It is
  printed on CVs already sent.

### A work is a folder

`app/projects/<id>/`, `app/experience/<id>/` and `app/education/<id>/` hold everything about a work:

| | |
| --- | --- |
| `facts.ts` | name, summary, brief, description, tools, links. The type is `Facts` in `lib/types.ts` |
| `text.md` | the write-up |
| `figures/` | its figures. What two works share is in `components/figures/` |
| `page.tsx` | puts them together: which figure opens the page, and the name of each figure the text asks for |

In `text.md`, `::figure name` on the line under a `##` heading puts that figure beside the section, and `::work id` puts another
work there. The build stops on a name that is not in `page.tsx`, and on a figure in `page.tsx` that the text never asks for.

`lib/works.ts` lists the works in the order of the site and says how each stands on the home page. The bar, the index, the footer,
the previous and next links and the sitemap read that list. `components/home/figures.tsx` gives each its figure on the home page.

### Where the rest is

| what | where |
| --- | --- |
| first screen: its works and words, its figures, which one is on the plate, the flight between them | `PLATES` in `components/home/hero.tsx`, `shapes.ts`, `stage.tsx`, `flight.ts` |
| the rest of the home page | `components/home/` |
| page of a work, and how its text is read | `components/work/` |
| bar, footer, transitions, theme, count of the visits | `components/site/` |
| styles, one file for each part of the site | `app/styles/`, in the order given by `app/globals.css`. Colours, times and lengths are in `theme.css` |
| prizes | `data/achievements.ts` |
| which work uses which tool | `tools` in each `facts.ts`, and `data/skills.ts` for the ones of no work. `lib/tools.ts` joins them, `components/home/tools.tsx` is the search |
| data the figures draw | `data/figures/*.json` |
| the pull requests: counts, dates, the months of an axis | `lib/patches.ts` |
| maps and long lines, as files | `public/figures/`, drawn by `scripts/figures/still.py`, once for each theme, and by `list.py` for the two maps of the first screen |
| borders and lakes of the maps | `data/figures/borders.json` and `zone-outlines.json`, fetched by `scripts/figures/borders.py` |
| the picture of the room on the first screen | `public/media/splatslam-still*.webp`, made from the clip by `scripts/figures/still_room.py` |
| which theme a page wears, and Dark Reader | `lib/theme.ts` |
| the few things read from inside Next, to look at when it is updated | `lib/next-internals.ts` |
| `/one-page/`, the site on one printed sheet, linked from the footer. Every word but the caption of its map comes from the files the other pages read | `app/one-page/`, `app/styles/one-page.css` |
| every page on paper | `app/styles/print.css` |
| who I am in one line, and how to reach me | `lib/contact.ts` |
| `/play/`, a board to play on, linked from the page of Chessboard.js | `app/play/`, `components/play/`, rules and engine in `lib/chess/engine.ts`, positions in `data/figures/chess.json` |
| the site as text for AI assistants: `/index.md` (also `/llms.txt`), `/projects/<id>.md`, `/llms-full.txt` | `scripts/markdown.mjs`, after `next build`; figures in words by `lib/in-words.ts` |
| who asks a page for `text/markdown` gets that text, on Vercel only | `vercel.json` |
| GitHub profile | `README.md` and `profile/`, both written by `scripts/profile/build.py` from the words in `scripts/profile/words.md` |
| link preview (the icon and the address, one for every page) and tab icon | `public/`, drawn by `scripts/profile/site.py` |
| tests | `tests/`, and `tests/browser/` for the ones that need a build and a browser |

**Addresses are public.** `/projects/<id>/`, `/experience/<id>/`, `/education/<id>/` and the anchors
`#projects`, `#experience`, `#education`, `#achievements`, `#skills` are printed on CVs already
sent. Never rename an id. `tests/addresses.txt` lists them, and a test fails if one is gone.

### Read by programs too

Most assistants read the HTML of a page as text: they get words, `sr-only` ones too, and lose `aria-label`, SVG and what a press shows. So
a fact that only a figure has goes in a caption or in an `sr-only` text, with the same words for a screen reader. The text files say nothing a
page does not say, and hold no instructions for who reads them.

### The pull requests refresh themselves

`.github/workflows/patches.yml` runs every Monday, and by hand from the Actions tab. `scripts/figures/upstream.py` asks GitHub and writes
`data/figures/upstream.json`, `landed.json` (the calendar of the first screen, the film of the profile) and `asked.json` (the day). If something changed,
the film and the README are drawn again, the tests and the build run, and one commit goes on `main`. If the answer is not whole, or a sentence would
become wrong, the run fails and nothing changes. After 60 days without a commit GitHub turns the schedule off: Actions, Patches, Enable workflow.

- **Never type a count or a date of the patches in a text.** `lib/patches.ts` works them out. A write-up calls a value by its name,
  `{{asOf}}`, and the value is in `values` of its `facts.ts`. The build stops on a name that is not there.
- **A sentence that says how a patch ended** ("closed without landing") is in `SAID` in `tests/patches.test.ts`. When GitHub says
  otherwise that test fails: write the sentence again, then the line of `SAID`.
- The docstring of the script says when a patch to PyTorch has landed, which GitHub does not show. `tests/patches.test.ts` runs it on a saved answer.
- By hand: `python3 scripts/figures/upstream.py`, then `python3 scripts/profile/build.py`, then `npm test`.

## Writing style

The rules for the copy are in `.claude/rules/site-writing.md`, which loads when a content, data or component
file is opened. Read it before writing any text of the site or of the README. They cover this repository
only, not papers, emails or CVs.

## Adding a work

`npm run new-work -- <id> "<name>"` writes the folder, the line in `lib/works.ts` and the one in `components/home/figures.tsx`, all of
which compile. Then:

1. The words in `facts.ts` and `text.md`.
2. The figure, drawn from data in `data/figures/`. Never from numbers typed in the component.
3. Its place: move its line in `lib/works.ts` where it belongs by weight.
4. Its address in `tests/addresses.txt`, once it is public.
