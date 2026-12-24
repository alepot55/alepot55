import type { useRouter } from "next/navigation"
import { PrefetchKind } from "next/dist/client/components/router-reducer/router-reducer-types"

/*
  What the site knows of the inside of Next, which its documentation does not promise: components/site/transitions.tsx holds a
  page until its data has come, and goes back to the exact place. Checked with 14.2.35, which package.json fixes. Before
  another version `npm run browser -- navigation` must pass: TypeScript would see only the import.
*/

type Router = ReturnType<typeof useRouter>

/** The kind matters: the default one throws away what Link has fetched, and asks for it again while the reader waits */
export const prefetch = (router: Router, to: string) => router.prefetch(to, { kind: PrefetchKind.AUTO })

/** the address of the page whose data this request brings, or nothing if it brings something else */
export const pageOfRequest = (url: string) => (url.includes("/index.txt") ? new URL(url).pathname.replace("index.txt", "") : undefined)

/** does Next answer to this entry of the history? It does to its own, which it signs */
export const isNextEntry = (state: unknown) => Boolean((state as { __NA?: boolean } | null)?.__NA)
