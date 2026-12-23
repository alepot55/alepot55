"use client"

import type { CSSProperties, ReactNode } from "react"

/** Two or more states of a figure, one at a time. */
export function Choice<T extends string>({
  label,
  options,
  value,
  onChange,
}: {
  label: string
  options: readonly (readonly [T, string])[]
  value: T
  onChange: (v: T) => void
}) {
  return (
    <div role="group" aria-label={label} className="control flex flex-wrap gap-x-6 text-note">
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={() => onChange(v)}
          className={`h-11 border-b-2 transition-colors duration-150 ${value === v ? "border-ink text-ink" : "border-transparent text-mute hover:text-ink"}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

/** One number the reader moves. The words at the left name it, the ones at the right say its value. */
export function Slide({
  label,
  text,
  value,
  min,
  max,
  step = 1,
  onChange,
}: {
  label: string
  text: ReactNode
  value: number
  min: number
  max: number
  step?: number
  onChange: (v: number) => void
}) {
  return (
    <label className="control block text-note">
      <span className="narrow flex justify-between gap-4">
        <span className="text-mute">{label}</span>
        <span className="font-semibold">{text}</span>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        aria-label={label}
      />
    </label>
  )
}

/** what each colour stands for */
export function Key({ items, className = "" }: { items: [string, ReactNode][]; className?: string }) {
  return (
    <ul role="list" className={`narrow flex flex-wrap gap-x-7 gap-y-1 text-note ${className}`}>
      {items.map(([colour, text], i) => (
        <li key={i} className="flex gap-2">
          <span className={`mt-[0.32rem] size-3 shrink-0 ${colour}`} aria-hidden="true" />
          <span>{text}</span>
        </li>
      ))}
    </ul>
  )
}
