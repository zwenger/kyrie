// Draws the cards in art/draw and puts them in the game.
//   npm run art              every card
//   npm run art -- ghost     only the ones named
import { execFileSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'

const root = new URL('../', import.meta.url).pathname
const only = process.argv.slice(2)
const manifestFile = join(root, 'web/assets/manifest.json')
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))
const folder = mkdtempSync(join(tmpdir(), 'kyrie-art-'))
const browser = await chromium.launch({ channel: 'chrome' })
try {
  const cards = JSON.parse(execFileSync('python3', ['-B', join(root, 'art/draw/cards.py'), folder], { encoding: 'utf8' }))
  const unknown = only.filter((name) => !Object.values(cards).includes(name))
  if (unknown.length) throw new Error(`No drawing called ${unknown.join(', ')}`)
  const drawings = only.length ? only : [...new Set(Object.values(cards))]
  await Promise.all(drawings.map(async (name) => {
    const svg = readFileSync(join(folder, `${name}.svg`), 'utf8')
    const page = await browser.newPage({ viewport: { width: Number(svg.match(/ width="(\d+)"/)[1]), height: 700 }, deviceScaleFactor: 1.6 })
    await page.setContent(`<body style="margin:0">${svg}`)
    await page.screenshot({ path: join(root, `web/assets/${name}.jpg`), type: 'jpeg', quality: 84 })
    await page.close()
  }))
  for (const [id, name] of Object.entries(cards)) if (drawings.includes(name)) manifest.images[id] = `${name}.jpg`
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`${drawings.length} cards drawn`)
} finally {
  await browser.close()
  rmSync(folder, { recursive: true })
}
