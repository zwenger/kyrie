// Draws an engine state. The table and the phones share everything here except the board.
import { imageOf } from './assets.js'
import { chapterNumber, earned, talePage } from './campaign.js'
import { printed } from './card.js'
import { tray } from './dice.js'
import { isVictory, victoryPanel } from './altar.js'
import { el } from './dom.js'
import { forget, gauge } from './status.js'
import { throwCommand } from './throw.js'
import { CLASSES, LEVELS, SIDES, actionText, aidText, effectsText, floorsOf, heroName, iconsText, kindOf, nameOf, isOpen, ofThe, OPENS, outcomeText, promptText, tradeText, turnUp, waitingText } from './words.js'

export { el }

const art = (id) => {
  const file = imageOf(id)
  return file ? el('img', { src: file, alt: '', className: 'art' }) : el('span', { className: 'sigil', ariaHidden: 'true' })
}

/** The final boss has a drawing for each part. */
const foeArt = (id, state) => art(id === state.boss && isOpen(state) ? `${id}_open` : id)

/** A card without a table fills its whole width. On narrow screens it goes back to the upright drawing. */
const wideArt = (id) => {
  const file = imageOf(`${id}_wide`)
  return file ? el('picture', {}, el('source', { srcset: imageOf(id), media: '(max-width: 60rem)' }), el('img', { src: file, alt: '', className: 'art' })) : art(id)
}

const face = (value, className, label, caption) => el('span', { className: 'cast' },
  el('span', { className: `die ${className}`, role: 'img', ariaLabel: `${label}: ${value}` }, String(value)), el('small', { ariaHidden: 'true' }, caption))

/** The dice of the last throw, or the ones in the hand when a throw comes next. */
function dice(state, holding) {
  if (throwCommand(state)) return tray(state, holding)
  const { throw: cast, combat, phase } = state
  if (phase === 'Fight' && combat.phase === 'Rolled') {
    return el('div', { className: 'dice' },
      ...combat.dice.map((die, i) => face(die.total || '✕', die.critical ? 'critical' : die.total ? '' : 'miss', `Dado ${i + 1}`, 'Ataque')),
      face(combat.dungeon === 1 ? '✕' : combat.dungeon, 'dungeon', 'Dado de mazmorra', 'Mazmorra'))
  }
  if (!cast) return null
  return el('div', { className: 'dice' },
    ...cast.dice.map((value, i) => face(value === 1 ? '✕' : value, value === 6 ? 'critical' : value === 1 ? 'miss' : '', `Dado ${i + 1}`, phase === 'Fight' ? 'Ataque' : 'Prueba')),
    face(cast.dungeon, 'dungeon', 'Dado de mazmorra', 'Mazmorra'),
    cast.curse >= 4 && face('☠', 'curse', 'Dado de maldición', 'Maldición'),
    cast.poison >= 4 && face('☣', 'poison', 'Dado de veneno', 'Veneno'))
}

function foePanel(state) {
  const { phase, combat, hero, foe, foe_reward: reward } = state
  if (phase !== 'Fight') { forget('foe'); return null }
  const { enemy } = combat
  const threat = combat.phase !== 'Rolled' ? null
    : combat.frozen ? 'Está congelado y no atacará.'
      : combat.dungeon === 1 ? 'Su próximo golpe fallará.'
        : combat.dungeon === 6 && hero.talents.includes('Sturdy1') && !hero.talents.includes('Sturdy2') ? 'Su próximo golpe ignorará 2 de armadura.'
        : combat.dungeon === 6 && !hero.talents.includes('Sturdy2') ? 'Su próximo golpe atravesará tu armadura.' : 'Su próximo golpe acertará.'
  return el('div', { className: 'foe' },
    foeArt(foe, state),
    el('div', {},
      foe === state.boss && isOpen(state) && combat.phase !== 'Rolled' && enemy.hp === enemy.max_hp && el('strong', { className: 'opens' }, `${OPENS}.`),
      gauge(`foe ${foe} ${state.boss_part}`, 'hp', 'PV del enemigo', enemy.hp, enemy.max_hp),
      el('p', {}, `Daño: ${enemy.damage}${enemy.effects.length ? `, ${effectsText(enemy.effects)}` : ''}.`),
      reward.length > 0 && el('p', { className: 'quiet-text' }, `Recompensa: ${iconsText(reward)}`),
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

const button = (label, onclick, props = {}) => el('button', { type: 'button', onclick, ...props }, label)

// What this screen has picked on the setup form. Two phones start with two heroes.
const setup = { two: null, level: 'normal', stances: false, side: 'dungeon', campaign: false }

function setupForm(state, play, refresh, phones) {
  const second = state.heroes.length === 2
  const campaign = !second && setup.campaign
  const pairing = !second && !campaign && (setup.two ?? phones === 2)
  const level = el('select', { id: 'level', onchange: () => { setup.level = level.value } },
    ...Object.entries(LEVELS).map(([value, text]) => el('option', { value, selected: value === setup.level }, text)))
  const side = el('select', { id: 'side', onchange: () => { setup.side = side.value; refresh() } },
    ...Object.entries(SIDES).map(([value, text]) => el('option', { value, selected: value === setup.side }, text)))
  // The scene behind the form is the place chosen.
  document.body.dataset.side = setup.side
  const stances = el('input', { type: 'checkbox', id: 'stances', checked: setup.stances, onchange: () => { setup.stances = stances.checked } })
  const two = el('input', { type: 'checkbox', id: 'two', checked: pairing, onchange: () => { setup.two = two.checked; refresh() } })
  const story = el('input', { type: 'checkbox', id: 'campaign', checked: campaign, onchange: () => { setup.campaign = story.checked; refresh() } })
  const { resume } = state
  const goOn = resume && button(`Seguir la campaña ${ofThe(resume.hero)}, ${chapterNumber(resume.chapter)}`, () => play('resume'))
  if (goOn) goOn.dataset.command = 'resume'
  const free = Object.entries(CLASSES).filter(([id]) => state.actions.includes(`start ${id} normal`))
  return [
    el('div', { className: 'actions' }, ...free.map(([id, { stats, skills }]) => {
      const command = campaign ? `campaign ${id}` : pairing ? `pair ${id}` : `start ${id}`
      const start = button('', () => play(pairing || campaign ? command : `${command} ${setup.level}${setup.stances ? ' stances' : ''}${setup.side === 'tower' ? ' tower' : ''}`), { className: 'hero-choice' })
      start.dataset.command = command
      start.append(art(id), el('strong', {}, nameOf(id)), el('small', {}, stats), el('small', {}, skills))
      return start
    })),
    el('div', { className: 'options' },
      goOn,
      !second && el('label', {}, story, ' Campaña'),
      campaign && el('span', { className: 'quiet-text' }, `Una historia por capítulos, para un solo héroe y en dificultad Roguelike.${resume ? ' Empezar otra borra la que tienes guardada.' : ''}`),
      !second && !campaign && el('label', {}, two, ' Dos héroes'),
      !campaign && !pairing && el('label', {}, 'Tablero ', side),
      !campaign && !pairing && el('label', {}, 'Dificultad ', level),
      !campaign && !pairing && el('label', {}, stances, ' Estilos de combate', imageOf('stances') && art('stances'))),
  ]
}

// The first room picked for the hermit's tunnel. Only this screen knows about it.
let tunnelFrom = null

function actionButtons(state, play, refresh) {
  const make = (command) => {
    const primary = /^(attack|strike|roll|accept|move|choose|continue|page)\b/.test(command)
    const node = button(actionText(command, state), () => play(command), { className: primary ? '' : 'quiet' })
    node.dataset.command = command
    return node
  }
  if (state.phase !== 'Tunnel') {
    tunnelFrom = null
    // The skills of the hero are in the hero panel. The crow's are here.
    return state.actions.filter((command) => !/^skill (?!foresight|breeze)/.test(command)).map(make)
  }
  const swaps = state.actions.filter((command) => command.startsWith('tunnel')).map((command) => command.split(' ').slice(1))
  const others = state.actions.filter((command) => !command.startsWith('tunnel')).map(make)
  const label = (slot) => `${nameOf(state.rooms[slot])} (sala ${Number(slot) + 1})`
  if (tunnelFrom === null) {
    const slots = [...new Set(swaps.flat())].sort()
    return [...slots.map((slot) => button(label(slot), () => { tunnelFrom = slot; refresh() })), ...others]
  }
  const partners = swaps.filter((pair) => pair.includes(tunnelFrom))
  return [
    ...partners.map((pair) => button(`${label(tunnelFrom)} con ${label(pair.find((slot) => slot !== tunnelFrom))}`, () => play(`tunnel ${pair.join(' ')}`))),
    button('Elegir otra', () => { tunnelFrom = null; refresh() }, { className: 'quiet' }),
    ...others,
  ]
}

/** The prompt, the dice, the enemy and every legal action. */
export function actionPanel(state, play, refresh, { after = [], phones = 0, remote = false, onHold } = {}) {
  if (state.phase === 'Tale') return talePage(state, play)
  if (isVictory(state)) return [victoryPanel(state, [...(remote ? [] : actionButtons(state, play, refresh)), ...after])]
  // `remote`: every player has the buttons on a phone, so the big screen only tells what happens.
  const buttons = remote ? [] : actionButtons(state, play, refresh)
  return [
    el('h2', { id: 'prompt' }, promptText(state)),
    foePanel(state),
    turnUpPanel(state),
    earned(state),
    dice(state, remote ? {} : { play, onHold }),
    ...(state.phase === 'Setup' ? setupForm(state, play, refresh, phones) : [
      remote && state.actions.length > 0 && el('p', { className: 'quiet-text' }, 'Elige en tu teléfono.'),
      el('div', { className: 'actions' }, ...buttons, ...after)]),
  ].filter(Boolean)
}

/** What a screen shows while the dice roll. `state` is the one before the throw, so nothing gives the result away. */
export const rollingPanel = (state, rolling) => [el('h2', { id: 'prompt' }, 'Los dados ruedan…'), foePanel(state), rolling].filter(Boolean)

/** What a phone shows while the other hero acts. It can still offer its potions. */
export function waitingPanel(state, play) {
  const aids = state.actions.filter((command) => command.startsWith('aid')).map((command) => {
    const node = button(aidText(command, state), () => play(command), { className: 'quiet' })
    node.dataset.command = command
    return node
  })
  return [
    el('h2', { id: 'prompt' }, waitingText(state)),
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
  const foe = (f) => `${nameOf(f.id)}: ${f.hp} PV, daño ${f.damage}${f.effects.length ? `, ${effectsText(f.effects)}` : ''}. Recompensa: ${iconsText(f.reward)}.`
  const parts = [el('h3', {}, nameOf(card.id)), el('p', { className: 'quiet-text' }, kindOf(card.kind))]
  if (card.foe) parts.push(el('p', {}, foe(card.foe)))
  if (card.options.length) parts.push(el('ul', {}, ...card.options.map((icons) => el('li', {}, iconsText(icons)))))
  if (card.kind === 'Merchant') parts.push(el('ul', {}, ...tradeText(card.id, floor).map((line) => el('li', {}, line))))
  if (card.kind === 'Treasure') parts.push(el('p', {}, `+${card.id === 'treasure' ? 2 : 3} de oro si resolviste un monstruo o trampa en esta Zona. De lo contrario, +1. Con éxito:`))
  if (card.id === 'shelter') parts.push(el('p', {}, 'Primero descansas hasta tener 10 PV.'))
  if (card.kind === 'Trap') parts.push(el('p', {}, 'Éxito:'), el('ul', {}, ...rows(card.passed)), el('p', {}, 'Fallo:'), el('ul', {}, ...rows(card.failed)))
  else if (card.kind === 'Armory') parts.push(el('p', {}, 'Con éxito, un dado más alto da más proezas gratuitas (de 1 a 3).'))
  else if (['Tomb', 'Treasure', 'Shrine'].includes(card.kind)) parts.push(el('ul', {}, ...rows(card.passed)))
  if (JSON.stringify(card.passed).includes('Ghost')) parts.push(el('p', { className: 'quiet-text' }, foe(reference.ghost)))
  return parts
}

/** The cards that matter now: the rooms ahead, or the one being resolved. A TV has no mouse to ask for them. */
export function cardsAtHand(state, reference) {
  if (['Setup', 'Tale', 'Result', 'Fight', 'Won', 'Lost'].includes(state.phase)) return []
  const slots = state.phase === 'Explore'
    ? state.actions.filter((command) => command.startsWith('move')).map((command) => state.position + (command === 'move right' ? 1 : 3))
    : [state.position]
  return slots.map((slot) => reference.rooms.find((room) => room.id === state.rooms[slot])).filter(Boolean)
    .map((card) => el('article', { className: 'card' }, ...cardText(card, reference, state.floor)))
}

/** The 3x3 area. A room reachable with one command is a shortcut for it. */
export function board(state, play, floors) {
  if (state.phase === 'Setup' || state.phase === 'Tale') return []
  const reference = floors[state.floor - 1]
  const now = { floor: state.floor, tower: state.tower, pair: state.heroes.length === 2, part: state.phase === 'Fight' && state.foe === state.boss ? state.boss_part : null }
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
    const cell = el(command ? 'button' : 'div', { className: 'room' }, id && id !== 'exit' ? foeArt(id, state) : wideArt(id || 'room_back'),
      ...printed(id, floors, { ...now, die: slot === state.position && state.phase === 'Result' ? state.die : 0, success: state.success }))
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
      if (here.length) cell.append(el('span', { className: 'tokens' }, ...here.map((hero) => el('b', { className: hero.class === state.hero.class ? 'acting' : '' }, heroName(hero.class)))))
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

const chronicleLine = ({ who, text, changes, tone }, latest) => el('li', { className: `${tone && `is-${tone}`}${latest ? ' latest' : ''}` },
  who && el('b', {}, `${heroName(who)}. `), text, text && changes.length > 0 && (text.includes(':') ? '. ' : ': '),
  ...changes.flatMap(({ text: what, good }, i) => [i > 0 && ', ', el('span', { className: good ? 'good' : 'bad' }, what)]))

/** The lines of the last command, in the order they happened. */
export const newsList = (latest) => latest.map((line) => chronicleLine(line, true))

/** The chronicle, newest first, under the title of each area. The lines of the last command stand out. */
export function chronicleList(lines, latest, state) {
  const floorOf = (area) => floorsOf(state).find(({ areas }) => areas.includes(area)).name
  const nodes = []
  let list = null
  let area = 0
  for (const line of lines.toReversed()) {
    if (line.area !== area) {
      area = line.area
      list = el('ul')
      nodes.push(el('h3', {}, `Zona ${area}, ${floorOf(area)}`), list)
    }
    list.append(chronicleLine(line, latest.includes(line)))
  }
  return nodes
}
