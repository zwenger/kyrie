// The chronicle: everything that happened in a game, in words.
// Nothing is stored. Each line comes from comparing the states before and after a command,
// so saved and shared games have their chronicle too.
import { chapterNumber } from './campaign.js'
import { CHOICES, HERO_SKILLS, POTION, STANCES, iconsText, itemText, isOpen, nameOf, ofThe, OPENS, potionNamed, promptText, roomAt, tagOf, theHero, toThe, turnUp } from './words.js'

const EXIT = 8
/** An enemy inside a sentence: "la Reina Araña", "al Necrófago". */
const inline = (id) => nameOf(id).replace(/^(El|La) /, (article) => article.toLowerCase())
const toFoe = (id) => `a ${inline(id)}`.replace('a el ', 'al ')
const potion = (kind) => POTION[kind].toLowerCase()
const list = (words) => (words.length > 1 ? `${words.slice(0, -1).join(', ')} y ${words.at(-1)}` : words.join(''))
const signed = (n, unit) => ({ text: `${n < 0 ? '−' : '+'}${Math.abs(n)} ${unit}`, good: n > 0 })
const UNITS = { hp: 'PV', xp: 'PX', armor: 'de armadura', food: 'de comida', gold: 'de oro' }
const AFFLICTIONS = { cursed: 'maldición', poisoned: 'veneno', blind: 'ceguera' }

/** What changed for one hero. Spent potions are named by the command that spends them. */
function changesOf(state, next, seat) {
  const [was, now] = [state.heroes[seat], next.heroes[seat]]
  const changes = Object.entries(UNITS).filter(([stat]) => now[stat] !== was[stat]).map(([stat, unit]) => ({ stat, ...signed(now[stat] - was[stat], unit) }))
  for (const kind of now.potions) if (!was.potions.includes(kind)) changes.push({ text: potion(kind), good: true })
  const feats = (item) => (item ? tagOf(item)[1].feats ?? 0 : -1)
  if (feats(now.item) > feats(was.item) || (now.item === 'Crow' && was.item !== 'Crow')) changes.push({ text: itemText(now.item).toLowerCase(), good: true })
  else if (was.item && was.item !== 'Crow' && !now.item) changes.push({ text: 'el arma se rompe', good: false })
  for (const [flag, word] of Object.entries(AFFLICTIONS)) {
    if (now[flag] && !was[flag]) changes.push({ text: word, good: false })
    if (was[flag] && !now[flag]) changes.push({ text: `se cura ${flag === 'poisoned' ? 'el' : 'la'} ${word}`, good: true })
  }
  const [before, level] = [state.levels[seat], next.levels[seat]]
  if (level !== before) changes.push({ text: `${level > before ? 'sube' : 'baja'} al nivel ${level}`, good: level > before })
  // Every new area gives the skill back, so only the other times are news.
  if (now.skill_ready && !was.skill_ready && next.area === state.area) changes.push({ stat: 'skill', text: 'recupera su habilidad', good: true })
  return changes
}

function throwText({ throw: cast }) {
  const parts = []
  if (cast.dice.length) parts.push(`saca ${list(cast.dice)}`)
  parts.push(cast.dice.length ? `mazmorra ${cast.dungeon}` : `saca ${cast.dungeon} en el dado de mazmorra`)
  if (cast.curse >= 4) parts.push('la maldición resta 1')
  if (cast.poison >= 4) parts.push('el veneno hace efecto')
  return parts.join(', ')
}

const SKILL_NAMES = Object.fromEntries(Object.values(HERO_SKILLS).flat().map(([id, name]) => [id, name]))

/** What the player did. Empty when only its consequences matter. */
function deed(state, command, next) {
  const [verb, a, b] = command.split(' ')
  const room = state.rooms[state.position] ?? ''
  const here = nameOf(room)
  const mate = () => state.heroes[1 - state.active].class
  const die = () => next.combat.dice[a]
  switch (verb) {
    case 'start': return `Comienza el ${next.tower ? 'ascenso' : 'descenso'} ${list(next.heroes.map((hero) => ofThe(hero.class)))}${next.tower ? ' por la Torre' : ''}`
    case 'begin': return `Comienza el ${chapterNumber(next.campaign.chapter)} de la campaña ${ofThe(next.hero.class)}`
    case 'gaze': return `${here}: usa el Ojo de Constantino y saca ${next.die} en el dado de mazmorra`
    case 'talent': return a === 'agile' ? 'Ágil: mira más allá' : 'Intuición: busca dos salas vecinas'
    case 'roll': {
      const verdict = state.phase === 'Check' && next.phase === 'Result' ? `. ${next.success ? 'Éxito' : 'Fallo'}` : ''
      return `${here}${state.phase === 'Offer' ? ', sin ofrenda' : ''}: ${throwText(next)}${verdict}`
    }
    case 'offer': return `${here}: ofrece oro, ${throwText(next)} y cuenta como ${next.die}`
    case 'foresee': return `${here}: bebe percepción, supera la prueba y ${throwText(next)}`
    case 'accept': case 'minus': case 'plus': {
      const face = state.die + (verb === 'plus' ? 1 : verb === 'minus' ? -1 : 0) * (a === '2' ? 2 : 1)
      const found = room === 'armory' && !state.success ? null : turnUp(room, face)?.name
      return `${verb === 'accept' ? '' : `Mueve el dado a ${face}. `}${found ?? here}`
    }
    case 'choose': {
      const title = state.position !== EXIT && CHOICES[room]?.length === state.options.length && CHOICES[room][a]
      return title ? `${here}: ${title.toLowerCase()}` : `Elige ${iconsText(state.options[a])}`
    }
    case 'refuse': return `Deja la ${potion(state.offered_potion)}`
    case 'discard': return `Descarta la ${potion(potionNamed(a))}`
    case 'buy': return `${here}: compra`
    case 'sell': return `${here}: vende ${a === 'armor' ? 'armadura' : `la ${potion(potionNamed(a))}`}`
    case 'tunnel': return `Intercambia ${roomAt(state, a)} con ${roomAt(state, b)}`
    case 'reveal': return `Revela ${roomAt(next, a)}`
    case 'place': return `Coloca la carta ${nameOf(state.scry[0])}`
    case 'give': {
      const gift = { gold: '1 de oro', food: '1 de comida', armor: '1 de armadura' }[a] ?? (a === 'item' ? `su ${itemText(state.hero.item).toLowerCase()}` : `una ${potion(potionNamed(a))}`)
      return `Da ${gift} ${toThe(mate())}`
    }
    case 'aid': return `Usa la ${potion(potionNamed(a))} ${ofThe(mate())}`
    case 'attack': return `Ataca: ${throwText(next)}`
    case 'reroll': return `¡Golpe crítico! ${die().total ? `El dado ${Number(a) + 1} llega a ${die().total}` : `Vuelve a tirar el dado ${Number(a) + 1} y lo pierde todo`}`
    case 'feat': return state.phase === 'Result' ? `Moral: el dado ${Number(a) + 1} ahora vale ${next.throw.dice[a]}. ${next.success ? 'Éxito' : 'Fallo'}` : `Proeza: el dado ${Number(a) + 1} ${die().total ? `ahora vale ${die().total}` : 'vuelve a fallar'}`
    case 'throw': return `Lanza la ${potion(potionNamed(a))}`
    case 'drink': return `Bebe la ${potion(potionNamed(a))}`
    case 'stance': return `Pasa al estilo ${STANCES[a]}`
    case 'strike': return state.damage ? `Inflige ${state.damage} de daño ${toFoe(state.foe)}` : `No le hace daño ${toFoe(state.foe)}`
    case 'skill':
      if (a === 'foresight') return 'El cuervo explora la siguiente Zona'
      if (a === 'breeze') return `El cuervo cambia ${roomAt(state, b)}`
      if (['fire', 'frost', 'poison'].includes(a)) return `Conjuro de ${{ fire: 'fuego', frost: 'hielo', poison: 'veneno' }[a]}`
      return `${SKILL_NAMES[a]}${b === 'mate' ? ` para ${theHero(mate())}` : ''}`
    default: return ''
  }
}

/** The enemy's answer to a blow it survives. */
function answer({ combat, foe, damage }, next, hurt) {
  const name = nameOf(foe)
  if (combat.frozen) return `${name} queda bajo el hielo y no ataca`
  if (combat.dungeon === 1) return `${name} falla su golpe`
  if (!hurt) return `La armadura detiene el golpe ${`de ${inline(foe)}`.replace('de el ', 'del ')}`
  const healed = next.phase === 'Fight' && next.combat.enemy.hp > combat.enemy.hp - damage
  return `${name} golpea${combat.dungeon === 6 ? ' y atraviesa la armadura' : ''}${healed ? ' y se regenera' : ''}`
}

/** The lines of one command, oldest first: { area, seat, who, text, changes, tone }. */
export function tell(state, command, next) {
  if (next.phase === 'Setup' || next.phase === 'Tale') return []
  const verb = command.split(' ')[0]
  const starts = state.phase === 'Setup' || state.phase === 'Tale'
  const pair = next.heroes.length === 2
  const lines = []
  const add = (seat, text, changes = [], { area = state.area, tone = '' } = {}) => {
    if (text || changes.length) lines.push({ area, seat, who: pair && seat !== null ? next.heroes[seat].class : '', text, changes: changes.map(({ text: what, good }) => ({ text: what, good })), tone })
  }
  const seat = state.active
  const changes = next.heroes.map((_, i) => (starts || verb === 'give' ? [] : changesOf(state, next, i)))
  const take = (i, wanted) => {
    const taken = changes[i].filter(wanted)
    changes[i] = changes[i].filter((change) => !wanted(change))
    return taken
  }

  const travelled = !starts && next.area !== state.area
  const fell = travelled && next.area - state.area > 1
  // Delving costs food, or 3 PV without it. The command that ends the area hides that cost, so it gets its own line.
  const meals = []
  if (travelled && !fell) {
    next.heroes.forEach((hero, i) => {
      const fed = state.heroes[i].food > 0
      const [stat, cost] = fed ? ['food', -1] : ['hp', hero.talents.includes('Endurance') ? -1 : -3]
      const paid = fed ? cost : Math.max(cost, -state.heroes[i].hp)
      const rest = hero[stat] - state.heroes[i][stat] - paid
      take(i, (change) => change.stat === stat)
      if (rest) changes[i].push({ stat, ...signed(rest, UNITS[stat]) })
      meals.push([i, fed ? `Come al ${next.tower ? 'subir' : 'descender'}` : `${next.tower ? 'Sube' : 'Desciende'} sin comida`, [signed(paid, UNITS[stat])]])
    })
  }

  // A room can give something on arrival: a treasure its gold, the shelter its rest, others the skill.
  const arrivals = []
  const deals = ['Prepare', 'Scry'].includes(state.phase)
  const moved = starts || deals || next.area !== state.area || next.positions.some((slot, i) => slot !== state.positions[i])
  if (moved && !fell && !['Prepare', 'Scry', 'Won', 'Lost'].includes(next.phase)) {
    next.heroes.forEach((_, i) => {
      const id = next.rooms[next.positions[i]]
      if (!id || next.positions[i] === EXIT) return
      const gift = { treasure: 'gold', trapped_treasure: 'gold', shelter: 'hp' }[id]
      const evades = state.evading[i] && !next.evading[i]
      arrivals.push([i, `${evades ? 'Evade' : 'Entra en'} «${nameOf(id)}»`, take(i, (change) => change.stat === 'skill' || (gift && change.stat === gift))])
    })
  }

  const text = deed(state, command, next)
  if (starts) add(null, text, [], { area: next.area })
  else if (verb === 'strike') {
    const { enemy } = state.combat
    if (state.damage >= enemy.hp) add(seat, `${text} y gana el combate`, take(seat, () => true))
    else {
      add(seat, text)
      const hurt = changes[seat].some(({ stat, good }) => stat === 'hp' && !good)
      add(seat, answer(state, next, hurt), take(seat, () => true))
    }
  } else {
    const full = next.phase === 'Swap' && state.phase !== 'Swap' ? ' (la bolsa está llena)' : ''
    const mine = take(seat, () => true)
    const nothing = ['accept', 'minus', 'plus'].includes(verb) && !mine.length && !full && !travelled && !['Fight', 'Choose', 'Tunnel'].includes(next.phase) && !/No ocurre nada$/.test(text)
    // What a choice really gave says more than what the card promised.
    if (mine.length && text.startsWith('Elige ')) add(seat, 'Elige', mine)
    else add(seat, `${text}${full}${nothing ? ': no ocurre nada' : ''}`, mine)
  }
  changes.forEach((others, i) => add(i, '', others))
  if (next.phase === 'Choose' && next.position === EXIT && state.phase !== 'Choose') add(next.active, `Abre el cofre: ${throwText(next)}`)

  const there = { area: next.area }
  for (const [i, words, cost] of meals) add(i, words, cost)
  if (fell) add(null, pair ? 'Los dos caen al piso de abajo' : 'Cae al piso de abajo', [], { ...there, tone: 'fall' })
  for (const [i, words, gifts] of arrivals) add(i, words, gifts, there)
  const again = verb === 'strike' && state.damage >= state.combat.enemy.hp
  if (next.phase === 'Fight' && (state.phase !== 'Fight' || again)) {
    const opens = isOpen(next) && !isOpen(state)
    add(null, `${opens ? OPENS : `Aparece ${inline(next.foe)}`}: ${next.combat.enemy.hp} PV, daño ${next.combat.enemy.damage}`, [], { ...there, tone: 'foe' })
  }
  if (next.phase === 'Won' || next.phase === 'Lost') add(null, promptText(next), [], { ...there, tone: next.phase.toLowerCase() })
  return lines
}

const pause = () => new Promise((resolve) => setTimeout(resolve))

/** Follows a game. A game that arrives already started is told from its end, a little at a time, to keep the screen alive. */
export function createChronicle({ replay, onChange }) {
  let game = null
  let last = null
  let steps = []

  async function recall({ seed, commands }, state, told) {
    let since = performance.now()
    for (let n = commands.length; n > 0; n--) {
      const previous = replay({ seed, commands: commands.slice(0, n - 1) })
      told[n - 1] = tell(previous, commands[n - 1], state)
      state = previous
      if (performance.now() - since < 12) continue
      onChange()
      await pause()
      if (told !== steps) return
      since = performance.now()
    }
    onChange()
  }

  return {
    /** Oldest first. */
    get lines() { return steps.flat() },
    /** The lines of the last command. */
    get latest() { return steps.at(-1) ?? [] },
    follow(gameLog, state) {
      const { seed, commands } = gameLog
      const goesOn = game?.seed === seed && commands.length === game.commands.length + 1 && game.commands.every((command, i) => command === commands[i])
      const before = last
      game = gameLog
      last = state
      if (goesOn) {
        steps.push(tell(before, commands.at(-1), state))
        onChange()
      } else {
        steps = Array.from(commands, () => [])
        recall(gameLog, state, steps)
      }
    },
  }
}
