import Link from "next/link"

export default function NotFound() {
  return (
    <div className="pt-4 lg:pt-0">
      <h1 className="max-w-[18ch] text-page">There is nothing at this address</h1>
      <p className="mt-6 max-w-read text-lead">The page may have moved. Everything on the site is in the index.</p>
      <p className="mt-4">
        <Link href="/" className="link inline-block py-2.5">
          Go to the first page
        </Link>
      </p>
    </div>
  )
}
