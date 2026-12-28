// The Tower: the other side of the board, without falls and with the areas grouped in another way.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(query) {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 1440, height: 900 } })).newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(site.url + query)
  await page.waitForSelector('body[data-ready]')
  return page
}
const commands = (page) => page.evaluate(() => kyrie.gameLog().commands)
const background = (page) => page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage)

test('the board is chosen at the start, and a reload keeps it', { timeout: 60000 }, async () => {
  const page = await open('')
  assert.match(await background(page), /dungeon\.jpg/)
  await page.selectOption('#side', 'tower')
  assert.match(await background(page), /tower\.jpg/)
  // The other options redraw the form and must not forget it.
  await page.check('#stances')
  await page.check('#two')
  await page.uncheck('#two')
  assert.equal(await page.inputValue('#side'), 'tower')
  await page.click('button[data-command="start rogue"]')
  assert.deepEqual(await commands(page), ['start rogue normal stances tower'])
  const names = await page.locator('.track .name').allTextContents()
  assert.deepEqual(names, ['El Pórtico', 'Peldaños Resbaladizos', 'Ascenso Escarpado', 'Alturas Vertiginosas'])
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  assert.deepEqual(await page.locator('.track .name').allTextContents(), names)
  assert.deepEqual(page.problems, [])
})

test('without choosing, the game is still the Dungeon', { timeout: 30000 }, async () => {
  const page = await open('?seed=3')
  await page.click('button[data-command="start rogue"]')
  assert.deepEqual(await commands(page), ['start rogue normal'])
  assert.deepEqual(await page.locator('.track .name').allTextContents(), ['Las Cloacas', 'El Calabozo', 'Las Catacumbas', 'La Fortaleza Hundida'])
  assert.deepEqual(await page.$$eval('.slab:has(svg)', (slabs) => slabs.map((slab) => slab.textContent)), ['2', '4', '7', '10'])
})

test('the seals, the floors and the bosses of the screen are the ones of the rules', { timeout: 120000 }, async () => {
  const page = await open('?seed=1')
  // Many short games reach every area between them.
  const seen = await page.evaluate(() => {
    const areas = {}
    const falls = []
    for (let game = 0; game < 400 && Object.keys(areas).length < 7; game++) {
      if (kyrie.state().phase !== 'Setup') {
        const again = [...document.querySelectorAll('#actions button')].at(-1)
        again.click()
      }
      kyrie.play(`start ${['priestess', 'crusader', 'mage', 'rogue'][game % 4]} normal tower`)
      for (let i = 0; i < 900 && kyrie.state().actions.length; i++) {
        const { area, floor, boss, actions } = kyrie.state()
        areas[area] ??= {
          floor, boss: Boolean(boss),
          label: document.querySelector('.track').ariaLabel,
          sealed: Boolean(document.querySelector('.slab.now svg')),
        }
        if (/caes al piso|te hace caer/.test(document.querySelector('main').textContent + [...document.querySelectorAll('main [aria-label]')].map((node) => node.ariaLabel).join())) falls.push(area)
        const good = ['attack', 'strike', 'roll', 'accept', 'leave'].find((name) => actions.includes(name))
        kyrie.play(good ?? actions[(i * 7 + game) % actions.length])
      }
    }
    return { areas, falls }
  })
  assert.ok(Object.keys(seen.areas).length >= 5, `reached ${Object.keys(seen.areas)}`)
  const names = ['El Pórtico', 'Peldaños Resbaladizos', 'Ascenso Escarpado', 'Alturas Vertiginosas']
  for (const [area, { floor, boss, label, sealed }] of Object.entries(seen.areas)) {
    assert.equal(label, `Piso ${floor}: ${names[floor - 1]}. Zona ${area} de 10`)
    assert.equal(sealed, boss, `area ${area}`)
  }
  assert.deepEqual(seen.falls, [])
  assert.deepEqual(await page.$$eval('.slab:has(svg)', (slabs) => slabs.map((slab) => slab.textContent)), ['3', '5', '8', '10'])
  assert.deepEqual(page.problems, [])
})

test('the chronicle climbs instead of going down', { timeout: 60000 }, async () => {
  const page = await open('?seed=2')
  await page.evaluate(() => {
    for (let seed = 0; seed < 60 && kyrie.state().area < 2; seed++) {
      if (kyrie.state().phase !== 'Setup') [...document.querySelectorAll('#actions button')].at(-1).click()
      kyrie.play('start crusader normal tower')
      for (let i = 0; i < 300 && kyrie.state().actions.length && kyrie.state().area < 2; i++) {
        const { actions } = kyrie.state()
        kyrie.play(['attack', 'strike', 'roll', 'accept', 'leave'].find((name) => actions.includes(name)) ?? actions[i % actions.length])
      }
    }
  })
  await page.waitForFunction(() => /Comienza/.test(document.querySelector('#chronicle').innerText))
  const told = await page.locator('#chronicle').innerText()
  assert.match(told, /Comienza el ascenso del Cruzado por la Torre/)
  assert.match(told, /Come al subir|Sube sin comida/)
  assert.match(told, /Zona 2, El Pórtico/)
  assert.doesNotMatch(told, /descen/i)
})

test('the long names of the floors keep the header on one line', { timeout: 60000 }, async () => {
  const page = await open('?seed=2')
  await page.evaluate(() => kyrie.play('start rogue normal tower'))
  for (const [width, height] of [[1280, 720], [1366, 768], [1440, 900], [1600, 900], [1920, 1080], [2560, 1440]]) {
    await page.setViewportSize({ width, height })
    // The name of the present floor is the widest one, so every floor takes its turn.
    const gaps = await page.evaluate(() => {
      const floors = [...document.querySelectorAll('.floor')]
      return floors.map((floor) => {
        for (const other of floors) other.className = other === floor ? 'floor now' : 'floor'
        const [title, nav] = ['h1', 'nav'].map((name) => document.querySelector(name).getBoundingClientRect().top)
        return Math.abs(title - nav)
      })
    })
    assert.ok(gaps.every((gap) => gap < 20), `${width}: ${gaps}`)
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${width} scrolls sideways`)
  }
})
