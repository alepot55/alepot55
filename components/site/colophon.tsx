import Link from "next/link"
import { CONTACT } from "@/lib/contact"
import { INDEX } from "@/lib/works"

/** The end of every page: how to write to me, and every work by name. */
export function Colophon() {
  const [email, ...rest] = CONTACT
  return (
    <footer className="mt-16 border-t border-ink pb-12 pt-6 md:mt-28">
      <div className="lg:flex lg:items-baseline lg:justify-between">
        <p className="text-[clamp(1.125rem,0.6rem+2.6vw,2.75rem)] font-semibold leading-tight tracking-[-0.025em]">
          <a href={email.href} className="link inline-block py-2.5 [overflow-wrap:anywhere] [text-decoration-thickness:2px] hover:text-out">
            {email.href.replace("mailto:", "")}
          </a>
        </p>
        <ul role="list" className="mt-1 flex gap-x-6">
          {rest.map((c) => (
            <li key={c.href}>
              <a href={c.href} target="_blank" rel="noopener noreferrer" className="link inline-block py-2.5">
                {c.label}
              </a>
            </li>
          ))}
          <li>
            <Link prefetch={false} href="/one-page/" className="link inline-block py-2.5 print:hidden">
              One page to print
            </Link>
          </li>
        </ul>
      </div>
      <a href="#index" className="link mt-5 inline-block py-2.5 md:hidden print:hidden">
        All {INDEX.flatMap((g) => g.entries).length} works by name
      </a>
      {/* on a phone it opens as the target of that link, which works without scripts too */}
      <nav id="index" aria-label="All works" className="works mt-10 grid print:hidden grid-cols-2 gap-x-6 gap-y-8 text-note md:grid-cols-3 md:gap-x-10 lg:grid-cols-5">
        {INDEX.map((g) => (
          <div key={g.id}>
            <p className="font-semibold">{g.label}</p>
            <ul role="list" className="narrow mt-2">
              {g.entries.map((e) => (
                <li key={e.id}>
                  <Link prefetch={false} href={e.href} className="block py-[0.8125rem] leading-tight hover:text-out lg:py-1">
                    {e.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
    </footer>
  )
}
