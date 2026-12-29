// The campaign: chapters with their story, progress points, the tree of talents and the relics.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import { chromium } from 'playwright-core'
import { serve } from '../scripts/serve.mjs'
import { CHAPTERS, RELICS, TALENTS } from '../web/src/campaign.js'
import { loadEngine } from '../web/src/engine.js'

const { replay } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))

let browser, site
before(async () => {
  site = await serve()
  browser = await chromium.launch({ channel: 'chrome' })
})
after(async () => { await browser?.close(); site?.close() })

async function open({ game, campaign, viewport = { width: 1440, height: 900 }, path = '' } = {}) {
  const page = await (await browser.newContext({ reducedMotion: 'reduce', viewport })).newPage()
  page.setDefaultTimeout(8000)
  page.problems = []
  page.on('pageerror', (error) => page.problems.push(String(error)))
  if (game || campaign) {
    await page.goto(site.url)
    await page.evaluate(({ game, campaign }) => {
      if (game) localStorage.setItem('kyrie.game', JSON.stringify(game))
      if (campaign) localStorage.setItem('kyrie.campaign', JSON.stringify(campaign))
    }, { game, campaign })
  }
  await page.goto(site.url + path)
  await ready(page)
  return page
}
const ready = (page) => page.waitForSelector('body[data-ready]')
const state = (page) => page.evaluate(() => kyrie.state())
const commands = (page) => page.evaluate(() => kyrie.gameLog().commands)
const press = (page, command) => page.click(`[data-command="${command}"]`)
/** From the scene of a chapter to its rules and talents. */
const turn = (page) => page.getByRole('button', { name: 'Continuar', exact: true }).click()
/** A talent is for ever, so it takes two clicks. */
const learn = async (page, id) => {
  await press(page, `learn ${id}`)
  await press(page, `learn ${id}`)
}

/** A finished chapter, found by playing many. `wanted` looks at its last state. */
function finished(start, wanted) {
  for (let seed = 1; seed < 400; seed++) {
    const commands = [`campaign ${start}`, 'begin']
    for (let i = 0; i < 400; i++) {
      const now = replay({ seed, commands })
      if (['Won', 'Lost'].includes(now.phase)) {
        if (wanted(now)) return { seed, commands }
        break
      }
      const good = ['attack', 'strike', 'roll', 'accept', 'leave'].find((name) => now.actions.includes(name))
      commands.push(good ?? now.actions[(i * 7 + seed) % now.actions.length])
    }
  }
  throw new Error('no such chapter')
}

test('a campaign starts with its story and one hero', { timeout: 60000 }, async () => {
  const page = await open()
  await page.check('#campaign')
  for (const id of ['#two', '#side', '#level', '#stances']) assert.equal(await page.locator(id).count(), 0, id)
  await press(page, 'campaign rogue')
  assert.equal(await page.locator('#prompt').innerText(), CHAPTERS['1'].title)
  assert.ok((await page.locator('.tale').innerText()).includes(CHAPTERS['1'].story[0]))
  assert.equal(await page.locator('.tree').count(), 0, 'there is nothing to spend yet')
  await press(page, 'begin')
  assert.equal(await page.locator('#prompt').innerText(), CHAPTERS['2.1'].title)
  await turn(page)
  await press(page, 'begin')
  assert.equal((await state(page)).campaign.chapter, '2.1')
  assert.ok(await page.locator('.hero').isVisible())
  assert.match(await page.locator('#latest').innerText(), /capítulo/i)
  assert.deepEqual(page.problems, [])
})

test('after a death the points buy talents, and the next try starts from there', { timeout: 60000 }, async () => {
  const game = finished('rogue 2.1 3 0 0', ({ phase, campaign }) => phase === 'Lost' && campaign.next === '2.1' && campaign.floors + campaign.levels > 0)
  const { campaign: { floors, levels } } = replay(game)
  const page = await open({ game })
  assert.match(await page.locator('.earned').innerText(), new RegExp(`${floors + levels} puntos? de progreso`))
  await press(page, 'page')
  const points = 3 + floors + levels
  assert.deepEqual(await commands(page), [`campaign rogue 2.1 ${points} 0 0`], 'each chapter is a new game')
  assert.notEqual(await page.evaluate(() => kyrie.gameLog().seed), game.seed)
  await turn(page)
  assert.equal(await page.locator('.points b').innerText(), String(points))

  assert.equal(await page.locator('.talent').count(), 15)
  assert.equal(await page.locator('.talent:enabled').count(), 3)
  await learn(page, 'agile_1')
  assert.equal(await page.locator('.points b').innerText(), String(points - 1))
  assert.equal(await page.locator('.talent.known').count(), 1)
  await learn(page, 'agile_2')
  // The other branch is closed.
  assert.ok(await page.locator('.talent.closed').count() >= 2)
  await press(page, 'begin')
  assert.deepEqual((await state(page)).hero.talents, ['Agile1', 'Agile2'])
  assert.equal(await page.locator('.hero .gift').count(), 2)
  assert.deepEqual(page.problems, [])
})

test('a chapter opens with its scene, and the next page has its rules and talents', { timeout: 60000 }, async () => {
  const { images } = JSON.parse(await readFile(new URL('../web/assets/manifest.json', import.meta.url)))
  for (const chapter of Object.keys(CHAPTERS)) assert.ok(images[`scene_${chapter.replace('.', '_')}`], chapter)

  const start = 'campaign rogue 3.1 9 0 0'
  const page = await open({ game: { seed: 1, commands: [start] } })
  const { title, story, rules } = CHAPTERS['3.1']
  const text = () => page.locator('.tale').innerText()
  const behind = () => page.evaluate(() => getComputedStyle(document.body, '::before').backgroundImage)
  assert.match(await behind(), /scene_3_1\.jpg/)
  for (const words of [title, ...story]) assert.ok((await text()).includes(words), words)
  assert.ok(!(await text()).includes(rules))
  assert.equal(await page.locator('.talent').count(), 0)
  await turn(page)
  assert.ok((await text()).includes(rules))
  assert.ok(!(await text()).includes(story[0]))
  assert.equal(await page.locator('.talent').count(), 15)
  assert.doesNotMatch(await behind(), /scene/)
  assert.deepEqual(await commands(page), [start], 'turning the page is not a move')
  await learn(page, 'agile_1')
  assert.equal(await page.locator('.talent.known').count(), 1, 'it does not go back to the story')
  await page.getByRole('button', { name: 'Volver a la historia' }).click()
  assert.ok((await text()).includes(story[0]))
  await turn(page)
  await press(page, 'begin')
  assert.doesNotMatch(await behind(), /scene/)
  assert.deepEqual(page.problems, [])
})

test('a new try skips the story, and another campaign tells it again', { timeout: 60000 }, async () => {
  const page = await open({ path: '?seed=1' })
  await page.check('#campaign')
  const load = async (seed, progress) => {
    await page.locator('#open-file').setInputFiles({ name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ seed, commands: [`campaign ${progress}`] })) })
    await page.waitForFunction((seed) => document.querySelector('#received[open]') || kyrie.gameLog().seed === seed, seed)
    if (await page.locator('#received[open]').count()) await page.click('#take')
    await page.waitForFunction((seed) => kyrie.gameLog().seed === seed, seed)
  }
  const scenes = () => page.locator('.scene').count()
  await load(11, 'rogue 3.1 2 0 0')
  assert.equal(await scenes(), 1)
  await turn(page)
  await load(12, 'rogue 3.1 4 0 0')
  assert.equal(await scenes(), 0, 'the same chapter again')
  await load(13, 'rogue 1 0 0 0')
  await load(14, 'rogue 3.1 2 0 0')
  assert.equal(await scenes(), 1, 'a new campaign')
  assert.deepEqual(page.problems, [])
})

test('a talent asks before it is bought', { timeout: 60000 }, async () => {
  const start = 'campaign rogue 2.1 3 0 0'
  await Promise.all([[1024, 768], [1280, 720], [1440, 900], [390, 844]].map(async ([width, height]) => {
    const page = await open({ viewport: { width, height }, game: { seed: 1, commands: [start] } })
    await turn(page)
    const talent = (id) => page.locator(`[data-command="learn ${id}"]`)
    // In the page, because a phone scrolls to reach it.
    const placeOf = (id) => talent(id).evaluate((node) => {
      const { x, y, width, height } = node.getBoundingClientRect()
      return [x + scrollX, y + scrollY, width, height].map(Math.round)
    })
    const before = await placeOf('agile_1')
    await press(page, 'learn agile_1')
    assert.deepEqual(await commands(page), [start], 'one click buys nothing')
    assert.match(await talent('agile_1').innerText(), /¿Aprender\?/)
    assert.deepEqual(await placeOf('agile_1'), before, 'nothing moves under the finger')
    // Another talent takes the question with it.
    await press(page, 'learn endurance')
    assert.deepEqual(await commands(page), [start])
    assert.match(await talent('agile_1').innerText(), /1 punto/)
    assert.match(await talent('endurance').innerText(), /¿Aprender\?/)
    await press(page, 'learn endurance')
    assert.deepEqual(await commands(page), [start, 'learn endurance'])
    assert.equal(await page.locator('.talent.asking').count(), 0)
    // The narrow ones too.
    const small = await placeOf('hunting')
    await press(page, 'learn hunting')
    assert.deepEqual(await placeOf('hunting'), small)
    assert.deepEqual(page.problems, [])
  }))
})

test('a normal game never erases the campaign', { timeout: 60000 }, async () => {
  const page = await open()
  await page.check('#campaign')
  await press(page, 'campaign mage')
  await press(page, 'begin')
  await turn(page)
  await press(page, 'begin')
  const mine = await page.evaluate(() => kyrie.gameLog())
  await page.click('#restart')
  assert.match(await page.locator('#restart').innerText(), /guardada/)
  await page.click('#restart')
  assert.equal((await state(page)).phase, 'Setup')
  // The form remembers its options.
  await page.uncheck('#campaign')
  await press(page, 'start rogue')
  await page.reload()
  await ready(page)
  assert.deepEqual(await commands(page), ['start rogue normal'])
  await page.click('#restart')
  await page.click('#restart')
  assert.match(await page.locator('[data-command=resume]').innerText(), /Mago.*2\.2/)
  await press(page, 'resume')
  assert.deepEqual(await page.evaluate(() => kyrie.gameLog()), mine)
  assert.deepEqual(page.problems, [])
})

test('the tutorial leaves the campaign alone', { timeout: 60000 }, async () => {
  const campaign = { seed: 5, commands: ['campaign rogue 2.1 3 0 0'] }
  const page = await open({ campaign })
  await page.click('#learn')
  await page.click('#restart')
  await press(page, 'resume')
  assert.deepEqual(await page.evaluate(() => kyrie.gameLog()), campaign)
})

test("a friend's campaign asks before taking the place of mine", { timeout: 60000 }, async () => {
  const campaign = { seed: 5, commands: ['campaign rogue 2.1 3 0 0'] }
  const page = await open({ campaign })
  const send = (game) => page.locator('#open-file').setInputFiles({ name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(game)) })
  await send({ seed: 9, commands: ['campaign mage 3.3 0 0 0'] })
  await page.waitForSelector('#received[open]')
  assert.match(await page.locator('#received-mine').innerText(), /Pícara.*2\.1/)
  await page.click('#keep')
  assert.equal((await state(page)).phase, 'Setup')
  // A normal game takes nothing away from it.
  await press(page, 'resume')
  await send({ seed: 9, commands: ['start mage normal'] })
  await page.waitForFunction(() => kyrie.state().hero.class === 'Mage')
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem('kyrie.campaign'))), campaign)
})

test('the story ends, and the campaign with it', { timeout: 60000 }, async () => {
  for (const [choice, ending] of [['wear', '6.1'], ['return', '6.2']]) {
    const page = await open({ game: { seed: 3, commands: ['campaign priestess 5 4 0 5'] } })
    assert.equal(await page.locator('#prompt').innerText(), CHAPTERS['5'].title)
    await press(page, choice)
    assert.equal(await page.locator('#prompt').innerText(), CHAPTERS[ending].title)
    await page.getByRole('button', { name: 'Volver al principio' }).click()
    assert.equal((await state(page)).phase, 'Setup')
    assert.equal(await page.locator('[data-command=resume]').count(), 0)
    assert.deepEqual(page.problems, [])
  }
})

test('every page fits on the big screen, and reads well on a phone', { timeout: 120000 }, async () => {
  const pages = ['rogue 1 0 0 0', 'rogue 2.1 7 0 0', 'mage 2.2 7 0 0', 'rogue 3.1 12 25 0', 'mage 3.2 0 25625 0', 'mage 3.3 7 7175 0', 'rogue 4.1 7 25625 3', 'crusader 4.2 7 807 3', 'rogue 5 3 807 7']
  await Promise.all([[1024, 768], [1280, 720], [1440, 900], [1920, 1080], [390, 844]].map(async ([width, height]) => {
    const page = await open({ viewport: { width, height }, path: '?seed=1' })
    await page.check('#campaign')
    for (const [i, progress] of [null, ...pages, 'ending'].entries()) {
      if (progress === 'ending') await page.evaluate(() => kyrie.play('wear'))
      else if (progress) {
        await page.locator('#open-file').setInputFiles({ name: 'k.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ seed: i, commands: [`campaign ${progress}`] })) })
        await page.waitForFunction((wanted) => document.querySelector('#received[open]') || kyrie.gameLog().commands[0] === wanted, `campaign ${progress}`)
        if (await page.locator('#received[open]').count()) await page.click('#take')
      }
      const look = () => page.evaluate(async () => {
        await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const root = document.documentElement
        const side = document.querySelector('.side')
        const wrong = []
        if (root.scrollWidth > innerWidth) wrong.push(`page ${root.scrollWidth} wide`)
        if (innerWidth > 960 && (side.scrollHeight > side.clientHeight || side.scrollWidth > side.clientWidth)) wrong.push(`side ${side.scrollHeight} in ${side.clientHeight}`)
        // The words leave the upper part of the scene to the drawing.
        const words = document.querySelector('.scene .words')?.getBoundingClientRect()
        if (words && innerWidth > 960 && (words.top < innerHeight * .6 || words.bottom > innerHeight)) wrong.push(`words from ${words.top} to ${words.bottom}`)
        const size = Math.min(...[...document.querySelectorAll('.tale p, .talent small')].map((node) => parseFloat(getComputedStyle(node).fontSize) * node.getBoundingClientRect().width / node.offsetWidth).filter(Boolean))
        if (size < (words ? 14 : 9.5)) wrong.push(`text of ${size.toFixed(1)}px`)
        return wrong
      })
      if (progress) assert.equal(await page.locator('.scene').count(), 1, `${progress} has a scene`)
      assert.deepEqual(await look(), [], `${progress} at ${width} x ${height}`)
      if (await page.getByRole('button', { name: 'Continuar', exact: true }).count()) {
        await turn(page)
        assert.equal(await page.locator('.tree').count(), 1)
        assert.deepEqual(await look(), [], `the talents of ${progress} at ${width} x ${height}`)
      }
    }
    assert.deepEqual(page.problems, [])
  }))
})

test('the table fits with every talent and relic in the bag', { timeout: 60000 }, async () => {
  await Promise.all([[1024, 768], [1280, 720], [1440, 900], [1920, 1080]].map(async ([width, height]) => {
    const page = await open({ viewport: { width, height }, game: { seed: 4, commands: ['campaign rogue 4.1 0 7175 7', 'begin'] } })
    for (let i = 0; i < 40 && !['Won', 'Lost'].includes((await state(page)).phase); i++) {
      const wrong = await page.evaluate(async () => {
        // The column fits itself again when a picture arrives.
        await Promise.all([...document.images].map((image) => image.decode().catch(() => {})))
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)))
        const root = document.documentElement
        const side = document.querySelector('.side')
        const over = [[root.scrollWidth, innerWidth], [root.scrollHeight, innerHeight], [side.scrollHeight, side.clientHeight], [side.scrollWidth, side.clientWidth]]
        return over.filter(([inside, room]) => inside > room)
      })
      const { phase, actions } = await state(page)
      assert.deepEqual(wrong, [], `${phase} at ${width} x ${height}`)
      await page.evaluate((command) => kyrie.play(command), actions[(i * 7) % actions.length])
    }
    assert.deepEqual(page.problems, [])
  }))
})

test('one phone can lead the whole campaign', { timeout: 90000 }, async () => {
  const table = await open({ campaign: { seed: 5, commands: ['campaign rogue 2.1 3 0 0'] } })
  await table.check('#campaign')
  await table.click('#connect')
  const invite = await table.locator('#invite[href]').getAttribute('href')
  const phone = await (await browser.newContext({ reducedMotion: 'reduce', viewport: { width: 390, height: 844 } })).newPage()
  phone.setDefaultTimeout(15000)
  phone.problems = []
  phone.on('pageerror', (error) => phone.problems.push(String(error)))
  await phone.goto(invite)
  await phone.waitForSelector('body[data-connected=true]', { timeout: 40000 })
  const lead = async (command, wanted) => {
    await press(phone, command)
    await table.waitForFunction(wanted)
  }
  await lead('resume', () => kyrie.state().campaign?.points === 3)
  await turn(phone)
  await press(phone, 'learn agile_1')
  assert.equal((await state(table)).campaign.points, 3, 'the phone asks before it buys')
  await lead('learn agile_1', () => kyrie.state().campaign.points === 2)
  // The table turns the page by itself, to show what was bought.
  await table.locator('.talent.known').waitFor()
  await lead('begin', () => kyrie.state().phase !== 'Tale')
  await phone.locator('#hero .gift').waitFor()
  assert.deepEqual((await state(table)).hero.talents, ['Agile1'])
  assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= innerWidth))
  assert.deepEqual(await table.evaluate(() => kyrie.log().filter((e) => e.event === 'command.rejected')), [])
  for (const page of [table, phone]) assert.deepEqual(page.problems, [])
})

test('every talent and relic has its words and its drawing', async () => {
  const { images } = JSON.parse(await readFile(new URL('../web/assets/manifest.json', import.meta.url)))
  for (const { id, name, text } of [...TALENTS, ...RELICS]) assert.ok(images[id] && name && text, id)
  // The costs and the order are the ones of the engine.
  const learnt = replay({ seed: 1, commands: ['campaign rogue 2.1 99 32767 0'] })
  assert.ok(learnt.error, 'no hero can know them all')
  for (const [start, ids] of [['0', ['agile_1', 'agile_2', 'intuition', 'endurance', 'insight', 'morale']], ['0', ['agile_1', 'perfect_sight', 'charisma', 'resolve_1', 'resolve_2', 'sword_mastery']], ['0', ['endurance', 'hunting', 'good_health', 'resolve_1', 'sturdy_1', 'sturdy_2']]]) {
    let points = 99
    const game = [`campaign rogue 2.1 99 ${start} 0`]
    for (const id of ids) {
      game.push(`learn ${id}`)
      const now = replay({ seed: 1, commands: game })
      const talent = TALENTS.find((other) => other.id === id)
      points -= talent.cost
      assert.equal(now.campaign.points, points, id)
      assert.equal(now.hero.talents.at(-1), talent.engine)
    }
  }
})

test('every command of a chapter has its words, on the buttons and in the chronicle', { timeout: 120000 }, async () => {
  // With all that talents and relics can add, in the rooms where they count.
  await Promise.all(['rogue 3.1 0 807 2', 'mage 4.1 0 7175 5', 'crusader 4.2 0 25625 7', 'priestess 3.3 0 807 7'].map(async (progress, n) => {
    const page = await open({ path: `?seed=${n + 1}` })
    const seen = await page.evaluate(async ({ progress, n }) => {
      const verbs = new Set()
      const wrong = []
      for (let game = 0; game < 4; game++) {
        if (game) { document.querySelector('#restart').click(); document.querySelector('#restart').click() }
        kyrie.play(`campaign ${progress}`)
        kyrie.play('begin')
        for (let i = 0; i < 90 && !['Won', 'Lost', 'Setup'].includes(kyrie.state().phase); i++) {
          for (const node of document.querySelectorAll('#actions [data-command]')) {
            const { command } = node.dataset
            if (!node.textContent || node.textContent === command || /undefined|null|NaN|\[object/.test(node.textContent)) wrong.push(command)
          }
          const { actions } = kyrie.state()
          const special = actions.find((c) => /^(talent|gaze|minus 2|plus 2|feat \d resolve)/.test(c) && !verbs.has(c.split(' ').slice(0, 2).join(' ')))
          const command = special ?? actions[(i * 7 + n + game) % actions.length]
          if (special) verbs.add(special.split(' ').slice(0, 2).join(' '))
          kyrie.play(command)
          const told = document.querySelector('#latest').textContent
          if (/undefined|null|NaN|\[object/.test(told)) wrong.push(`${command}: ${told}`)
          if (special && !told) wrong.push(`${command}: nothing told`)
        }
      }
      return { verbs: [...verbs], wrong }
    }, { progress, n })
    assert.deepEqual(seen.wrong, [])
    assert.ok(seen.verbs.length > 0, progress)
    assert.deepEqual(page.problems, [])
  }))
})
