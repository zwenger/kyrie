// The playable tutorial: a real game with a fixed seed, one step at a time, that never touches the player's own game.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { loadEngine } from '../web/src/engine.js'
import { LESSON } from '../web/src/tutorial.js'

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
  await page.waitForSelector('body[data-ready]')
  return page
}
const gameLog = (page) => page.evaluate(() => kyrie.gameLog())
const saved = (page) => page.evaluate(() => JSON.parse(localStorage.getItem('kyrie.game')))
const learn = (page) => page.click('#learn')
async function finish(page) {
  for (const { command } of LESSON.steps) await page.click(`[data-command="${command}"]`)
}

test('the lesson shows what its words say', async () => {
  const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))
  const commands = [...LESSON.commands]
  const states = [replay({ seed: LESSON.seed, commands })]
  for (const { command } of LESSON.steps) {
    assert.ok(states.at(-1).actions.includes(command), command)
    commands.push(command)
    states.push(replay({ seed: LESSON.seed, commands }))
  }
  const after = (command, nth = 0) => states[LESSON.steps.flatMap((step, i) => (step.command === command ? [i + 1] : []))[nth]]
  assert.equal(after('choose 0').hero.xp, 1)
  assert.equal(after('move down').phase, 'Shop')
  assert.equal(after('move down', 1).foe, 'mutant_fly')
  assert.deepEqual(after('move down', 1).combat.enemy.effects, ['IgnoreArmor'])
  assert.equal(after('attack').damage, 0, 'the first throw misses')
  assert.deepEqual([after('feat 0 xp').damage, after('feat 0 xp').hero.xp], [3, 0])
  assert.deepEqual([after('strike').combat.enemy.hp, after('strike').hero.hp], [1, 8], 'the enemy stands and hits back')
  assert.equal(after('skill stun').combat.bonus, 2)
  assert.ok(after('attack', 1).combat.dice[0].critical)
  assert.equal(after('reroll 0').combat.dice[0].total, 12)
  assert.deepEqual([after('strike', 1).phase, after('strike', 1).hero.gold], ['Explore', 2])
  assert.equal(after('move right').hero.gold, 5)
  assert.ok(after('roll').success)
  assert.equal(after('accept').hero.hp, 13)
  assert.deepEqual([states.at(-1).area, states.at(-1).hero.food], [2, 3])
})

test('a new player learns by playing and goes on with that game', { timeout: 60000 }, async () => {
  const page = await open()
  await learn(page)
  for (const [i, { command, text }] of LESSON.steps.entries()) {
    assert.equal(await page.locator('#coach .lesson-text').innerText(), text)
    assert.ok((await page.locator('#coach').innerText()).includes(`Paso ${i + 1} de ${LESSON.steps.length}`))
    assert.deepEqual(await page.evaluate(() => kyrie.state().actions), [command])
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
    await page.click(`[data-command="${command}"]`)
  }
  assert.equal((await saved(page))?.commands.length ?? 0, 0, 'the lesson is not saved')
  await page.click('#coach button:has-text("Seguir esta partida")')
  assert.equal(await page.locator('#coach').count(), 0)
  assert.equal((await saved(page)).commands.length, LESSON.steps.length + 1)
  await page.click('[data-command=roll]')
  assert.equal(await page.evaluate(() => kyrie.state().phase), 'Result')
  assert.deepEqual(page.problems, [])
})

test('only the step being taught can be played', { timeout: 30000 }, async () => {
  const page = await open()
  await learn(page)
  const before = await gameLog(page)
  assert.equal(await page.evaluate(() => kyrie.play('choose 1')), false)
  assert.deepEqual(await gameLog(page), before)
  await page.click('[data-command="choose 0"]')
  // The engine would allow the shield here. Its button does not give a false reason.
  assert.ok(await page.locator('.power', { hasText: 'Escudo' }).getByText('Tras el tutorial').isVisible())
})

test('the tutorial gives the game of the player back', { timeout: 60000 }, async () => {
  const page = await open()
  await page.evaluate(() => { kyrie.play('start mage normal'); kyrie.play(kyrie.state().actions[0]) })
  const mine = await gameLog(page)
  const start = async () => { await page.click('#help'); await page.click('#guide button:has-text("Jugar el tutorial")') }

  await start()
  assert.ok(await page.locator('#guide').isHidden())
  assert.ok(await page.locator('#save').isHidden())
  await page.click('[data-command="choose 0"]')
  assert.deepEqual(await saved(page), mine)
  await start()
  assert.equal((await gameLog(page)).commands.length, 1, 'it starts again')
  await page.click('#restart')
  assert.deepEqual(await gameLog(page), mine)
  assert.ok(await page.locator('#save').isVisible())

  await start()
  await finish(page)
  assert.equal(await page.locator('#coach button:has-text("Seguir esta partida")').count(), 0)
  await page.click('#coach button:has-text("Volver a mi partida")')
  assert.deepEqual(await gameLog(page), mine)

  await start()
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  assert.deepEqual(await gameLog(page), mine)
  assert.deepEqual(page.problems, [])
})

test('a shared game that arrives during the tutorial does not lose the one of the player', { timeout: 30000 }, async () => {
  const page = await open()
  await page.evaluate(() => { kyrie.play('start mage normal') })
  const mine = await gameLog(page)
  await page.click('#help')
  await page.click('#guide button:has-text("Jugar el tutorial")')
  const theirs = { game: 'kyrie', seed: 5, commands: ['start rogue normal'] }
  await page.setInputFiles('#open-file', { name: 'game.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(theirs)) })
  await page.waitForSelector('#received[open]')
  assert.ok((await page.locator('#received-mine').innerText()).includes('Mago'))
  await page.click('#keep')
  assert.deepEqual(await gameLog(page), mine)
})

test('the tutorial fits a narrow screen', { timeout: 60000 }, async () => {
  const page = await open('', { width: 390, height: 844 })
  await learn(page)
  for (const { command } of LESSON.steps) {
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), command)
    await page.click(`[data-command="${command}"]`)
  }
  assert.ok(await page.locator('#coach').getByText('Ya sabes jugar').isVisible())
})

test('on a laptop the words and the next button are in view together', { timeout: 60000 }, async () => {
  const page = await open('', { width: 1366, height: 768 })
  await learn(page)
  for (const { command } of LESSON.steps) {
    const button = page.locator(`[data-command="${command}"]`)
    await page.waitForFunction(() => [...document.images].every((image) => image.complete))
    // Scrolled as far as the button needs, the words stay above it and never cover it.
    await button.evaluate((node) => node.scrollIntoView({ block: 'nearest' }))
    const [words, target] = await Promise.all([page.locator('#coach'), button].map((node) => node.boundingBox()))
    assert.ok(words.y >= 0 && words.y + words.height <= target.y && target.y + target.height < 769, `${command}: words at ${words.y}, button at ${target.y}`)
    await button.click()
  }
})

test('the fight needs no scrolling on a common screen', { timeout: 60000 }, async () => {
  const page = await open('', { width: 1440, height: 900 })
  await learn(page)
  for (const { command } of LESSON.steps) {
    await page.waitForFunction(() => [...document.images].every((image) => image.complete))
    await page.evaluate(() => scrollTo(0, 0))
    const { y, height } = await page.locator(`[data-command="${command}"]`).boundingBox()
    assert.ok(y >= 0 && y + height <= 900, `${command} ends at ${y + height}`)
    await page.click(`[data-command="${command}"]`)
  }
})
