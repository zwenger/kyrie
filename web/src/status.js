// The boards of the printed game as live gauges: where the party is, how each hero stands and what the enemy has left.
import { imageOf } from './assets.js'
import { el } from './dom.js'
import { icon, seal } from './icons.js'
import { FLOORS, heroName, itemText, potionName, potionText } from './words.js'

// The last value each gauge showed on this screen, so that a change can be seen and not only its result.
const last = new Map()
function change(key, value) {
  const before = last.get(key) ?? value
  last.set(key, value)
  return { before, delta: value - before }
}
/** Call it when a game or a fight starts: the next values are new ones, not changes. */
export const forget = (prefix) => { for (const key of last.keys()) if (key.startsWith(prefix)) last.delete(key) }

const floating = (delta) => delta !== 0 && el('i', { className: `delta ${delta < 0 ? 'loss' : 'win'}`, ariaHidden: 'true' }, `${delta < 0 ? '−' : '+'}${Math.abs(delta)}`)
const spoken = (label, value, max) => ({ role: 'img', ariaLabel: `${label}: ${value} de ${max}` })
const share = (value, max) => `${Math.min(100, (100 * value) / max)}%`

/** A bar that moves from the value shown before to the new one. `marks` are values worth a line. */
export function gauge(key, kind, label, value, max, marks = []) {
  const { before, delta } = change(key, value)
  const fill = el('span', { className: 'fill' })
  fill.style.setProperty('--from', share(before, max))
  fill.style.setProperty('--to', share(value, max))
  const trail = el('span', { className: 'trail' })
  trail.style.setProperty('--from', share(Math.max(before, value), max))
  trail.style.setProperty('--to', share(value, max))
  return el('div', { className: `gauge ${kind}`, ...spoken(label, value, max) },
    icon(kind),
    el('span', { className: 'bar' }, trail, fill, ...marks.map((mark) => {
      const line = el('span', { className: 'mark' })
      line.style.left = share(mark, max)
      return line
    })),
    el('b', {}, String(value), el('small', {}, `/${max}`)),
    floating(delta))
}

/** One symbol for each point, the missing ones faded. A shield raised for one room is an extra symbol. */
function pips(key, kind, label, value, max, extra = 0) {
  const { delta } = change(key, value)
  return el('div', { className: `pips ${kind}`, ...spoken(label, value + extra, max) },
    ...Array.from({ length: Math.max(max, value) }, (_, i) => el('span', { className: i < value ? '' : 'spent' }, icon(kind))),
    ...Array.from({ length: extra }, () => el('span', { className: 'extra' }, icon(kind))),
    floating(delta))
}

const AFFLICTIONS = [['cursed', 'curse', 'Maldición'], ['poisoned', 'poisoned', 'Veneno'], ['blind', 'blind', 'Ceguera']]

/** One hero. `seat` picks which one when there are two. */
export function heroPanel(state, seat = state.active) {
  if (state.phase === 'Setup') { forget('hero'); return [] }
  const hero = state.heroes[seat]
  const level = state.levels[seat]
  const file = imageOf(hero.class.toLowerCase())
  const pair = state.heroes.length === 2
  const key = (name) => `hero ${seat} ${name}`
  const gold = change(key('gold'), hero.gold)
  const skill = [hero.skill_ready ? 'skill' : 'skill used', hero.skill_ready ? 'Habilidad lista' : 'Habilidad usada']
  const potions = Array.from({ length: Math.max(2, hero.potions.length) }, (_, i) => {
    const kind = hero.potions[i]
    return el('li', { className: kind ? 'potion' : 'potion none', title: kind ? potionText(kind) : '' }, icon(kind ?? 'Any'), kind ? potionName(kind) : !pair && 'Vacío')
  })
  return [el('article', { className: `hero${pair ? ' of-two' : ''}${pair && seat === state.active ? ' acting' : ''}` },
    file && el('img', { src: file, alt: '', className: 'portrait' }),
    el('div', { className: 'who' },
      el('h2', {}, heroName(hero.class)),
      el('p', {}, `Nivel ${level}${pair && seat === state.leader ? ', líder' : ''}`),
      !pair && el('p', { className: skill[0] }, skill[1])),
    el('div', { className: 'gauges' },
      gauge(key('hp'), 'hp', 'PV', hero.hp, 20),
      gauge(key('xp'), 'xp', 'PX', hero.xp, 23, [6, 18])),
    el('div', { className: 'goods' },
      pips(key('armor'), 'armor', 'Armadura', hero.armor, 4, hero.shielded ? 1 : 0),
      pips(key('food'), 'food', 'Comida', hero.food, 4),
      el('div', { className: 'coins', ...spoken('Oro', hero.gold, 10) }, icon('gold'), el('b', {}, String(hero.gold)), floating(gold.delta))),
    el('ul', { className: 'bag' },
      pair && el('li', { className: skill[0] }, skill[1]),
      ...potions,
      hero.item && el('li', {}, icon('item'), itemText(hero.item)),
      ...AFFLICTIONS.filter(([flag]) => hero[flag]).map(([, symbol, name]) => el('li', { className: 'bad' }, icon(symbol), name))))]
}

/** Every hero, for the big screen. The one who acts stands out. */
export const party = (state) => (state.phase === 'Setup' ? heroPanel(state) : state.heroes.flatMap((_, seat) => heroPanel(state, seat)))

/** The ten areas of the dungeon, by floor, with the boss at the end of each one. */
export function track(state) {
  if (state.phase === 'Setup') return []
  let area = 0
  return [el('ol', { className: 'track', role: 'img', ariaLabel: `Piso ${state.floor}: ${FLOORS[state.floor - 1].name}. Zona ${state.area} de 10` },
    ...FLOORS.map(({ name, areas }, i) => el('li', { className: i + 1 === state.floor ? 'floor now' : 'floor' },
      el('span', { className: 'name' }, name),
      el('span', { className: 'slabs' }, ...Array.from({ length: areas }, (_, k) => {
        area += 1
        return el('span', { className: `slab${area < state.area ? ' done' : area === state.area ? ' now' : ''}` }, String(area), k === areas - 1 && seal('monster', true))
      })))))]
}
