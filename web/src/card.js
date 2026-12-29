// The printed face of a card: seal, title, requirements and the table of results.
import { el } from './dom.js'
import { icon, seal } from './icons.js'
import { CHOICES, effectsText, kindOf, nameOf, opText, pricesOf, tagOf, turnUp } from './words.js'

const SEAL = { Monster: 'monster', Trap: 'trap', Tomb: 'tomb', Treasure: 'treasure', Armory: 'loot', Shrine: 'altar', Merchant: 'merchant', Choice: 'rest' }
const ICON = {
  Xp: 'xp', Hp: 'hp', Armor: 'armor', Food: 'food', Gold: 'gold', Curse: 'curse', Poison: 'poisoned', Blind: 'blind', Bless: 'bless',
  Refresh: 'refresh', Fall: 'fall', NoFall: 'no-fall', Ghost: 'ghost', Reward: 'reward', TakeCrow: 'item', Weaken: 'weaken', IgnoreArmor: 'pierce', Regenerate: 'hp',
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
const nothing = () => sign('nada', icon('nothing'))
const icons = (list) => (list.length ? list.map(op) : [nothing()])
const choices = (list) => (list.length ? list.flatMap((option, i) => [i > 0 && el('i', {}, '/'), ...icons(option)]) : [nothing()])

const effectSign = (effect) => sign(effectsText([effect]), icon(ICON[tagOf(effect)[0]]))
const gold = (n) => sign(`${n} de oro`, String(n), icon('gold'))

/** What the card asks for, printed to the right of its title. */
function requirements({ id, kind }) {
  const check = () => sign('prueba de habilidad', icon('check'))
  if (id === 'crow') return [op({ LoseFood: { n: 1 } }), sign('te acompaña', icon('item')), el('i', {}, '/'), op({ LoseGold: { n: 1 } })]
  if (id === 'rewards') return [sign('dado de mazmorra', icon('dungeon'))]
  switch (kind) {
    case 'Trap': case 'Treasure': return [check()]
    case 'Armory': return [check(), sign('te quedas el objeto', icon('item'))]
    case 'Tomb': return [check(), sign('con éxito puedes mover el dado en 1', '±1')]
    case 'Shrine': return [sign('1 de oro es opcional', '(', icon('gold'), ')'), sign('dado de mazmorra', icon('dungeon'))]
    case 'Merchant': return [sign('compra y vende', icon('gold'), icon('trade'), icon('bag'))]
    case 'Choice': return [sign('recuperas tu habilidad', icon('refresh'))]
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
    band(kind, final ? 'Parte' : icon('floor'), icon('hp'), 'Daño', 'Recomp.'),
    ...lines.map(({ label, foe, name }) => row(`${kind}${label === current ? ' now' : ''}`,
      name && cell('what', name),
      cell('', String(label)), cell('', pair ? `${foe.hp}/${foe.hp * 2}` : String(foe.hp)),
      cell('gain', sign(`${foe.damage} de daño`, `−${foe.damage}`, icon('hp')), ...foe.effects.map(effectSign)),
      foe.reward.length ? cell('gain', ...foe.reward.map(op)) : cell('', label === 2 ? 'Sangre de Malaquías' : '–'))),
  ]
}

function sheet(card, floors, { floor, die, pair, success }) {
  const { id, kind } = card
  // After a failed check the dungeon die brings nothing here, so no row is gold.
  const prize = success ? die : 0
  const column = (name, won) => `gain ${name}${die && success !== won ? ' other' : ''}`
  switch (kind) {
    case 'Monster': return foes(floors.map(({ rooms }, i) => ({ label: i + 1, foe: rooms.find((room) => room.id === id).foe }))
      .map((line) => ({ ...line, name: nameOf(line.foe.id) })), floor, pair)
    case 'Trap': return [
      band('trap-row', '', 'Fallo', 'Éxito'),
      ...results(id, [card.failed, card.passed]).map(({ dice, name, cells: [failed, passed] }) => row(`trap-row${dice.includes(die) ? ' now' : ''}`,
        cell('faces', ...dice.map(face)), cell('what', name), cell(column('fail', false), ...choices(failed)), cell(column('pass', true), ...choices(passed)))),
    ]
    case 'Armory': return [band('', 'Éxito: proezas gratuitas'), ...single(id, card.passed, prize, ([option]) => icons(option))]
    case 'Tomb': return [
      band('', 'Resultado'),
      id === 'shelter' && note('Descansa hasta ', sign('10 PV', '10', icon('hp'))),
      ...single(id, card.passed, die),
    ]
    case 'Shrine': return [band('', 'Resultado'), ...single(id, card.passed, die)]
    case 'Treasure': return [
      note(op({ Gold: { n: id === 'treasure' ? 2 : 3 } }), ' si resolviste un monstruo o trampa en esta Zona. Si no, ', op({ Gold: { n: 1 } })),
      band('', 'Además, con éxito'),
      ...single(id, card.passed, prize),
    ]
    case 'Merchant': {
      const { buy, sell } = pricesOf(id, floor)
      return [
        band('', 'Comprar'), ...buy.map(([cost, goods]) => row('trade-row', gold(cost), icon('gives'), op(goods))),
        band('', 'Vender'), ...sell.map(([goods, pay]) => row('trade-row', goods.Potion ? sign('−1 poción', '−1', icon('Any')) : op(goods), icon('gives'), op({ Gold: { n: pay } }))),
      ]
    }
    default: return id === 'crow'
      ? [note(el('strong', {}, 'Brisa'), ' Intercambia una sala revelada sin visitar por otra del mazo.'), note(el('strong', {}, 'Vista de pájaro'), ' Mira las 2 cartas siguientes y devuélvelas donde quieras.')]
      : card.options.map((option, i) => el('div', { className: 'plaque' }, el('span', {}, CHOICES[id][i]), cell('gain', ...icons(option))))
  }
}

const banner = (name, wax, gilded, needs = []) => el('span', { className: 'banner' },
  wax && el('span', { className: 'seal' }, seal(wax, gilded)), el('span', { className: 'title' }, name), el('span', { className: 'needs' }, ...needs))
const parchment = (...content) => el('div', { className: 'sheet' }, ...content)

/** The frame around the drawing. `now` has the floor, the side of the board, the die being resolved here and whether two heroes play, and the part of the final boss in a fight with him. */
export function printed(id, floors, now) {
  if (!id) return []
  if (id === 'exit') return [banner(now.tower ? 'Ascenso' : nameOf(id))]
  if (id === 'rewards') {
    return [banner(nameOf(id), 'treasure', false, requirements({ id })), parchment(
      band('', 'Elige una opción'), note(op({ Gold: { n: 2 } })), ...single(id, floors[0].rewards, now.die))]
  }
  const card = floors[now.floor - 1].rooms.find((room) => room.id === id)
  if (card) {
    const top = banner(nameOf(id), id === 'crow' ? 'loot' : SEAL[card.kind], false, requirements(card))
    top.title = kindOf(card.kind)
    return [top, parchment(...sheet(card, floors, now))]
  }
  const final = id === 'og_remains'
  const lines = floors.flatMap(({ bosses }, i) => bosses.filter((foe) => foe.id === id).map((foe, part) => ({ label: final ? part + 1 : i + 1, foe })))
  return [banner(nameOf(id), 'monster', true), parchment(...foes(lines, final ? now.part : now.floor, now.pair, final))]
}
