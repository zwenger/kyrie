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
const rolls = (page) => page.evaluate(() => kyrie.state().rolls)

test('one device: the mouse plays, and a seed replays the same game', { timeout: 30000 }, async () => {
  const games = []
  for (let i = 0; i < 2; i++) {
    const page = await open(`${site.url}?seed=7`)
    await page.waitForSelector('body[data-ready]')
    for (let n = 0; n < 3; n++) await page.click('#roll')
    games.push(await rolls(page))
    assert.equal(await page.textContent('#die'), String(games[i][2]))
    assert.deepEqual(page.problems, [])
  }
  assert.deepEqual(games[0], [4, 1, 1])
  assert.deepEqual(games[1], games[0])
})

test('an unknown command changes nothing', { timeout: 30000 }, async () => {
  const page = await open(`${site.url}?seed=7`)
  await page.waitForSelector('body[data-ready]')
  assert.equal(await page.evaluate(() => kyrie.play('fly')), false)
  assert.deepEqual(await rolls(page), [])
})

test('two phones control the big screen, and one can come back', { timeout: 90000 }, async (t) => {
  const table = await open(`${site.url}?seed=7`)
  await table.waitForSelector('body[data-ready]')
  await table.click('#connect')
  await table.waitForSelector('#invite[href]')
  const invite = await table.getAttribute('#invite', 'href')
  const connected = (page) => page.waitForSelector('#roll:enabled', { timeout: 40000 })

  const started = Date.now()
  const phones = await Promise.all([open(invite), open(invite)])
  await Promise.all(phones.map(connected))
  t.diagnostic(`both phones connected in ${Date.now() - started} ms`)

  await phones[0].click('#roll')
  await table.waitForFunction(() => kyrie.state().rolls.length === 1)
  await phones[1].click('#roll')
  await table.waitForFunction(() => kyrie.state().rolls.length === 2)
  assert.deepEqual(await rolls(table), [4, 1])
  for (const phone of phones) await phone.waitForFunction(() => document.getElementById('die').textContent === '1')

  const seat = await phones[0].textContent('#seat')
  await phones[0].reload()
  await connected(phones[0])
  assert.equal(await phones[0].textContent('#seat'), seat)
  assert.equal(await phones[0].textContent('#die'), '1')

  const senders = await table.evaluate(() => kyrie.log().filter((e) => e.event === 'command.accepted').map((e) => e.from))
  assert.deepEqual([...senders].sort(), ['phone-1', 'phone-2'])
  for (const page of [table, ...phones]) assert.deepEqual(page.problems, [])
})
