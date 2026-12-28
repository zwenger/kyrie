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

async function open(url) {
  const context = await browser.newContext()
  const page = await context.newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(url)
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')
const state = (page) => page.evaluate(() => kyrie.state())
const command = (name) => `button[data-command^="${name}"]`

/** Clicks the first button on offer until the game ends. */
async function finish(page) {
  for (let i = 0; i < 600; i++) {
    const phase = await page.evaluate(() => document.body.dataset.phase)
    if (phase === 'Won' || phase === 'Lost') return phase
    const buttons = page.locator('#actions .actions button')
    // The later choices differ from game to game, so cycle through them.
    await buttons.nth(i % 7 === 0 ? (await buttons.count()) - 1 : 0).click()
  }
  assert.fail('the game never ended')
}

test('one device: the mouse plays whole games', { timeout: 120000 }, async () => {
  for (const [seed, name] of [[7, 'priestess'], [8, 'rogue'], [9, 'mage'], [10, 'crusader']]) {
    const page = await open(`${site.url}?seed=${seed}`)
    await ready(page)
    await page.click(command(`start ${name}`))
    await finish(page)
    const log = await page.evaluate(() => kyrie.log())
    assert.deepEqual(log.filter((entry) => entry.event === 'command.rejected'), [])
    assert.equal(log.filter((entry) => entry.event === 'game.finished').length, 1)
    assert.ok(!(await page.textContent('body')).match(/undefined|\[object|NaN/))
    assert.deepEqual(page.problems, [])
    await page.getByText('Descend again').click()
    assert.equal((await state(page)).phase, 'Setup')
  }
})

test('every command has words on the button', { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=1`)
  await ready(page)
  await page.click(command('start mage'))
  const unnamed = new Set()
  for (let i = 0; i < 400 && (await state(page)).actions.length; i++) {
    const labels = await page.$$eval('#actions button[data-command]', (nodes) => nodes.map((node) => [node.dataset.command, node.textContent]))
    for (const [name, text] of labels) if (!text || text === name || /undefined|null/.test(text)) unnamed.add(name)
    await page.evaluate((n) => { const { actions } = kyrie.state(); kyrie.play(actions[n % actions.length]) }, i * 5)
  }
  assert.deepEqual([...unnamed], [])
  assert.deepEqual(page.problems, [])
})

test('a reload keeps the game, and a new game asks first', { timeout: 30000 }, async () => {
  const page = await open(site.url)
  await ready(page)
  await page.click(command('start rogue'))
  const before = await state(page)
  await page.reload()
  await ready(page)
  assert.deepEqual(await state(page), before)
  await page.click('#restart')
  assert.deepEqual(await state(page), before)
  await page.click('#restart')
  assert.equal((await state(page)).phase, 'Setup')
})

test('an illegal command changes nothing', { timeout: 30000 }, async () => {
  const page = await open(`${site.url}?seed=7`)
  await ready(page)
  assert.equal(await page.evaluate(() => kyrie.play('attack')), false)
  assert.equal((await state(page)).phase, 'Setup')
})

test('two phones control the big screen, and one can come back', { timeout: 90000 }, async (t) => {
  const table = await open(`${site.url}?seed=7`)
  await ready(table)
  await table.click('#connect')
  await table.waitForSelector('#invite[href]')
  const invite = await table.getAttribute('#invite', 'href')
  const connected = (page) => page.waitForSelector('body[data-connected=true]', { timeout: 40000 })

  const started = Date.now()
  const phones = await Promise.all([open(invite), open(invite)])
  await Promise.all(phones.map(connected))
  t.diagnostic(`both phones connected in ${Date.now() - started} ms`)

  await phones[0].click(command('start crusader'))
  await phones[1].waitForSelector('#hero .stats')
  assert.equal((await state(table)).hero.class, 'Crusader')
  const before = (await table.evaluate(() => kyrie.gameLog())).commands.length
  await phones[1].locator('#actions .actions button').first().click()
  await table.waitForFunction((n) => kyrie.gameLog().commands.length > n, before)

  const seat = await phones[0].textContent('#seat')
  await phones[0].reload()
  await connected(phones[0])
  assert.equal(await phones[0].textContent('#seat'), seat)
  await phones[0].waitForSelector('#hero .stats')

  const senders = await table.evaluate(() => kyrie.log().filter((e) => e.event === 'command.accepted').map((e) => e.from))
  assert.deepEqual([...senders].sort(), ['phone-1', 'phone-2'])
  for (const page of [table, ...phones]) assert.deepEqual(page.problems, [])
})
