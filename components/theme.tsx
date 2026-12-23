import { By } from "@/components/figures/by"

/** The other theme, by name. lib/theme.ts answers the press, before React is there too, and without scripts there is nothing to press. */
export function Theme({ className = "" }: { className?: string }) {
  return (
    <button type="button" data-press="theme" className={`link py-3 ${className}`}>
      <By day="Dark" night="Light" />
      <span className="lg:max-xl:sr-only"> page</span>
    </button>
  )
}
