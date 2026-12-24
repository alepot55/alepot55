import type { Metadata } from "next"
import Link from "next/link"
import { Game } from "@/components/play/game"
import data from "@/data/figures/chess.json"
import { siteUrl } from "@/lib/site"

const [first] = data.positions
const description = "Three positions of real games to finish, and a full game against a small engine that runs in the page. No account."

// The page of Chessboard.js links it. It is not a work, so it is in no list of the site and in no search engine.
export const metadata: Metadata = {
  title: "Play chess",
  description,
  alternates: { canonical: `${siteUrl}/play/` },
  openGraph: { type: "website", title: "Play chess", description, url: `${siteUrl}/play/`, images: [] },
  twitter: { card: "summary", title: "Play chess", description, images: [] },
  robots: { index: false, follow: true },
}

export default function Page() {
  return (
    <>
      <Game />
      <noscript>
        <style>{".play-controls{display:none}"}</style>
        <p className="mt-6 max-w-read">
          The board needs scripts. In {first.place}, {first.white} gave the queen on b8, the knight had to take it, and the rook mated on d8.
        </p>
      </noscript>
      <p className="mt-6 max-w-read border-t border-line pt-5 text-note lg:mt-16">
        The board is{" "}
        <Link href="/projects/chessboard-js/" className="link">
          Chessboard.js
        </Link>
        . It is a package on npm and one of the works on this site. The opponent is{" "}
        <a href="https://github.com/alepot55/alepot55/blob/main/lib/chess/engine.ts" className="link">
          a small engine
        </a>{" "}
        written for this page, and it runs in your browser.
      </p>
    </>
  )
}
