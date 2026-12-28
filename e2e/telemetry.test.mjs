import assert from 'node:assert/strict'
import { after, before, describe, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'

const INVITE = '#0123456789abcdef.0123456789abcdef0123456789abcdef'
let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

// Every PostHog request is answered here, so nothing reaches the real project.
async function open(path) {
  const context = await browser.newContext({ reducedMotion: 'reduce' })
  const requests = []
  await context.route(/posthog\.com/, async (route) => {
    requests.push(decodeURIComponent(`${route.request().url()} ${route.request().postData() ?? ''}`))
    await route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
  })
  const page = await context.newPage()
  await page.goto(`${site.url}${path}`)
  return { context, page, requests, sent: () => requests.join('\n') }
}
async function until(check, what) {
  for (let i = 0; i < 100; i++) {
    if (check()) return
    await new Promise((resolve) => setTimeout(resolve, 100))
  }
  assert.fail(`timed out waiting for ${what}`)
}
const fail = (page, message) => page.evaluate((text) => { setTimeout(() => { throw new Error(text) }) }, message)

describe('telemetry', { concurrency: true }, () => {
  test('local games send nothing unless asked', { timeout: 30000 }, async () => {
    const { page, requests } = await open('?seed=7')
    await page.waitForSelector('body[data-ready]')
    await page.click('button[data-command^="start rogue"]')
    await page.waitForTimeout(4000)
    assert.deepEqual(requests, [])
  })

  test('a game reports start, errors with a replay, and leaving', { timeout: 30000 }, async () => {
    const { context, page, sent } = await open('?seed=7&telemetry')
    await page.waitForSelector('body[data-ready]')
    await page.evaluate(() => { kyrie.play('start rogue normal'); kyrie.play(kyrie.state().actions[0]) })
    const game = await page.evaluate(() => kyrie.gameLog())
    await fail(page, 'planned failure')
    await until(() => sent().includes('game_started'), 'game_started')
    await until(() => sent().includes('planned failure'), 'the error')
    assert.match(sent(), /"environment":"test"/)
    assert.ok(sent().includes(JSON.stringify(JSON.stringify(game))))

    const stored = await page.evaluate(() => [document.cookie, ...Object.keys(localStorage), ...Object.keys(sessionStorage)].join(''))
    assert.equal(stored, '')
    assert.deepEqual(await context.cookies(), [])

    // Playwright cannot see beacons, so the page hands over what it would have sent.
    const beacon = await page.evaluate(async () => {
      const bodies = []
      navigator.sendBeacon = (_url, body) => bodies.push(body) > 0
      dispatchEvent(new Event('pagehide'))
      return new Response(bodies[0]).text()
    })
    const left = Buffer.from(beacon, 'base64').toString()
    assert.match(left, /"event":"game_left"/)
    assert.match(left, /"commands":2/)
  })

  test('a phone never sends its invite', { timeout: 30000 }, async () => {
    const { page, sent } = await open(`phone.html?telemetry${INVITE}`)
    await page.waitForSelector('#status')
    await fail(page, `planned failure at ${page.url()}`)
    await until(() => sent().includes('planned failure'), 'the error')
    assert.ok(!sent().includes('0123456789abcdef'), 'the invite leaked')
  })
  test('a shared game never leaves in an address', { timeout: 30000 }, async () => {
    const { page, sent } = await open('?seed=7&telemetry')
    await page.waitForSelector('body[data-ready]')
    await fail(page, `planned failure at ${page.url()}#partida=zSharedGame_-1`)
    await until(() => sent().includes('planned failure'), 'the error')
    assert.ok(!sent().includes('SharedGame'), 'the shared game leaked')
  })
})
