/** The person, for the first screen and for the page to print. The role is cut where a narrow column may break it. */
export const ROLE = ["Forward Deployed", "AI Engineer,", "BCG X, Milan"]
/** the same in two, for a search engine */
export const [TITLE, EMPLOYER] = ROLE.join(" ").split(", ")
export const JOB = "AI agents and machine learning systems for clients."

export const CONTACT = [
  { label: "Email", href: "mailto:ap.alessandro.potenza@gmail.com" },
  { label: "GitHub", href: "https://github.com/alepot55" },
  { label: "LinkedIn", href: "https://linkedin.com/in/alepot55" },
]

/** The same person where papers are listed: no link on a page, only for a search engine, which finds others with the same name. */
export const AUTHOR = ["https://scholar.google.com/citations?user=lRMHbRgAAAAJ", "https://orcid.org/0009-0004-6106-139X"]
