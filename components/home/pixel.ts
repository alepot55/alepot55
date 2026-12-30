/**
 * Starts an element on a whole pixel of the screen: `--x` and `--y`, less than a pixel each, are in its place in the stylesheet.
 * A browser draws apart what slides or fades, from a whole pixel, and as it stops it draws it again where it is: with the map
 * between two pixels, some of its squares went over by one at that moment. A transform would not do, because it moves both.
 * It runs also as text, before the page is painted, so it uses nothing from outside itself.
 */
export function onPixel(el: HTMLElement) {
  const put = (x: number, y: number) => {
    el.style.setProperty("--x", `${x}px`)
    el.style.setProperty("--y", `${y}px`)
  }
  put(0, 0)
  const box = el.getBoundingClientRect()
  const off = (v: number) => Math.round(v * devicePixelRatio) / devicePixelRatio - v
  put(off(box.left + scrollX), off(box.top + scrollY))
}

/** The letters may come after this text and before the first paint, and on a phone the map stands under words: so once more in that frame */
export const firstOnPixel = `(put => { put(); requestAnimationFrame(put); document.fonts.ready.then(put) })(() => (${onPixel})(document.querySelector(".first")))`
