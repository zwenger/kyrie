// Draws an engine state. The table and the phones share everything here except the board.
import { imageOf } from './assets.js'
import { CLASSES, LEVELS, actionText, effectsText, iconsText, itemText, kindOf, nameOf, outcomeText, potionText, promptText, tradeText } from './words.js'

export function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props)
  node.append(...children.filter((child) => child !== null && child !== undefined && child !== false))
  return node
}

const art = (id) => {
  const file = imageOf(id)
  return file ? el('img', { src: file, alt: '', className: 'art' }) : el('span', { className: 'sigil', ariaHidden: 'true' }, '✠')
}

const meter = (label, value, max) => el('div', { className: `stat stat-${label.toLowerCase()}` },
  el('dt', {}, label), el('dd', {}, String(value), max ? el('small', {}, `/${max}`) : null))

export function heroPanel(state) {
  const { hero } = state
  if (state.phase === 'Setup') return []
  const afflictions = [hero.cursed && 'Cursed', hero.poisoned && 'Poisoned', hero.blind && 'Blind'].filter(Boolean)
  return [
    el('h2', {}, `${hero.class}, level ${state.level}`),
    el('dl', { className: 'stats' },
      meter('HP', hero.hp, 20), meter('XP', hero.xp, state.level === 1 ? 6 : state.level === 2 ? 18 : 23),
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

const button = (label, onclick, props = {}) => el('button', { type: 'button', onclick, ...props }, label)

function setupForm(play) {
  const level = el('select', { id: 'level' }, ...Object.entries(LEVELS).map(([value, text]) => el('option', { value }, text)))
  const stances = el('input', { type: 'checkbox', id: 'stances' })
  return [
    el('div', { className: 'actions' }, ...Object.entries(CLASSES).map(([id, { stats, skills }]) => {
      const start = button('', () => play(`start ${id} ${level.value}${stances.checked ? ' stances' : ''}`), { className: 'hero-choice' })
      start.dataset.command = `start ${id}`
      start.append(art(id), el('strong', {}, nameOf(id)), el('small', {}, stats), el('small', {}, skills))
      return start
    })),
    el('div', { className: 'options' }, el('label', {}, 'Difficulty ', level), el('label', {}, stances, ' Combat stances')),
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
export function actionPanel(state, play, refresh, after = []) {
  return [
    el('h2', { id: 'prompt' }, promptText(state)),
    foePanel(state),
    dice(state),
    ...(state.phase === 'Setup' ? setupForm(play) : [el('div', { className: 'actions' }, ...actionButtons(state, play, refresh), ...after)]),
  ].filter(Boolean)
}

/** Everything printed on a room card. */
function cardText(card, reference, floor) {
  const rows = (table) => {
    const lines = []
    table.forEach((choices, i) => {
      const text = outcomeText(choices)
      const last = lines.at(-1)
      if (last?.text === text) last.dice.push(i + 1)
      else lines.push({ dice: [i + 1], text })
    })
    return lines.map(({ dice: faces, text }) => el('li', {}, el('b', {}, faces.join(' ')), ` ${text}`))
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
  if (['Setup', 'Fight', 'Won', 'Lost'].includes(state.phase)) return []
  const slots = state.phase === 'Explore'
    ? state.actions.filter((command) => command.startsWith('move')).map((command) => state.position + (command === 'move right' ? 1 : 3))
    : [state.position]
  return slots.map((slot) => reference.rooms.find((room) => room.id === state.rooms[slot])).filter(Boolean)
    .map((card) => el('article', { className: 'card' }, ...cardText(card, reference, state.floor)))
}

/** The 3x3 area. A room reachable with one command is a shortcut for it. */
export function board(state, play, reference) {
  if (state.phase === 'Setup') return []
  const shortcut = (slot) => state.actions.find((command) => {
    const [verb, a, b] = command.split(' ')
    if (verb === 'move') return slot === state.position + (a === 'right' ? 1 : 3)
    return (verb === 'reveal' && Number(a) === slot) || (a === 'breeze' && state.phase !== 'Explore' && Number(b) === slot)
  })
  const cells = Array.from({ length: 9 }, (_, slot) => {
    const exit = slot === 8
    const id = exit ? state.boss || 'exit' : state.rooms[slot] ?? ''
    const command = shortcut(slot)
    const label = exit ? (state.boss ? nameOf(state.boss) : 'Way down') : id ? nameOf(id) : ''
    const cell = el(command ? 'button' : 'div', { className: 'room' }, id ? art(id) : art('room_back'), el('span', { className: 'room-name' }, label))
    if (command) {
      cell.type = 'button'
      cell.onclick = () => play(command)
      cell.ariaLabel = actionText(command, state)
    }
    cell.classList.toggle('hidden-room', !id)
    cell.classList.toggle('visited', Boolean(state.visited[slot]))
    cell.classList.toggle('here', slot === state.position)
    cell.classList.toggle('boss', exit && Boolean(state.boss))
    const card = reference.rooms.find((room) => room.id === id)
    if (card) {
      if (!imageOf(id)) cell.append(el('small', { className: 'room-kind' }, kindOf(card.kind)))
      if (!command) cell.tabIndex = 0
      cell.append(el('div', { className: `card-text${slot % 3 === 2 ? ' to-left' : ''}` }, ...cardText(card, reference, state.floor)))
    }
    return cell
  })
  return cells
}
