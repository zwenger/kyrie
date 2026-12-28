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
    files[name] = width === 100 ? `${name}.svg` : `${name}.jpg`
    if (width === 100) return writeFileSync(join(root, 'web/assets', files[name]), svg)
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: width > 1100 ? 1 : 1.6 })
    await page.setContent(`<body style="margin:0">${printed}${svg}`)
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
