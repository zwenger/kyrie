// The boards of the printed game as live gauges: where the party is, how each hero stands and what the enemy has left.
import { imageOf } from './assets.js'
import { giftsOf } from './campaign.js'
import { el } from './dom.js'
import { icon, seal } from './icons.js'
import { HERO_SKILLS, floorsOf, heroName, itemText, potionName, potionText, skillChoice, skillReason } from './words.js'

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

// The skill whose variants this screen is showing.
let choosing = null

/** The two skills of the hero card. They light up when the rules allow them, and `play` makes them work. */
function skills(state, seat, { play, refresh } = {}) {
  const hero = state.heroes[seat]
  const mine = seat === state.active
  let variants = null
  const cards = HERO_SKILLS[hero.class].map(([id, name, kind, text, starts]) => {
    const commands = mine ? state.actions.filter((command) => starts.some((start) => command.startsWith(start))) : []
    const ready = commands.length > 0
    if (choosing === id && mine && !ready) choosing = null
    const open = ready && choosing === id
    if (open) variants = commands
    const file = imageOf(`skill_${id}`)
    const reason = skillReason(state, id, kind, seat)
    const node = el('button', { type: 'button', className: `power${ready ? ' ready' : ''}${reason === 'Activa' ? ' active' : ''}`, disabled: !ready || !play, title: text },
      file && el('img', { src: file, alt: '' }),
      el('strong', {}, name), el('span', { className: 'does' }, text),
      el('small', {}, ready ? (play ? '¡Úsala!' : 'Lista') : reason))
    if (ready && play) {
      if (commands.length > 1) {
        node.ariaExpanded = String(open)
        node.onclick = () => { choosing = open ? null : id; refresh() }
      } else {
        node.dataset.command = commands[0]
        node.onclick = () => play(commands[0])
      }
    }
    return node
  })
  // The tribute has a choice for every PV, so its buttons are only numbers under a caption.
  const many = choosing === 'tribute'
  return el('div', { className: 'powers' }, ...cards, variants && play && el('div', { className: `variants${many ? ' many' : ''}` }, many && el('p', {}, 'PV que pierdes → daño que infliges'), ...variants.map((command) => {
    const label = skillChoice(command, state)
    const amount = command.split(' ')[2]
    const node = el('button', { type: 'button', ariaLabel: label, onclick: () => { choosing = null; play(command) } }, many ? `${amount} → ${amount * 2}` : label)
    node.dataset.command = command
    return node
  })))
}

/** One hero. `seat` picks which one when there are two. With `play`, its skills can be used from here. */
export function heroPanel(state, seat = state.active, controls = {}) {
  if (state.phase === 'Setup' || state.phase === 'Tale') { forget('hero'); choosing = null; return [] }
  const hero = state.heroes[seat]
  const level = state.levels[seat]
  const file = imageOf(hero.class.toLowerCase())
  const pair = state.heroes.length === 2
  const key = (name) => `hero ${seat} ${name}`
  const gold = change(key('gold'), hero.gold)
  const potions = Array.from({ length: Math.max(2, hero.potions.length) }, (_, i) => {
    const kind = hero.potions[i]
    return el('li', { className: kind ? 'potion' : 'potion none', title: kind ? potionText(kind) : '' }, icon(kind ?? 'Any'), kind ? potionName(kind) : !pair && 'Vacío')
  })
  return [el('article', { className: `hero${pair ? ' of-two' : ''}${pair && seat === state.active ? ' acting' : ''}` },
    file && el('img', { src: file, alt: '', className: 'portrait' }),
    el('div', { className: 'who' },
      el('h2', {}, heroName(hero.class)),
      el('p', {}, `Nivel ${level}${pair && seat === state.leader ? ', líder' : ''}`)),
    el('div', { className: 'gauges' },
      gauge(key('hp'), 'hp', 'PV', hero.hp, 20),
      gauge(key('xp'), 'xp', 'PX', hero.xp, 23, [6, 18])),
    el('div', { className: 'goods' },
      pips(key('armor'), 'armor', 'Armadura', hero.armor, 4, hero.shielded ? 1 : 0),
      pips(key('food'), 'food', 'Comida', hero.food, 4),
      el('div', { className: 'coins', ...spoken('Oro', hero.gold, 10) }, icon('gold'), el('b', {}, String(hero.gold)), floating(gold.delta))),
    el('ul', { className: 'bag' },
      ...potions,
      hero.item && el('li', {}, icon('item'), itemText(hero.item)),
      ...AFFLICTIONS.filter(([flag]) => hero[flag]).map(([, symbol, name]) => el('li', { className: 'bad' }, icon(symbol), name)),
      ...giftsOf(hero).map(({ id, name, text }) => el('li', { className: 'gift', title: `${name}: ${text}` }, el('img', { src: imageOf(id) ?? '', alt: name })))),
    skills(state, seat, controls))]
}

/** Every hero, for the big screen. The one who acts stands out. */
export const party = (state, controls) => (['Setup', 'Tale'].includes(state.phase) ? heroPanel(state) : state.heroes.flatMap((_, seat) => heroPanel(state, seat, controls)))

/** The ten areas of the board, by floor, with a seal on the ones that have a boss. */
export function track(state) {
  if (state.phase === 'Setup' || state.phase === 'Tale') return []
  const floors = floorsOf(state)
  return [el('ol', { className: `track${state.tower ? ' tower' : ''}`, role: 'img', ariaLabel: `Piso ${state.floor}: ${floors[state.floor - 1].name}. Zona ${state.area} de 10` },
    ...floors.map(({ name, areas, boss }, i) => el('li', { className: i + 1 === state.floor ? 'floor now' : 'floor' },
      el('span', { className: 'name' }, name),
      el('span', { className: 'slabs' }, ...areas.map((area) =>
        el('span', { className: `slab${area < state.area ? ' done' : area === state.area ? ' now' : ''}` }, String(area), area === boss && seal('monster', true)))))))]
}
