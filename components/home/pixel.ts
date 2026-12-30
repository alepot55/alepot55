/**
 * Starts an element on a whole pixel of the screen: `--x` and `--y`, less than a pixel each, are in its place in the stylesheet.
 * A browser draws apart what slides or fades, from a whole pixel, and as it stops it draws it again where it is: with the map
 * between two pixels, some of its squares went over by one at that moment. A transform would not do, because it moves both.
 * A name that goes over it with the page (`data-over`) is put on one too: its letters went over by half a pixel in the same way.
 * It runs also as text, before the page is painted, so it uses nothing from outside itself.
 */
export function onPixel(el: HTMLElement) {
  const off = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio - v
  for (const part of [el, ...el.querySelectorAll<HTMLElement>("[data-over]")]) {
    const put = (x: number, y: number) => {
      part.style.setProperty("--x", `${x}px`)
      part.style.setProperty("--y", `${y}px`)
    }
    put(0, 0)
    const box = part.getBoundingClientRect()
    put(off(box.left + scrollX), off(box.top + scrollY))
  }
}

export const firstOnPixel = `(${onPixel})(document.querySelector(".first"))`
