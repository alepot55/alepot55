"use client"

import { useState } from "react"
import Link from "next/link"

export interface ToolWork {
  id: string
  title: string
  href: string
  tools: string[]
}

/** Which tool was used where. One column per work, in the order of the index. */
export function Tools({ works, tools }: { works: ToolWork[]; tools: string[] }) {
  const [at, setAt] = useState<string | null>(null)
  const work = works.find((w) => w.id === at)
  return (
    <div onPointerLeave={() => setAt(null)}>
      <p className="narrow mb-3 min-h-[1.4em] text-note" aria-hidden="true">
        {work ? <span className="font-semibold">{work.title}</span> : <span className="text-mute">Each column is one work, in the order of this page</span>}
      </p>
      <table className="narrow w-full border-separate border-spacing-x-[2px] border-spacing-y-[2px] text-data">
        <caption className="sr-only">Tools used in each work</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Tool</th>
            {works.map((w) => (
              <th key={w.id} scope="col">
                {w.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tools.map((t) => (
            <tr key={t}>
              <th scope="row" className="w-[6.75rem] pr-2 text-left font-normal leading-tight sm:w-44 sm:text-note">
                {t}
              </th>
              {works.map((w) => {
                const used = w.tools.includes(t)
                return (
                  <td key={w.id} className="h-6 p-0 sm:h-7" onPointerEnter={() => setAt(w.id)}>
                    {used ? (
                      <Link
                        href={w.href}
                        tabIndex={-1}
                        className={`block h-full ${at === w.id ? "bg-out" : "bg-ink"}`}
                        aria-label={`${t} in ${w.title}`}
                      />
                    ) : (
                      <span className={`block h-full ${at === w.id ? "bg-line" : "bg-field"}`} />
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
