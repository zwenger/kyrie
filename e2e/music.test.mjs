// The music: written and played in code, only on the table, and as loud as the player wants.
import assert from 'node:assert/strict'
import { after, before, test } from 'node:test'
import { build } from 'esbuild'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { MOODS, moodOf, phrase } from '../web/src/score.js'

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
  await page.addInitScript(() => {
    globalThis.contexts = 0
    globalThis.AudioContext = class extends AudioContext { constructor(...all) { super(...all); globalThis.contexts++ } }
  })
  await page.goto(site.url + path)
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')
const music = (page) => page.evaluate(() => kyrie.music())
const until = (page, wanted) => page.waitForFunction((wanted) => Object.entries(wanted).every(([key, value]) => kyrie.music()[key] === value), wanted)

test('the mood follows the game', () => {
  assert.equal(moodOf({ phase: 'Setup', foe: '', boss: '' }), 'calm')
  assert.equal(moodOf({ phase: 'Explore', foe: '', boss: 'ghoul' }), 'calm')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghost', boss: '' }), 'fight')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghost', boss: 'ghoul' }), 'fight')
  assert.equal(moodOf({ phase: 'Fight', foe: 'ghoul', boss: 'ghoul' }), 'boss')
  assert.equal(moodOf({ phase: 'Won', foe: '', boss: '' }), 'won')
  assert.equal(moodOf({ phase: 'Lost', foe: '', boss: '' }), 'lost')
})

test('every phrase can be played', () => {
  for (const mood of MOODS) {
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

test('every mood is heard and none of them distorts', { timeout: 120000 }, async () => {
  const { outputFiles } = await build({ entryPoints: [new URL('../web/src/synth.js', import.meta.url).pathname], bundle: true, write: false, format: 'iife', globalName: 'synth' })
  const page = await open()
  await page.addScriptTag({ content: outputFiles[0].text })
  for (const mood of MOODS) {
    // The same phrase each time, so the levels do not depend on luck.
    const { notes } = phrase(mood, () => .5)
    const { peak, loudness } = await page.evaluate(async ({ mood, notes }) => {
      const context = new OfflineAudioContext(2, 44100 * 16, 44100)
      const instrument = synth.createSynth(context)
      instrument.volume(1)
      instrument.mood(mood)
      for (const note of notes) if (note.at < 15) instrument.play(note, note.at)
      const sound = (await context.startRendering()).getChannelData(0)
      return { peak: sound.reduce((most, x) => Math.max(most, Math.abs(x)), 0), loudness: 10 * Math.log10(sound.reduce((sum, x) => sum + x * x, 0) / sound.length) }
    }, { mood, notes })
    assert.ok(peak < 1, `${mood} peaks at ${peak}`)
    assert.ok(loudness > -32 && loudness < -12, `${mood} is at ${loudness} dB`)
  }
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
  await page.getByLabel('Volumen').fill('20')
  assert.equal((await music(page)).volume, 20)
  await page.click('#mute')
  await until(page, { sounding: false, muted: true })
  assert.equal(await page.locator('#mute').innerText(), 'Activar la música')
  await page.keyboard.press('Escape')
  assert.equal(await page.locator('#music').getAttribute('aria-label'), 'Música (en silencio)')

  await page.reload()
  await ready(page)
  await page.click('h1')
  assert.deepEqual(await music(page), { mood: 'calm', sounding: false, muted: true, volume: 20 })
  assert.equal(await page.evaluate(() => contexts), 0, 'a silent table does not even start')

  // Moving the volume is asking for music.
  await page.click('#music')
  await page.getByLabel('Volumen').fill('40')
  await until(page, { sounding: true, muted: false, volume: 40 })
  await page.getByLabel('Volumen').fill('0')
  await until(page, { sounding: false })
  assert.deepEqual(page.problems, [])
})

test('a broken setting does not stop the game', { timeout: 60000 }, async () => {
  const page = await open()
  for (const value of ['{', '{"volume":"loud"}', '{"volume":900}', 'null']) {
    await page.evaluate((value) => localStorage.setItem('kyrie.music', value), value)
    await page.reload()
    await ready(page)
    const { volume, muted } = await music(page)
    assert.deepEqual([volume, muted], [60, false], value)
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
