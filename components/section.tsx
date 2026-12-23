import type { ReactNode } from "react"

/**
 * One part of the home page: a rule, its name, and what is in it. The one that `follows` the list keeps close to it: the
 * list has just named its works, and the first of them is as wide as the page.
 */
export function Section({ id, label, contents, follows, children }: { id: string; label: string; contents?: { id: string; label: string }[]; follows?: boolean; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className={`border-t border-ink pt-4 lg:pt-5 ${follows ? "mt-10 lg:mt-12" : "mt-20 md:mt-24 lg:mt-28"}`}>
      <header className="grid-12 items-baseline gap-y-1">
        <h2 id={`${id}-label`} className={`text-section ${contents ? "lg:col-span-4" : "lg:col-span-12"}`}>
          {label}
        </h2>
        {contents && (
          <ul role="list" className="narrow hidden flex-wrap md:flex gap-x-5 text-note lg:col-span-8">
            {contents.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="link inline-block py-2.5">
                  {c.label}
                </a>
              </li>
            ))}
          </ul>
        )}
      </header>
      <div className={follows ? "mt-6 lg:mt-8" : "mt-6 md:mt-8"}>{children}</div>
    </section>
  )
}
