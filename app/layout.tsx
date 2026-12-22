import type React from "react"
import type { Metadata } from "next"
import localFont from "next/font/local"
import { Colophon } from "@/components/colophon"
import { SiteIndex } from "@/components/site-index"
import { base, preview, siteUrl } from "@/lib/site"
import { indexGroups } from "@/lib/works"
import "./globals.css"

// Archivo and Chivo Mono, by Omnibus-Type, OFL. Self-hosted, so a build needs no font server.
// The width axis of Archivo is used by .narrow.
const archivo = localFont({
  src: [{ path: "./fonts/Archivo-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-sans",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
})

const chivoMono = localFont({
  src: [{ path: "./fonts/ChivoMono-Variable.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-mono",
  display: "swap",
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
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#ffffff",
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${archivo.variable} ${chivoMono.variable}`}>
      <body>
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <div className="mx-auto max-w-[96rem] lg:flex lg:gap-14 lg:px-10">
          <SiteIndex groups={indexGroups()} />
          <div className="min-w-0 flex-1 px-5 pb-10 pt-2 sm:px-8 lg:px-0 lg:py-10">
            <main id="main" tabIndex={-1}>
              {children}
            </main>
            <Colophon />
          </div>
        </div>
      </body>
    </html>
  )
}
