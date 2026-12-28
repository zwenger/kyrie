// Draws an engine state. The table and the phones share everything here except the board.
import { imageOf } from './assets.js'
import { printed } from './card.js'
import { el } from './dom.js'
import { CLASSES, LEVELS, actionText, effectsText, iconsText, itemText, kindOf, nameOf, outcomeText, potionText, promptText, tradeText, turnUp } from './words.js'

export { el }

const art = (id) => {
  const file = imageOf(id)
  return file ? el('img', { src: file, alt: '', className: 'art' }) : el('span', { className: 'sigil', ariaHidden: 'true' })
}

/** A card without a table fills its whole width. On narrow screens it goes back to the upright drawing. */
const wideArt = (id) => {
  const file = imageOf(`${id}_wide`)
  return file ? el('picture', {}, el('source', { srcset: imageOf(id), media: '(max-width: 60rem)' }), el('img', { src: file, alt: '', className: 'art' })) : art(id)
}

const meter = (label, value, max) => el('div', { className: `stat stat-${label.toLowerCase()}` },
  el('dt', {}, label), el('dd', {}, String(value), max ? el('small', {}, `/${max}`) : null))

/** One hero. `seat` picks which one when there are two. */
export function heroPanel(state, seat = state.active) {
  if (state.phase === 'Setup') return []
  const hero = state.heroes[seat]
  const level = state.levels[seat]
  const afflictions = [hero.cursed && 'Cursed', hero.poisoned && 'Poisoned', hero.blind && 'Blind'].filter(Boolean)
  return [
    el('h2', {}, `${hero.class}, level ${level}${state.heroes.length === 2 && seat === state.leader ? ', leader' : ''}`),
    el('dl', { className: 'stats' },
      meter('HP', hero.hp, 20), meter('XP', hero.xp, level === 1 ? 6 : level === 2 ? 18 : 23),
      meter('Armor', hero.armor + (hero.shielded ? 1 : 0), 4), meter('Food', hero.food, 4), meter('Gold', hero.gold, 10)),
    el('ul', { className: 'bag' },
      ...afflictions.map((text) => el('li', { className: 'bad' }, text)),
      ...hero.potions.map((kind) => el('li', {}, potionText(kind))),
      hero.item && el('li', {}, itemText(hero.item)),
      el('li', {}, hero.skill_ready ? 'Skill ready' : 'Skill spent')),
  ]
}

const face = (value, className, label) => el('span', { className: `die ${className}`, role: 'img', ariaLabel: `${label}: ${value}` }, String(value))

function dice(state) {
  const { throw: cast, combat, phase } = state
  if (phase === 'Fight' && combat.phase === 'Rolled') {
    return el('div', { className: 'dice' },
      ...combat.dice.map((die, i) => face(die.total || '✕', die.critical ? 'critical' : die.total ? '' : 'miss', `Die ${i + 1}`)),
      face(combat.dungeon === 1 ? '✕' : combat.dungeon, 'dungeon', 'Dungeon die'))
  }
  if (!cast) return null
  return el('div', { className: 'dice' },
    ...cast.dice.map((value, i) => face(value === 1 ? '✕' : value, value === 6 ? 'critical' : value === 1 ? 'miss' : '', `Die ${i + 1}`)),
    face(cast.dungeon, 'dungeon', 'Dungeon die'),
    cast.curse >= 4 && face('☠', 'curse', 'Curse die'),
    cast.poison >= 4 && face('☣', 'poison', 'Poison die'))
}

function foePanel({ phase, combat, foe, foe_reward: reward }) {
  if (phase !== 'Fight') return null
  const { enemy } = combat
  const threat = combat.phase !== 'Rolled' ? null
    : combat.frozen ? 'It is frozen and will not strike.'
      : combat.dungeon === 1 ? 'Its next blow will miss.'
        : combat.dungeon === 6 ? 'Its next blow will pierce your armor.' : 'Its next blow will land.'
  return el('div', { className: 'foe' },
    art(foe),
    el('div', {},
      el('meter', { min: 0, max: enemy.max_hp, value: enemy.hp, ariaLabel: 'Enemy HP' }),
      el('p', {}, `${enemy.hp} of ${enemy.max_hp} HP. Hits for ${enemy.damage}${enemy.effects.length ? `, ${effectsText(enemy.effects)}` : ''}.`),
      reward.length > 0 && el('p', { className: 'quiet-text' }, `Reward: ${iconsText(reward)}`),
      threat && el('p', { className: 'quiet-text' }, threat)))
}

/** What the die turned up here. A failed armory check finds no weapon. */
function turnUpPanel({ phase, rooms, position, die, success, outcome }) {
  if (phase !== 'Result') return null
  const found = turnUp(rooms[position], die)
  if (!found || (rooms[position] === 'armory' && !success)) return null
  return el('div', { className: 'foe turn-up' },
    art(found.art),
    el('div', {}, el('h3', {}, found.name), el('p', { className: 'quiet-text' }, outcomeText(outcome))))
}

/** Every hero, for the big screen. The one who acts stands out. */
export function party(state) {
  if (state.phase === 'Setup') return []
  if (state.heroes.length === 1) return heroPanel(state)
  return state.heroes.map((_, seat) => el('article', { className: `hero${seat === state.active ? ' acting' : ''}` }, ...heroPanel(state, seat)))
}

const button = (label, onclick, props = {}) => el('button', { type: 'button', onclick, ...props }, label)

// What this screen has picked on the setup form. Two phones start with two heroes.
const setup = { two: null, level: 'normal', stances: false }

function setupForm(state, play, refresh, phones) {
  const second = state.heroes.length === 2
  const pairing = !second && (setup.two ?? phones === 2)
  const level = el('select', { id: 'level', onchange: () => { setup.level = level.value } },
    ...Object.entries(LEVELS).map(([value, text]) => el('option', { value, selected: value === setup.level }, text)))
  const stances = el('input', { type: 'checkbox', id: 'stances', checked: setup.stances, onchange: () => { setup.stances = stances.checked } })
  const two = el('input', { type: 'checkbox', id: 'two', checked: pairing, onchange: () => { setup.two = two.checked; refresh() } })
  const free = Object.entries(CLASSES).filter(([id]) => state.actions.includes(`start ${id} normal`))
  return [
    el('div', { className: 'actions' }, ...free.map(([id, { stats, skills }]) => {
      const command = pairing ? `pair ${id}` : `start ${id}`
      const start = button('', () => play(pairing ? command : `${command} ${setup.level}${setup.stances ? ' stances' : ''}`), { className: 'hero-choice' })
      start.dataset.command = command
      start.append(art(id), el('strong', {}, nameOf(id)), el('small', {}, stats), el('small', {}, skills))
      return start
    })),
    el('div', { className: 'options' },
      !second && el('label', {}, two, ' Two heroes'),
      !pairing && el('label', {}, 'Difficulty ', level),
      !pairing && el('label', {}, stances, ' Combat stances', imageOf('stances') && art('stances'))),
  ]
}

// The first room picked for the hermit's tunnel. Only this screen knows about it.
let tunnelFrom = null

function actionButtons(state, play, refresh) {
  const make = (command) => {
    const primary = /^(attack|strike|roll|accept|move|choose|continue)\b/.test(command)
    const node = button(actionText(command, state), () => play(command), { className: primary ? '' : 'quiet' })
    node.dataset.command = command
    return node
  }
  if (state.phase !== 'Tunnel') {
    tunnelFrom = null
    return state.actions.map(make)
  }
  const swaps = state.actions.filter((command) => command.startsWith('tunnel')).map((command) => command.split(' ').slice(1))
  const others = state.actions.filter((command) => !command.startsWith('tunnel')).map(make)
  const label = (slot) => `${nameOf(state.rooms[slot])} (room ${Number(slot) + 1})`
  if (tunnelFrom === null) {
    const slots = [...new Set(swaps.flat())].sort()
    return [...slots.map((slot) => button(label(slot), () => { tunnelFrom = slot; refresh() })), ...others]
  }
  const partners = swaps.filter((pair) => pair.includes(tunnelFrom))
  return [
    ...partners.map((pair) => button(`${label(tunnelFrom)} with ${label(pair.find((slot) => slot !== tunnelFrom))}`, () => play(`tunnel ${pair.join(' ')}`))),
    button('Pick another', () => { tunnelFrom = null; refresh() }, { className: 'quiet' }),
    ...others,
  ]
}

/** The prompt, the dice, the enemy and every legal action. */
export function actionPanel(state, play, refresh, { after = [], phones = 0 } = {}) {
  return [
    el('h2', { id: 'prompt' }, promptText(state)),
    foePanel(state),
    turnUpPanel(state),
    dice(state),
    ...(state.phase === 'Setup' ? setupForm(state, play, refresh, phones) : [el('div', { className: 'actions' }, ...actionButtons(state, play, refresh), ...after)]),
  ].filter(Boolean)
}

/** What a phone shows while the other hero acts. It can still offer its potions. */
export function waitingPanel(state, play) {
  const acting = state.phase === 'Setup' ? 'the other penitent' : `the ${state.hero.class}`
  const aids = state.actions.filter((command) => command.startsWith('aid')).map((command) => {
    const node = button(`Give the ${state.hero.class} your ${actionText(command.replace('aid', 'drink'), state).slice(6)}`, () => play(command), { className: 'quiet' })
    node.dataset.command = command
    return node
  })
  return [
    el('h2', { id: 'prompt' }, `Waiting for ${acting}`),
    foePanel(state),
    turnUpPanel(state),
    dice(state),
    el('div', { className: 'actions' }, ...aids),
  ].filter(Boolean)
}

/** Everything printed on a room card. */
function cardText(card, reference, floor) {
  const rows = (table) => {
    const names = table.map((_, i) => turnUp(card.id, i + 1)?.name)
    const lines = []
    table.forEach((choices, i) => {
      const text = outcomeText(choices)
      const last = lines.at(-1)
      if (last?.text === text && last.name === names[i]) last.dice.push(i + 1)
      else lines.push({ dice: [i + 1], text, name: names[i] })
    })
    return lines.map(({ dice: faces, text, name }) => el('li', {}, el('b', {}, faces.join(' ')), ` ${name ? `${name}: ` : ''}${text}`))
  }
  const foe = (f) => `${nameOf(f.id)}: ${f.hp} HP, hits for ${f.damage}${f.effects.length ? `, ${effectsText(f.effects)}` : ''}. Reward: ${iconsText(f.reward)}.`
  const parts = [el('h3', {}, nameOf(card.id)), el('p', { className: 'quiet-text' }, kindOf(card.kind))]
  if (card.foe) parts.push(el('p', {}, foe(card.foe)))
  if (card.options.length) parts.push(el('ul', {}, ...card.options.map((icons) => el('li', {}, iconsText(icons)))))
  if (card.kind === 'Merchant') parts.push(el('ul', {}, ...tradeText(card.id, floor).map((line) => el('li', {}, line))))
  if (card.kind === 'Treasure') parts.push(el('p', {}, `1 gold at once, or ${card.id === 'treasure' ? 2 : 3} after a monster or trap here. On a pass:`))
  if (card.id === 'shelter') parts.push(el('p', {}, 'Rest up to 10 HP first.'))
  if (card.kind === 'Trap') parts.push(el('p', {}, 'Pass:'), el('ul', {}, ...rows(card.passed)), el('p', {}, 'Fail:'), el('ul', {}, ...rows(card.failed)))
  else if (card.kind === 'Armory') parts.push(el('p', {}, 'On a pass, the higher the die the more free feats (1 to 3).'))
  else if (['Tomb', 'Treasure', 'Shrine'].includes(card.kind)) parts.push(el('ul', {}, ...rows(card.passed)))
  if (JSON.stringify(card.passed).includes('Ghost')) parts.push(el('p', { className: 'quiet-text' }, foe(reference.ghost)))
  return parts
}

/** The cards that matter now: the rooms ahead, or the one being resolved. A TV has no mouse to ask for them. */
export function cardsAtHand(state, reference) {
  if (['Setup', 'Result', 'Fight', 'Won', 'Lost'].includes(state.phase)) return []
  const slots = state.phase === 'Explore'
    ? state.actions.filter((command) => command.startsWith('move')).map((command) => state.position + (command === 'move right' ? 1 : 3))
    : [state.position]
  return slots.map((slot) => reference.rooms.find((room) => room.id === state.rooms[slot])).filter(Boolean)
    .map((card) => el('article', { className: 'card' }, ...cardText(card, reference, state.floor)))
}

/** The 3x3 area. A room reachable with one command is a shortcut for it. */
export function board(state, play, floors) {
  if (state.phase === 'Setup') return []
  const reference = floors[state.floor - 1]
  const now = { floor: state.floor, pair: state.heroes.length === 2 }
  const shortcut = (slot) => state.actions.find((command) => {
    const [verb, a, b] = command.split(' ')
    if (verb === 'move') return slot === state.position + (a === 'right' ? 1 : 3)
    return (verb === 'reveal' && Number(a) === slot) || (a === 'breeze' && state.phase !== 'Explore' && Number(b) === slot)
  })
  const cells = Array.from({ length: 9 }, (_, slot) => {
    const exit = slot === 8
    const rewards = exit && state.position === 8 && state.phase === 'Choose'
    const id = rewards ? 'rewards' : exit ? state.boss || 'exit' : state.rooms[slot] ?? ''
    const command = shortcut(slot)
    const cell = el(command ? 'button' : 'div', { className: 'room' }, id && id !== 'exit' ? art(id) : wideArt(id || 'room_back'),
      ...printed(id, floors, { ...now, die: slot === state.position && state.phase === 'Result' ? state.die : 0 }))
    if (command) {
      cell.type = 'button'
      cell.onclick = () => play(command)
      cell.ariaLabel = actionText(command, state)
    }
    cell.classList.toggle('hidden-room', !id)
    cell.classList.toggle('bare', !id || id === 'exit')
    cell.classList.toggle('visited', Boolean(state.visited[slot]))
    cell.classList.toggle('here', slot === state.position)
    if (state.heroes.length === 2) {
      const here = state.heroes.filter((_, seat) => state.positions[seat] === slot)
      cell.classList.toggle('occupied', here.length > 0)
      if (here.length) cell.append(el('span', { className: 'tokens' }, ...here.map((hero) => el('b', { className: hero.class === state.hero.class ? 'acting' : '' }, hero.class))))
    }
    cell.classList.toggle('boss', exit && Boolean(state.boss))
    const card = reference.rooms.find((room) => room.id === id)
    if (card) {
      if (!command) cell.tabIndex = 0
      cell.append(el('div', { className: 'card-text' }, ...cardText(card, reference, state.floor)))
    }
    return cell
  })
  return cells
}
