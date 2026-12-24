import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Colophon } from "@/components/site/colophon"
import { Draw } from "@/components/site/draw"
import { SiteBar } from "@/components/site/bar"
import { Transitions } from "@/components/site/transitions"
import { Visits } from "@/components/site/visits"
import { base, preview, siteUrl } from "@/lib/site"
import { PAPER, script } from "@/lib/theme"
import { INDEX, PRIZES, STUDY, TOOLS } from "@/lib/works"
import "./globals.css"

// Archivo and Chivo Mono, by Omnibus-Type, OFL. Self-hosted, so a build needs no font server.
// The width axis of Archivo is used by .narrow. Cut to the weights and widths in use by scripts/fonts.py.
const archivo = localFont({
  src: [{ path: "./fonts/Archivo-Variable.woff2", weight: "400 600", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "82% 100%" }],
})

const chivoMono = localFont({
  src: [{ path: "./fonts/ChivoMono-Variable.woff2", weight: "400 500", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
  // code only, and never on the first screen
  preload: false,
  fallback: ["ui-monospace", "SFMono-Regular", "Menlo", "monospace"],
})

const description =
  "Forward Deployed AI Engineer at BCG X, MSc at Politecnico di Milano. AI systems for clients, and compiler patches in LLVM, Triton and PyTorch."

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
  colorScheme: "light dark",
  // without scripts. With them lib/theme.ts puts one in front
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: PAPER.light },
    { media: "(prefers-color-scheme: dark)", color: PAPER.dark },
  ],
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${chivoMono.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: script }} />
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
