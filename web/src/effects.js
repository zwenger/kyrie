// The sounds of what happens: the dice, and the room where a hero arrives. Each one is a few notes, in seconds.
const note = (voice, at, midi, lasts, force) => ({ voice, at, midi, lasts, force })

export const EFFECTS = {
  'die.knock': [note('bone', 0, 91, .05, .45)],
  'die.roll': [note('bone', 0, 86, .06, .5)],
  'die.stop': [note('bone', 0, 79, .12, 1), note('step', 0, 45, .12, .5)],

  // Boots on a stone stair, each one lower.
  descent: [0, .22, .44, .66, .88].map((at, i) => note('step', at, 48 - i * 2, .22, .9 - i * .1)),

  // A beast breathes behind the door.
  'room.Monster': [note('growl', 0, 33, 1.3, .9), note('drum', .1, 33, .6, .8)],
  // The gong and a much larger beast.
  'room.Boss': [note('bell', 0, 31, 5, 1), note('drum', 0, 28, .9, 1), note('growl', .3, 26, 2.4, 1), note('growl', .5, 32, 2, .7)],
  // Malaquías: the swords fall, the ribs crack one by one, and something breathes inside.
  'boss.opens': [note('metal', 0, 62, 1.2, .8), note('metal', .16, 57, 1.4, .7), ...[.55, .72, .84, .93, 1].map((at, i) => note('bone', at, 74 - i * 3, .14, .7 + i * .07)), note('drum', 1.08, 28, 1, 1), note('growl', 1.15, 28, 2.2, 1), note('choir', 1.2, 51, 1.8, .7)],
  // The gear catches, and the blade falls.
  'room.Trap': [...[0, .09, .18, .27].map((at) => note('bone', at, 74, .05, .7)), note('blade', .4, 84, .4, .9), note('metal', .72, 67, .5, .5)],
  // The lid creaks and the gold shines.
  'room.Treasure': [note('creak', 0, 50, .5, .6), ...[74, 78, 81, 86, 90].map((midi, i) => note('coin', .5 + i * .09, midi, .9, .55))],
  // The bell of the shop, and coins on the counter.
  'room.Merchant': [note('coin', 0, 88, 1, .5), note('coin', .16, 84, 1.1, .5), ...[.6, .68, .8].map((at, i) => note('coin', at, 97 + i * 2, .25, .6))],
  // A sword leaves its sheath.
  'room.Armory': [note('blade', 0, 96, .45, .7), note('metal', .35, 76, 1.6, .9)],
  // The slab slides and closes.
  'room.Tomb': [note('stone', 0, 40, 1.3, .9), note('step', 1.25, 36, .4, 1)],
  // A small bell and a voice.
  'room.Shrine': [note('bell', 0, 69, 3, 1), note('choir', .15, 62, 1.6, 1), note('choir', .15, 69, 1.6, .8)],
  // A fire where someone waits.
  'room.Choice': [note('crackle', 0, 60, 1.8, .9), note('organ', .1, 50, 1.2, .5), note('organ', .1, 57, 1.2, .4)],
}

/**
 * What sounds when the game goes from `before` to `state`. `kinds` maps the id of each room to its kind.
 * A pass of the turn between two heroes is not a move, and a room revealed under a hero is an arrival.
 */
export function arrival(before, state, kinds) {
  if (['Setup', 'Tale', 'Lost'].includes(state.phase)) return []
  if (before.boss_part === 1 && state.boss_part === 2) return ['boss.opens']
  const started = before.phase === 'Setup' || before.phase === 'Tale'
  const down = !started && state.area > before.area
  const place = ({ boss, rooms }, slot) => (slot === 8 ? boss && 'Boss' : kinds[rooms[slot]])
  const reached = state.positions.find((slot, seat) => place(state, slot)
    && (started || down || slot !== before.positions[seat] || !place(before, slot)))
  return [...(down ? ['descent'] : []), ...(reached === undefined ? [] : [`room.${place(state, reached)}`])]
}
