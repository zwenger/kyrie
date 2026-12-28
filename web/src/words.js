// Names and sentences for engine ids. The engine knows no display text.
const NAMES = {
  armory: 'Armoury of the Fallen', bat_cave: 'Vaulted Belfry', corridor: 'Processional Way', goblins: 'Heretic Host',
  mushroom_cave: 'Weeping Undercroft', burrowers: 'Vermin of the Crypt', cursed_guards: 'Unhallowed Watch', spikes: 'Bed of Thorns',
  hunter: 'The Almoner', hermit: 'The Anchorite', merchant: 'Seller of Indulgences', treasure: 'Gilded Ossuary', crow: 'The Black Votary',
  shelter: "Pilgrim's Rest", shrine: 'Altar of Sorrows', pendulums: 'Swinging Censers', bonfire: 'Votive Flame',
  trapped_treasure: 'Weeping Reliquary', maze: 'Cloister Without End', tomb: 'Sealed Sepulchre',
  spider_queen: 'Our Lady of Webs', ghoul: 'Devourer of Relics', cursed_dragon: 'The Excommunicate Wyrm',
  kings_guard: 'Warden of the Throne', og_remains: 'The Incorrupt King',
  giant_spider: 'Shroud Spinner', goblin_warrior: 'Heretic Flagellant', undead_crossbowman: 'Risen Arbalist', royal_guard: 'Throne Halberdier',
  mutant_fly: 'Corpse Fly', burrowing_worm: 'Grave Worm', dire_wolf: 'Penance Hound', ancestor_spirit: 'Forgotten Abbot',
  giant_rat: 'Crypt Rat', skeleton_soldier: 'Bone Sexton', lesser_wyrm: 'Lesser Wyrm', cursed_guard: 'Accursed Sentinel',
  spirit: 'Restless Soul', ghost: 'Wailing Novice', shade: 'Blinded Confessor', wraith: 'Hollow Saint',
  priestess: 'Priestess', rogue: 'Rogue', mage: 'Mage', crusader: 'Crusader', '': 'Unknown room',
}
export const nameOf = (id) => NAMES[id] ?? id

const KINDS = {
  Monster: 'Fight', Trap: 'Trap: skill check', Tomb: 'Skill check, ±1 on a pass', Treasure: 'Treasure: skill check',
  Armory: 'Weapon: skill check', Shrine: 'Altar: 1 gold adds 1 to the die', Merchant: 'Trade', Choice: 'Choose one',
}
export const kindOf = (kind) => KINDS[kind]

/** Prices. The engine decides what can really be bought. */
export const tradeText = (id, floor) => (id === 'hunter'
  ? [`1 food: ${floor} gold`, 'Blessing: 2 gold', '4 HP: 3 gold', 'Any potion: 5 gold', 'Sell armor: +4 gold', 'Sell a potion: +2 gold']
  : ['1 HP: 1 gold', 'Blessing: 2 gold', '4 HP: 3 gold', '1 armor: 5 gold', 'Any potion: 5 gold', 'Sell armor: +3 gold', 'Sell a potion: +3 gold'])

const POTION = { Fire: 'Fire potion', Frost: 'Frost potion', Poison: 'Poison potion', Healing: 'Healing potion', Holy: 'Holy potion', Perception: 'Perception potion' }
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
const tagOf = (value) => (typeof value === 'string' ? [value, {}] : Object.entries(value)[0])
const opText = (op) => { const [name, fields] = tagOf(op); return OPS[name](fields) }
export const iconsText = (icons) => (icons.length ? icons.map(opText).join(', ') : 'nothing')
export const outcomeText = (choices) => (choices.length ? choices.map(iconsText).join(' or ') : 'nothing happens')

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
    case 'minus': return `Shift to ${state.die - 1}: ${outcomeText(state.outcome_minus)}`
    case 'plus': return `Shift to ${state.die + 1}: ${outcomeText(state.outcome_plus)}`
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
