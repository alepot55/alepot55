import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Colophon } from "@/components/site/colophon"
import { Draw } from "@/components/site/draw"
import { SiteBar } from "@/components/site/bar"
import { Transitions } from "@/components/site/transitions"
import { Visits } from "@/components/site/visits"
import { EMPLOYER, TITLE } from "@/lib/contact"
import { base, preview, siteUrl } from "@/lib/site"
import { PAPER, script } from "@/lib/theme"
import { INDEX, PRIZES, STUDY, TOOLS } from "@/lib/works"
import "./globals.css"

// Archivo and Chivo Mono, by Omnibus-Type, OFL. Self-hosted, so a build needs no font server.
// The width axis of Archivo is used by .narrow. Cut to the weights and widths in use by scripts/fonts.py, in two parts: the
// characters of English come with the page, and the others only where there is one. The ranges here are the ones of that script.
const archivo = localFont({
  src: [{ path: "./fonts/Archivo-Basic.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  declarations: [
    { prop: "font-stretch", value: "82% 100%" },
    { prop: "unicode-range", value: "U+20-7E, U+A0, U+AD" },
  ],
})

const archivoLatin = localFont({
  src: [{ path: "./fonts/Archivo-Latin.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-sans-latin",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [
    { prop: "font-stretch", value: "82% 100%" },
    { prop: "unicode-range", value: "U+A1-AC, U+AE-FF, U+2013, U+2018-2019, U+201C-201D, U+2026" },
  ],
})

const chivoMono = localFont({
  src: [{ path: "./fonts/ChivoMono-Basic.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  // code only, and never on the first screen
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
  declarations: [{ prop: "unicode-range", value: "U+20-7E, U+A0, U+AD" }],
})

const chivoMonoLatin = localFont({
  src: [{ path: "./fonts/ChivoMono-Latin.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono-latin",
  display: "swap",
  preload: false,
  adjustFontFallback: false,
  declarations: [{ prop: "unicode-range", value: "U+A1-AC, U+AE-FF, U+2013, U+2018-2019, U+201C-201D, U+2026" }],
})

const faces = [archivo, archivoLatin, chivoMono, chivoMonoLatin].map((f) => f.variable).join(" ")

const description =
  `${TITLE} at ${EMPLOYER}, MSc at Politecnico di Milano. AI systems for clients, and compiler patches in LLVM, Triton and PyTorch.`

export const metadata: Metadata = {
  title: { default: "Alessandro Potenza", template: "%s | Alessandro Potenza" },
  description,
  metadataBase: new URL(siteUrl),
  openGraph: {
    title: "Alessandro Potenza",
    description,
    url: siteUrl,
    siteName: "Alessandro Potenza",
    locale: "en_US",
    type: "website",
    images: [preview],
  },
  twitter: { card: "summary_large_image", title: "Alessandro Potenza", description, images: [preview] },
  icons: { icon: `${base}/icon.svg`, apple: `${base}/apple-icon.png` },
  robots: { index: true, follow: true },
}

export const viewport = {
  width: "device-width",
  initialScale: 1,
  // without scripts. With them lib/theme.ts puts its own two in front
  colorScheme: "only light",
  themeColor: PAPER.light,
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={faces} suppressHydrationWarning>
      <head>
        <script id="theme" dangerouslySetInnerHTML={{ __html: script }} />
        {/* nothing is painted before the end of the page is here (components/site/colophon.tsx), or on a slow line the first screen is drawn in one place and then in another */}
        <link rel="expect" href="#index" blocking="render" />
      </head>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <SiteBar sections={[...INDEX, STUDY, PRIZES, TOOLS].map(({ id, label, short }) => ({ id, label, short }))} groups={INDEX} />
        <div className="page">
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <Colophon />
        </div>
        <Transitions />
        <Draw />
        <Visits />
      </body>
    </html>
  )
}
