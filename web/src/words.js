// Names and sentences for engine ids. The engine knows no display text.
// Rooms carry the title printed on the original card, so several share one.
const NAMES = {
  armory: 'Armory', bat_cave: 'Trap', corridor: 'Corridor', goblins: 'Monster',
  mushroom_cave: 'Damp Cave', burrowers: 'Monster', cursed_guards: 'Monster', spikes: 'Trap',
  hunter: 'Hunter', hermit: 'Hermit', merchant: 'Merchant', treasure: 'Treasure', crow: 'Crow',
  shelter: 'Shelter', shrine: 'Altar', pendulums: 'Trap', bonfire: 'Bonfire',
  trapped_treasure: 'Treasure', maze: 'Trap', tomb: 'Tomb',
  spider_queen: 'The Spider Queen', ghoul: 'The Ghoul', cursed_dragon: 'The Cursed Dragon',
  kings_guard: "The King's Guard", og_remains: "Og's Remains",
  giant_spider: 'Giant Spider', goblin_warrior: 'Goblin Warrior', undead_crossbowman: 'Undead Crossbowman', royal_guard: 'Royal Guard',
  mutant_fly: 'Mutant Fly', burrowing_worm: 'Burrowing Worm', dire_wolf: 'Dire Wolf', ancestor_spirit: 'Ancestor Spirit',
  giant_rat: 'Giant Rat', skeleton_soldier: 'Skeleton Soldier', lesser_wyrm: 'Lesser Wyrm', cursed_guard: 'Cursed Guard',
  spirit: 'Spirit', ghost: 'Ghost', shade: 'Shade', wraith: 'Wraith',
  priestess: 'Priestess', rogue: 'Rogue', mage: 'Mage', crusader: 'Crusader', '': 'Unknown room',
}
// What each die result of a room is called on the original card, from 1 to 6: [drawing, name].
const OUTCOMES = {
  bat_cave: [['brambles', 'Brambles', 2], ['web', 'Web', 2], ['bat_cave', 'Bats', 2]],
  spikes: [['poison_spikes', 'Poison spikes', 2], ['spikes', 'Stake trap', 2], ['pit', 'Pit', 2]],
  pendulums: [['rats', 'Rats', 2], ['acid_mist', 'Acid mist', 2], ['pendulums', 'Pendulum axes', 2]],
  maze: [['burrow', 'Burrow', 2], ['catacombs', 'Maze', 2], ['maze', 'Labyrinth', 2]],
  armory: [['rusty_dagger', 'Rusty dagger', 3], ['long_sword', 'Long sword', 2], ['battle_axe', 'Battle axe', 1]],
  corridor: [['corridor', 'Nothing happens', 2], ['is_that_edible', 'Is that edible?', 2], ['rickety_planks', 'Rickety planks', 1], ['ambush', 'Ambush!', 1]],
  mushroom_cave: [['hallucinogenic', 'Hallucinogenic', 1], ['chanterelle', 'Chanterelle', 1], ['porcini', 'Porcini', 1], ['violet_webcap', 'Violet webcap', 1], ['milk_cap', 'Milk cap', 1], ['amanita', 'Amanita', 1]],
  shelter: [['warriors_shelter', "Warrior's shelter", 2], ['mages_trap', "Mage's trap", 1], ['place_of_prayer', 'Place of prayer', 1], ['rogues_trap', "Rogue's trap", 1], ['adventurers_ghost', "Adventurer's ghost", 1]],
  shrine: [['misfortune', 'Misfortune!', 1], ['evil_eye', 'Evil eye', 2], ['guardian_spirit', 'Guardian spirit', 1], ['black_heart', 'Black heart', 1], ['little_faith', 'Of little faith', 1]],
  tomb: [['holy_potion', 'Holy potion', 1], ['tomb_food', 'Food', 1], ['gold_pieces', 'Gold pieces', 1], ['manuscript', 'Manuscript', 1], ['tomb_rats', 'Rats', 1], ['tomb_ghost', 'Ghost', 1]],
}
/** What a die result turns up in a room, if the card names it. */
export function turnUp(room, die) {
  let last = 0
  const found = OUTCOMES[room]?.find(([, , faces]) => die <= (last += faces))
  return found && die > 0 ? { art: found[0], name: found[1] } : null
}
export const nameOf = (id) => NAMES[id] ?? id

const KINDS = {
  Monster: 'Fight', Trap: 'Trap: skill check', Tomb: 'Skill check, ±1 on a pass', Treasure: 'Treasure: skill check',
  Armory: 'Weapon: skill check', Shrine: 'Altar: 1 gold adds 1 to the die', Merchant: 'Trade', Choice: 'Choose one',
}
export const kindOf = (kind) => KINDS[kind]

const POTION = { Fire: 'Fire potion', Frost: 'Frost potion', Poison: 'Poison potion', Healing: 'Healing potion', Holy: 'Holy potion', Perception: 'Perception potion' }
POTION.Any = 'Any potion'
const POTION_USE = {
  Fire: '7 damage', Frost: 'the enemy misses its turn', Poison: '4 damage every attack',
  Healing: '+6 HP', Holy: 'cures every affliction', Perception: 'passes a check, cures blindness',
}
export const potionText = (kind) => `${POTION[kind]} (${POTION_USE[kind]})`

const OPS = {
  Xp: ({ n }) => `+${n} XP`, Hp: ({ n }) => `+${n} HP`, Armor: ({ n }) => `+${n} armor`, Food: ({ n }) => `+${n} food`, Gold: ({ n }) => `+${n} gold`,
  LoseXp: ({ n }) => `−${n} XP`, LoseHp: ({ n }) => `−${n} HP`, LoseArmor: ({ n }) => `−${n} armor`, LoseFood: ({ n }) => `−${n} food`, LoseGold: ({ n }) => `−${n} gold`,
  Potion: ({ kind }) => POTION[kind], Curse: () => 'cursed', Poison: () => 'poisoned', Blind: () => 'blinded', Bless: () => 'cure every affliction',
  Refresh: () => 'skills refreshed', Fall: () => 'fall to the floor below', Ghost: () => 'fight a ghost', Reward: () => 'reward chest',
  Tunnel: () => 'swap two rooms', TakeCrow: () => 'the crow joins you', TakeWeapon: ({ feats }) => `weapon with ${feats} free feat${feats > 1 ? 's' : ''}`,
}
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
  const goods = (op) => (op === 'Bless' ? 'Blessing' : opText(op).replace('+', ''))
  return [...buy.map(([cost, op]) => `${goods(op)}: ${cost} gold`), ...sell.map(([op, pay]) => `Sell ${op.Potion ? 'a potion' : 'armor'}: +${pay} gold`)]
}

export const iconsText = (icons) => (icons.length ? icons.map(opText).join(', ') : 'nothing')
export const outcomeText = (choices) => (choices.length ? choices.map(iconsText).join(' or ') : 'nothing happens')

/** The titles of the choices printed on a card, in the engine's order. */
export const CHOICES = {
  hermit: ['Ask for help', 'Share food', 'Cross the tunnel'],
  bonfire: ['Hone your weapon', 'Search for food', 'Rest'],
}

const EFFECTS = { Curse: 'curses', Poison: 'poisons', Blind: 'blinds', Weaken: '−1 XP', IgnoreArmor: 'ignores armor', Fall: 'throws you a floor down', Regenerate: 'regenerates' }
export const effectsText = (effects) => effects.map((effect) => EFFECTS[tagOf(effect)[0]]).join(', ')

export const itemText = (item) => {
  const [name, fields] = tagOf(item)
  return name === 'Crow' ? 'Crow' : `Weapon (${fields.feats} free feats)`
}

export const CLASSES = {
  priestess: { stats: '13 HP, 2 gold, 3 food, holy potion', skills: 'Tribute: lose HP, deal double. Prayer: +2 HP and cure a curse.' },
  rogue: { stats: '10 HP, 5 gold, 3 food', skills: 'Backstab: double your best die. Evasion: skip a room.' },
  mage: { stats: '11 HP, 3 gold, 4 food, perception potion', skills: 'Conjure: a free fire, frost or poison. Clairvoyance: reveal 3 rooms.' },
  crusader: { stats: '10 HP, 1 armor, 4 food', skills: 'Stun: deal double your armor. Shield: +1 armor in the next room.' },
}
export const LEVELS = { normal: 'Normal', hard: 'Hard: −1 food, −1 HP', harder: 'Harder: −1 food, −2 HP', roguelike: 'Roguelike: −1 food, −2 HP, −3 gold' }

const SKILLS = {
  prayer: 'Prayer: +2 HP, cure a curse', evasion: 'Evasion: skip the next room', clairvoyance: 'Clairvoyance: reveal up to 3 rooms',
  shield: 'Shield: +1 armor in the next room', backstab: 'Backstab: double your best die', stun: 'Stun: deal double your armor',
  foresight: 'Send the crow: see the next 2 cards', fire: 'Conjure fire: 7 damage', frost: 'Conjure frost: the enemy misses its turn', poison: 'Conjure poison: 4 damage every attack',
}
const potionNamed = (word) => word[0].toUpperCase() + word.slice(1)
const roomAt = (state, slot) => `${nameOf(state.rooms[slot])} (${Number(slot) + 1})`

/** The other hero of a pair. */
const mateOf = (state) => state.heroes[1 - state.active].class
const GIFTS = { gold: '1 gold', food: '1 food', armor: '1 armor' }
function giftText({ hero, heroes, active }) {
  const theirs = heroes[1 - active].item
  return `your ${itemText(hero.item)}${theirs ? ` for their ${itemText(theirs)}` : ''}`
}

function shiftText({ rooms, position }, die, outcome) {
  const found = turnUp(rooms[position], die)
  return `Shift to ${die}${found ? `, ${found.name}` : ''}: ${outcomeText(outcome)}`
}

/** What a command does, in words. */
export function actionText(command, state) {
  const [verb, a, b] = command.split(' ')
  const hunter = state.rooms[state.position] === 'hunter'
  switch (verb) {
    case 'continue': return 'Enter the next area'
    case 'place': return Number(a) < 8 ? `As room ${Number(a) + 1}` : `Out of this area (${Number(a) + 1})`
    case 'roll': return state.phase === 'Offer' ? 'Roll without an offering' : 'Roll the dice'
    case 'offer': return 'Offer 1 gold: +1 to the die'
    case 'foresee': return 'Drink perception: pass the check'
    case 'accept': return `Accept: ${outcomeText(state.outcome)}`
    case 'minus': return shiftText(state, state.die - 1, state.outcome_minus)
    case 'plus': return shiftText(state, state.die + 1, state.outcome_plus)
    case 'choose': return iconsText(state.options[a])
    case 'refuse': return `Leave the ${POTION[state.offered_potion].toLowerCase()}`
    case 'discard': return `Discard the ${POTION[potionNamed(a)].toLowerCase()}`
    case 'leave': return 'Leave'
    case 'buy': return {
      food: `Buy 1 food (${state.floor} gold)`, hp: 'Buy 1 HP (1 gold)', armor: 'Buy 1 armor (5 gold)',
      blessing: 'Buy a blessing (2 gold)', meal: 'Buy 4 HP (3 gold)',
    }[a] ?? `Buy ${potionText(potionNamed(a))} (5 gold)`
    case 'sell': return a === 'armor' ? `Sell 1 armor (+${hunter ? 4 : 3} gold)` : `Sell the ${a} potion (+${hunter ? 2 : 3} gold)`
    case 'tunnel': return `${roomAt(state, a)} with ${roomAt(state, b)}`
    case 'move': {
      const slot = state.position + (a === 'right' ? 1 : 3)
      const to = slot < 8 ? nameOf(state.rooms[slot]) : state.boss ? nameOf(state.boss) : 'the exit'
      return `Go ${a}: ${to}`
    }
    case 'reveal': return `Reveal room ${Number(a) + 1}`
    case 'done': return state.phase === 'Regroup' ? 'Ready to descend' : 'Enough'
    case 'give': return `Give the ${mateOf(state)} ${a === 'item' ? giftText(state) : GIFTS[a] ?? `a ${a} potion`}`
    case 'aid': return `Use the ${mateOf(state)}'s ${potionText(potionNamed(a))} on the ${state.hero.class}`
    case 'attack': return 'Attack'
    case 'strike': return `Strike for ${state.damage}`
    case 'reroll': return `Critical! Roll die ${Number(a) + 1} again`
    case 'feat': return `Feat on die ${Number(a) + 1} (${{ xp: '1 XP', hp: '2 HP', weapon: 'weapon' }[b]})`
    case 'throw': return `Throw ${potionText(potionNamed(a))}`
    case 'drink': return `Drink ${potionText(potionNamed(a))}`
    case 'stance': return `${potionNamed(a)} stance`
    case 'skill':
      if (a === 'tribute') return `Tribute: lose ${b} HP, deal ${b * 2}`
      if (a === 'breeze') return `Send the crow: replace ${roomAt(state, b)}`
      if (b === 'mate') return `Prayer for the ${mateOf(state)}: +2 HP, cure a curse`
      return SKILLS[a]
    default: return command
  }
}

/** What the game is waiting for, in words. With two heroes it says who acts. */
export function promptText(state) {
  const text = phaseText(state)
  if (state.phase === 'Setup' && state.heroes.length === 2) return `Who descends with the ${mateOf(state)}?`
  return state.heroes.length === 2 && state.actions.length ? `${state.hero.class}. ${text}` : text
}

function phaseText(state) {
  const here = nameOf(state.rooms[state.position] ?? '')
  switch (state.phase) {
    case 'Setup': return 'Who descends?'
    case 'Prepare': return 'The crow can scout the next area'
    case 'Scry': return `Where does ${nameOf(state.scry[0])} go?`
    case 'Check': return `${here}: a skill check. You need a 5 or a 6`
    case 'Offer': return `${here}: will you make an offering?`
    case 'Result': return state.throw.dice.length
      ? `${state.success ? 'Passed' : 'Failed'}, and the dungeon die shows ${state.die}`
      : `The dungeon die counts as ${state.die}`
    case 'Choose': return state.position === 8 ? 'Choose your reward' : `${here}: choose one`
    case 'Swap': return `Your bag is full. Make room for the ${POTION[state.offered_potion].toLowerCase()}?`
    case 'Shop': return `${here}: buy and sell as you wish`
    case 'Tunnel': return 'Which two rooms trade places?'
    case 'Explore': return 'Where to?'
    case 'Reveal': return 'Reveal a room'
    case 'Regroup': return 'Trade what you need before the next area'
    case 'Fight': return `${nameOf(state.foe)} stands before ${state.joint ? 'you both' : 'you'}`
    case 'Won': return 'The blood of the king is yours. You have won.'
    case 'Lost': return `Your penance ends on floor ${state.floor}, area ${state.area}.`
    default: return ''
  }
}
