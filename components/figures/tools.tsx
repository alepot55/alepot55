import Link from "next/link"

export interface ToolWork {
  id: string
  /** the name in the index */
  label: string
  href: string
  tools: string[]
}

/** Works by name, each a link to its page. */
function Names({ of }: { of: ToolWork[] }) {
  return of.map((w, i) => (
    <span key={w.id}>
      {i > 0 && ", "}
      <Link href={w.href} prefetch={false} className="hover:text-out">
        {w.label}
      </Link>
    </span>
  ))
}

/** Where each tool was used: a square for each work, and their names. Used almost everywhere, it is quicker to say where not. */
export function Tools({ works, tools }: { works: ToolWork[]; tools: string[] }) {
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
        {tools.map((t) => {
          const used = works.filter((w) => w.tools.includes(t))
          const not = works.filter((w) => !w.tools.includes(t))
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
                      All {works.length} but <Names of={not} />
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
