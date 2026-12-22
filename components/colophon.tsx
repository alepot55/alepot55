import { CONTACT } from "@/lib/contact"

/** The end of every page: how to write to me. */
export function Colophon() {
  const [email, ...rest] = CONTACT
  const address = email.href.replace("mailto:", "")
  return (
    <footer className="mt-[7rem] lg:mt-[10rem]">
      <p className="text-[clamp(1.125rem,0.6rem+2.4vw,2.25rem)] font-medium leading-tight tracking-[-0.02em]">
        <a href={email.href} className="link inline-block py-2 [text-decoration-thickness:2px] hover:text-out">
          {address}
        </a>
      </p>
      <ul role="list" className="mt-2 flex gap-x-6 text-note">
        {rest.map((c) => (
          <li key={c.href}>
            <a href={c.href} target="_blank" rel="noopener noreferrer" className="link inline-block py-2.5">
              {c.label}
            </a>
          </li>
        ))}
      </ul>
    </footer>
  )
}
