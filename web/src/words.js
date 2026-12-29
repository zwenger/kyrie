import { chapterNumber } from './campaign.js'

// Names and sentences for engine ids. The engine knows no display text.
// The player reads Spanish, with the titles printed in the Spanish edition. Several rooms share one.
const NAMES = {
  armory: 'Arsenal', bat_cave: 'Trampa', corridor: 'Pasillo', goblins: 'Monstruo',
  mushroom_cave: 'Cueva húmeda', burrowers: 'Monstruo', cursed_guards: 'Monstruo', spikes: 'Trampa',
  hunter: 'Cazador', hermit: 'Ermitaño', merchant: 'Mercader', treasure: 'Tesoro', crow: 'Cuervo',
  shelter: 'Refugio', shrine: 'Altar', pendulums: 'Trampa', bonfire: 'Hoguera',
  trapped_treasure: 'Tesoro', maze: 'Trampa', tomb: 'Tumba', rewards: 'Recompensas', exit: 'Descenso',
  spider_queen: 'La Reina Araña', ghoul: 'El Necrófago', cursed_dragon: 'El Dragón Maldito',
  kings_guard: 'El Protector del Rey', og_remains: 'Cadáver de Malaquías',
  giant_spider: 'Araña gigante', goblin_warrior: 'Guerrero trasgo', undead_crossbowman: 'Ballestero muerto', royal_guard: 'Guarda real',
  mutant_fly: 'Mosca mutante', burrowing_worm: 'Gusano de tierra', dire_wolf: 'Lobo huargo', ancestor_spirit: 'Espíritu ancestral',
  giant_rat: 'Rata gigante', skeleton_soldier: 'Soldado esqueleto', lesser_wyrm: 'Sierpe menor', cursed_guard: 'Guardia maldito',
  spirit: 'Espíritu', ghost: 'Fantasma', shade: 'Sombra', wraith: 'Espectro',
  priestess: 'Sacerdotisa', rogue: 'Pícara', mage: 'Mago', crusader: 'Cruzado', '': 'Sala desconocida',
}
// What each die result of a room is called on the original card, from 1 to 6: [drawing, name].
const OUTCOMES = {
  bat_cave: [['brambles', 'Zarzas', 2], ['web', 'Telaraña', 2], ['bat_cave', 'Murciélagos', 2]],
  spikes: [['poison_spikes', 'Púas venenosas', 2], ['spikes', 'Trampa de estacas', 2], ['pit', 'Foso', 2]],
  pendulums: [['rats', 'Ratas', 2], ['acid_mist', 'Niebla ácida', 2], ['pendulums', 'Hachas pendulares', 2]],
  maze: [['burrow', 'Madriguera', 2], ['catacombs', 'Dédalo', 2], ['maze', 'Laberinto', 2]],
  armory: [['rusty_dagger', 'Daga oxidada', 3], ['long_sword', 'Espada larga', 2], ['battle_axe', 'Hacha de batalla', 1]],
  corridor: [['corridor', 'No ocurre nada', 2], ['is_that_edible', '¿Eso se come?', 2], ['rickety_planks', 'Tablones destartalados', 1], ['ambush', '¡Emboscada!', 1]],
  mushroom_cave: [['hallucinogenic', 'Alucinógena', 1], ['chanterelle', 'Rebozuelo', 1], ['porcini', 'Boletus', 1], ['violet_webcap', 'Nazarena', 1], ['milk_cap', 'Níscalo', 1], ['amanita', 'Amanita', 1]],
  shelter: [['warriors_shelter', 'Refugio del guerrero', 2], ['mages_trap', 'Trampa del mago', 1], ['place_of_prayer', 'Lugar de oración', 1], ['rogues_trap', 'Trampa del pícaro', 1], ['adventurers_ghost', 'Fantasma del aventurero', 1]],
  shrine: [['misfortune', '¡Desgracia!', 1], ['evil_eye', 'Mal de ojo', 2], ['guardian_spirit', 'Espíritu guardián', 1], ['black_heart', 'Corazón negro', 1], ['little_faith', 'Ser de poca fe', 1]],
  tomb: [['holy_potion', 'Poción sagrada', 1], ['tomb_food', 'Comida', 1], ['gold_pieces', 'Piezas de oro', 1], ['manuscript', 'Manuscrito', 1], ['tomb_rats', 'Ratas', 1], ['tomb_ghost', 'Fantasma', 1]],
}
/** What a die result turns up in a room, if the card names it. */
export function turnUp(room, die) {
  let last = 0
  const found = OUTCOMES[room]?.find(([, , faces]) => die <= (last += faces))
  return found && die > 0 ? { art: found[0], name: found[1] } : null
}
export const nameOf = (id) => NAMES[id] ?? id
/** The final boss is fought twice. He curses first, and then poisons. */
export const isOpen = ({ boss, boss_part }) => boss === 'og_remains' && boss_part === 2
export const OPENS = 'Malaquías se abre el pecho. Ahora envenena'

/** The engine writes a hero as `Mage`. */
export const heroName = (hero) => nameOf(hero.toLowerCase())
export const theHero = (hero) => `${['Priestess', 'Rogue'].includes(hero) ? 'la' : 'el'} ${heroName(hero)}`
export const ofThe = (hero) => `de ${theHero(hero)}`.replace('de el ', 'del ')
export const toThe = (hero) => `a ${theHero(hero)}`.replace('a el ', 'al ')

const KINDS = {
  Monster: 'Combate', Trap: 'Trampa: prueba de habilidad', Tomb: 'Prueba de habilidad, ±1 con éxito', Treasure: 'Tesoro: prueba de habilidad',
  Armory: 'Arma: prueba de habilidad', Shrine: 'Altar: 1 de oro suma 1 al dado', Merchant: 'Comercio', Choice: 'Elige una opción',
}
export const kindOf = (kind) => KINDS[kind]

export const POTION = { Fire: 'Poción de fuego', Frost: 'Poción de hielo', Poison: 'Poción de veneno', Healing: 'Poción de curación', Holy: 'Poción sagrada', Perception: 'Poción de percepción', Any: 'Cualquier poción' }
export const SIDES = { dungeon: 'La Mazmorra', tower: 'La Torre: sin caídas' }
/** The floors of the side being played: their name, the areas they have and the area of the boss. */
const DUNGEON = [{ name: 'Las Cloacas', areas: [1, 2], boss: 2 }, { name: 'El Calabozo', areas: [3, 4], boss: 4 }, { name: 'Las Catacumbas', areas: [5, 6, 7], boss: 7 }, { name: 'La Fortaleza Hundida', areas: [8, 9, 10], boss: 10 }]
const TOWER = [{ name: 'El Pórtico', areas: [1, 2, 3], boss: 3 }, { name: 'Peldaños Resbaladizos', areas: [4, 5, 6], boss: 5 }, { name: 'Ascenso Escarpado', areas: [7, 8], boss: 8 }, { name: 'Alturas Vertiginosas', areas: [9, 10], boss: 10 }]
export const floorsOf = ({ tower }) => (tower ? TOWER : DUNGEON)
/** The cards as they work in the Tower: every fall is crossed out. */
export const withoutFalls = (cards) => JSON.parse(JSON.stringify(cards).replaceAll('"Fall"', '"NoFall"'))
const POTION_SHORT = { Fire: 'Fuego', Frost: 'Hielo', Poison: 'Veneno', Healing: 'Curación', Holy: 'Sagrada', Perception: 'Percepción' }
export const potionName = (kind) => POTION_SHORT[kind]
const POTION_USE = {
  Fire: '7 de daño', Frost: 'el enemigo pierde su turno', Poison: '4 de daño en cada ataque',
  Healing: '+6 PV', Holy: 'cura todos los estados', Perception: 'supera una prueba, cura la ceguera',
}
export const potionUse = (kind) => POTION_USE[kind].replace(/^./, (letter) => letter.toUpperCase())
export const potionText = (kind) => `${POTION[kind]} (${POTION_USE[kind]})`
const aPotion = (kind) => potionText(kind).replace('Poción', 'poción')

const OPS = {
  Xp: ({ n }) => `+${n} PX`, Hp: ({ n }) => `+${n} PV`, Armor: ({ n }) => `+${n} de armadura`, Food: ({ n }) => `+${n} de comida`, Gold: ({ n }) => `+${n} de oro`,
  LoseXp: ({ n }) => `−${n} PX`, LoseHp: ({ n }) => `−${n} PV`, LoseArmor: ({ n }) => `−${n} de armadura`, LoseFood: ({ n }) => `−${n} de comida`, LoseGold: ({ n }) => `−${n} de oro`,
  Potion: ({ kind }) => POTION[kind].toLowerCase(), Curse: () => 'maldición', Poison: () => 'veneno', Blind: () => 'ceguera', Bless: () => 'cura todos los estados',
  Refresh: () => 'recuperas tu habilidad', Fall: () => 'caes al piso de abajo', NoFall: () => 'sin caída en la Torre', Ghost: () => 'luchas contra un fantasma', Reward: () => 'cofre de recompensas',
  Tunnel: () => 'intercambia 2 salas de la Zona', TakeCrow: () => 'el cuervo te acompaña', TakeWeapon: ({ feats }) => `arma con ${featsText(feats)}`,
}
const featsText = (n) => (n > 1 ? `${n} proezas gratuitas` : '1 proeza gratuita')
// The engine writes a plain name, or { Name: fields }.
export const tagOf = (value) => (typeof value === 'string' ? [value, {}] : Object.entries(value)[0])
export const opText = (op) => { const [name, fields] = tagOf(op); return OPS[name](fields) }
/** Printed prices: what 1 purchase costs and gives, and what a sale takes and pays. The engine decides what can really be bought. */
export function pricesOf(id, floor) {
  const hunter = id === 'hunter'
  const buy = [[2, 'Bless'], [3, { Hp: { n: 4 } }], [5, { Potion: { kind: 'Any' } }]]
  if (hunter) buy.unshift([floor, { Food: { n: 1 } }])
  else {
    buy.unshift([1, { Hp: { n: 1 } }])
    buy.splice(3, 0, [5, { Armor: { n: 1 } }])
  }
  return { buy, sell: [[{ LoseArmor: { n: 1 } }, hunter ? 4 : 3], [{ Potion: { kind: 'Any' } }, hunter ? 2 : 3]] }
}
export function tradeText(id, floor) {
  const { buy, sell } = pricesOf(id, floor)
  const goods = (op) => (op === 'Bless' ? 'Bendición' : op.Potion ? POTION.Any : opText(op))
  return [...buy.map(([cost, op]) => `${goods(op)}: ${cost} de oro`), ...sell.map(([op, pay]) => `Vender ${op.Potion ? 'una poción' : '1 de armadura'}: +${pay} de oro`)]
}

export const iconsText = (icons) => (icons.length ? icons.map(opText).join(', ') : 'nada')
export const outcomeText = (choices) => (choices.length ? choices.map(iconsText).join(' o ') : 'no ocurre nada')

/** The titles of the choices printed on a card, in the engine's order. */
export const CHOICES = {
  hermit: ['Pedir ayuda', 'Compartir comida', 'Atravesar el túnel'],
  bonfire: ['Afilar tu arma', 'Buscar comida', 'Descansar'],
}

const EFFECTS = { Curse: 'maldice', Poison: 'envenena', Blind: 'ciega', Weaken: '−1 PX', IgnoreArmor: 'ignora la armadura', Fall: 'te hace caer un piso', NoFall: 'sin caída en la Torre', Regenerate: 'se regenera' }
export const effectsText = (effects) => effects.map((effect) => EFFECTS[tagOf(effect)[0]]).join(', ')

export const itemText = (item) => {
  const [name, fields] = tagOf(item)
  return name === 'Crow' ? 'Cuervo' : `Arma (${featsText(fields.feats)})`
}

export const CLASSES = {
  priestess: { stats: '13 PV, 2 de oro, 3 de comida, poción sagrada', skills: 'Tributo divino: pierde PV e inflige el doble. Plegaria: +2 PV y cura la maldición.' },
  rogue: { stats: '10 PV, 5 de oro, 3 de comida', skills: 'Puñalada: duplica el daño de tu mejor dado. Evasión: sáltate una sala.' },
  mage: { stats: '11 PV, 3 de oro, 4 de comida, poción de percepción', skills: 'Conjuro: efecto gratis de fuego, hielo o veneno. Clarividencia: revela 3 salas.' },
  crusader: { stats: '10 PV, 1 de armadura, 4 de comida', skills: 'Aturdir: inflige el doble de tu armadura. Escudo: +1 de armadura en la siguiente sala.' },
}
export const LEVELS = { normal: 'Normal', hard: 'Difícil: −1 comida, −1 PV', harder: 'Muy difícil: −1 comida, −2 PV', roguelike: 'Roguelike: −1 comida, −2 PV, −3 oro' }

const SKILLS = {
  prayer: 'Plegaria: +2 PV, cura la maldición', evasion: 'Evasión: sáltate la siguiente sala', clairvoyance: 'Clarividencia: revela hasta 3 salas',
  shield: 'Escudo: +1 de armadura en la siguiente sala', backstab: 'Puñalada: duplica tu mejor dado', stun: 'Aturdir: inflige el doble de tu armadura',
  foresight: 'Vista de pájaro: mira las 2 cartas siguientes', fire: 'Conjuro de fuego: 7 de daño', frost: 'Conjuro de hielo: el enemigo pierde su turno', poison: 'Conjuro de veneno: 4 de daño en cada ataque',
}
// The two skills printed on each hero card. `starts` finds their commands; `when` says why there are none now.
export const HERO_SKILLS = {
  Priestess: [['tribute', 'Tributo divino', 'fight', 'Pierde PV e inflige el doble.', ['skill tribute']], ['prayer', 'Plegaria', 'explore', '+2 PV y cura la maldición.', ['skill prayer']]],
  Rogue: [['backstab', 'Puñalada', 'fight', 'Duplica el daño de un dado.', ['skill backstab']], ['evasion', 'Evasión', 'explore', 'Sáltate la siguiente sala.', ['skill evasion']]],
  Mage: [['spell', 'Conjuro', 'fight', 'Fuego, hielo o veneno.', ['skill fire', 'skill frost', 'skill poison']], ['clairvoyance', 'Clarividencia', 'explore', 'Revela hasta 3 salas.', ['skill clairvoyance']]],
  Crusader: [['stun', 'Aturdir', 'fight', 'Inflige el doble de tu armadura.', ['skill stun']], ['shield', 'Escudo', 'explore', '+1 de armadura en la siguiente sala.', ['skill shield']]],
}
export function skillReason({ phase, combat, heroes, evading, active, lesson }, id, kind, seat) {
  const { skill_ready: ready, shielded } = heroes[seat]
  if (id === 'evasion' ? evading[seat] : id === 'shield' && shielded) return 'Activa'
  if (!ready) return 'Usada'
  if (kind === 'fight') {
    if (phase !== 'Fight') return 'En combate'
    if (combat.phase === 'Rolled') return 'Antes de atacar'
    if (seat !== active) return 'En tu turno'
    if (lesson) return 'Aún no'
    return id === 'stun' ? 'Necesitas armadura' : 'Ahora no'
  }
  if (phase !== 'Explore') return 'Al elegir sala'
  if (seat !== active) return 'En tu turno'
  if (lesson) return 'Tras el tutorial'
  return id === 'clairvoyance' ? 'Todo está revelado' : 'No hay más salas'
}
/** The variants of a skill, such as how many PV to give. */
export function skillChoice(command, state) {
  const [, name, detail] = command.split(' ')
  if (name === 'tribute') return `−${detail} PV: ${detail * 2} de daño`
  if (name === 'prayer') return detail === 'mate' ? `Para ${theHero(mateOf(state))}` : 'Para mí'
  return SKILLS[name].replace('Conjuro de ', '').replace(/^./, (letter) => letter.toUpperCase())
}
/** One line about a game, for whoever receives it. */
export function describe(state) {
  if (state.phase === 'Setup') return 'Una partida sin empezar'
  const { campaign } = state
  if (state.phase === 'Tale') return `Campaña ${ofThe(state.hero.class)}, ${chapterNumber(campaign.chapter)}, con ${campaign.points} puntos de progreso.`
  const party = state.heroes.map((hero, i) => `${heroName(hero.class)} (nivel ${state.levels[i]}, ${hero.hp} PV)`).join(' y ')
  const end = state.phase === 'Won' ? ' Terminó en victoria.' : state.phase === 'Lost' ? ' Terminó en derrota.' : ''
  return `${campaign ? `Campaña, ${chapterNumber(campaign.chapter)}. ` : ''}${party}. Piso ${state.floor}: ${floorsOf(state)[state.floor - 1].name}, Zona ${state.area}.${end}`
}

export const STANCES = { aggressive: 'agresivo', balanced: 'equilibrado', defensive: 'defensivo' }
export const potionNamed = (word) => word[0].toUpperCase() + word.slice(1)
export const roomAt = (state, slot) => `${nameOf(state.rooms[slot])} (${Number(slot) + 1})`

/** The other hero of a pair. */
const mateOf = (state) => state.heroes[1 - state.active].class
const GIFTS = { gold: '1 de oro', food: '1 de comida', armor: '1 de armadura' }
function giftText({ hero, heroes, active }) {
  const theirs = heroes[1 - active].item
  return `tu ${itemText(hero.item).toLowerCase()}${theirs ? ` a cambio de su ${itemText(theirs).toLowerCase()}` : ''}`
}

const dear = ({ hero }) => (hero.talents.includes('Charisma') ? 3 : 5)

function shiftText({ rooms, position }, die, outcome) {
  const found = turnUp(rooms[position], die)
  return `Mover a ${die}${found ? `, ${found.name}` : ''}: ${outcomeText(outcome)}`
}

/** What a command does, in words. */
export function actionText(command, state) {
  const [verb, a, b] = command.split(' ')
  const hunter = state.rooms[state.position] === 'hunter'
  const potion = () => POTION[potionNamed(a)].toLowerCase()
  switch (verb) {
    case 'continue': return 'Entrar en la siguiente Zona'
    case 'place': return Number(a) < 8 ? `Como sala ${Number(a) + 1}` : `Fuera de esta Zona (${Number(a) + 1})`
    case 'roll': return state.phase === 'Offer' ? 'Tirar sin ofrenda' : 'Tirar los dados'
    case 'offer': return 'Ofrecer 1 de oro: +1 al dado'
    case 'foresee': return 'Beber percepción: superar la prueba'
    case 'accept': return `Aceptar: ${outcomeText(state.outcome)}`
    case 'minus': return a === '2' ? shiftText(state, state.die - 2, state.outcome_minus_two) : shiftText(state, state.die - 1, state.outcome_minus)
    case 'plus': return a === '2' ? shiftText(state, state.die + 2, state.outcome_plus_two) : shiftText(state, state.die + 1, state.outcome_plus)
    case 'gaze': return 'Ojo de Constantino: volver a tirar el dado de mazmorra'
    case 'talent': return a === 'agile' ? `Ágil: revelar ${state.hero.talents.includes('Agile2') ? '2 salas' : '1 sala'}` : 'Intuición: intercambiar 2 salas vecinas'
    case 'page': return state.phase === 'Won' ? 'Pasar la página' : state.campaign.next === state.campaign.chapter ? 'Volver al principio del capítulo' : 'Abrir los ojos'
    case 'choose': return iconsText(state.options[a])
    case 'refuse': return `Dejar la ${POTION[state.offered_potion].toLowerCase()}`
    case 'discard': return `Descartar la ${potion()}`
    case 'leave': return 'Irse'
    case 'buy': return {
      food: `Comprar 1 de comida (${state.floor} de oro)`, hp: 'Comprar 1 PV (1 de oro)', armor: `Comprar 1 de armadura (${dear(state)} de oro)`,
      blessing: 'Comprar una bendición (2 de oro)', meal: 'Comprar 4 PV (3 de oro)',
    }[a] ?? `Comprar ${aPotion(potionNamed(a))}: ${dear(state)} de oro`
    case 'sell': return a === 'armor' ? `Vender 1 de armadura (+${hunter ? 4 : 3} de oro)` : `Vender la ${potion()} (+${hunter ? 2 : 3} de oro)`
    case 'tunnel': return `${roomAt(state, a)} con ${roomAt(state, b)}`
    case 'move': {
      const slot = state.position + (a === 'right' ? 1 : 3)
      const to = slot < 8 ? nameOf(state.rooms[slot]) : state.boss ? nameOf(state.boss) : 'la salida'
      return `${a === 'right' ? 'Ir a la derecha' : 'Ir abajo'}: ${to}`
    }
    case 'reveal': return `Revelar la sala ${Number(a) + 1}`
    case 'done': return state.phase === 'Tunnel' ? 'Dejarlo para después' : state.phase === 'Regroup' ? `Listos para ${state.tower ? 'subir' : 'descender'}` : 'Es suficiente'
    case 'give': return `Dar ${toThe(mateOf(state))} ${a === 'item' ? giftText(state) : GIFTS[a] ?? `una ${potion()}`}`
    case 'aid': return `Usar ${aPotion(potionNamed(a))} ${ofThe(mateOf(state))} en ${theHero(state.hero.class)}`
    case 'attack': return 'Atacar'
    case 'strike': return `Golpear: ${state.damage} de daño`
    case 'reroll': return `¡Golpe crítico! Volver a tirar el dado ${Number(a) + 1}`
    case 'feat': return `Proeza en el dado ${Number(a) + 1} (${{ xp: '1 PX', hp: '2 PV', weapon: 'arma', resolve: 'Decisión: 1 PV' }[b]})`
    case 'throw': return `Lanzar ${aPotion(potionNamed(a))}`
    case 'drink': return `Beber ${aPotion(potionNamed(a))}`
    case 'stance': return `Estilo ${STANCES[a]}`
    case 'skill':
      if (a === 'tribute') return `Tributo divino: pierde ${b} PV, inflige ${b * 2} de daño`
      if (a === 'breeze') return `Brisa: cambiar ${roomAt(state, b)}`
      if (b === 'mate') return `Plegaria para ${theHero(mateOf(state))}: +2 PV, cura la maldición`
      return SKILLS[a]
    default: return command
  }
}

/** A potion the hero who waits can offer to the one who acts. */
export const aidText = (command, state) => `Dar ${toThe(state.hero.class)} tu ${aPotion(potionNamed(command.split(' ')[1]))}`
export const waitingText = (state) => `Esperando ${state.phase === 'Setup' ? 'al otro penitente' : toThe(state.hero.class)}`

/** What the game is waiting for, in words. With two heroes it says who acts. */
export function promptText(state) {
  const text = phaseText(state)
  if (state.phase === 'Setup' && state.heroes.length === 2) return `¿Quién desciende con ${theHero(mateOf(state))}?`
  return state.heroes.length === 2 && state.actions.length ? `${heroName(state.hero.class)}. ${text}` : text
}

// Rooms where the dungeon die only counts after a successful check.
const passing = ({ hero, rooms, position }) => (hero.talents.includes('PerfectSight') && ['treasure', 'trapped_treasure'].includes(rooms[position]) ? 'un 4, un 5 o un 6' : 'un 5 o un 6')
const PRIZES = { armory: 'No te llevas nada', treasure: 'Solo te llevas el oro', trapped_treasure: 'Solo te llevas el oro' }

function phaseText(state) {
  const here = nameOf(state.rooms[state.position] ?? '')
  switch (state.phase) {
    case 'Setup': return '¿Quién desciende?'
    case 'Prepare': return 'El cuervo puede explorar la siguiente Zona'
    case 'Scry': return `¿Dónde va la carta ${nameOf(state.scry[0])}?`
    case 'Check': return `${here}: prueba de habilidad. Necesitas ${passing(state)}`
    case 'Offer': return `${here}: ¿harás una ofrenda?`
    case 'Result': return !state.success && state.throw.dice.length && PRIZES[state.rooms[state.position]]
      ? `Fallo: necesitabas ${passing(state)} en tu dado blanco. ${PRIZES[state.rooms[state.position]]}`
      : state.throw.dice.length
      ? `${state.success ? 'Éxito' : 'Fallo'}: el dado de mazmorra muestra ${state.die}`
      : `El dado de mazmorra cuenta como ${state.die}`
    case 'Choose': return state.position === 8 ? 'Elige tu recompensa' : `${here}: elige una opción`
    case 'Swap': return `Tu bolsa está llena. ¿Haces lugar para la ${POTION[state.offered_potion].toLowerCase()}?`
    case 'Shop': return `${here}: compra y vende lo que quieras`
    case 'Tunnel': return '¿Qué dos salas intercambias?'
    case 'Explore': return '¿Hacia dónde?'
    case 'Reveal': return 'Revela una sala'
    case 'Regroup': return 'Intercambien lo que necesiten antes de la siguiente Zona'
    case 'Fight': return `${nameOf(state.foe)}: ¡a luchar${state.joint ? ' juntos' : ''}!`
    case 'Won': return state.campaign && !state.campaign.chapter.startsWith('4') ? `${nameOf(state.boss)} ha caído. Termina el ${chapterNumber(state.campaign.chapter)}.` : 'La Sangre de Malaquías es tuya. Has ganado.'
    case 'Lost': return `Tu penitencia termina en el piso ${state.floor}, Zona ${state.area}.`
    default: return ''
  }
}
