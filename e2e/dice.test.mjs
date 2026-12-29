// Throwing the dice: the gesture, the held dice and the dice that stop one by one.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { throwOf } from '../web/src/throw.js'
import { createShake } from '../web/src/shake.js'

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(url, options = {}) {
  const page = await (await browser.newContext({ viewport: { width: 1440, height: 900 }, ...options })).newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(url)
  return page
}
/** A game that waits for a throw of several dice: `phase` is Fight or Check. */
async function waiting(phase, options) {
  const page = await open(`${site.url}?seed=5`, options)
  await page.waitForSelector('body[data-ready]')
  await page.evaluate((phase) => {
    kyrie.play('start mage normal')
    const throws = phase === 'Fight' ? 'attack' : 'roll'
    for (let i = 0; i < 300 && !(kyrie.state().phase === phase && kyrie.state().actions.includes(throws)); i++) kyrie.play(kyrie.state().actions[0])
  }, phase)
  assert.equal(await page.evaluate(() => kyrie.state().phase), phase)
  await page.waitForSelector('.tray')
  return page
}
const commands = (page) => page.evaluate(() => kyrie.gameLog().commands)
async function drag(page, distance) {
  const { x, y, width, height } = await page.locator('.tray .die').first().boundingBox()
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  for (let i = 1; i <= 8; i++) await page.mouse.move(x + width / 2 - (distance * i) / 8, y + height / 2)
}

test('the decisive die stops last', () => {
  const cast = { dice: [3, 6], dungeon: 4, curse: 5, poison: 1 }
  const before = { phase: 'Fight', active: 0, position: 1, heroes: [{ cursed: true, poisoned: true }] }
  const order = (thrown) => thrown.toSorted((a, b) => a.stop - b.stop).map((die) => die.kind)
  const attack = throwOf(before, 'attack', { ...before, throw: cast })
  assert.deepEqual(order(attack), ['curse', 'poison', 'dungeon', 'white', 'white'])
  const check = throwOf({ ...before, phase: 'Check' }, 'roll', { ...before, phase: 'Result', throw: cast })
  assert.deepEqual(order(check), ['curse', 'poison', 'white', 'white', 'dungeon'])
  assert.deepEqual(check.map((die) => die.face), ['3', '6', '4', '☠', '–'])
  const combat = { dice: [{ total: 6, last: 6 }, { total: 9, last: 3 }], dungeon: 1 }
  const reroll = throwOf(before, 'reroll 1', { ...before, throw: cast, combat })
  assert.deepEqual(reroll.filter((die) => die.stop !== null).map((die) => die.face), ['3'])
  assert.deepEqual(reroll.map((die) => die.face), ['6', '3', '✕'])
  assert.equal(throwOf(before, 'strike', { ...before, throw: cast }), null)
  const reward = throwOf(before, 'strike', { ...before, position: 8, phase: 'Choose', throw: { dice: [], dungeon: 2 } })
  assert.deepEqual(reward.map((die) => die.face), ['2'])
})

test('a shake holds the dice, and stopping throws them', () => {
  const seen = []
  const shake = createShake({ onHold: () => seen.push('hold'), onThrow: () => seen.push('throw') })
  // A walk and a single bump are not a shake.
  for (let t = 0; t < 2000; t += 16) shake(4, t)
  shake(30, 2000)
  for (let t = 2016; t < 4000; t += 16) shake(1, t)
  assert.deepEqual(seen, [])
  for (let t = 4000; t < 5000; t += 16) shake(15 + 15 * Math.sin(t / 20), t)
  assert.deepEqual(seen, ['hold'])
  // Tired arms still hold them.
  for (let t = 5000; t < 6000; t += 16) shake(8 + 8 * Math.sin(t / 20), t)
  assert.deepEqual(seen, ['hold'])
  for (let t = 6000; t < 7000; t += 16) shake(1, t)
  assert.deepEqual(seen, ['hold', 'throw'])
})

test('a gentle shake is enough', () => {
  const seen = []
  const shake = createShake({ onHold: () => seen.push('hold'), onThrow: () => seen.push('throw') })
  for (let t = 0; t < 1500; t += 16) shake(6 + 6 * Math.sin(t / 40), t)
  assert.deepEqual(seen, ['hold'])
  // Softer still, once they are held.
  for (let t = 1500; t < 3000; t += 16) shake(4 + 4 * Math.sin(t / 40), t)
  assert.deepEqual(seen, ['hold'])
  for (let t = 3000; t < 4000; t += 16) shake(1, t)
  assert.deepEqual(seen, ['hold', 'throw'])
})

test('handling the phone is not a shake', () => {
  const seen = []
  const feed = (strengthAt, length) => {
    const shake = createShake({ onHold: () => seen.push('hold'), onThrow: () => seen.push('throw') })
    for (let t = 0; t < length; t += 16) shake(strengthAt(t), t)
  }
  // Turning it over and over, without force.
  feed((t) => 4.5 + 4.5 * Math.sin(t / 40), 3000)
  // One sharp move there and back: it starts and stops twice.
  feed((t) => (t < 900 ? 15 + 15 * Math.sin(t / 40) : 1), 900)
  // One knock that trembles around the limit.
  feed((t) => (t < 200 && (t / 16) % 2 ? 30 : 1), 1000)
  assert.deepEqual(seen, [])
})

test('dragging and releasing throws, and the dice stop one by one', { timeout: 60000 }, async () => {
  const page = await waiting('Fight')
  const before = await commands(page)
  // Released where they were, the dice are only put back.
  await drag(page, 4)
  await page.mouse.up()
  assert.deepEqual(await commands(page), before)

  await drag(page, 200)
  await page.waitForSelector('.tray.held')
  const moved = () => page.locator('.tray .die').first().evaluate((die) => die.style.transform)
  const first = await moved()
  await page.waitForFunction((then) => document.querySelector('.tray .die').style.transform !== then, first)
  assert.deepEqual(await commands(page), before, 'nothing is thrown while the dice are held')
  await page.evaluate(() => {
    globalThis.spinning = []
    new MutationObserver(() => {
      const count = document.querySelectorAll('.die.rolling').length
      // The held dice move too, before any of them rolls.
      if (count !== (spinning.at(-1) ?? 0)) spinning.push(count)
    }).observe(document.querySelector('#actions'), { subtree: true, childList: true, attributes: true })
  })
  await page.mouse.up()
  await page.waitForSelector('.die.rolling')
  assert.deepEqual(await commands(page), [...before, 'attack'])
  assert.equal(await page.locator('#actions button').count(), 0, 'the result is not given away')
  await page.click('button[data-command=strike]', { trial: true })
  const dice = (await page.evaluate(() => kyrie.state().throw.dice.length)) + 1
  assert.deepEqual(await page.evaluate(() => spinning), Array.from({ length: dice + 1 }, (_, i) => dice - i))
  assert.deepEqual(page.problems, [])
})

test('the button still throws, and a tap skips the dice', { timeout: 60000 }, async () => {
  const page = await waiting('Check')
  const lines = await page.locator('#chronicle li').count()
  await page.click('button[data-command=roll]')
  await page.waitForSelector('.die.rolling')
  assert.match(await page.textContent('#prompt'), /ruedan/)
  assert.equal(await page.locator('#chronicle li').count(), lines, 'the chronicle waits for the dice')
  assert.equal(await page.locator('.here .row.now').count(), 0)
  // A click right after the throw is part of its gesture, not a skip.
  await page.waitForTimeout(300)
  await page.locator('#actions .dice').click()
  assert.equal(await page.locator('.die.rolling').count(), 0)
  assert.match(await page.textContent('#prompt'), /Éxito|Fallo/)
  assert.ok(await page.locator('#chronicle li').count() > lines)
  assert.deepEqual(page.problems, [])
})

test('without animations the result is there at once', { timeout: 60000 }, async () => {
  const page = await waiting('Check', { reducedMotion: 'reduce' })
  await page.click('button[data-command=roll]')
  assert.match(await page.textContent('#prompt'), /Éxito|Fallo/)
  assert.equal(await page.locator('.die.rolling').count(), 0)
})

test('a phone throws by shaking, and the big screen sees the held dice', { timeout: 90000 }, async () => {
  const table = await waiting('Fight')
  await table.click('#connect')
  await table.waitForSelector('#invite[href]')
  const phone = await open(await table.getAttribute('#invite', 'href'), { viewport: { width: 375, height: 667 }, hasTouch: true, isMobile: true })
  await phone.waitForSelector('body[data-connected=true]', { timeout: 40000 })
  await phone.waitForSelector('.tray')
  const before = await commands(table)
  await phone.evaluate(() => {
    globalThis.strength = 1
    let side = 1
    globalThis.moving = setInterval(() => {
      side = -side
      dispatchEvent(new DeviceMotionEvent('devicemotion', { acceleration: { x: strength * side, y: 0, z: 0 } }))
    }, 16)
    strength = 25
  })
  await phone.waitForSelector('.tray.held')
  assert.equal(await phone.locator('.allow').count(), 0, 'a phone that already tells how it moves asks for nothing')
  await table.waitForSelector('.tray.held')
  assert.deepEqual(await commands(table), before)
  await phone.evaluate(() => { strength = 1 })
  await Promise.all([phone, table].map((page) => page.waitForSelector('.die.rolling')))
  assert.deepEqual(await commands(table), [...before, 'attack'])
  assert.ok(await phone.locator('.die.rolling').last().evaluate((die) => { const { top, bottom } = die.parentElement.getBoundingClientRect(); return top < innerHeight && bottom <= innerHeight + 90 }), 'the dice are in view')
  await phone.waitForSelector('button[data-command=strike]')
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  for (const page of [table, phone]) assert.deepEqual(page.problems, [])
})

test('both pages have an icon for the tab', { timeout: 30000 }, async () => {
  for (const path of ['', 'phone.html']) {
    const page = await open(site.url + path)
    const icon = await page.evaluate(async () => {
      const image = new Image()
      image.src = document.querySelector('link[rel=icon]').href
      await image.decode()
      return [image.src, image.naturalWidth]
    })
    assert.match(icon[0], /\/icon\.svg$/)
    assert.ok(icon[1] > 0)
  }
})
