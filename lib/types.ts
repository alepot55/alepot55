/** something you can open: source, package, demo, paper, book */
export interface ItemLink {
  label: string
  href: string
}

export interface Project {
  id: string
  title: string
  /** one line with a number in it, for the page metadata */
  summary: string
  /** beside the figure on the home page: what it is, and how to read the figure */
  brief: string
  /** the opening of the detail page */
  description: string
  technologies: string[]
  /** optional: a project may show only who it was made for */
  period?: string
  /** who it was made for, when it was a job: printed before the period */
  role?: string
  links?: ItemLink[]
  /** stands where the source link would be, when there is none */
  note?: string
}

export interface Experience {
  id: string
  title: string
  company: string
  period: string
  /** one line with a number in it, for the page metadata */
  summary: string
  /** beside the figure on the home page: what it is, and how to read the figure */
  brief: string
  /** the opening of the detail page */
  description: string
  links?: ItemLink[]
  /** stands where a link would be, when there is none */
  note?: string
}

export interface Education {
  id: string
  degree: string
  institution: string
  period: string
  grade: string
  summary: string
  description: string
}

export interface Achievement {
  id: string
  title: string
  organization: string
  date: string
  description: string
  links?: ItemLink[]
}
