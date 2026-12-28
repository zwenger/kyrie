// The big screen cannot be scrolled from a phone, so its side column always fits in the height it has.
// It gives up the least it can: first a little size, then the text of the rooms, which the board shows too, then the details of the hero.
const LAYOUTS = ['whole', 'short', 'tight']
const READABLE = .8
const SMALLEST = .4
const STEP = .05

/** Keeps the content of `side` inside it. Call `fit` after painting. */
export function keepFitting(side) {
  const over = () => side.scrollHeight > side.clientHeight || side.scrollWidth > side.clientWidth
  // One column is a page that scrolls, on a screen that can be touched.
  const narrow = matchMedia('(max-width: 60rem)')

  function fit() {
    side.dataset.fit = LAYOUTS[0]
    side.style.setProperty('--zoom', 1)
    if (narrow.matches) return
    for (const layout of LAYOUTS) {
      side.dataset.fit = layout
      const least = layout === LAYOUTS.at(-1) ? SMALLEST : READABLE
      for (let zoom = 1; zoom > least - STEP / 2; zoom -= STEP) {
        side.style.setProperty('--zoom', zoom.toFixed(2))
        if (!over()) return
      }
    }
  }

  // The column changes with the window and with the words of the tutorial. Its content can grow later, when a picture arrives.
  let size = ''
  const watcher = new ResizeObserver(() => {
    const now = `${side.clientWidth} ${side.clientHeight}`
    if (now !== size || (!narrow.matches && over())) fit()
    size = now
  })
  for (const node of [side, ...side.children]) watcher.observe(node)
  return fit
}
