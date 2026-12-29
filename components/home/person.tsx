import { AUTHOR, CONTACT, EMPLOYER, TITLE } from "@/lib/contact"
import { siteUrl } from "@/lib/site"

/** Who the page is about, for a search engine: what is written on it, in the words of schema.org. */
const PERSON = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  mainEntity: {
    "@type": "Person",
    name: "Alessandro Potenza",
    url: `${siteUrl}/`,
    jobTitle: TITLE,
    worksFor: { "@type": "Organization", name: EMPLOYER },
    alumniOf: ["Politecnico di Milano", "Sapienza University of Rome"].map((name) => ({ "@type": "CollegeOrUniversity", name })),
    sameAs: [...CONTACT.filter((c) => c.href.startsWith("https:")).map((c) => c.href), ...AUTHOR],
  },
}

export const Person = () => <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(PERSON) }} />
