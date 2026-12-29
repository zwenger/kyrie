// The end of the final boss: his death over the whole table, and the altarpiece of who took the Blood.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { bossesFought, isVictory } from '../web/src/altar.js'
import { loadEngine } from '../web/src/engine.js'
import { BREATH, moodOf, phrase } from '../web/src/score.js'

const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))

/** Plays until somebody wins, one seed after the other. */
function won(...start) {
  for (let seed = 1; seed < 3000; seed++) {
    const commands = [...start]
    for (let i = 0; i < 700; i++) {
      const state = replay({ seed, commands })
      assert.equal(state.error, '')
      if (isVictory(state)) return { seed, commands }
      if (!state.actions.length || state.phase === 'Won' || state.phase === 'Lost') break
      const healing = state.hero.hp <= 8 && state.actions.find((command) => command.startsWith('drink healing'))
      commands.push(healing || (['attack', 'strike', 'roll', 'accept', 'leave'].find((name) => state.actions.includes(name)) ?? state.actions[(i * 7 + seed) % state.actions.length]))
    }
  }
  assert.fail(`no victory for ${start}`)
}
const campaign = won('campaign priestess 4.2 0 25625 7', 'begin')
// Two heroes rarely win by luck, so this game was searched and kept.
const couple = JSON.parse(await readFile(new URL('games/two-heroes-win.json', import.meta.url)))
assert.ok(isVictory(replay(couple)), 'the kept game no longer wins: look for another one')
const last = ({ seed, commands }) => [{ seed, commands: commands.slice(0, -1) }, commands.at(-1)]

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(game, { width = 1440, height = 900, reducedMotion = 'reduce' } = {}) {
  const page = await (await browser.newContext({ reducedMotion, viewport: { width, height } })).newPage()
  page.setDefaultTimeout(8000)
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.goto(site.url)
  await page.evaluate((game) => localStorage.setItem('kyrie.game', JSON.stringify(game)), game)
  await page.reload()
  await page.waitForSelector('body[data-ready]')
  return page
}
const play = (page, command) => page.evaluate((command) => kyrie.play(command), command)
const dark = (page) => page.evaluate(() => {
  const windows = (kind) => [...document.querySelectorAll(`#altar .wall > .${kind}[data-boss]`)].map((image) => image.dataset.boss)
  return windows('unlit').filter((boss) => !windows('lit').includes(boss)).sort()
})
const centre = (page) => page.locator('#altar .wall > .lit:not([data-boss])').getAttribute('src')

test('every hero and every couple has a window', async () => {
  const { images } = JSON.parse(await readFile(new URL('../web/assets/manifest.json', import.meta.url)))
  const heroes = ['crusader', 'mage', 'priestess', 'rogue']
  for (const [i, hero] of heroes.entries()) for (const name of [hero, ...heroes.slice(i + 1).map((mate) => `${hero}_${mate}`)]) assert.ok(images[`altar_${name}`], name)
  for (const boss of ['spider_queen', 'ghoul', 'cursed_dragon', 'kings_guard', 'wall']) assert.ok(images[`altar_${boss}`], boss)
})

test('the last blow plays his death, a click skips it, and a reload does not repeat it', { timeout: 60000 }, async () => {
  const [game, command] = last(campaign)
  const page = await open(game, { reducedMotion: 'no-preference' })
  assert.equal(await page.locator('#death, #altar').count(), 0)
  await play(page, command)
  await page.locator('#death').waitFor()
  assert.equal(await page.evaluate(() => kyrie.sound().mood), 'death')
  // Two moments are different pictures, and none of them is empty.
  const picture = () => page.evaluate(() => document.querySelector('#death canvas').toDataURL('image/jpeg', .5))
  await page.waitForTimeout(700)
  const early = await picture()
  await page.waitForTimeout(1500)
  assert.ok(early.length > 20000)
  assert.notEqual(early, await picture())
  await page.locator('#death').click()
  assert.equal(await page.locator('#death').count(), 0)
  assert.equal(await page.evaluate(() => kyrie.sound().mood), 'won')
  assert.equal(await page.locator('#prompt').innerText(), 'Malaquías ha caído')
  await page.reload()
  await page.waitForSelector('#altar')
  assert.equal(await page.locator('#death').count(), 0)
  assert.deepEqual(page.problems, [])
})

test('his death ends by itself, and Escape or another game stop it', { timeout: 60000 }, async () => {
  const [game, command] = last(campaign)
  await Promise.all([
    async (page) => {
      await page.waitForTimeout(13000)
      assert.equal(await page.locator('#death').count(), 1)
      await page.locator('#death').waitFor({ state: 'detached' })
      assert.equal(await page.locator('#altar').count(), 1)
    },
    async (page) => {
      await page.keyboard.press('Escape')
      await page.locator('#death').waitFor({ state: 'detached' })
      assert.equal(await page.evaluate(() => kyrie.sound().mood), 'won')
    },
    // A phone can turn the page before the end.
    async (page) => {
      await play(page, 'page')
      assert.equal(await page.locator('#death, #altar').count(), 0)
      assert.equal(await page.locator('#prompt').innerText(), 'Capítulo 5. La Sangre de Malaquías')
      assert.equal(await page.evaluate(() => kyrie.sound().mood), 'calm')
    },
  ].map(async (check) => {
    const page = await open(game, { reducedMotion: 'no-preference' })
    await play(page, command)
    await page.locator('#death').waitFor()
    await check(page)
    assert.deepEqual(page.problems, [])
  }))
})

test('who asks for less movement goes straight to the altarpiece', { timeout: 60000 }, async () => {
  const [game, command] = last(campaign)
  const page = await open(game)
  await play(page, command)
  assert.equal(await page.locator('#death').count(), 0)
  assert.match(await page.locator('.victory').innerText(), /Malaquías ha caído\s+La Sacerdotisa guarda ahora su Sangre\./)
  assert.match(await centre(page), /altar_priestess\./)
  // The bosses that this game never showed stay dark.
  const fought = bossesFought(campaign, replay)
  assert.ok(fought.has('og_remains'))
  assert.deepEqual(await dark(page), ['cursed_dragon', 'ghoul', 'kings_guard', 'spider_queen'].filter((boss) => !fought.has(boss)))
  assert.ok((await dark(page)).length >= 1)
  await page.getByRole('button', { name: 'Crónica', exact: true }).click()
  assert.ok(await page.locator('#story').isVisible())
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Pasar la página' }).click()
  assert.equal(await page.locator('#altar').count(), 0)
  assert.equal(await page.locator('body[data-victory]').count(), 0)
  assert.deepEqual(page.problems, [])
})

test('two heroes share one window', { timeout: 60000 }, async () => {
  const page = await open(couple)
  assert.match(await centre(page), /altar_crusader_mage\./)
  const { heroes } = replay(couple)
  const names = heroes.map((hero) => ({ Mage: 'el Mago', Crusader: 'el Cruzado' })[hero.class])
  assert.ok((await page.locator('.victory').innerText()).includes(`${names.join(' y ').replace(/^e/, 'E')} guardan ahora su Sangre.`))
  await page.getByRole('button', { name: 'Descender de nuevo' }).click()
  assert.equal(await page.locator('#altar').count(), 0)
  assert.deepEqual(page.problems, [])
})

test('the altarpiece fits at every size, with its words under the windows', { timeout: 60000 }, async () => {
  await Promise.all([[1024, 768], [1280, 720], [1440, 900], [1920, 1080], [2560, 1080]].flatMap(([width, height]) => [campaign, couple].map(async (game) => {
    const page = await open(game, { width, height })
    const wrong = await page.evaluate(() => {
      const box = (query) => document.querySelector(query).getBoundingClientRect()
      const root = document.documentElement
      const side = document.querySelector('.side')
      const [words, glass] = [box('.victory'), box('#altar .wall > .lit:not([data-boss])')]
      return [root.scrollWidth > innerWidth && 'wide', root.scrollHeight > innerHeight && 'tall', side.scrollHeight > side.clientHeight && 'side', words.bottom > innerHeight && 'low words', words.top < glass.bottom && `words at ${words.top}, glass to ${glass.bottom}`, glass.left < 0 && 'glass'].filter(Boolean)
    })
    assert.deepEqual(wrong, [], `${width} x ${height}`)
    assert.deepEqual(page.problems, [])
  })))
})

test('a phone shows the window with its words', { timeout: 60000 }, async () => {
  const [game, command] = last(campaign)
  const table = await open(game)
  await table.click('#connect')
  const invite = await table.locator('#invite[href]').getAttribute('href')
  const phone = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })).newPage()
  await phone.goto(invite)
  await phone.waitForSelector('body[data-connected=true]', { timeout: 40000 })
  await play(table, command)
  await phone.getByText('La Sacerdotisa guarda ahora su Sangre.').waitFor()
  assert.match(await phone.locator('.victory img').getAttribute('src'), /altar_priestess\./)
  assert.equal(await phone.locator('#death').count(), 0)
  await phone.evaluate(() => Promise.all([...document.images].map((image) => image.decode().catch(() => {}))))
  assert.ok(await phone.evaluate(() => document.querySelector('.victory button').getBoundingClientRect().bottom <= innerHeight), 'the button is in sight')
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  await phone.getByRole('button', { name: 'Pasar la página' }).click()
  await table.waitForFunction(() => kyrie.state().phase === 'Tale')
})

test('the choir sings the melody of the curse in a major key', () => {
  const { notes } = phrase('death')
  const [voice] = notes.filter((note) => note.voice === 'monks')
  assert.equal(voice.line.length, BREATH.length)
  assert.equal(voice.line.at(-1).midi % 12, 2, 'it comes home, to D')
  // No half step over D: that is the curse.
  assert.ok(voice.line.every(({ midi }) => ![1, 3].includes((midi - 50) % 12)))
  assert.equal(moodOf({ phase: 'Won' }), 'won')
})
