import Link from "next/link"

export interface ToolWork {
  id: string
  /** the name in the index */
  label: string
  href: string
  tools: string[]
}

/** Works by name, each a link to its page. Under a finger they are words: forty links in lines this close would be pressed by mistake, and the index has them. */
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

/** Where each tool was used, on a wide screen: a column for each work, a row for each tool, and a full cell where they meet. */
function Matrix({ works, tools }: { works: ToolWork[]; tools: string[] }) {
  return (
    <table className="matrix narrow hidden w-full table-fixed text-note xl:table">
      <caption className="sr-only">The works each tool was used in</caption>
      <thead>
        <tr>
          <td className="w-[7.5rem]" />
          {works.map((w) => (
            <th key={w.id} scope="col" className="pb-1.5 pl-1 pr-0 pt-1 text-left align-bottom text-data font-normal leading-[1.15]">
              <Link href={w.href} prefetch={false} className="block hover:text-out">
                {/* where a long name may break in a narrow column */}
                {w.label.replace(/(Chess|Concept)(?=\w)/, "$1\u00ad")}
              </Link>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {tools.map((t) => (
          <tr key={t}>
            <th scope="row" className="whitespace-nowrap text-left font-semibold">
              {t}
            </th>
            {works.map((w) => (w.tools.includes(t) ? <td key={w.id} data-used=""><span className="sr-only">used</span></td> : <td key={w.id} />))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/**
 * Where each tool was used. Where there is no room for a column to each work the names stand in a row, and used almost
 * everywhere, it is quicker to say where not.
 */
export function Tools({ works, tools }: { works: ToolWork[]; tools: string[] }) {
  return (
    <>
      <Matrix works={works} tools={tools} />
      <table className="tools narrow w-full text-note xl:hidden">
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
    </>
  )
}
