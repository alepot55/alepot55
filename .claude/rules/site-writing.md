---
paths:
  - "app/**/*.md"
  - "app/**/facts.ts"
  - "data/*.ts"
  - "app/**/*.tsx"
  - "components/**/*.tsx"
  - "scripts/profile/**"
  - "README.md"
---

# Writing style of the site and the GitHub profile

These rules cover this repository only, not papers, emails, CVs or cover letters.

- **Never use em dashes (—)** anywhere in content or UI copy. Use colons, commas, parentheses, or
  restructure. No emoji. No glyphs outside Latin-1.
- **Units are words**: `7.1 times`, `97 percent`, `18.0 to 1.3 milliseconds`. Identifiers are inline
  code. There is no LaTeX.
- **Write-ups carry no summary block.** The page already prints the caption.
- **Dry: what the thing does and on what it works, then stop.** The owner, on "run releases and hotfixes for a client's live
  system": "it is ridiculous, it reads like someone who tries to boast".
- **Ordinary work is not a result.** Hours taught, pages written, tests, versions, features, patches, how fast something was merged, that he
  did it alone: never in a title, a summary, a heading or the first screen. The figure draws them, and its caption says what a mark is.
- **A `##` heading says in plain words what the section shows**, in 4 to 9 words, so the headings alone read as the summary. A
  number goes in it only when it is the answer: "## Triton takes 6 to 8 times as long as CUDA", never "## Problem and prior work".
- **Budgets** (`tests/copy.test.ts` checks the first two): summary at most 13 words and 70 characters,
  with a number only when that is the result; a write-up at most 500 words, table syntax not counted; a section at most 90 words and 3 sentences.
- **No closing reflection.** If a lesson is real it goes in the section holding its evidence.
- **Three or more parallel facts sharing a schema become a table**, not a list of sentences.
- **First person for provenance only**: what I built, when, with whom, what a reviewer rejected.
- **Banned constructions**, the first six checked by the linter: promotional adjectives; a quantity word with no
  quantity; an editorial tail (", rather than X", "and that is the point"); "not X but Y"; a sentence
  whose subject is the previous sentence; a hidden verb; a sentence that stays true under another
  project's title; an epigram. The site is allowed one epigram in total.
- Numbers in content must match the numbers in `facts.ts`. If a write-up hedges a figure, the
  data hedges it too. A number that came from a synthetic or development set says so in the sentence
  that states it, never in a footnote.
- **Client work**: no client names, no internal project names, no metric that was not validated for
  publication, in text or in a figure.
