// What a throw is: which dice roll, what they show and in which order they stop. The engine has already decided the faces.

/** The command that throws every die at hand, or null when nothing waits for a throw. */
export const throwCommand = ({ actions }) => ['attack', 'roll'].find((command) => actions.includes(command)) ?? null

const NAMES = { dungeon: ['Dado de mazmorra', 'Mazmorra'], curse: ['Dado de maldición', 'Maldición'], poison: ['Dado de veneno', 'Veneno'] }
const extra = (kind, face) => ({ kind, label: NAMES[kind][0], caption: NAMES[kind][1], face: String(face) })
const white = (i, face, fight) => ({ kind: 'white', label: `Dado ${i + 1}`, caption: fight ? 'Ataque' : 'Prueba', face: String(face) })

/** The dice in the hero's hand before a throw. An offering only uses the dungeon die. */
export function hand({ phase, levels, active, heroes }) {
  const { cursed, poisoned } = heroes[active]
  const all = phase !== 'Offer'
  return [
    ...Array.from({ length: all ? levels[active] : 0 }, (_, i) => white(i, '?', phase === 'Fight')),
    extra('dungeon', '?'),
    ...(all && cursed ? [extra('curse', '?')] : []),
    ...(all && poisoned ? [extra('poison', '?')] : []),
  ]
}

/**
 * The dice that `command` threw, in the order they are shown, or null if it threw none.
 * `stop` is the turn in which each one stops, and null for a die that stays on the table.
 */
export function throwOf(state, command, next) {
  const [verb, index] = command.split(' ')
  const symbol = (value, sign) => (value >= 4 ? sign : '–')
  // After a skill check, a talent rolls one white die again and a relic the dungeon die.
  if (state.phase === 'Result' && (verb === 'feat' || verb === 'gaze')) {
    const { dice, dungeon } = next.throw
    return [
      ...dice.map((value, i) => ({ ...white(i, value === 1 ? '✕' : value, false), stop: verb === 'feat' && i === Number(index) ? 0 : null })),
      { ...extra('dungeon', dungeon), stop: verb === 'gaze' ? 0 : null },
    ]
  }
  if (verb === 'reroll' || verb === 'feat') {
    const { dice, dungeon } = next.combat
    return [
      ...dice.map(({ total, last }, i) => (i === Number(index) ? { ...white(i, last === 1 ? '✕' : last, true), stop: 0 } : { ...white(i, total || '✕', true), stop: null })),
      { ...extra('dungeon', dungeon === 1 ? '✕' : dungeon), stop: null },
    ]
  }
  const all = ['attack', 'roll', 'offer', 'foresee'].includes(verb)
  const reward = next.phase === 'Choose' && next.position === 8 && (state.phase !== 'Choose' || state.active !== next.active)
  if (!next.throw || !(all || reward)) return null
  const { dice, dungeon, curse, poison } = next.throw
  const fight = verb === 'attack'
  const { cursed, poisoned } = state.heroes[state.active]
  const full = dice.length > 0
  const shown = [
    ...dice.map((value, i) => white(i, value === 1 ? '✕' : value, fight)),
    extra('dungeon', fight && dungeon === 1 ? '✕' : dungeon),
    ...(full && cursed ? [extra('curse', symbol(curse, '☠'))] : []),
    ...(full && poisoned ? [extra('poison', symbol(poison, '☣'))] : []),
  ]
  // White dice are the blow in a fight. Elsewhere the dungeon die says what happens.
  const turns = fight ? ['curse', 'poison', 'dungeon', 'white'] : ['curse', 'poison', 'white', 'dungeon']
  const order = shown.toSorted((a, b) => turns.indexOf(a.kind) - turns.indexOf(b.kind))
  return shown.map((die) => ({ ...die, stop: order.indexOf(die) }))
}
