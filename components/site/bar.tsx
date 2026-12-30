"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Contact } from "@/components/site/contact"
import { Theme } from "@/components/site/theme"
import { CONTACT } from "@/lib/contact"
import { calm } from "@/lib/fade"
import type { IndexGroup } from "@/lib/works"

export interface Section {
  id: string
  label: string
  /** the name in the bar */
  short: string
}

const START = { at: null, gone: false }

/** What the bar has to know about the scroll: the section in view, and whether what the bar takes over has left the page. */
function useScroll(sections: Section[], home: boolean, pathname: string) {
  const [state, setState] = useState<{ page?: string; at: string | null; gone: boolean }>(START)

  useEffect(() => {
    let frame = 0
    const read = () => {
      frame = 0
      const edge = window.innerHeight / 3
      let at: string | null = null
      for (const s of home ? sections : []) {
        const top = document.getElementById(s.id)?.getBoundingClientRect().top
        if (top !== undefined && top <= edge) at = s.id
      }
      const name = document.querySelector(home ? "#name [data-row]" : "#title")
      const gone = !!name && name.getBoundingClientRect().bottom < 56
      setState((was) => (was.page === pathname && was.at === at && was.gone === gone ? was : { page: pathname, at, gone }))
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

  // what was read on the page before says nothing of this one
  return state.page === pathname ? state : START
}

/**
 * The bar on top of every page: the sections, and the contacts. On a phone the sections and
 * every work are behind one button, and so are the contacts, first of all. It takes over what leaves the page: on the home
 * page the name, and on a phone the link of a work to the place it was opened from. On a wide screen the section
 * in green is that link.
 */
export function SiteBar({ sections, groups }: { sections: Section[]; groups: IndexGroup[] }) {
  const pathname = usePathname()
  const home = pathname === "/"
  const { at, gone } = useScroll(sections, home, pathname)
  const named = gone || !home
  /** the page of a work, which can be read to its end: the board and a wrong address cannot */
  const reading = /^\/(projects|experience|education)\//.test(pathname)
  const here = home ? at : groups.find((g) => g.entries.some((e) => e.href === pathname))?.id ?? (pathname.startsWith("/education/") ? "education" : null)
  /** the section of the work in sight, at the work */
  const from = !home && sections.find((s) => s.id === here)
  const sheet = useRef<HTMLDialogElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const close = () => sheet.current?.close()

  // an open index must not outlive the width it is made for, nor a "back". A link in it closes it when its page is there:
  // components/site/transitions.tsx
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1024px)")
    wide.addEventListener("change", close)
    window.addEventListener("popstate", close)
    return () => {
      wide.removeEventListener("change", close)
      window.removeEventListener("popstate", close)
    }
  }, [])

  // on a phone, or with large letters, the sections are a row wider than their place: the current one stays in sight
  useEffect(() => {
    const row = tabs.current
    const tab = row?.querySelector<HTMLElement>("[aria-current]")
    if (!row) return
    const left = tab ? row.scrollLeft + tab.getBoundingClientRect().left - row.getBoundingClientRect().left - (row.clientWidth - tab.offsetWidth) / 2 : 0
    row.scrollTo({ left, behavior: calm() ? "auto" : "smooth" })
  }, [here])

  const to = (id: string) => (home ? `#${id}` : `/#${id === here ? pathname.split("/")[2] : id}`)

  return (
    <header className={`site-bar ${reading ? "reading" : ""} sticky top-0 z-40 border-b bg-paper transition-[border-color] duration-turn ${named ? "border-line" : "border-transparent"}`}>
      <div className="page flex h-bar items-center gap-x-5 whitespace-nowrap text-note lg:max-[1080px]:gap-x-4 xl:gap-x-8">
        {/* its place is kept while the large name is in view, so the sections never move */}
        <div className={`grid shrink-0 xl:w-[10.5rem] [&>*]:col-start-1 [&>*]:row-start-1 [&>*]:justify-self-start ${home ? "max-lg:hidden" : ""}`}>
          <Link href="/" className={`shown py-3 font-semibold tracking-[-0.012em] hover:text-out ${named ? "" : "away"} ${from && gone ? "max-lg:away" : ""}`}>
            Alessandro Potenza
          </Link>
          {from && (
            <Link href={to(from.id)} className={`shown link py-3 lg:hidden ${gone ? "" : "away"}`}>
              {from.label}
            </Link>
          )}
        </div>
        <nav ref={tabs} aria-label="Sections" className={`tabs relative -my-2 min-w-0 overflow-x-auto py-2 lg:-mx-2 lg:px-2 ${home ? "max-lg:-ml-side max-lg:flex-1 max-lg:pl-side" : "max-lg:hidden"}`}>
          <ul role="list" className="relative flex w-max gap-x-5 pr-8 lg:gap-x-4 lg:pr-0 lg:max-[1080px]:gap-x-3 xl:gap-x-6">
            {sections.map((s) => {
              const className = `block py-3 hover:text-out ${here === s.id ? "text-out" : ""}`
              return (
                <li key={s.id}>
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
        <div className="ml-auto hidden shrink-0 gap-x-6 lg:flex lg:max-[1080px]:gap-x-4 xl:gap-x-9">
          <Theme />
          <Contact className="gap-x-4 lg:max-[1080px]:gap-x-3 xl:gap-x-5" />
        </div>
        <div className="-mr-3 ml-auto flex text-body lg:hidden print:hidden">
          {/* on the home page a tall phone has it in sight, under the figure */}
          <a href={CONTACT[0].href} className={`link to-email px-3 py-2.5 max-[319px]:hidden ${home ? "bar-email" : ""}`}>
            {CONTACT[0].label}
          </a>
          {/* a button. Without scripts it goes to the same list at the end of the page */}
          <a
            href="#index"
            role="button"
            onClick={(e) => {
              e.preventDefault()
              sheet.current?.showModal()
            }}
            onKeyDown={(e) => {
              if (e.key !== " ") return
              e.preventDefault()
              sheet.current?.showModal()
            }}
            className="link to-index px-3 py-2.5"
            aria-haspopup="dialog"
          >
            Index
          </a>
        </div>
      </div>

      <dialog
        ref={sheet}
        aria-label="Index"
        className="sheet m-0 h-[100dvh] max-h-none w-screen max-w-none overscroll-contain bg-paper p-0 text-ink lg:hidden"
      >
        <div className="sheet-bar page sticky top-0 z-10 flex h-bar items-center justify-between border-b border-line bg-paper">
          <p className="text-body font-semibold tracking-[-0.012em]">Index</p>
          <button type="button" onClick={close} className="link -mr-3 h-11 px-3 text-body">
            Close
          </button>
        </div>
        <div className="page flex flex-wrap justify-between gap-x-4 whitespace-nowrap pt-1">
          <Contact className="gap-x-4 min-[360px]:gap-x-6" />
          <Theme />
        </div>
        <nav aria-label="All works" className="page pb-12">
          <ul role="list" className="mt-1 grid grid-cols-2 gap-x-4 border-t border-line">
            {sections.map((s) => {
              const group = groups.find((g) => g.id === s.id)
              return (
                <li key={s.id} className={group ? "col-span-2 border-b border-line py-1" : "py-1"}>
                  <Link href={to(s.id)} aria-current={here === s.id ? "location" : undefined} className={`block py-3 text-body font-semibold leading-tight ${here === s.id ? "text-out" : ""}`}>
                    {s.label}
                  </Link>
                  {group && (
                    <ul role="list" className="grid grid-cols-2 gap-x-4">
                      {group.entries.map((e) => (
                        <li key={e.id}>
                          <Link
                            prefetch={false}
                            href={home ? `/#${e.id}` : e.href}
                            aria-current={e.href === pathname ? "page" : undefined}
                            className={`narrow block py-3 leading-tight ${e.href === pathname ? "font-semibold text-out" : ""}`}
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
        </nav>
      </dialog>
    </header>
  )
}
