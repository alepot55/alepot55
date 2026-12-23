"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Contact } from "@/components/contact"
import type { IndexGroup } from "@/lib/works"

export interface Section {
  id: string
  short: string
}

/** What the bar has to know about the scroll: the section in view, and whether the name has left. */
function useScroll(sections: Section[], home: boolean, pathname: string) {
  const [state, setState] = useState<{ at: string | null; named: boolean }>({ at: null, named: !home })

  useEffect(() => {
    if (!home) return
    let frame = 0
    const read = () => {
      frame = 0
      const edge = window.innerHeight / 3
      let at: string | null = null
      for (const s of sections) {
        const top = document.getElementById(s.id)?.getBoundingClientRect().top
        if (top !== undefined && top <= edge) at = s.id
      }
      const name = document.getElementById("name")
      const named = !!name && name.getBoundingClientRect().bottom < 56
      setState((was) => (was.at === at && was.named === named ? was : { at, named }))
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
  }, [sections, home, pathname])

  return home ? state : { at: null, named: true }
}

/**
 * The bar on top of every page: the sections, and how to write to me. On a phone the sections and
 * every work are behind one button. On the home page the name joins the bar once the large one is
 * gone.
 */
export function SiteBar({ sections, groups }: { sections: Section[]; groups: IndexGroup[] }) {
  const pathname = usePathname()
  const home = pathname === "/"
  const { at, named } = useScroll(sections, home, pathname)
  const here = home ? at : groups.find((g) => g.entries.some((e) => e.href === pathname))?.id ?? (pathname.startsWith("/education/") ? "education" : null)
  const sheet = useRef<HTMLDialogElement>(null)
  const close = () => sheet.current?.close()
  const to = (id: string) => (home ? `#${id}` : `/#${id}`)

  return (
    <header className={`sticky top-0 z-40 border-b bg-paper ${named ? "border-line" : "border-transparent"}`}>
      <div className="page flex h-bar items-center gap-x-8 text-note">
        <Link
          href="/"
          onClick={() => home && window.scrollTo({ top: 0 })}
          className={`py-3 font-semibold tracking-[-0.012em] hover:text-out lg:w-[10.5rem] ${named ? "" : "invisible lg:hidden"}`}
        >
          Alessandro Potenza
        </Link>
        <nav aria-label="Sections" className="hidden lg:block">
          <ul role="list" className="flex gap-x-6">
            {sections.map((s) => {
              const className = `block py-3 hover:text-out ${here === s.id ? "font-semibold text-out" : ""}`
              return (
                <li key={s.id} data-label={s.short} className="hold">
                  {home ? (
                    <a href={to(s.id)} className={className} aria-current={here === s.id ? "location" : undefined}>
                      {s.short}
                    </a>
                  ) : (
                    <Link href={to(s.id)} className={className} aria-current={here === s.id ? "location" : undefined}>
                      {s.short}
                    </Link>
                  )}
                </li>
              )
            })}
          </ul>
        </nav>
        <div className="ml-auto hidden lg:block">
          <Contact className="gap-x-5" />
        </div>
        {/* without scripts it goes to the same list at the end of the page */}
        <a
          href="#index"
          onClick={(e) => {
            e.preventDefault()
            sheet.current?.showModal()
          }}
          className="link -mr-3 ml-auto px-3 py-2.5 text-body lg:hidden"
          aria-haspopup="dialog"
        >
          Index
        </a>
      </div>

      <dialog
        ref={sheet}
        aria-label="Index"
        className="m-0 h-[100dvh] max-h-none w-screen max-w-none overscroll-contain bg-paper p-0 text-ink lg:hidden"
      >
        <div className="page sticky top-0 z-10 flex h-bar items-center justify-between border-b border-line bg-paper">
          <p className="text-body font-semibold tracking-[-0.012em]">Index</p>
          <button type="button" onClick={close} className="link -mr-3 h-11 px-3 text-body">
            Close
          </button>
        </div>
        <nav aria-label="All works" className="page pb-12 pt-2">
          <ul role="list">
            {sections.map((s) => {
              const group = groups.find((g) => g.id === s.id)
              return (
                <li key={s.id} className="border-b border-line py-4 last:border-0">
                  <Link href={to(s.id)} onClick={close} className={`block py-1.5 text-lead font-semibold ${here === s.id ? "text-out" : ""}`}>
                    {group?.label ?? s.short}
                  </Link>
                  {group && (
                    <ul role="list" className="mt-1 grid grid-cols-2 gap-x-4">
                      {group.entries.map((e) => (
                        <li key={e.id}>
                          <Link
                            prefetch={false}
                            href={home ? `/#${e.id}` : e.href}
                            onClick={close}
                            className={`narrow block py-2.5 leading-tight ${e.href === pathname ? "font-semibold text-out" : ""}`}
                          >
                            {e.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              )
            })}
          </ul>
          <Contact className="mt-4 gap-x-6" />
        </nav>
      </dialog>
    </header>
  )
}
