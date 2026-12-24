import type { Metadata } from "next"
import Link from "next/link"

export const metadata: Metadata = { title: "Nothing here", robots: { index: false }, alternates: { canonical: null }, openGraph: null }

export default function NotFound() {
  return (
    <div className="nowhere pt-6 lg:pt-12">
      <h1 className="max-w-[18ch] text-page">There is nothing at this address</h1>
      <p className="mt-6 max-w-read text-lead">The page may have moved. Every work is in the list below.</p>
      <p className="mt-4">
        <Link href="/" className="link inline-block py-2.5">
          Go to the first page
        </Link>
      </p>
    </div>
  )
}
