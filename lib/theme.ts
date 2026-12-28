/** The colour of the page in each theme, for the bar of the browser, which cannot read the stylesheet. */
export const PAPER = { light: "#eef1ee", dark: "#000000" }

/**
 * The same two, written another way. When the page changes React looks in <head> for the tags it is about to write, and takes
 * as its own any with the same name and content. Written like `PAPER`, the tag of the script was one of those: it went away
 * with the old page, and the bar had the colour of the system under a page of the other one.
 */
const BAR: typeof PAPER = { light: "#EEF1EE", dark: "#000" }

/**
 * Which of the two themes the page wears. It runs in <head> before the page is painted, as text (`script`
 * below), so it uses nothing from outside itself. In a build it is above the stylesheets (scripts/head.mjs), or it would wait for them. The page is light, whatever the system has, until the reader presses the
 * control. What is kept is only a choice that differs from what the page would wear by itself.
 *
 * Dark Reader (the extension) would repaint the light page in colours of its own. Who has it on wants a dark page, and
 * there is one: so when it shows itself the page goes dark, and the extension is asked to leave. It marks <html> as it
 * starts, and the observer answers before the next frame. That it was here is remembered, so the next page starts dark.
 */
function run(paper: typeof PAPER) {
  type Theme = keyof typeof PAPER
  const root = document.documentElement
  // with a name in front: other pages of alepot55.github.io keep things in the same place
  const keep = (name: string, value?: string | null) => {
    const key = "alepot55:" + name
    try {
      if (value === undefined) return localStorage.getItem(key)
      if (value) localStorage.setItem(key, value)
      else localStorage.removeItem(key)
    } catch {
      /* no storage: a choice lasts as long as the page */
    }
    return null
  }

  let choice = keep("theme") as Theme | null
  let extension = !!keep("dark-reader")
  const own = (): Theme => (extension ? "dark" : "light")
  const now = () => choice ?? own()

  const bar = document.createElement("meta")
  bar.name = "theme-color"
  // what a browser paints before the stylesheet is here, or a dark page would start from a white one
  const scheme = document.createElement("meta")
  scheme.name = "color-scheme"
  document.head.prepend(bar, scheme)
  const wear = () => {
    const theme = now()
    if (bar.content !== paper[theme]) bar.content = paper[theme]
    scheme.content = theme
    if (root.dataset.theme === theme) return
    root.dataset.theme = theme
    dispatchEvent(new Event("theme"))
  }

  // Its usual way of working names a scheme on <html>, the older ones put a style over the whole page. By the time this
  // is read it may have left by itself, and then the records say what was there
  let here = false
  /** it was asked to leave, so the colours are all ours */
  let asked = false
  const meet = (records: MutationRecord[]) => {
    const said = root.dataset.darkreaderScheme ?? records.find((r) => r.attributeName === "data-darkreader-scheme" && r.oldValue)?.oldValue
    const style = document.getElementById("dark-reader-style")
    if (!said && !style) {
      here ||= records.length > 0
      return
    }
    here = true
    // it can also dim a light page, and that one is left to it. A style that turns the colours has a rule that turns the
    // pictures back, and a static one has a ground
    const dark = said ? said === "dark" : /Reverse rule/.test(style!.textContent!) || parseInt(getComputedStyle(root).backgroundColor.slice(4)) < 128
    extension = dark
    // set to dim, it is not wanted on a page that is dark already
    if (dark || now() === "dark") {
      if (!asked) {
        asked = true
        const lock = document.createElement("meta")
        lock.name = "darkreader-lock"
        document.head.append(lock)
      }
      style?.remove()
    }
    keep("dark-reader", dark ? "on" : null)
    wear()
  }
  // what it paints with while it waits for its settings
  document.querySelector(".darkreader--fallback")?.remove()
  meet([])
  wear()
  new MutationObserver(meet).observe(root, { attributes: true, attributeOldValue: true, attributeFilter: ["data-darkreader-mode", "data-darkreader-scheme"] })
  // as it leaves it puts back the colour the bar had when it came, and the page may have changed since
  new MutationObserver(() => asked && wear()).observe(bar, { attributes: true })

  // it was here last time. If it does not come it was turned off, and the next page is light again.
  // This one stays as it is: nothing turns white under the eyes of a reader
  if (extension) addEventListener("load", () => setTimeout(() => here || keep("dark-reader", null), 3000))

  addEventListener("storage", (e) => {
    if (e.key !== "alepot55:theme") return
    choice = e.newValue as Theme | null
    wear()
  })
  let last: ViewTransition
  document.addEventListener("click", (e) => {
    if (!(e.target instanceof Element && e.target.closest("[data-press=theme]"))) return
    const other = now() === "dark" ? "light" : "dark"
    // the page was dark for an extension that did not come: from here on it is the reader who says
    extension &&= here || !!keep("dark-reader")
    choice = other === own() ? null : other
    keep("theme", choice)
    // One fade for the whole page. The parts of it that fade by themselves are held, or each would turn at its own pace
    const turn = () => {
      root.dataset.still = ""
      wear()
      meet([])
      void document.body.offsetWidth
      delete root.dataset.still
    }
    if (!document.startViewTransition) return turn()
    root.dataset.whole = "theme"
    const t = (last = document.startViewTransition(turn))
    t.ready.catch(() => {})
    t.finished.finally(() => last === t && delete root.dataset.whole)
  })
}

export const script = `(${run})(${JSON.stringify(BAR)})`
