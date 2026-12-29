// Draws the cards, boards and emblems in art/draw and puts them in the game.
//   npm run art              every drawing
//   npm run art -- ghost     only the ones named
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { symbols } from '../web/src/icons.js'

const root = new URL('../', import.meta.url).pathname
const only = process.argv.slice(2)
const manifestFile = join(root, 'web/assets/manifest.json')
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const folder = mkdtempSync(join(tmpdir(), 'kyrie-art-'))
// The boards print the same symbols as the cards.
const printed = `<svg width="0" height="0" style="position:absolute">${Object.entries(symbols()).map(([id, [box, body]]) => `<symbol id="${id}" viewBox="0 0 ${box} ${box}">${body}</symbol>`).join('')}</svg>`
const files = {}
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const cards = JSON.parse(execFileSync('python3', ['-B', join(root, 'art/draw/cards.py'), folder], { encoding: 'utf8' }))
  const unknown = only.filter((name) => !Object.values(cards).includes(name))
  if (unknown.length) throw new Error(`No drawing called ${unknown.join(', ')}`)
  const drawings = only.length ? only : [...new Set(Object.values(cards))]
  await Promise.all(drawings.map(async (name) => {
    const svg = readFileSync(join(folder, `${name}.svg`), 'utf8')
    const [, width, height] = svg.match(/ width="(\d+)" height="(\d+)"/).map(Number)
    // Emblems have cut corners and must stay sharp at any size, so the game gets the SVG itself.
    const clear = svg.includes(' data-clear')
    files[name] = width === 100 ? `${name}.svg` : clear ? `${name}.webp` : `${name}.jpg`
    if (width === 100) return writeFileSync(join(root, 'web/assets', files[name]), svg)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: width > 1100 ? 1 : 1.6 })
    await page.setContent(`<body style="margin:0;background:none">${printed}${svg}`)
    if (clear) {
      // Chrome takes no webp pictures of a page, but a canvas writes them, and they keep what is transparent.
      const shot = await page.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width, height } })
      const webp = await page.evaluate(async (png) => {
        const image = Object.assign(new Image(), { src: `data:image/png;base64,${png}` })
        await image.decode()
        const canvas = Object.assign(document.createElement('canvas'), { width: image.width, height: image.height })
        canvas.getContext('2d').drawImage(image, 0, 0)
        return canvas.toDataURL('image/webp', .88).split(',')[1]
      }, shot.toString('base64'))
      writeFileSync(join(root, 'web/assets', files[name]), Buffer.from(webp, 'base64'))
      return page.close()
    }
    await page.screenshot({ path: join(root, `web/assets/${name}.jpg`), type: 'jpeg', quality: 84 })
    await page.close()
  }))
  for (const [id, name] of Object.entries(cards)) if (drawings.includes(name)) manifest.images[id] = files[name]
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`${drawings.length} drawings done`)
} finally {
  await browser.close()
  rmSync(folder, { recursive: true })
}
