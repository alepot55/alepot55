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

/** Which tool was used where: a table on a wide screen, and the same facts as a list on a phone. */
export function Tools({ works, tools }: { works: ToolWork[]; tools: string[] }) {
  const [at, setAt] = useState<string | null>(null)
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

      <dl className="narrow space-y-4 text-note md:hidden">
        {tools.map((t) => (
          <div key={t}>
            <dt className="font-semibold">{t}</dt>
            <dd className="text-mute">
              {works
                .filter((w) => w.tools.includes(t))
                .map((w) => w.label)
                .join(", ")}
            </dd>
          </div>
        ))}
      </dl>
    </>
  )
}
