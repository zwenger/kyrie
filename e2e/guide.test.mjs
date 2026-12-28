// The cheat sheet: always at hand, and with every symbol the cards can show.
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

async function open(path = '', viewport = { width: 1440, height: 900 }) {
  const page = await (await browser.newContext({ viewport, reducedMotion: 'reduce' })).newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(site.url + path)
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')
const chosen = (page) => page.locator('#guide [aria-selected=true]').innerText()

test('the guide opens on what the player is doing', { timeout: 60000 }, async () => {
  const page = await open('?seed=3')
  await ready(page)
  await page.click('#help')
  assert.equal(await chosen(page), 'La partida')
  assert.ok(await page.locator('#guide').getByText('Desciende').first().isVisible())
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#guide').isHidden())

  await page.evaluate(() => {
    kyrie.play('start crusader normal')
    for (let i = 0; i < 300 && kyrie.state().phase !== 'Fight'; i++) kyrie.play(kyrie.state().actions[0])
  })
  assert.equal(await page.evaluate(() => kyrie.state().phase), 'Fight')
  const before = await page.evaluate(() => JSON.stringify(kyrie.gameLog()))
  await page.keyboard.press('?')
  assert.equal(await chosen(page), 'El combate')
  await page.keyboard.press('ArrowRight')
  assert.equal(await chosen(page), 'Los símbolos')
  assert.ok(await page.locator('#guide').getByText('Poción de hielo').isVisible())
  assert.equal(await page.locator('#guide [role=tabpanel]:visible').count(), 1)
  await page.keyboard.press('Escape')
  assert.equal(await page.evaluate(() => JSON.stringify(kyrie.gameLog())), before)
  // The button does not push the header onto a second line.
  const [title, nav] = await page.evaluate(() => ['h1', 'nav'].map((name) => document.querySelector(name).getBoundingClientRect().top))
  assert.ok(Math.abs(title - nav) < 20, `title at ${title}, buttons at ${nav}`)
  assert.deepEqual(page.problems, [])
})

test('every symbol on the cards is in the guide', { timeout: 90000 }, async () => {
  const page = await open('?seed=1')
  await ready(page)
  await page.click('#help')
  const missing = await page.evaluate(() => {
    // Same drawing, same symbol. Labels say which one is missing.
    const known = new Set([...document.querySelectorAll('#guide svg')].map((svg) => svg.innerHTML))
    const missing = new Set()
    const look = () => {
      for (const svg of document.querySelectorAll('#board svg')) if (!known.has(svg.innerHTML)) missing.add(svg.parentElement.ariaLabel ?? svg.parentElement.className)
    }
    for (const party of [['start priestess normal'], ['start crusader normal tower'], ['start mage normal'], ['pair rogue', 'start crusader normal']]) {
      for (const command of party) kyrie.play(command)
      for (let i = 0; i < 300 && kyrie.state().actions.length; i++) {
        const { actions } = kyrie.state()
        kyrie.play(actions[(i * 7) % actions.length])
        look()
      }
      document.querySelector('#restart').hidden ? [...document.querySelectorAll('#actions button')].at(-1).click() : (document.querySelector('#restart').click(), document.querySelector('#restart').click())
    }
    return [...missing]
  })
  assert.deepEqual(missing, [])
  assert.deepEqual(page.problems, [])
})

test('a phone has the guide too, and it fits', { timeout: 30000 }, async () => {
  const page = await open('phone.html', { width: 375, height: 667 })
  await page.click('#help')
  for (const name of ['La partida', 'El combate', 'Los símbolos']) {
    await page.getByRole('tab', { name }).click()
    const { left, right, bottom, inner, outer } = await page.evaluate(() => {
      const guide = document.querySelector('#guide')
      const { left, right, bottom } = guide.getBoundingClientRect()
      return { left, right, bottom, inner: guide.scrollWidth, outer: guide.clientWidth }
    })
    assert.ok(left >= 0 && right <= 375 && bottom <= 667, `${name}: ${left} ${right} ${bottom}`)
    assert.ok(inner <= outer, `${name} scrolls sideways`)
  }
  await page.getByRole('button', { name: 'Cerrar' }).click()
  assert.ok(await page.locator('#guide').isHidden())
  assert.deepEqual(page.problems, [])
})
