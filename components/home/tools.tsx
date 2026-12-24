"use client"

import { useEffect, useState, type MouseEvent, type ReactNode } from "react"
import Link from "next/link"
import { change } from "@/components/figures/controls"

interface ToolWork {
  id: string
  /** the name in the index */
  label: string
  href: string
  summary: string
  tools: string[]
}

interface Lists {
  works: ToolWork[]
  /** the tools of more than one work */
  shared: string[]
  /** the tools of one work, and where. `mixed` are of different works, so a press says which */
  single: { where: string; tools: string[]; mixed?: boolean }[]
  /** what no work here uses */
  courses: string[]
}

/** the tool that was pressed, for the reader who comes back from a page. Null is "All", and undefined is nothing yet */
let kept: string | null | undefined

/** up to so many works, there is room to say what each is */
const FEW = 4

/** Works by name, each a link to its page. Under a finger they are words: forty links in lines this close would be pressed by mistake. */
function Names({ of }: { of: ToolWork[] }) {
  return of.map((w, i) => (
    <span key={w.id}>
      {i > 0 && ", "}
      <Link href={w.href} prefetch={false} className="hover:text-out [@media(pointer:coarse)]:hidden">
        {w.label}
      </Link>
      <span className="hidden [@media(pointer:coarse)]:inline">{w.label}</span>
    </span>
  ))
}

/** The table on paper, and without scripts: the names of the works in a row. Used almost everywhere, it is quicker to say where not. */
function Printed({ works, shared }: Lists) {
  return (
    <table className="tools narrow w-full text-note">
      <caption className="sr-only">The works each tool was used in</caption>
      <thead className="sr-only">
        <tr>
          <th scope="col">Tool</th>
          <th scope="col">Works</th>
        </tr>
      </thead>
      <tbody>
        {shared.map((t) => {
          const used = works.filter((w) => w.tools.includes(t))
          return (
            <tr key={t} className="border-t border-line">
              <th scope="row" className="font-semibold">
                {t}
              </th>
              <td>
                <span className="flex gap-[2px] max-md:hidden" aria-hidden="true">
                  {used.map((w) => (
                    <span key={w.id} className="h-3 w-3 bg-ink" />
                  ))}
                </span>
                <span>
                  {used.length > works.length / 2 ? (
                    <>
                      All {works.length} but <Names of={works.filter((w) => !used.includes(w))} />
                    </>
                  ) : (
                    <Names of={used} />
                  )}
                </span>
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/**
 * Where each tool was used. A press on a tool keeps the works that use it, each a link to its page, and lets the others go. On a
 * wide screen there is a column for each work, a row for each tool, and a full cell where they meet. Where there is no room for
 * that, the tools of more than one work are a field of cells with the number of their works, and the works stand under it.
 */
export function Tools(lists: Lists) {
  const { works, shared, single, courses } = lists
  const [tool, setTool] = useState(kept ?? undefined)
  const all = [...shared, ...single.flatMap((s) => s.tools)]
  /** the works that remain when this tool is pressed */
  const using = (t?: string) => works.filter((w) => !t || w.tools.includes(t))
  const left = using(tool)

  // an address can ask for a tool: /?tool=postgresql#skills
  useEffect(() => {
    const asked = new URLSearchParams(location.search).get("tool")?.toLowerCase()
    if (asked && kept === undefined) setTool(all.find((t) => t.toLowerCase() === asked))
  }, [])

  const choose = (t?: string) => {
    kept = t ?? null
    setTool(t)
  }

  /** a tool, or without a name all of them. A second press lets it go */
  const button = (t: string | undefined, className: string, children: ReactNode = t) => (
    <button type="button" aria-pressed={tool === t} onClick={(e: MouseEvent) => change(e, () => choose(tool === t ? undefined : t))} className={`tool narrow ${className}`}>
      {children}
    </button>
  )
  /** what is in sight, or how to begin */
  const said = (begin: string) =>
    tool ? (
      <>
        <b className="font-semibold text-ink">{tool}</b>, in {left.length} of {works.length} works
        {/* the list under a field of cells has them, and a column may be far from the hand */}
        {left.length <= FEW && <span className="max-xl:sr-only">: {left.map((w) => w.label).join(", ")}</span>}
      </>
    ) : (
      begin
    )

  return (
    <div className="figure relative">
      <Printed {...lists} />

      <div className="tools-field narrow text-note">
        <p className="mb-3 text-mute" aria-live="polite" aria-atomic="true">
          {said("Press a tool to see the works that use it.")}
        </p>
        <div role="group" aria-label="Tools" className="grid grid-cols-3 gap-[2px] md:grid-cols-5 lg:grid-cols-6">
          {[undefined, ...shared].map((t) => (
            <span key={t ?? ""} className="contents">
              {button(
                t,
                "flex h-11 items-center justify-between gap-1 bg-field px-2 text-left leading-tight sm:px-3",
                <>
                  <span>{t ?? "All"}</span>
                  <span className="text-data text-mute">{using(t).length}</span>
                </>,
              )}
            </span>
          ))}
        </div>
        <ul role="list" className={`tools-left mt-4 grid content-start gap-x-4 border-t border-line pt-1 md:grid-cols-4 ${left.length > FEW ? "grid-cols-2" : ""}`}>
          {left.map((w) => (
            <li key={w.id}>
              <Link href={w.href} prefetch={false} className={`block py-3 leading-tight hover:text-out ${left.length > FEW ? "" : "text-body font-semibold"}`}>
                {w.label}
                {left.length <= FEW && <span className="mt-1 block text-note font-normal leading-tight text-mute">{w.summary}</span>}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div className="tools-wide">
        <p className="narrow -mt-3 mb-5 text-note text-mute" aria-live="polite" aria-atomic="true">
          {said("Press a tool to keep the works that use it.")}
        </p>
        <table className="matrix narrow -ml-1.5 w-[calc(100%+0.375rem)] table-fixed text-note">
          <caption className="sr-only">The works each tool was used in</caption>
          <thead>
            <tr>
              <td className="w-[7.5rem] align-bottom">{button(undefined, "tools-all font-semibold", "All")}</td>
              {works.map((w) => (
                <th key={w.id} scope="col" className={`shown pb-1.5 pl-1 pr-0 pt-1 text-left align-bottom text-data font-normal leading-[1.15] ${left.includes(w) ? "" : "away"}`}>
                  <Link href={w.href} prefetch={false} className={`block hover:text-out ${tool ? "link" : ""}`}>
                    {/* where a long name may break in a narrow column */}
                    {w.label.replace(/(Chess|Concept)(?=\w)/, "$1\u00ad")}
                  </Link>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shared.map((t) => (
              <tr key={t} data-aside={tool && tool !== t && shared.includes(tool) ? "" : undefined}>
                <th scope="row" className="whitespace-nowrap text-left">
                  {button(t, "font-semibold")}
                </th>
                {works.map((w) => (w.tools.includes(t) && left.includes(w) ? <td key={w.id} data-used=""><span className="sr-only">used</span></td> : <td key={w.id} />))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <dl className="tools-lists narrow mt-8 grid gap-x-8 gap-y-5 text-note xl:grid-cols-[5fr_4fr_6fr_5fr]">
        {single.map((s) => (
          <div key={s.where}>
            <dt className="text-mute">
              {s.where}
              {/* the table that answers may be out of sight */}
              {tool && s.mixed && s.tools.includes(tool) && <span className="text-ink">: {left[0].label}</span>}
            </dt>
            <dd className="mt-1 xl:hidden">{s.tools.join(", ")}</dd>
            <dd className="-ml-1.5 mt-0.5 flex flex-wrap gap-x-1 max-xl:hidden">
              {s.tools.map((t) => (
                <span key={t}>{button(t, "font-semibold")}</span>
              ))}
            </dd>
          </div>
        ))}
        <div>
          <dt className="text-mute">In courses</dt>
          <dd className="mt-1">{courses.join(", ")}</dd>
        </div>
      </dl>
    </div>
  )
}
