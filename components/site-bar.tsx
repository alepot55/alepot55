"use client"

import { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Contact } from "@/components/contact"
import { Theme } from "@/components/theme"
import { CONTACT } from "@/lib/contact"
import type { IndexGroup } from "@/lib/works"

export interface Section {
  id: string
  label: string
  /** the name in the bar */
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
      const name = document.querySelector("#name [data-row]")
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
 * A click on a link of the page glides to it, when it is near. The style is set for the click only: in the
 * stylesheet it would also replay the whole page every time the browser goes back to a place.
 */
function useGlide() {
  useEffect(() => {
    const root = document.documentElement
    let timer = 0
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element && e.target.closest('a[href^="#"]')
      const target = link && document.getElementById(link.getAttribute("href")!.slice(1))
      // two screens can be followed with the eye. Further away it is a jump
      if (!target || Math.abs(target.getBoundingClientRect().top) > 2.5 * window.innerHeight) return
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
      root.style.scrollBehavior = "smooth"
      window.clearTimeout(timer)
      timer = window.setTimeout(() => (root.style.scrollBehavior = ""), 300)
    }
    document.addEventListener("click", onClick)
    return () => {
      window.clearTimeout(timer)
      root.style.scrollBehavior = ""
      document.removeEventListener("click", onClick)
    }
  }, [])
}

/**
 * The bar on top of every page: the sections, and how to write to me. On a phone the sections and
 * every work are behind one button, and so are the contacts, first of all. On the home page the name joins
 * the bar once the large one is gone.
 */
export function SiteBar({ sections, groups }: { sections: Section[]; groups: IndexGroup[] }) {
  const pathname = usePathname()
  const home = pathname === "/"
  const { at, named } = useScroll(sections, home, pathname)
  const here = home ? at : groups.find((g) => g.entries.some((e) => e.href === pathname))?.id ?? (pathname.startsWith("/education/") ? "education" : null)
  const sheet = useRef<HTMLDialogElement>(null)
  const tabs = useRef<HTMLElement>(null)
  const close = () => sheet.current?.close()
  useGlide()

  // an open index must not outlive its page, nor the width it is made for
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
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    row.scrollTo({ left: tab ? tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2 : 0, behavior: still ? "auto" : "smooth" })
  }, [here])

  const to = (id: string) => (home ? `#${id}` : `/#${id}`)

  return (
    <header className={`site-bar ${home ? "" : "reading"} sticky top-0 z-40 border-b bg-paper ${named ? "border-line" : "border-transparent"}`}>
      <div className="page flex h-bar items-center gap-x-5 whitespace-nowrap text-note lg:max-[1080px]:gap-x-4 xl:gap-x-8">
        {/* its place is kept while the large name is in view, so the sections never move */}
        <Link
          href="/"
          onClick={() => home && window.scrollTo({ top: 0 })}
          className={`shrink-0 py-3 font-semibold tracking-[-0.012em] hover:text-out xl:w-[10.5rem] ${home ? "max-lg:hidden" : ""} ${named ? "" : "invisible"}`}
        >
          Alessandro Potenza
        </Link>
        <nav ref={tabs} aria-label="Sections" className={`tabs relative lg:-m-2 lg:min-w-0 lg:overflow-x-auto lg:p-2 ${home ? "max-lg:-ml-5 max-lg:min-w-0 max-lg:flex-1 max-lg:overflow-x-auto max-lg:pl-5 sm:max-lg:-ml-8 sm:max-lg:pl-8" : "hidden lg:block"}`}>
          <ul role="list" className="flex w-max gap-x-5 pr-8 lg:gap-x-4 lg:pr-0 lg:max-[1080px]:gap-x-3 xl:gap-x-6">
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
        <div className="ml-auto hidden shrink-0 gap-x-6 lg:flex lg:max-[1080px]:gap-x-4 xl:gap-x-9">
          <Theme />
          <Contact className="gap-x-4 lg:max-[1080px]:gap-x-3 xl:gap-x-5" />
        </div>
        <div className="-mr-3 ml-auto flex text-body lg:hidden print:hidden">
          {/* on the home page the sections take its place, and the index has it */}
          {!home && (
            <a href={CONTACT[0].href} className="link px-3 py-2.5 max-[319px]:hidden">
              {CONTACT[0].label}
            </a>
          )}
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
            className="link px-3 py-2.5"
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
        <div className="page sticky top-0 z-10 flex h-bar items-center justify-between border-b border-line bg-paper">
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
          <ul role="list" className="mt-1 grid grid-cols-3 border-t border-line">
            {sections.map((s) => {
              const group = groups.find((g) => g.id === s.id)
              return (
                <li key={s.id} className={group ? "col-span-3 border-b border-line py-1" : "py-1"}>
                  <Link href={to(s.id)} onClick={close} aria-current={here === s.id ? "location" : undefined} className={`block py-3 text-body font-semibold leading-tight ${here === s.id ? "text-out" : ""}`}>
                    {s.label}
                  </Link>
                  {group && (
                    <ul role="list" className="grid grid-cols-2 gap-x-4">
                      {group.entries.map((e) => (
                        <li key={e.id}>
                          <Link
                            prefetch={false}
                            href={home ? `/#${e.id}` : e.href}
                            onClick={close}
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
