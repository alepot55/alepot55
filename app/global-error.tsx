"use client"

import { useEffect, useState } from "react"
import { GOING } from "@/lib/site"

/**
 * A part of the page that was asked for did not arrive, as on a weak signal. Next would leave a white page with an error on
 * it. Every page reads whole without scripts, so the browser is sent there by itself, once. If that is not it, a link.
 */
export default function Failed() {
  // this page takes the place of the whole document, and the theme was written on it
  const [theme] = useState(() => (typeof document === "undefined" ? undefined : document.documentElement.dataset.theme))
  useEffect(() => {
    try {
      const to = sessionStorage.getItem(GOING)
      sessionStorage.removeItem(GOING)
      if (to) location.assign(to)
    } catch {
      /* no storage: the link is there */
    }
  }, [])

  return (
    <html lang="en" data-theme={theme} style={{ fontFamily: "Archivo, Helvetica, Arial, sans-serif" }}>
      <body style={{ margin: "2rem 1.25rem" }}>
        <h1 style={{ fontSize: "1.5rem", fontWeight: 600 }}>This page did not load</h1>
        <p>
          <a href="" style={{ color: "inherit" }}>
            Load it again
          </a>
        </p>
      </body>
    </html>
  )
}
