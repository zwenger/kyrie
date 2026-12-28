// The printed face of a card: seal, title, requirements and the table of results.
import { el } from './dom.js'
import { icon, seal } from './icons.js'
import { CHOICES, effectsText, kindOf, nameOf, opText, pricesOf, tagOf, turnUp } from './words.js'

const SEAL = { Monster: 'monster', Trap: 'trap', Tomb: 'tomb', Treasure: 'treasure', Armory: 'loot', Shrine: 'altar', Merchant: 'merchant', Choice: 'rest' }
const ICON = {
  Xp: 'xp', Hp: 'hp', Armor: 'armor', Food: 'food', Gold: 'gold', Curse: 'curse', Poison: 'poisoned', Blind: 'blind', Bless: 'bless',
  Refresh: 'refresh', Fall: 'fall', Ghost: 'ghost', Reward: 'reward', TakeCrow: 'item', Weaken: 'weaken', IgnoreArmor: 'pierce', Regenerate: 'hp',
}

/** Symbols that stand for some words. The words stay for screen readers and as a tooltip. */
const sign = (label, ...parts) => el('span', { className: 'op', role: 'img', ariaLabel: label, title: label }, ...parts)

function op(value) {
  const [name, { n, kind, feats }] = tagOf(value)
  const label = opText(value)
  if (name === 'Potion') return sign(label, icon(kind))
  if (name === 'TakeWeapon') return sign(label, String(feats), icon('feat'))
  if (name === 'Tunnel') return sign(label, '2', icon('room'), icon('trade'))
  const loss = name.startsWith('Lose')
  return sign(label, n === undefined ? '' : `${loss ? '−' : '+'}${n}`, icon(ICON[loss ? name.slice(4) : name]))
}
const nothing = () => sign('nothing', icon('nothing'))
const icons = (list) => (list.length ? list.map(op) : [nothing()])
const choices = (list) => (list.length ? list.flatMap((option, i) => [i > 0 && el('i', {}, '/'), ...icons(option)]) : [nothing()])

const effectSign = (effect) => sign(effectsText([effect]), icon(ICON[tagOf(effect)[0]]))
const gold = (n) => sign(`${n} gold`, String(n), icon('gold'))

/** What the card asks for, printed to the right of its title. */
function requirements({ id, kind }) {
  const check = () => sign('skill check', icon('check'))
  if (id === 'crow') return [op({ LoseFood: { n: 1 } }), sign('it joins you', icon('item')), el('i', {}, '/'), op({ LoseGold: { n: 1 } })]
  if (id === 'rewards') return [sign('dungeon die', icon('dungeon'))]
  switch (kind) {
    case 'Trap': case 'Treasure': return [check()]
    case 'Armory': return [check(), sign('you keep the item', icon('item'))]
    case 'Tomb': return [check(), sign('move the die by 1 on a pass', '±1')]
    case 'Shrine': return [sign('1 gold is optional', '(', icon('gold'), ')'), sign('dungeon die', icon('dungeon'))]
    case 'Merchant': return [sign('trade gold for goods', icon('gold'), icon('trade'), icon('bag'))]
    case 'Choice': return [sign('skills refreshed', icon('refresh'))]
    default: return []
  }
}

const row = (className, ...cells) => el('div', { className: `row ${className}` }, ...cells)
const cell = (className, ...content) => el('span', { className }, ...content)
const band = (className, ...titles) => row(`band ${className}`, ...titles.map((title) => cell('', title)))
const note = (...content) => el('p', { className: 'note' }, ...content)
const face = (die) => el('b', { className: `face${die === 6 ? ' six' : ''}` }, String(die))

/** Faces with the same drawing and the same results share a row, as on the card. */
function results(id, tables) {
  const rows = []
  for (let die = 1; die <= 6; die++) {
    const cells = tables.map((table) => table[die - 1])
    const name = turnUp(id, die)?.name ?? ''
    const key = JSON.stringify([name, cells])
    if (rows.at(-1)?.key === key) rows.at(-1).dice.push(die)
    else rows.push({ key, dice: [die], name, cells })
  }
  return rows
}

const single = (id, table, die, content = choices) => results(id, [table]).map(({ dice, name, cells }) => row(`die-row${dice.includes(die) ? ' now' : ''}`,
  cell('faces', ...dice.map(face)), cell('what', name), cell('gain', ...content(cells[0]))))

/** One line per floor, or per part of the final boss. A pair that fights together faces twice the HP. */
function foes(lines, current, pair, final = false) {
  const kind = final ? 'foe-row parts' : 'foe-row'
  return [
    band(kind, final ? 'Part' : icon('floor'), icon('hp'), 'Damage', 'Reward'),
    ...lines.map(({ label, foe, name }) => row(`${kind}${label === current ? ' now' : ''}`,
      name && cell('what', name),
      cell('', String(label)), cell('', pair ? `${foe.hp}/${foe.hp * 2}` : String(foe.hp)),
      cell('gain', sign(`${foe.damage} damage`, `−${foe.damage}`, icon('hp')), ...foe.effects.map(effectSign)),
      foe.reward.length ? cell('gain', ...foe.reward.map(op)) : cell('', label === 2 ? "Og's Blood" : '–'))),
  ]
}

function sheet(card, floors, { floor, die, pair }) {
  const { id, kind } = card
  switch (kind) {
    case 'Monster': return foes(floors.map(({ rooms }, i) => ({ label: i + 1, foe: rooms.find((room) => room.id === id).foe }))
      .map((line) => ({ ...line, name: nameOf(line.foe.id) })), floor, pair)
    case 'Trap': return [
      band('trap-row', '', 'Fail', 'Pass'),
      ...results(id, [card.failed, card.passed]).map(({ dice, name, cells: [failed, passed] }) => row(`trap-row${dice.includes(die) ? ' now' : ''}`,
        cell('faces', ...dice.map(face)), cell('what', name), cell('gain fail', ...choices(failed)), cell('gain pass', ...choices(passed)))),
    ]
    case 'Armory': return [band('', 'Free feats'), ...single(id, card.passed, die, ([option]) => icons(option))]
    case 'Tomb': return [
      band('', 'Result'),
      id === 'shelter' && note('Rest up to ', sign('10 HP', '10', icon('hp'))),
      ...single(id, card.passed, die),
    ]
    case 'Shrine': return [band('', 'Result'), ...single(id, card.passed, die)]
    case 'Treasure': return [
      band('', 'Pass'),
      note(op({ Gold: { n: id === 'treasure' ? 2 : 3 } }), ' after a monster or trap here, or else ', op({ Gold: { n: 1 } })),
      ...single(id, card.passed, die),
    ]
    case 'Merchant': {
      const { buy, sell } = pricesOf(id, floor)
      return [
        band('', 'Buy'), ...buy.map(([cost, goods]) => row('trade-row', gold(cost), icon('gives'), op(goods))),
        band('', 'Sell'), ...sell.map(([goods, pay]) => row('trade-row', goods.Potion ? sign('1 potion', '−1', icon('Any')) : op(goods), icon('gives'), op({ Gold: { n: pay } }))),
      ]
    }
    default: return id === 'crow'
      ? [note(el('strong', {}, 'Breeze'), ' Trade a room you see for one from the deck.'), note(el('strong', {}, "Bird's-eye view"), ' See the next 2 cards and place them.')]
      : card.options.map((option, i) => el('div', { className: 'plaque' }, el('span', {}, CHOICES[id][i]), cell('gain', ...icons(option))))
  }
}

const banner = (name, wax, gilded, needs = []) => el('span', { className: 'banner' },
  wax && el('span', { className: 'seal' }, seal(wax, gilded)), el('span', { className: 'title' }, name), el('span', { className: 'needs' }, ...needs))
const parchment = (...content) => el('div', { className: 'sheet' }, ...content)

/** The frame around the drawing. `now` has the floor, the die being resolved here and whether two heroes play. */
export function printed(id, floors, now) {
  if (!id) return []
  if (id === 'exit') return [banner('Way down')]
  if (id === 'rewards') {
    return [banner('Rewards', 'treasure', false, requirements({ id })), parchment(
      band('', 'Choose one'), note(op({ Gold: { n: 2 } })), ...single(id, floors[0].rewards, now.die))]
  }
  const card = floors[now.floor - 1].rooms.find((room) => room.id === id)
  if (card) {
    const top = banner(nameOf(id), id === 'crow' ? 'loot' : SEAL[card.kind], false, requirements(card))
    top.title = kindOf(card.kind)
    return [top, parchment(...sheet(card, floors, now))]
  }
  const final = id === 'og_remains'
  const lines = floors.flatMap(({ bosses }, i) => bosses.filter((foe) => foe.id === id).map((foe, part) => ({ label: final ? part + 1 : i + 1, foe })))
  return [banner(nameOf(id), 'monster', true), parchment(...foes(lines, final ? null : now.floor, now.pair, final))]
}
