// The final boss has two parts: each one has its drawing, its music and its words.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { tell } from '../web/src/chronicle.js'
import { arrival, EFFECTS } from '../web/src/effects.js'
import { loadEngine } from '../web/src/engine.js'
import { BREATH, MOODS, moodOf, phrase } from '../web/src/score.js'

const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))
const OMEN = 'Malaquías se abre el pecho. Ahora envenena.'

/** A campaign that wins. `first` is how many commands reach the first part, and `second` the other one. */
const game = { seed: 42, commands: ['campaign priestess 4.2 0 25625 7', 'begin'] }
let first, second
for (let i = 0; ; i++) {
  const state = replay(game)
  if (state.phase === 'Won') break
  assert.ok(state.phase !== 'Lost' && i < 500, 'this game must win')
  if (state.phase === 'Fight' && state.foe === 'og_remains') {
    if (state.boss_part === 1) first ??= game.commands.length
    else second ??= game.commands.length
  }
  const healing = state.hero.hp <= 8 && state.actions.find((command) => command.startsWith('drink healing'))
  game.commands.push(healing || (['attack', 'strike', 'roll', 'accept', 'leave'].find((command) => state.actions.includes(command)) ?? state.actions[(i * 7 + game.seed) % state.actions.length]))
}
const until = (n) => ({ seed: game.seed, commands: game.commands.slice(0, n) })

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(saved, viewport = { width: 1440, height: 900 }) {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport })).newPage()
  page.setDefaultTimeout(8000)
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(site.url)
  await page.evaluate((saved) => localStorage.setItem('kyrie.game', JSON.stringify(saved)), saved)
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  return page
}
const drawings = (page) => page.evaluate(() => ['.room.boss .art', '.foe .art'].map((where) => document.querySelector(where)?.src.split('/').at(-1)))
const strike = (page) => page.evaluate((command) => kyrie.play(command), game.commands[second - 1])

test('each part has its drawing, and a notice tells when the second starts', { timeout: 60000 }, async () => {
  const page = await open(until(second - 1))
  assert.deepEqual(await drawings(page), ['og_remains.jpg', 'og_remains.jpg'])
  assert.match(await page.locator('.room.boss .foe-row.now').innerText(), /^1/)
  assert.ok(await page.locator('#omen').isHidden())

  await strike(page)
  assert.deepEqual(await drawings(page), ['og_remains_open.jpg', 'og_remains_open.jpg'])
  assert.match(await page.locator('.room.boss .foe-row.now').innerText(), /^2/)
  assert.equal(await page.locator('#omen').innerText(), OMEN)
  assert.ok((await page.locator('.foe').innerText()).includes(OMEN))
  assert.equal(await page.locator('.foe .delta').count(), 0, 'a new enemy, not one that heals')
  // It takes nothing from the player, and leaves with the next move.
  await page.click('[data-command=attack]')
  assert.ok(await page.locator('#omen').isHidden())
  assert.ok(!(await page.locator('.foe').innerText()).includes(OMEN))
  assert.deepEqual(page.problems, [])
})

test('the notice leaves by itself, and a reload does not repeat it', { timeout: 60000 }, async () => {
  const page = await open(until(second - 1))
  await strike(page)
  assert.ok(await page.locator('#omen').isVisible())
  await page.locator('#omen').waitFor({ state: 'hidden' })
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  assert.ok(await page.locator('#omen').isHidden())
  // Who arrives late still learns it in the fight.
  assert.ok((await page.locator('.foe').innerText()).includes(OMEN))
})

test('a phone sees the second part too', { timeout: 60000 }, async () => {
  const table = await open(until(second - 1))
  await table.click('#connect')
  const invite = await table.locator('#invite[href]').getAttribute('href')
  const phone = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })).newPage()
  await phone.goto(invite)
  await phone.waitForSelector('body[data-connected=true]', { timeout: 40000 })
  await phone.click(`[data-command="${game.commands[second - 1]}"]`)
  await phone.locator('.foe').getByText(OMEN).waitFor()
  assert.match(await phone.locator('.foe .art').getAttribute('src'), /og_remains_open/)
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.equal(await table.locator('#omen').innerText(), OMEN)
})

test('the table fits in both parts', { timeout: 60000 }, async () => {
  await Promise.all([[1024, 768], [1280, 720], [1920, 1080]].map(async ([width, height]) => {
    const page = await open(until(first), { width, height })
    for (const command of game.commands.slice(first)) {
      const wrong = await page.evaluate(async () => {
        await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const root = document.documentElement
        const side = document.querySelector('.side')
        const omen = document.querySelector('#omen').getBoundingClientRect()
        return [root.scrollWidth > innerWidth, root.scrollHeight > innerHeight, side.scrollHeight > side.clientHeight, side.scrollWidth > side.clientWidth, omen.left < 0 || omen.right > innerWidth]
      })
      assert.ok(!wrong.includes(true), `${command} at ${width} x ${height}: ${wrong}`)
      await page.evaluate((command) => kyrie.play(command), command)
    }
    assert.equal(await page.evaluate(() => kyrie.state().phase), 'Won')
    assert.deepEqual(page.problems, [])
  }))
})

test('the chronicle tells the second part in its own words', () => {
  const lines = tell(replay(until(second - 1)), game.commands[second - 1], replay(until(second)))
  assert.equal(lines.at(-1).text, 'Malaquías se abre el pecho. Ahora envenena: 20 PV, daño 9')
  const others = tell(replay(until(first - 1)), game.commands[first - 1], replay(until(first)))
  assert.match(others.at(-1).text, /^Aparece Cadáver de Malaquías: 25 PV/)
})

test('each part has its music, on the same melody', () => {
  const fight = { phase: 'Fight', foe: 'og_remains', boss: 'og_remains' }
  assert.equal(moodOf({ ...fight, boss_part: 1 }), 'curse')
  assert.equal(moodOf({ ...fight, boss_part: 2 }), 'venom')
  assert.equal(moodOf({ ...fight, foe: 'ghost', boss_part: 1 }), 'fight')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghoul', boss: 'ghoul', boss_part: 1 }), 'boss')
  assert.ok(MOODS.includes('curse') && MOODS.includes('venom'))

  const sung = (piece, voice) => phrase(piece).notes.filter((note) => note.voice === voice)
  const melody = (piece) => sung(piece, 'monks').filter(({ lead }) => lead)
  for (let i = 0; i < 50; i++) {
    const [slow, fast] = [melody('curse'), melody('venom')]
    // Each one is sung in a single breath, that moves without stopping.
    for (const [{ line }] of [slow, fast]) assert.deepEqual(line.map(({ midi }) => midi), BREATH.map(([, semitone]) => 50 + semitone))
    assert.ok(fast[0].lasts < slow[0].lasts / 2, 'the second part runs')
    // Somebody sings it upside down.
    for (const piece of ['curse', 'venom']) assert.ok(sung(piece, 'monks').some(({ mirror }) => mirror), piece)
  }
  // The other bosses have a call that an ordinary fight does not.
  assert.ok(sung('boss', 'horn').length >= 4)
  assert.equal(sung('fight', 'horn').length, 0)
  // Malaquías has voices where the others have a horn.
  for (const piece of ['curse', 'venom']) {
    assert.equal(sung(piece, 'horn').length, 0)
    for (const voice of ['monks', 'wail', 'whisper']) assert.ok(sung(piece, voice).length, `${piece}: ${voice}`)
  }
  for (const piece of ['calm', 'fight', 'boss']) assert.equal(sung(piece, 'monks').length, 0)
})

test('the bones crack when the second part starts', () => {
  const at = (boss_part, more = {}) => ({ phase: 'Fight', foe: 'og_remains', boss: 'og_remains', area: 10, rooms: [], positions: [8], boss_part, ...more })
  assert.deepEqual(arrival(at(1), at(2), {}), ['boss.opens'])
  assert.deepEqual(arrival(at(1), at(1), {}), [])
  assert.deepEqual(arrival(at(2), at(2), {}), [])
  assert.ok(EFFECTS['boss.opens'].length)
})
