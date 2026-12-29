// The chronicle must tell everything that changes, for one hero and for two.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { tell } from '../web/src/chronicle.js'
import { loadEngine } from '../web/src/engine.js'

const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))

/** Plays a game with varied choices and gives every step to `visit`. */
function play(seed, starts, visit) {
  const commands = []
  let state = replay({ seed, commands })
  for (let i = 0; i < 400 && state.actions.length; i++) {
    const command = starts[i] ?? state.actions[(i * 7 + seed) % state.actions.length]
    commands.push(command)
    const next = replay({ seed, commands })
    visit(state, command, next, tell(state, command, next))
    state = next
  }
}
const PARTIES = [['start priestess normal stances'], ['start rogue normal'], ['start mage hard'], ['start crusader normal'], ['pair mage', 'start rogue normal'], ['pair priestess', 'start crusader normal'], ['start mage normal tower'], ['pair rogue', 'start priestess normal tower']]
const everyStep = (visit) => { for (let seed = 1; seed <= 150; seed++) play(seed, PARTIES[seed % PARTIES.length], visit) }

const UNITS = { PV: 'hp', PX: 'xp', 'de armadura': 'armor', 'de comida': 'food', 'de oro': 'gold' }

test('every gain and loss of every hero is told', () => {
  everyStep((state, command, next, lines) => {
    if (state.phase === 'Setup' || command.startsWith('give')) return
    next.heroes.forEach((hero, seat) => {
      const told = { hp: 0, xp: 0, armor: 0, food: 0, gold: 0 }
      const changes = lines.filter((line) => line.seat === seat).flatMap((line) => line.changes.map(({ text }) => text))
      for (const text of changes) {
        const [, sign, n, unit] = /^([+−])(\d+) (.+)$/.exec(text) ?? []
        if (sign) told[UNITS[unit]] += sign === '+' ? Number(n) : -Number(n)
      }
      const was = state.heroes[seat]
      for (const stat of Object.keys(told)) assert.equal(told[stat], hero[stat] - was[stat], `${command}: ${stat} in ${JSON.stringify(lines)}`)
      for (const [flag, word] of [['cursed', /maldición/], ['poisoned', /veneno/], ['blind', /ceguera/]]) {
        if (hero[flag] !== was[flag]) assert.match(changes.join(), word, command)
      }
    })
  })
})

test('attacks, blows, new enemies, new areas and the end are told in words', () => {
  const seen = new Set()
  everyStep((state, command, next, lines) => {
    const text = lines.map((line) => line.text).join('\n')
    for (const { who, text, changes } of lines) assert.doesNotMatch(JSON.stringify([who, text, changes]), /undefined|NaN|null|\[object/, command)
    const verb = command.split(' ')[0]
    if (['attack', 'strike', 'reroll', 'feat', 'throw', 'drink', 'roll', 'offer', 'accept', 'skill', 'buy', 'sell', 'choose', 'give', 'aid', 'reveal', 'tunnel'].includes(verb)) {
      assert.ok(lines.length, command)
      seen.add(verb)
    }
    if (verb === 'strike') assert.ok(text.includes(state.damage ? `${state.damage} de daño` : 'No le hace daño'), text)
    if (next.phase === 'Fight' && state.phase !== 'Fight') assert.match(text, /Aparece/)
    if (state.phase !== 'Setup' && next.area - state.area > 1) assert.match(text, /[Cc]ae/)
    if (next.phase === 'Lost') assert.equal(lines.at(-1).tone, 'lost')
    if (next.phase === 'Won') assert.equal(lines.at(-1).tone, 'won')
    // Every line says what caused it, except what happens to the hero who waits.
    for (const line of lines) assert.ok(line.text || (line.who && line.seat !== state.active), `${command}: ${JSON.stringify(line)}`)
    for (const line of lines) assert.ok(line.area >= 1 && line.area <= 10)
  })
  for (const verb of ['attack', 'strike', 'roll', 'accept', 'choose', 'skill', 'buy', 'give']) assert.ok(seen.has(verb), verb)
})

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

test('the table shows the chronicle, newest first, and rebuilds it after a reload', { timeout: 60000 }, async () => {
  const page = await (await browser.newContext({ reducedMotion: 'reduce' })).newPage()
  const problems = []
  page.on('pageerror', (error) => problems.push(String(error)))
  const ready = () => page.waitForSelector('body[data-ready]')
  const text = () => page.locator('#chronicle').innerText()
  await page.goto(site.url)
  await ready()
  assert.ok(await page.locator('#news').isHidden())
  await page.evaluate(() => {
    kyrie.play('start mage normal')
    // A hero who has just arrived has nothing to tell of the new area yet.
    for (let i = 0; (i < 40 || kyrie.state().phase === 'Prepare') && kyrie.state().actions.length > 0; i++) kyrie.play(kyrie.state().actions[0])
  })
  await page.click('#tell')
  assert.ok(await page.locator('#chronicle li').first().isVisible())
  const area = await page.evaluate(() => kyrie.state().area)
  assert.match(await page.locator('#chronicle h3').first().innerText(), new RegExp(`Zona ${area}\\b`))
  assert.match(await page.locator('#chronicle li').last().innerText(), /descenso/)
  const told = await text()
  await page.reload()
  await ready()
  await page.click('#tell')
  await page.waitForFunction(() => /descenso/.test(document.querySelector('#chronicle').innerText))
  assert.equal(await text(), told)
  await page.keyboard.press('Escape')
  // A new game starts an empty one.
  if (await page.locator('#restart').isVisible()) { await page.click('#restart'); await page.click('#restart') } else await page.getByText('Descender de nuevo').click()
  assert.ok(await page.locator('#news').isHidden())
  assert.equal(await page.locator('#chronicle li').count(), 0)
  assert.deepEqual(problems, [])
})
