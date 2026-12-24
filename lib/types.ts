/** something you can open: source, package, demo, paper, book */
export interface ItemLink {
  label: string
  href: string
}

/** the folder of `app/` a work is in, and so the first part of its address. The addresses are on CVs: a work never moves */
export type Kind = "projects" | "experience" | "education"

/** What there is to say of a work, in `facts.ts` in its folder. Its page, the home page and the lists read it from there. */
export interface Facts {
  kind: Kind
  /** the name of its folder, the end of its address and its anchor on the home page */
  id: string
  /** its name in the index and in the footer */
  label: string
  title: string
  /** under the title: whose it is, or when */
  meta: string
  /** one line that says what it is: under the title of its page, in link previews, and on the home page where there is one line for each */
  summary: string
  /** beside the figure on the home page: what it is, and how to read the figure. Without one, the description */
  brief?: string
  /** the opening of its page */
  description: string
  tools?: string[]
  links?: ItemLink[]
  /** stands where the source link would be, when there is none */
  note?: string
  /** what changes by itself, by the name the write-up calls it with: {{asOf}} */
  values?: Record<string, string>
}

export interface Work extends Facts {
  href: string
}

export interface Achievement {
  id: string
  title: string
  organization: string
  date: string
  description: string
  links?: ItemLink[]
}
