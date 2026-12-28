// Nobody can scroll the big screen while playing from a phone, so the table always fits.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { loadEngine } from '../web/src/engine.js'

const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(url, options = {}) {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', ...options })).newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(url)
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')

/** The commands of a game with varied choices. */
function gameOf(seed, starts) {
  const commands = []
  for (let i = 0; i < 90; i++) {
    const { actions } = replay({ seed, commands })
    if (!actions.length) break
    commands.push(starts[i] ?? actions[(i * 7 + seed) % actions.length])
  }
  return commands
}

/** What is cut or needs scrolling now. */
const misfits = (page) => page.evaluate(async () => {
  await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
  await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
  const wrong = []
  const root = document.documentElement
  if (root.scrollHeight > innerHeight || root.scrollWidth > innerWidth) wrong.push(`page ${root.scrollWidth} x ${root.scrollHeight}`)
  const side = document.querySelector('.side')
  if (side.scrollHeight > side.clientHeight || side.scrollWidth > side.clientWidth) wrong.push(`side ${side.scrollHeight} in ${side.clientHeight}`)
  for (const node of document.querySelectorAll('header button, #coach, .room, .hero, #actions > *, #actions button, #cards .card, #news')) {
    const { top, left, right, bottom, width } = node.getBoundingClientRect()
    if (width && (top < -1 || left < -1 || bottom > innerHeight + 1 || right > innerWidth + 1)) wrong.push(`${node.id || node.className || node.textContent} ends at ${Math.round(right)}, ${Math.round(bottom)}`)
  }
  const size = Math.min(...[...document.querySelectorAll('#actions button, #prompt, #actions p')].map((node) => parseFloat(getComputedStyle(node).fontSize) * node.getBoundingClientRect().width / node.offsetWidth).filter(Boolean))
  if (size < 9) wrong.push(`text of ${size.toFixed(1)}px`)
  return wrong
})

const PARTIES = { 'one hero': ['start rogue normal'], 'two heroes': ['pair mage', 'start rogue normal'], 'the Tower': ['start mage normal tower'] }
for (const [width, height] of [[1024, 768], [1280, 720], [1366, 768], [1440, 900], [1920, 1080]]) {
  test(`the whole table fits in ${width} x ${height}`, { timeout: 120000 }, async () => {
    await Promise.all(Object.entries(PARTIES).map(async ([name, starts]) => {
      const page = await open(`${site.url}?seed=3`, { viewport: { width, height } })
      await ready(page)
      assert.deepEqual(await misfits(page), [], `${name}, before starting`)
      for (const [i, command] of gameOf(3, starts).entries()) {
        await page.evaluate((c) => kyrie.play(c), command)
        const phase = await page.evaluate(() => kyrie.state().phase)
        assert.deepEqual(await misfits(page), [], `${name}, step ${i}, ${command}, ${phase}`)
      }
      assert.deepEqual(page.problems, [])
    }))
  })
}

test('the table fits again when the window changes, and grows back', { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=3`, { viewport: { width: 1920, height: 1080 } })
  await ready(page)
  for (const command of gameOf(3, ['start rogue normal']).slice(0, 2)) await page.evaluate((c) => kyrie.play(c), command)
  const width = () => page.evaluate(() => document.querySelector('#prompt').getBoundingClientRect().height)
  const large = await width()
  await page.setViewportSize({ width: 1280, height: 720 })
  assert.deepEqual(await misfits(page), [])
  await page.setViewportSize({ width: 1920, height: 1080 })
  assert.deepEqual(await misfits(page), [])
  assert.equal(await width(), large)
})

test('the last move stays in view and a button opens the whole chronicle', { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=3`, { viewport: { width: 1440, height: 900 } })
  await ready(page)
  assert.ok(await page.locator('#news').isHidden())
  await page.evaluate(() => kyrie.play('start rogue normal'))
  assert.match(await page.locator('#news').innerText(), /Comienza el descenso/)
  for (const command of gameOf(3, ['start rogue normal']).slice(1, 20)) await page.evaluate((c) => kyrie.play(c), command)
  assert.doesNotMatch(await page.locator('#news').innerText(), /Comienza/)
  assert.ok(await page.locator('#chronicle').isHidden())
  await page.click('#tell')
  assert.ok(await page.locator('#chronicle li').first().isVisible())
  assert.match(await page.locator('#chronicle li').last().innerText(), /Comienza el descenso/)
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#chronicle').isHidden())
})

test('a phone has the whole chronicle in a tab', { timeout: 90000 }, async () => {
  const table = await open(`${site.url}?seed=3`, { viewport: { width: 1440, height: 900 } })
  await ready(table)
  // What happened before the phone came is told too.
  await table.evaluate(() => kyrie.play('start rogue normal'))
  await table.click('#connect')
  await table.waitForSelector('#invite[href]')
  const phone = await open(await table.getAttribute('#invite', 'href'), { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })
  await phone.waitForSelector('body[data-connected=true]', { timeout: 40000 })
  assert.ok(await phone.locator('#actions').isVisible())
  await phone.getByRole('tab', { name: 'Crónica' }).click()
  assert.ok(await phone.locator('#actions').isHidden())
  await phone.locator('#chronicle').getByText(/Comienza el descenso/).waitFor()
  for (const command of gameOf(3, ['start rogue normal']).slice(1, 30)) await table.evaluate((c) => kyrie.play(c), command)
  const told = (page) => page.evaluate(() => [...document.querySelectorAll('#chronicle li')].map((node) => node.textContent))
  const whole = await told(table)
  assert.ok(whole.length > 20)
  await phone.waitForFunction((n) => document.querySelectorAll('#chronicle li').length === n, whole.length)
  assert.deepEqual(await told(phone), whole)
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await phone.getByRole('tab', { name: 'Partida' }).click()
  assert.ok(await phone.locator('#actions').isVisible())
  assert.deepEqual([...table.problems, ...phone.problems], [])
})
