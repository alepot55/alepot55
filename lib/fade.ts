import { flushSync } from "react-dom"

/** the reader asked the system for less motion: things fade where they would travel */
export const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

/** what the change in course has named, to be put back. A newer change does it first, or it would be in its picture */
let clean: (() => void) | null = null

/**
 * A change of the whole page, and the screen that goes from how it was to how it is (View Transitions). How long it takes and
 * what each name does is in app/styles/motion.css and app/styles/bar.css. Where the browser has none there is the change alone. A
 * change that answers `false` has nothing to show yet: the page must not go away and come back the same.
 */
export function turn(change: () => void | Promise<void | false>, after: () => void = () => {}) {
  const root = document.documentElement
  clean?.()
  // the index lies over the bar, so there the bar is not a thing of its own
  if (document.querySelector("dialog[open]")) root.dataset.whole = ""
  const mine = () => {
    delete root.dataset.whole
    after()
  }
  clean = mine
  const done = () => {
    if (clean !== mine) return
    clean = null
    mine()
  }
  if (!("startViewTransition" in document)) return void Promise.resolve(change()).finally(done)
  const t = document.startViewTransition(async () => {
    if ((await change()) === false) t.skipTransition()
  })
  t.finished.finally(done)
  // a newer change skips the one before, which is not an error
  t.ready.catch(() => {})
  t.updateCallbackDone.catch(() => {})
}

/**
 * A change of one part of the page. A copy of how it was lies over it and goes away, so the new state is there at once, and a
 * second press finds it: a view transition would keep the hand off the part until the end. `held` is for what follows a
 * hand that has not let go: it is quicker, and the slider is not in it.
 */
export function dissolve(part: HTMLElement | null, change: () => void, held = false) {
  part?.querySelector(":scope > [data-was]")?.remove()
  const was = part?.cloneNode(true) as HTMLElement | undefined
  // a copy of a canvas is empty
  const drawn = part?.querySelectorAll("canvas") ?? []
  was?.querySelectorAll("canvas").forEach((c, i) => c.getContext("2d")?.drawImage(drawn[i], 0, 0))
  flushSync(change)
  if (!was) return
  was.dataset.was = held ? "held" : ""
  was.inert = true
  was.addEventListener("animationend", () => was.remove())
  part!.append(was)
}
