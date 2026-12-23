"use client"

import { useState } from "react"
import Link from "next/link"

export interface ToolWork {
  id: string
  /** the name in the index */
  label: string
  href: string
  tools: string[]
}

/** Which tool was used where. On a phone the columns have no room for a name: a tap on a tool lists its works. */
export function Tools({ works, tools }: { works: ToolWork[]; tools: string[] }) {
  const [at, setAt] = useState<string | null>(null)
  const [tool, setTool] = useState(tools[0])
  return (
    <>
      <table
        className="narrow -mx-[2px] hidden w-[calc(100%+4px)] table-fixed border-separate border-spacing-[2px] text-note md:table"
        onPointerLeave={() => setAt(null)}
      >
        <caption className="sr-only">Tools used in each work</caption>
        <thead>
          <tr>
            <td className="w-44" />
            {works.map((w) => (
              <th key={w.id} scope="col" className="h-44 pb-2 align-bottom font-normal">
                <Link
                  href={w.href}
                  onPointerEnter={() => setAt(w.id)}
                  className={`mx-auto block w-fit rotate-180 whitespace-nowrap text-left [writing-mode:vertical-rl] ${at === w.id ? "text-out" : ""}`}
                >
                  {w.label}
                </Link>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tools.map((t) => (
            <tr key={t}>
              <th scope="row" className="p-0 pr-2 text-left font-normal leading-tight">
                {t}
              </th>
              {works.map((w) => {
                const used = w.tools.includes(t)
                const on = at === w.id
                return (
                  <td
                    key={w.id}
                    className={`h-7 p-0 ${used ? (on ? "bg-out" : "bg-ink") : on ? "bg-line" : "bg-field"}`}
                    onPointerEnter={() => setAt(w.id)}
                  >
                    {used && <span className="sr-only">Used</span>}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>

      <div className="narrow text-note md:hidden">
        <ul role="list">
          {tools.map((t) => (
            <li key={t}>
              <button type="button" aria-pressed={t === tool} onClick={() => setTool(t)} className="grid h-9 w-full grid-cols-[7rem_1fr] items-center gap-x-3 text-left">
                <span className={t === tool ? "font-semibold text-out" : ""}>{t}</span>
                <span className="grid h-7 auto-cols-fr grid-flow-col gap-[2px]" aria-hidden="true">
                  {works.map((w) => (
                    <span key={w.id} className={w.tools.includes(t) ? (t === tool ? "bg-out" : "bg-ink") : "bg-field"} />
                  ))}
                </span>
              </button>
            </li>
          ))}
        </ul>
        {/* as tall as the longest list, so the page does not move */}
        <p className="mt-3 min-h-[5.8em]" aria-live="polite">
          <span className="font-semibold text-out">{tool}:</span>{" "}
          {works
            .filter((w) => w.tools.includes(tool))
            .map((w) => w.label)
            .join(", ")}
        </p>
      </div>
    </>
  )
}
