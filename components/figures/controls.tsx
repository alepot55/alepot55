"use client"

import { useRef, type CSSProperties, type MouseEvent, type ReactNode } from "react"
import { calm, dissolve } from "@/lib/fade"

/** What a press changes in a figure, in one fade: the marks, the words and the button go to the next state together. */
export const change = (e: MouseEvent, to: () => void) => dissolve(e.currentTarget.closest(".figure, .play"), to)

/**
 * What goes along with a hand that has not let go, or with a clock: the marks follow it, or with less motion fade behind it. A
 * canvas is too much to copy at each step.
 */
export function follow(target: EventTarget | null, to: () => void) {
  if (calm()) dissolve((target as Element | null)?.closest<HTMLElement>(".figure:not(:has(canvas))") ?? null, to, true)
  else to()
}

/** black in the same frame as the press, and the ground of a figure under a pointer. Then it is let go, or it stays, if it is a choice */
export const BUTTON = "narrow select-none leading-tight hover:bg-field active:bg-ink active:text-paper active:duration-0"

/** Two or more states of a figure, one at a time: equal cells, the chosen one black. */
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
    <div role="group" aria-label={label} className={`control grid grid-flow-col border border-ink sm:w-fit sm:max-w-full ${options.length > 4 ? "max-sm:text-data sm:text-note" : "auto-cols-fr text-note"}`}>
      {options.map(([v, text]) => (
        <button
          key={v}
          type="button"
          aria-pressed={value === v}
          onClick={(e) => value !== v && change(e, () => onChange(v))}
          className={`min-h-12 min-w-0 px-1.5 sm:min-h-11 sm:px-5 ${value === v ? "narrow bg-ink leading-tight text-paper" : BUTTON}`}
        >
          {text}
        </button>
      ))}
    </div>
  )
}

/**
 * Something the figure does when asked. A link looks like a link, this looks like a button. When there is nothing to do it says
 * so and stays: `disabled` would take the focus away from whoever has just pressed it with a key.
 */
export function Press({ children, onClick, disabled, className = "" }: { children: ReactNode; onClick: () => void; disabled?: boolean; className?: string }) {
  return (
    <button
      type="button"
      onClick={disabled ? undefined : (e) => change(e, onClick)}
      aria-disabled={disabled}
      className={`control min-h-12 min-w-[4.5rem] max-sm:flex-1 border px-4 text-note sm:min-h-11 ${
        disabled ? "narrow cursor-default select-none border-line leading-tight text-mute" : `border-ink ${BUTTON}`
      } ${className}`}
    >
      {children}
    </button>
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
  say,
  onChange,
}: {
  label: string
  text: ReactNode
  value: number
  min: number
  max: number
  step?: number
  /** the value in words, for who hears it, where `text` is not the value */
  say?: string
  onChange: (v: number) => void
}) {
  // a finger that scrolls the page may start here: when the page takes the gesture, the number goes back
  const before = useRef(value)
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
        onPointerDown={() => (before.current = value)}
        onPointerCancel={() => onChange(before.current)}
        onChange={(e) => {
          const v = Number(e.target.value)
          follow(e.target, () => onChange(v))
        }}
        style={{ "--at": `${((value - min) / (max - min)) * 100}%` } as CSSProperties}
        aria-label={label}
        aria-valuetext={say ?? String(text)}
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
