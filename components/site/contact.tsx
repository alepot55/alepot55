import { CONTACT } from "@/lib/contact"

export function Contact({ className = "" }: { className?: string }) {
  return (
    <ul role="list" className={`flex ${className}`}>
      {CONTACT.map((c) => (
        <li key={c.href}>
          <a
            href={c.href}
            {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="link inline-block py-3"
          >
            {c.label}
          </a>
        </li>
      ))}
    </ul>
  )
}
