"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { CONTACT } from "@/lib/contact"
import type { IndexGroup } from "@/lib/works"

/** The works in view: one, or the two that share a row. */
function useCurrent(ids: string[], home: boolean, pathname: string): string[] {
  const [current, setCurrent] = useState<string[]>([])

  useEffect(() => {
    if (!home) {
      setCurrent(pathname.split("/").filter(Boolean).slice(-1))
      return
    }
    // the last row whose top has crossed the upper third of the window
    let frame = 0
    const read = () => {
      frame = 0
      const edge = window.innerHeight / 3
      let row = -Infinity
      let found: string[] = []
      for (const id of ids) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top === undefined || top > edge) continue
        found = Math.abs(top - row) < 1 ? [...found, id] : [id]
        row = top
      }
      setCurrent((was) => (was.join() === found.join() ? was : found))
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(read)
    }
    read()
    window.addEventListener("scroll", onScroll, { passive: true })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", onScroll)
    }
  }, [home, ids, pathname])

  return current
}

function Entries({
  groups,
  home,
  current,
  onPick,
  roomy,
}: {
  groups: IndexGroup[]
  home: boolean
  current: string[]
  onPick?: () => void
  roomy?: boolean
}) {
  return (
    <ul role="list" className={roomy ? "space-y-7" : "space-y-4 short:space-y-2.5"}>
      {groups.map((group) => (
        <li key={group.label}>
          <p className={`narrow text-mute ${roomy ? "text-note" : "text-data"}`}>{group.label}</p>
          <ul role="list" className={roomy ? "mt-1" : ""}>
            {group.entries.map((entry) => {
              const active = current.includes(entry.id)
              const href = home ? `#${entry.id}` : entry.href ?? `/#${entry.id}`
              const className = `narrow relative block hover:text-out ${
                roomy ? "py-2.5 text-lead leading-tight" : "py-[0.1875rem] text-[0.875rem] leading-[1.15rem] short:py-px"
              } ${active ? "font-semibold text-out" : "text-ink"}`
              return (
                <li key={entry.id}>
                  {home ? (
                    <a href={href} onClick={onPick} className={className} aria-current={active ? "location" : undefined}>
                      {entry.label}
                    </a>
                  ) : (
                    <Link href={href} onClick={onPick} className={className} aria-current={active ? "page" : undefined}>
                      {entry.label}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </li>
      ))}
    </ul>
  )
}

export function Contact({ roomy }: { roomy?: boolean }) {
  return (
    <ul role="list" className={`flex ${roomy ? "gap-6" : "gap-4"}`}>
      {CONTACT.map((c) => (
        <li key={c.href}>
          <a
            href={c.href}
            {...(c.href.startsWith("http") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`link inline-block ${roomy ? "py-3 text-body" : "narrow py-1 text-[0.875rem]"}`}
          >
            {c.label}
          </a>
        </li>
      ))}
    </ul>
  )
}

/**
 * On the home page an entry goes to its figure; on any other page it opens that work. The index
 * stays beside the content on wide screens and behind one button on a phone.
 */
export function SiteIndex({ groups }: { groups: IndexGroup[] }) {
  const pathname = usePathname()
  const home = pathname === "/"
  const [ids] = useState(() => groups.flatMap((g) => g.entries.map((e) => e.id)))
  const current = useCurrent(ids, home, pathname)
  const sheet = useRef<HTMLDialogElement>(null)
  const column = useRef<HTMLElement>(null)

  // in a window too low for the whole index, the column follows the page
  useEffect(() => {
    const box = column.current
    const entry = box?.querySelector<HTMLElement>("nav [aria-current]")
    if (!box || !entry || box.scrollHeight <= box.clientHeight) return
    const by = entry.getBoundingClientRect().top - box.getBoundingClientRect().top - box.clientHeight / 2
    box.scrollTo({ top: box.scrollTop + by })
  }, [current])

  const Name = home ? "h1" : "p"

  return (
    <>
      {/* wide screens: the column */}
      <header
        ref={column}
        className="sticky top-0 hidden h-screen w-[17.5rem] shrink-0 flex-col overflow-y-auto py-10 pr-4 lg:flex short:py-7"
      >
        <div>
          <Name className="text-[1.375rem] font-semibold leading-tight tracking-[-0.018em]">
            {home ? "Alessandro Potenza" : <Link href="/">Alessandro Potenza</Link>}
          </Name>
          <p className="mt-2 text-note leading-snug text-mute">
            Forward Deployed AI Engineer
            <br />
            BCG X, Milan
          </p>
          <p className="mt-1 text-note leading-snug text-mute">MSc, Politecnico di Milano</p>
          <div className="mt-2">
            <Contact />
          </div>
        </div>
        <nav aria-label="Works" className="mt-auto pt-8 short:mt-0 short:pt-5">
          <Entries groups={groups} home={home} current={current} />
        </nav>
      </header>

      {/* phones: a bar with the name and one button */}
      <header className="sticky top-0 z-40 flex h-bar items-center justify-between bg-paper px-5 sm:px-8 lg:hidden">
        <Name className="text-body font-semibold tracking-[-0.012em]">
          <Link href="/" className="inline-block py-3">
            Alessandro Potenza
          </Link>
        </Name>
        <button
          type="button"
          onClick={() => sheet.current?.showModal()}
          className="link -mr-3 h-11 px-3 text-body"
          aria-haspopup="dialog"
        >
          Index
        </button>
      </header>
      <dialog
        ref={sheet}
        aria-label="Index"
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none overscroll-contain bg-paper p-0 text-ink lg:hidden"
      >
        <div className="sticky top-0 z-10 flex h-bar items-center justify-between bg-paper px-5 sm:px-8">
          <p className="text-body font-semibold tracking-[-0.012em]">Index</p>
          <button type="button" onClick={() => sheet.current?.close()} className="link -mr-3 h-11 px-3 text-body">
            Close
          </button>
        </div>
        <div className="px-5 sm:px-8">
          <Contact roomy />
        </div>
        <nav aria-label="Works" className="px-5 pb-10 pt-6 sm:px-8">
          <Entries groups={groups} home={home} current={current} onPick={() => sheet.current?.close()} roomy />
        </nav>
      </dialog>
    </>
  )
}
