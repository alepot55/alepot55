import type { ReactNode } from "react"

/** One part of the home page: a rule, its name, and what is in it. */
export function Section({ id, label, contents, children }: { id: string; label: string; contents?: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-label`} className="mt-20 border-t md:mt-24 border-ink pt-4 lg:mt-32 lg:pt-5">
      <header className="grid-12 items-baseline gap-y-1">
        <h2 id={`${id}-label`} className="text-section lg:col-span-4">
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
      <div className="mt-6 md:mt-10 lg:mt-14">{children}</div>
    </section>
  )
}
