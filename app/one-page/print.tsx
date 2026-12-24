"use client"

/** The dialog of the browser prints it, or keeps it as a file. Without scripts it is not there: app/styles/one-page.css */
export function Print() {
  return (
    <button type="button" data-press="print" onClick={() => window.print()} className="link narrow py-3 text-note print:hidden">
      Print or save as PDF
    </button>
  )
}
