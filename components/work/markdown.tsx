import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from "react"
import Link from "next/link"
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"
import { glue } from "@/lib/site"

/** more letters than this do not fit in a line of a phone, with what stands before them */
const LONG = 24

/** inline code wraps after a space. A name in it wraps, after a dot or an underscore, only if it is long or in a cell of a table */
function breakable(code: ReactNode) {
  if (typeof code !== "string" || code.includes("\n")) return code
  const pieces = code.split(/(?<= )/).flatMap((name) =>
    name.split(/(?<=\.|[a-z0-9]_)/i).map((text, i) => ({ text, wrap: i === 0 || name.length > LONG ? "" : "hidden [table_&]:inline" }))
  )
  return pieces.map(({ text, wrap }, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr className={wrap || undefined} />}
      <span className="whitespace-nowrap">{text}</span>
    </Fragment>
  ))
}

/** a link in a table may be a number of five digits: what a finger can press is larger than what is read */
const CELL = "py-2 pr-6 align-top last:pr-0 max-lg:py-2.5 [&_a]:-mx-2 [&_a]:-my-3 [&_a]:inline-block [&_a]:px-2 [&_a]:py-3"

/**
 * The write-ups. Tailwind resets every element, so one that is not listed here comes out unstyled.
 * `inline` is for a heading, which has code in it but no paragraph.
 */
export function MarkdownRenderer({ content, inline }: { content: string; inline?: boolean }) {
  return (
    <ReactMarkdown
      remarkPlugins={[remarkGfm]}
      components={{
        h3: ({ children }) => <h3 className="mt-8 text-lead">{children}</h3>,
        p: ({ children }) => (inline ? <>{children}</> : <p className="mt-4 max-w-read first:mt-0">{children}</p>),
        ul: ({ children }) => <ul className="mt-4 list-disc space-y-2 pl-5 marker:text-mute">{children}</ul>,
        ol: ({ children }) => <ol className="mt-4 list-decimal space-y-2 pl-6 marker:text-mute">{children}</ol>,
        strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
        // a path inside the site goes through Link, which knows the prefix the site is served under
        a: ({ children, href = "" }) =>
          href.startsWith("/") ? (
            <Link href={href} className="link">
              {children}
            </Link>
          ) : (
            <a href={href} className="link" target="_blank" rel="noopener noreferrer">
              {children}
            </a>
          ),
        table: ({ children }) => (
          <div className="-mx-2 mt-6 overflow-x-auto px-2 first:mt-0">
            <table className="narrow w-full text-left text-note">{children}</table>
          </div>
        ),
        thead: ({ children }) => <thead className="border-b border-ink">{children}</thead>,
        // the first cell of a row says what the row is, so it is read out before the others
        tr: ({ children, node }) => {
          const [first, ...rest] = Children.toArray(children).filter((c): c is ReactElement<{ children: ReactNode }> => isValidElement(c))
          const head = node?.children.some((c) => c.type === "element" && c.tagName === "th")
          return (
            <tr className="border-b border-line last:border-0">
              {head ? first : <th scope="row" className={`${CELL} font-normal sm:whitespace-nowrap`}>{first.props.children}</th>}
              {rest}
            </tr>
          )
        },
        th: ({ children }) => <th scope="col" className="py-2 pr-6 align-bottom font-semibold last:pr-0">{children}</th>,
        td: ({ children }) => <td className={CELL}>{children}</td>,
        // a fenced block arrives as pre > code; the inline rule must not style it twice
        pre: ({ children }) => (
          <pre tabIndex={0} className="mt-6 overflow-x-auto bg-field first:mt-0 p-4 font-mono max-sm:whitespace-pre-wrap text-data leading-relaxed sm:p-5 [&_code]:bg-transparent [&_code]:p-0 [&_code]:text-[1em] [&_code]:[white-space:inherit]">
            {children}
          </pre>
        ),
        code: ({ children }) => <code className="bg-field px-1 py-0.5 font-mono text-[0.875em]">{breakable(children)}</code>,
      }}
    >
      {glue(content)}
    </ReactMarkdown>
  )
}
