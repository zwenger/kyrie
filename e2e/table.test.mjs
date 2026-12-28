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
  const context = await browser.newContext({ reducedMotion: 'reduce' })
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
  await Promise.all([[7, 'priestess'], [8, 'rogue'], [9, 'mage'], [10, 'crusader'], [11, 'mage', 'rogue'], [12, 'priestess', 'crusader']].map(async ([seed, name, mate]) => {
    const page = await open(`${site.url}?seed=${seed}`)
    await ready(page)
    if (mate) {
      await page.check('#two')
      await page.click(command(`pair ${mate}`))
    }
    await page.click(command(`start ${name}`))
    if (mate) assert.equal(await page.locator('#hero .hero').count(), 2)
    await finish(page)
    const log = await page.evaluate(() => kyrie.log())
    assert.deepEqual(log.filter((entry) => entry.event === 'command.rejected'), [])
    assert.equal(log.filter((entry) => entry.event === 'game.finished').length, 1)
    assert.ok(!(await page.textContent('body')).match(/undefined|\[object|NaN/))
    assert.deepEqual(page.problems, [])
    await page.getByText('Descender de nuevo').click()
    assert.equal((await state(page)).phase, 'Setup')
  }))
})

for (const party of [['start mage normal'], ['pair priestess', 'start rogue normal']]) test(`every command has words on the button: ${party}`, { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=1`)
  await ready(page)
  for (const name of party) await page.evaluate((c) => kyrie.play(c), name)
  const unnamed = new Set()
  for (let i = 0; i < 400 && (await state(page)).actions.length; i++) {
    const labels = await page.$$eval('#actions button[data-command]', (nodes) => nodes.map((node) => [node.dataset.command, node.textContent]))
    for (const [name, text] of labels) if (!text || text === name || /undefined|null/.test(text)) unnamed.add(name)
    await page.evaluate((n) => { const { actions } = kyrie.state(); kyrie.play(actions[n % actions.length]) }, i * 5)
  }
  assert.deepEqual([...unnamed], [])
  assert.deepEqual(page.problems, [])
})

test('the board shows what each card does without a hover', { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=1`)
  await page.setViewportSize({ width: 1600, height: 900 })
  await ready(page)
  await page.evaluate(() => kyrie.play('start mage normal'))
  const traps = { bat_cave: ['−1 de armadura', 'poción de veneno'], spikes: ['−3 PV', 'poción de percepción'], pendulums: ['−1 de armadura', 'poción sagrada'], maze: ['−2 PX', '+4 de oro'] }
  let slot = -1
  for (let i = 0; i < 400 && slot < 0; i++) {
    const { rooms, actions } = await state(page)
    slot = rooms.findIndex((id) => id in traps)
    if (slot < 0) await page.evaluate((c) => kyrie.play(c), actions[0])
  }
  const card = page.locator('.room').nth(slot)
  const [fail, pass] = traps[(await state(page)).rooms[slot]]
  for (const text of ['Trampa', 'Fallo', 'Éxito']) assert.ok(await card.locator('.banner, .sheet').getByText(text, { exact: true }).isVisible(), text)
  assert.ok(await card.locator('.banner').getByLabel('prueba de habilidad').isVisible())
  assert.ok(await card.locator('.fail').getByLabel(fail).first().isVisible())
  assert.ok(await card.locator('.pass').getByLabel(pass).first().isVisible())
})

test('the table fits the width of a laptop', { timeout: 30000 }, async () => {
  const page = await open(`${site.url}?seed=5`)
  await ready(page)
  await page.evaluate(() => kyrie.play('start mage normal'))
  for (const [width, height] of [[1280, 800], [1440, 900], [1920, 1080]]) {
    await page.setViewportSize({ width, height })
    const [left, right] = await page.evaluate(() => [document.querySelector('#board').getBoundingClientRect().left, document.querySelector('#hero').getBoundingClientRect().right])
    assert.ok(left >= 0 && right <= width, `${width}: ${left} to ${right}`)
  }
})

test('the gold row is only what the die really gives', { timeout: 90000 }, async () => {
  const page = await open(`${site.url}?seed=1`)
  await ready(page)
  // A failed check at the armory or a treasure gives nothing; a trap gives one of its two columns.
  const wanted = new Set(['Armory false', 'Armory true', 'Treasure false', 'Treasure true', 'Trap false', 'Trap true'])
  const kinds = { armory: 'Armory', treasure: 'Treasure', trapped_treasure: 'Treasure', bat_cave: 'Trap', spikes: 'Trap', pendulums: 'Trap', maze: 'Trap' }
  for (let seed = 1; seed < 40 && wanted.size; seed++) {
    await page.goto(`${site.url}?seed=${seed}`)
    await ready(page)
    await page.evaluate(() => kyrie.play('start mage normal'))
    for (let i = 0; i < 120; i++) {
      const { phase, actions, rooms, position, success } = await state(page)
      if (!actions.length) break
      const kind = kinds[rooms[position]]
      if (phase === 'Result' && wanted.delete(`${kind} ${success}`)) {
        const gold = page.locator('.here .row.now')
        assert.equal(await gold.count(), kind === 'Trap' || success ? 1 : 0, `${kind} ${success}`)
        if (kind === 'Trap') assert.equal(await gold.locator('.gain.other').getAttribute('class'), `gain ${success ? 'fail' : 'pass'} other`)
        if (kind !== 'Trap' && !success) assert.match(await page.textContent('#prompt'), kind === 'Armory' ? /No te llevas nada/ : /Solo te llevas el oro/)
      }
      await page.evaluate((command) => kyrie.play(command), actions[0])
    }
  }
  assert.deepEqual([...wanted], [])
})

test('the gauges follow the game: area, hero and enemy', { timeout: 60000 }, async () => {
  const page = await open(`${site.url}?seed=5`)
  await ready(page)
  assert.equal(await page.locator('.track').count(), 0)
  await page.evaluate(() => kyrie.play('start crusader normal'))
  let hurt = false
  for (let i = 0; i < 300; i++) {
    const { actions, floor, area, hero, phase, combat } = await state(page)
    if (!actions.length) break
    await page.locator(`.track[aria-label^="Piso ${floor}: "][aria-label$="Zona ${area} de 10"]`).waitFor()
    assert.equal(await page.locator('.slab.now').evaluate((node) => node.firstChild.data), String(area))
    for (const [label, value, max] of [['PV', hero.hp, 20], ['PX', hero.xp, 23], ['Oro', hero.gold, 10], ['Comida', hero.food, 4], ['Armadura', hero.armor + (hero.shielded ? 1 : 0), 4]]) {
      assert.equal(await page.locator(`#hero [aria-label="${label}: ${value} de ${max}"]`).count(), 1, `${label} ${value}`)
    }
    if (phase === 'Fight') {
      const { hp, max_hp: max } = combat.enemy
      assert.equal(await page.locator(`.foe [aria-label="PV del enemigo: ${hp} de ${max}"]`).count(), 1)
      if (hp < max && await page.locator('.foe .delta.loss').count()) hurt = true
    }
    await page.evaluate((command) => kyrie.play(command), actions[0])
  }
  assert.ok(hurt, 'a hit shows how much the enemy lost')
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

test('each hero uses both skills from its card', { timeout: 90000 }, async () => {
  const skills = { priestess: ['skill prayer', 'skill tribute'], rogue: ['skill evasion', 'skill backstab'], mage: ['skill clairvoyance', 'skill fire'], crusader: ['skill shield', 'skill stun'] }
  const names = { 'skill tribute': 'Tributo divino', 'skill fire': 'Conjuro' }
  await Promise.all(Object.entries(skills).flatMap(([hero, both]) => both.map(async (skill) => {
    const page = await open(`${site.url}?seed=5`)
    await ready(page)
    const found = await page.evaluate(({ hero, skill }) => {
      kyrie.play(`start ${hero} normal`)
      for (let i = 0; i < 300 && kyrie.state().actions.length; i++) {
        const { actions } = kyrie.state()
        if (actions.some((c) => c.startsWith(skill))) return true
        kyrie.play(actions[0])
      }
      return false
    }, { hero, skill })
    assert.ok(found, `${skill} was never legal`)
    assert.equal(await page.locator('#actions').locator(command(skill)).count(), 0, 'the skill is not also a loose button')
    if (names[skill]) await page.locator('.power', { hasText: names[skill] }).click()
    await page.locator('.powers').locator(command(skill)).first().click()
    const { commands } = await page.evaluate(() => kyrie.gameLog())
    assert.ok(commands.at(-1).startsWith(skill))
    assert.equal(await page.locator('.power:enabled').count(), 0)
    if (skill === 'skill evasion' || skill === 'skill shield') assert.equal(await page.locator('.power.active').count(), 1)
    assert.deepEqual(page.problems, [])
  })))
})

test('a game travels in a link or a file', { timeout: 60000 }, async () => {
  const one = await open(site.url)
  await ready(one)
  await one.evaluate(() => { kyrie.play('start mage normal'); for (let i = 0; i < 15; i++) kyrie.play(kyrie.state().actions[0]) })
  const moment = await state(one)
  await one.context().grantPermissions(['clipboard-read', 'clipboard-write'])
  await one.click('#save')
  await one.locator('#moment-qr').waitFor()
  await one.click('#copy:enabled')
  await one.getByText('Enlace copiado.').waitFor()
  const link = await one.evaluate(() => navigator.clipboard.readText())
  const [download] = await Promise.all([one.waitForEvent('download'), one.click('#download')])
  const file = await download.path()

  // Another browser goes on from the same moment, also after a reload.
  const two = await open(link)
  await ready(two)
  await two.waitForFunction(() => kyrie.state().phase !== 'Setup')
  assert.deepEqual(await state(two), moment)
  assert.ok(!two.url().includes('#'))
  await two.reload()
  await ready(two)
  assert.deepEqual(await state(two), moment)

  // A game in progress is only replaced if the player says so.
  const three = await open(site.url)
  await ready(three)
  await three.evaluate(() => kyrie.play('start rogue normal'))
  const own = await state(three)
  await three.evaluate((url) => { location.href = url }, link)
  await three.click('#keep')
  assert.deepEqual(await state(three), own)
  await three.click('#save')
  await three.setInputFiles('#open-file', file)
  await three.click('#take')
  assert.deepEqual(await state(three), moment)

  // Broken links and files say so and change nothing.
  for (const bad of ['z', 'zAAAA', `j${btoa('[5,"start mage normal","attack"]')}`, 'j%%%']) {
    await three.evaluate((code) => { location.hash = `partida=${code}` }, bad)
    await three.getByText('No se pudo abrir esa partida.').waitFor()
    assert.deepEqual(await state(three), moment)
    await three.locator('#sharing').getByText('Cerrar').click()
  }
  for (const page of [one, two, three]) assert.deepEqual(page.problems, [])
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

  // Each phone picks its own hero, in seat order.
  const seats = await Promise.all(phones.map((page) => page.textContent('#seat')))
  const [one, two] = seats[0] === 'Penitente 1' ? phones : [phones[1], phones[0]]
  const waits = (page) => page.getByText(/^Esperando a/).waitFor()
  await waits(two)
  await one.click(command('pair crusader'))
  await waits(one)
  await two.click(command('start mage'))
  await one.locator('#hero .gauges').waitFor()
  assert.match(await one.textContent('#hero h2'), /^Cruzado/)
  assert.match(await two.textContent('#hero h2'), /^Mago/)

  // With both phones here the big screen has no buttons.
  const tableButtons = table.locator('#actions button')
  await table.getByText('Elige en tu teléfono.').waitFor()
  assert.equal(await tableButtons.count(), 0)

  // Only the phone whose hero acts has a turn.
  for (let i = 0; i < 12 && (await state(table)).actions.length; i++) {
    const { active } = await state(table)
    const [acts, rests] = active === 0 ? [one, two] : [two, one]
    await waits(rests)
    const before = (await table.evaluate(() => kyrie.gameLog())).commands.length
    await acts.locator('#actions .actions button').first().click()
    await table.waitForFunction((n) => kyrie.gameLog().commands.length > n, before)
  }
  const accepted = await table.evaluate(() => kyrie.log().filter((e) => e.event === 'command.accepted').map((e) => e.from))
  assert.deepEqual([...new Set(accepted)].sort(), ['phone-1', 'phone-2'])
  assert.deepEqual(await table.evaluate(() => kyrie.log().filter((e) => e.event === 'command.rejected')), [])

  // A phone and then the table reload. Everyone keeps their seat without scanning again.
  await one.reload()
  await connected(one)
  assert.equal(await one.textContent('#seat'), 'Penitente 1')
  await table.reload()
  await ready(table)
  await table.waitForFunction(() => document.getElementById('seats').textContent === 'Penitente 1: presente, Penitente 2: presente', null, { timeout: 40000 })
  await two.locator('body[data-connected=true]').waitFor()
  await one.click(command('pair rogue'))
  await waits(one)
  assert.equal((await state(table)).heroes[0].class, 'Rogue')

  // Without one of them the buttons come back.
  await two.click(command('start mage'))
  await table.getByText('Elige en tu teléfono.').waitFor()
  await two.close()
  await tableButtons.first().waitFor({ timeout: 40000 })
  for (const page of [table, ...phones]) assert.deepEqual(page.problems, [])
})
