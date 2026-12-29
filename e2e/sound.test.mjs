// The music and the effects: written and played in code, only on the table, and as loud as the player wants.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { readFile } from 'node:fs/promises'
import { arrival, EFFECTS } from '../web/src/effects.js'
import { loadEngine } from '../web/src/engine.js'
import { MOODS, moodOf, phrase, pieceOf, THEMES } from '../web/src/score.js'

const PIECES = [...new Set([...MOODS, ...Object.keys(THEMES)])]

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open(path = '', viewport = { width: 1440, height: 900 }, reducedMotion = 'reduce') {
  const page = await (await browser.newContext({ viewport, reducedMotion })).newPage()
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  await page.addInitScript(() => {
    globalThis.contexts = 0
    globalThis.AudioContext = class extends AudioContext { constructor(...all) { super(...all); globalThis.contexts++ } }
  })
  await page.goto(site.url + path)
  return page
}
/** A page with the instruments alone, to render them without speakers. */
async function synthPage() {
  const { outputFiles } = await build({ entryPoints: [new URL('../web/src/synth.js', import.meta.url).pathname], bundle: true, write: false, format: 'iife', globalName: 'synth' })
  const page = await open()
  await page.addScriptTag({ content: outputFiles[0].text })
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')
const sound = (page) => page.evaluate(() => kyrie.sound())
const heard = async (page) => (await sound(page)).heard
const until = (page, wanted) => page.waitForFunction((wanted) => Object.entries(wanted).every(([key, value]) => kyrie.sound()[key] === value), wanted)

test('the mood follows the game', () => {
  assert.equal(moodOf({ phase: 'Setup', foe: '', boss: '' }), 'calm')
  assert.equal(moodOf({ phase: 'Explore', foe: '', boss: 'ghoul' }), 'calm')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghost', boss: '' }), 'fight')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghost', boss: 'ghoul' }), 'fight')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghoul', boss: 'ghoul' }), 'boss')
  assert.equal(moodOf({ phase: 'Won', foe: '', boss: '' }), 'won')
  assert.equal(moodOf({ phase: 'Lost', foe: '', boss: '' }), 'lost')
})

test('the theme is what plays outside the fights', () => {
  assert.ok(Object.keys(THEMES).length >= 4)
  assert.equal(new Set(Object.values(THEMES)).size, Object.keys(THEMES).length)
  for (const theme of Object.keys(THEMES)) {
    assert.equal(pieceOf('calm', theme), theme)
    for (const mood of MOODS.filter((mood) => mood !== 'calm')) assert.equal(pieceOf(mood, theme), mood)
  }
})

test('every phrase can be played', () => {
  for (const mood of PIECES) {
    for (let i = 0; i < 200; i++) {
      const { length, notes } = phrase(mood)
      assert.ok(notes.length && length >= 4 && length <= 40, `${mood}: ${length} s`)
      for (const [j, { at, midi, lasts, force }] of notes.entries()) {
        assert.ok(at >= (notes[j - 1]?.at ?? 0) && at < length, `${mood}: a note at ${at} of ${length}`)
        assert.ok(midi >= 24 && midi <= 90 && lasts > 0 && force > 0 && force <= 1, `${mood}: ${midi} ${lasts} ${force}`)
      }
    }
  }
})

test('every mood, theme and effect is heard and none of them distorts', { timeout: 120000 }, async () => {
  const page = await synthPage()
  // The same phrase each time, so the levels do not depend on luck. The effects are heard alone, over a short time.
  const all = [...PIECES.map((mood) => [mood, phrase(mood, () => .5).notes, 16]), ...Object.entries(EFFECTS).map(([name, notes]) => [name, notes, 2])]
  for (const [mood, notes, seconds] of all) {
    const { peak, loudness } = await page.evaluate(async ({ mood, notes, seconds, music }) => {
      const context = new OfflineAudioContext(2, 44100 * seconds, 44100)
      const instrument = synth.createSynth(context)
      instrument.volume('music', music ? 1 : 0)
      instrument.volume('effects', 1)
      if (music) instrument.drone(mood)
      // The volume needs an instant to rise.
      for (const note of notes) if (note.at < seconds) instrument.play(note, note.at + .3, music ? 'music' : 'effects')
      const sound = (await context.startRendering()).getChannelData(0)
      return { peak: sound.reduce((most, x) => Math.max(most, Math.abs(x)), 0), loudness: 10 * Math.log10(sound.reduce((sum, x) => sum + x * x, 0) / sound.length) }
    }, { mood, notes, seconds, music: PIECES.includes(mood) })
    assert.ok(peak < 1, `${mood} peaks at ${peak}`)
    if (process.env.LEVELS) console.log(mood, peak.toFixed(2), loudness.toFixed(1))
    // A click is short, so its peak says more than its mean.
    if (PIECES.includes(mood)) assert.ok(loudness > -32 && loudness < -12, `${mood} is at ${loudness} dB`)
    else assert.ok(peak > .08, `${mood} peaks at ${peak}`)
  }
})

test('a long note goes quiet when the piece changes, and the next one is heard', { timeout: 60000 }, async () => {
  const page = await synthPage()
  const [before, hushed, next] = await page.evaluate(async () => {
    const context = new OfflineAudioContext(1, 44100 * 12, 44100)
    const music = synth.createSynth(context)
    const note = { voice: 'monks', midi: 50, force: .9, lasts: 11 }
    music.volume('music', 1)
    music.play(note, 0)
    context.suspend(3).then(() => { music.hush(); context.resume() })
    context.suspend(10).then(() => { music.play({ ...note, lasts: 2 }, 10); context.resume() })
    const sound = (await context.startRendering()).getChannelData(0)
    const loud = (from, to) => Math.hypot(...Array.from({ length: 200 }, (_, i) => Math.hypot(...sound.subarray((from + (to - from) * i / 200) * 44100, (from + (to - from) * i / 200) * 44100 + 100))))
    return [loud(1, 3), loud(8.5, 9.9), loud(10.5, 11.9)]
  })
  assert.ok(hushed < before / 30, `${before} before, ${hushed} after`)
  assert.ok(next > before / 3, `${next} after the silence`)
})

test('a note that ends leaves nothing behind, so a long fight costs the same as a short one', { timeout: 60000 }, async () => {
  const page = await synthPage()
  // One note of every voice of the game.
  const all = [...PIECES.map((piece) => phrase(piece).notes), ...Object.values(EFFECTS)].flat()
  const notes = [...new Map(all.map((note) => [note.voice, { ...note, at: 0 }])).values()]
  const left = await page.evaluate(async (notes) => {
    const context = new OfflineAudioContext(2, 44100 * 16, 44100)
    const music = synth.createSynth(context)
    const connected = new Set()
    const { connect, disconnect } = AudioNode.prototype
    AudioNode.prototype.connect = function (...to) { connected.add(this); return connect.apply(this, to) }
    AudioNode.prototype.disconnect = function (...from) { connected.delete(this); return disconnect.apply(this, from) }
    for (const note of notes) music.play(note, 0)
    const before = connected.size
    await context.startRendering()
    await new Promise((done) => setTimeout(done, 200))
    return { before, after: connected.size }
  }, notes)
  assert.ok(left.before > notes.length * 3)
  assert.equal(left.after, 0)
})

test('the table plays after the first click and changes with a fight', { timeout: 60000 }, async () => {
  const page = await open('?seed=2')
  await ready(page)
  assert.equal(await page.evaluate(() => contexts), 0, 'browsers refuse sound before a click')
  await page.click('h1')
  await until(page, { sounding: true, mood: 'calm' })
  await page.evaluate(() => kyrie.play('start crusader normal'))
  assert.equal(await page.evaluate(() => kyrie.state().phase), 'Fight')
  await until(page, { sounding: true, mood: 'fight' })
  assert.equal(await page.evaluate(() => contexts), 1)
  assert.deepEqual(page.problems, [])
})

test('the player sets the volume or silences it, and the table remembers', { timeout: 60000 }, async () => {
  const page = await open()
  await ready(page)
  await page.click('#music')
  await until(page, { sounding: true })
  await page.getByLabel('Música', { exact: true }).fill('20')
  assert.equal((await sound(page)).volume, 20)
  await page.click('#mute')
  await until(page, { sounding: false, muted: true })
  assert.equal(await page.locator('#mute').innerText(), 'Activar el sonido')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#music').getAttribute('aria-label'), 'Sonido (en silencio)')

  await page.reload()
  await ready(page)
  await page.click('h1')
  assert.deepEqual(await sound(page), { mood: 'calm', piece: 'calm', theme: 'calm', sounding: false, muted: true, volume: 20, effects: 80, heard: [] })
  assert.equal(await page.evaluate(() => contexts), 0, 'a silent table does not even start')

  // Moving the volume is asking for music.
  await page.click('#music')
  await page.getByLabel('Música', { exact: true }).fill('40')
  await until(page, { sounding: true, muted: false, volume: 40 })
  await page.getByLabel('Música', { exact: true }).fill('0')
  await until(page, { sounding: false })
  assert.deepEqual(page.problems, [])
})

test('the player chooses the theme by ear, and the table remembers', { timeout: 60000 }, async () => {
  const page = await open('?seed=2')
  await ready(page)
  await page.click('#music')
  assert.deepEqual(await page.locator('#themes label').allInnerTexts(), Object.values(THEMES))
  assert.ok(await page.getByLabel(THEMES.calm).isChecked())
  await page.getByLabel(THEMES.guitar).check()
  await until(page, { sounding: true, theme: 'guitar', piece: 'guitar' })
  await page.keyboard.press('Escape')

  await page.evaluate(() => kyrie.play('start crusader normal'))
  await until(page, { mood: 'fight', piece: 'fight' })
  // Opening the dialog in a fight changes nothing. Choosing a theme lets the player hear it until the dialog closes.
  await page.click('#music')
  assert.equal((await sound(page)).piece, 'fight')
  await page.getByLabel(THEMES.lament).check()
  await until(page, { mood: 'fight', piece: 'lament' })
  await page.keyboard.press('Escape')
  await until(page, { mood: 'fight', piece: 'fight' })

  await page.reload()
  await ready(page)
  assert.equal((await sound(page)).theme, 'lament')
  await page.click('#music')
  assert.ok(await page.getByLabel(THEMES.lament).isChecked())
  assert.deepEqual(page.problems, [])
})

test('choosing a theme on a silent table is asking for music', { timeout: 60000 }, async () => {
  const page = await open()
  await ready(page)
  await page.click('#music')
  await page.getByLabel('Música', { exact: true }).fill('0')
  await page.click('#mute')
  await page.getByLabel(THEMES.organ).check()
  await until(page, { sounding: true, muted: false, volume: 60, theme: 'organ' })
  assert.equal(await page.locator('#volume').inputValue(), '60')
  // From complete silence, the usual volumes come back and the theme stays.
  await page.getByLabel('Música', { exact: true }).fill('0')
  await page.getByLabel('Efectos').fill('0')
  await page.click('#mute')
  await until(page, { volume: 60, effects: 80, theme: 'organ' })
})

test('the effects have their own volume', { timeout: 60000 }, async () => {
  const page = await open('?seed=3')
  await ready(page)
  await page.click('#music')
  await page.getByLabel('Música', { exact: true }).fill('0')
  await page.keyboard.press('Escape')
  await page.evaluate(() => kyrie.play('start crusader normal'))
  assert.equal((await sound(page)).sounding, false)
  assert.equal((await heard(page)).length, 1, 'without music the effects go on')
  await page.click('#music')
  await page.getByLabel('Efectos').fill('0')
  await page.evaluate(() => { while (kyrie.state().area < 2) kyrie.play(kyrie.state().actions[0]) })
  assert.equal((await heard(page)).length, 1)
  assert.deepEqual(page.problems, [])
})

test('each kind of room has its own sound', async () => {
  const { reference } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))
  const kinds = [...new Set(reference(1).rooms.map(({ kind }) => kind))]
  const sounds = [...kinds, 'Boss'].map((kind) => JSON.stringify(EFFECTS[`room.${kind}`]))
  assert.ok(sounds.every(Boolean), kinds.join())
  assert.equal(new Set(sounds).size, kinds.length + 1)
})

test('a room sounds when a hero arrives, and only then', () => {
  const kinds = { spikes: 'Trap', shrine: 'Shrine' }
  const at = (positions, more = {}) => ({ phase: 'Explore', area: 1, boss: '', rooms: ['shrine', 'spikes', ''], positions, ...more })
  assert.deepEqual(arrival(at([0]), at([1]), kinds), ['room.Trap'])
  assert.deepEqual(arrival(at([1]), at([1], { phase: 'Check' }), kinds), [])
  assert.deepEqual(arrival(at([0], { phase: 'Setup', rooms: [] }), at([0]), kinds), ['room.Shrine'])
  // Two heroes: the turn passes and nobody moves, or both arrive together.
  assert.deepEqual(arrival(at([0, 1], { active: 0 }), at([0, 1], { active: 1 }), kinds), [])
  assert.deepEqual(arrival(at([0, 0]), at([1, 1]), kinds), ['room.Trap'])
  assert.deepEqual(arrival(at([7]), at([8], { boss: 'ghoul' }), kinds), ['room.Boss'])
  // Going down, with the first room at once or after preparing.
  assert.deepEqual(arrival(at([7]), at([0], { area: 2 }), kinds), ['descent', 'room.Shrine'])
  assert.deepEqual(arrival(at([7]), at([0], { area: 2, rooms: [''], phase: 'Prepare' }), kinds), ['descent'])
  assert.deepEqual(arrival(at([0], { rooms: [''], phase: 'Prepare' }), at([0]), kinds), ['room.Shrine'])
  assert.deepEqual(arrival(at([7]), at([0], { area: 2, phase: 'Lost' }), kinds), [])
})

test('the dice knock in the hand, roll and stop one by one', { timeout: 60000 }, async () => {
  const page = await open('?seed=5', undefined, 'no-preference')
  await ready(page)
  await page.click('h1')
  await page.evaluate(() => {
    kyrie.play('start mage normal')
    for (let i = 0; i < 300 && !kyrie.state().actions.includes('roll'); i++) kyrie.play(kyrie.state().actions[0])
  })
  await page.waitForSelector('.tray')
  const count = async (name) => (await heard(page)).filter((other) => other === name).length
  const [stops, rooms] = [await count('die.stop'), (await heard(page)).filter((name) => name.startsWith('room')).length]
  // Counted in the hand: on a slow computer one may stop before a count of the rolling ones.
  const dice = await page.locator('.tray .die').count()
  const { x, y, width, height } = await page.locator('.tray .die').first().boundingBox()
  await page.mouse.move(x + width / 2, y + height / 2)
  await page.mouse.down()
  for (let i = 1; i <= 20; i++) await page.mouse.move(x + width / 2 - i * 8, y + height / 2 + (i % 2) * 30, { steps: 3 })
  await page.waitForFunction(() => kyrie.sound().heard.includes('die.knock'))
  await page.mouse.up()
  await page.waitForSelector('.rolling')
  await page.waitForSelector('.rolling', { state: 'detached' })
  await page.waitForFunction((wanted) => kyrie.sound().heard.filter((name) => name === 'die.stop').length === wanted, stops + dice)
  assert.ok(await count('die.roll') > 0)
  assert.equal((await heard(page)).filter((name) => name.startsWith('room')).length, rooms, 'the room does not sound again')
  assert.deepEqual(page.problems, [])
})

test('without animations a throw still sounds', { timeout: 60000 }, async () => {
  const page = await open('?seed=2')
  await ready(page)
  await page.click('h1')
  await page.evaluate(() => { kyrie.play('start crusader normal'); kyrie.play('attack') })
  assert.deepEqual(await heard(page), ['room.Monster', 'die.stop'])
})

test('a broken setting does not stop the game', { timeout: 60000 }, async () => {
  const page = await open()
  for (const value of ['{', '{"volume":"loud"}', '{"volume":900}', '{"theme":"polka"}', '{"theme":"toString"}', 'null']) {
    await page.evaluate((value) => localStorage.setItem('kyrie.sound', value), value)
    await page.reload()
    await ready(page)
    const { volume, effects, muted, theme } = await sound(page)
    assert.deepEqual([volume, effects, muted, theme], [60, 80, false, 'calm'], value)
  }
  assert.deepEqual(page.problems, [])
})

test('the phones stay silent', { timeout: 60000 }, async () => {
  const page = await open('phone.html', { width: 375, height: 667 })
  await page.click('#help')
  await page.click('#guide form button')
  assert.equal(await page.evaluate(() => contexts), 0)
  assert.equal(await page.locator('#music').count(), 0)
})

test('the button fits in the header of a narrow screen', { timeout: 60000 }, async () => {
  const page = await open('?seed=2', { width: 390, height: 844 })
  await ready(page)
  await page.evaluate(() => kyrie.play('start crusader normal'))
  assert.ok(await page.locator('#music').isVisible())
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
})
