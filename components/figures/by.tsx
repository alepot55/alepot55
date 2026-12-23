import { LAZY, base } from "@/lib/site"

/** A word that is true in one theme only: the ink is black by day and white by night. */
export function By({ day, night }: { day: string; night: string }) {
  return (
    <>
      <span className="by-day">{day}</span>
      <span className="by-night">{night}</span>
    </>
  )
}

/**
 * A figure kept as a file in public/figures. A file cannot read the colours of the page, so there are
 * two, both written by scripts/figures/still.py, and the browser asks only for the one in sight.
 */
export function Drawn({ name, alt, width, height, className }: { name: string; alt: string; width?: number; height?: number; className: string }) {
  return (
    <>
      {["", "-night"].map((night) => (
        <img key={night} src={`${base}/figures/${name}${night}.svg`} alt={alt} width={width} height={height} {...LAZY} className={`${night ? "by-night" : "by-day"} ${className}`} />
      ))}
    </>
  )
}
