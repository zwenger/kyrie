// A second transcription of the physical cards, compared with the engine's data.
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { test } from 'node:test'
import { loadEngine } from '../web/src/engine.js'
import { promptText, nameOf, turnUp } from '../web/src/words.js'

const { reference } = await loadEngine(new Response(await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))))
const floors = [1, 2, 3, 4].map(reference)

const SHORT = { LoseXp: '-xp', LoseHp: '-hp', LoseArmor: '-armor', LoseFood: '-food', LoseGold: '-gold' }
const op = (value) => {
  if (typeof value === 'string') return value.toLowerCase()
  const [name, fields] = Object.entries(value)[0]
  if (name === 'Potion') return fields.kind.toLowerCase() + '!'
  if (name === 'TakeWeapon') return `feats${fields.feats}`
  return SHORT[name] ? `-${fields.n}${SHORT[name].slice(1)}` : `+${fields.n}${name.toLowerCase()}`
}
const row = (choices) => choices.map((icons) => icons.map(op).join(' ') || 'x').join('/') || 'x'
const pairs = (...three) => three.flatMap((text) => [text, text])
const room = (floor, id) => floors[floor - 1].rooms.find((card) => card.id === id)
// `F` stands for the floor number printed as stairs.
const onFloor = (rows, floor) => rows.map((text) => text.replace('F', floor))

const TRAPS = {
  bat_cave: { failed: pairs('-Fhp', '-1armor blind', '-1food blind'), passed: pairs('poison!', '+2food', '+2xp') },
  spikes: { failed: pairs('-1hp poison', '-Fhp', '-3hp fall'), passed: pairs('+1xp', '+2xp', 'perception!') },
  pendulums: { failed: pairs('-Ffood', '-1armor', '-Fhp poison'), passed: pairs('holy!', '+1armor', 'perception!') },
  maze: { failed: pairs('x', '-1xp', '-2xp'), passed: pairs('+2gold', '+3gold', '+4gold') },
}
const TABLES = {
  corridor: ['x', 'x', '+1food', '+1food', 'fall -2hp', 'ghost'],
  mushroom_cave: ['ghost', '+1food', '+1food', '-1food', '+2xp', 'poison'],
  shelter: ['fire!/poison!/+2xp', 'fire!/poison!/+2xp', '-1xp', 'holy!/healing!', '-3hp', 'ghost'],
  tomb: ['holy!', '+1food', '+1gold', '+1xp', '-1food', 'ghost'],
  shrine: ['poison curse', 'curse', 'curse', '+2hp bless', '+1hp bless', '+1hp'],
  treasure: ['+1armor/+2xp', '+1xp/+1gold', 'fire!/+2gold', 'poison!/perception!', 'healing!/+2xp', 'frost!/refresh'],
  trapped_treasure: ['+1gold', '+2gold', '+5hp', 'fire!/frost!/poison!', 'ghost +2gold', 'ghost +1armor'],
  armory: ['feats1/x', 'feats1/x', 'feats1/x', 'feats2/x', 'feats2/x', 'feats3/x'],
}
const OPTIONS = {
  hermit: ['-1xp +3gold', '-1food +3hp', 'tunnel'],
  bonfire: ['+1xp', '+1food', '+2hp'],
  crow: ['-1food takecrow', '-1gold'],
}
// HP, damage, effects, reward for floors 1 to 4.
const FOES = {
  goblins: ['6 2  +1xp', '9 4  +2xp', '12 6 poison +2xp', '15 8 poison +3xp'],
  burrowers: ['4 2 ignorearmor +2gold', '6 2 fall +2xp', '8 5 ignorearmor +1food', '10 5 weaken +3gold'],
  cursed_guards: ['6 2  +1xp', '9 4  +2xp', '12 6 curse +2xp', '15 8 curse +3xp'],
  ghost: ['10 1  +2xp', '12 2 weaken +2xp', '14 3 blind +3xp', '16 5 ignorearmor +3xp'],
}
const BOSSES = [
  ['spider_queen 12 2 poison +2xp reward', 'ghoul 16 1 weaken ignorearmor +3xp reward', 'cursed_dragon 12 2 curse +2xp reward', 'kings_guard 12 2 ignorearmor +2xp reward'],
  ['spider_queen 16 4 poison +3xp reward', 'ghoul 20 2 weaken ignorearmor +4xp reward', 'cursed_dragon 16 4 curse +3xp reward', 'kings_guard 16 4 ignorearmor +3xp reward'],
  ['spider_queen 20 6 poison +4xp reward', 'ghoul 25 4 weaken ignorearmor +5xp reward', 'cursed_dragon 20 6 curse +4xp reward', 'kings_guard 20 6 ignorearmor +4xp reward'],
  ['og_remains 25 8 curse x', 'og_remains 20 9 poison x'],
]
const foe = (f) => `${f.hp} ${f.damage} ${f.effects.map((e) => e.toLowerCase()).join(' ')} ${row([f.reward])}`

test('the engine has the values of the physical cards', () => {
  for (const floor of [1, 2, 3, 4]) {
    for (const [id, card] of Object.entries(TRAPS)) {
      assert.deepEqual(room(floor, id).failed.map(row), onFloor(card.failed, floor), id)
      assert.deepEqual(room(floor, id).passed.map(row), card.passed, id)
    }
    for (const [id, rows] of Object.entries(TABLES)) assert.deepEqual(room(floor, id).passed.map(row), rows, id)
    for (const [id, rows] of Object.entries(FOES)) {
      assert.equal(foe(id === 'ghost' ? floors[floor - 1].ghost : room(floor, id).foe), rows[floor - 1], `${id} on floor ${floor}`)
    }
  }
  assert.deepEqual(floors.map(({ bosses }) => bosses.map((boss) => `${boss.id} ${foe(boss)}`)), BOSSES)
  for (const [id, rows] of Object.entries(OPTIONS)) assert.deepEqual(room(1, id).options.map((icons) => row([icons])), rows, id)
  assert.deepEqual(floors[0].rewards.map(row), ['fire!/+2xp', 'frost!/+2gold', 'poison!/+2xp', 'healing!/+1armor', 'holy!/+2gold', 'perception!/+1armor'])
  const covered = [...Object.keys({ ...TRAPS, ...TABLES, ...OPTIONS }), 'goblins', 'burrowers', 'cursed_guards', 'hunter', 'merchant']
  assert.deepEqual(floors[0].rooms.map((card) => card.id).sort(), covered.sort())
})

test('a failed treasure or armory check gives nothing', () => {
  for (const id of ['treasure', 'trapped_treasure', 'armory']) assert.deepEqual(room(1, id).failed.map(row), Array(6).fill('x'))
})

test('every die result with a name on the card has its own drawing', async () => {
  const { images } = JSON.parse(await readFile(new URL('../web/assets/manifest.json', import.meta.url)))
  const faces = (id) => [1, 2, 3, 4, 5, 6].map((die) => turnUp(id, die))
  const named = ['bat_cave', 'spikes', 'pendulums', 'maze', 'armory', 'corridor', 'mushroom_cave', 'shelter', 'shrine', 'tomb']
  for (const id of named) for (const found of faces(id)) assert.ok(images[found.art], `${id}: ${found.art}`)
  assert.equal(new Set(named.flatMap((id) => faces(id).map(({ art }) => art))).size, 41)
  assert.deepEqual(faces('spikes').map(({ name }) => name), pairs('Púas venenosas', 'Trampa de estacas', 'Foso'))
  assert.deepEqual(faces('shrine').map(({ name }) => name), ['¡Desgracia!', 'Mal de ojo', 'Mal de ojo', 'Espíritu guardián', 'Corazón negro', 'Ser de poca fe'])
  // Treasures and monsters have no named results.
  assert.equal(turnUp('treasure', 3), null)
  assert.equal(turnUp('tomb', 0), null)
})

test('the final boss goes by the new name', () => {
  assert.equal(nameOf('og_remains'), 'Cadáver de Malaquías')
  assert.equal(promptText({ phase: 'Won', rooms: [], position: 0, heroes: [{ class: 'Rogue' }], hero: { class: 'Rogue' } }), 'La Sangre de Malaquías es tuya. Has ganado.')
})
