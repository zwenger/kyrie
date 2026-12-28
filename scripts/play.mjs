// Plays Kyrie from the command line with the same engine the browser uses.
//   node scripts/play.mjs --seed 7 "start rogue normal" "choose 0"   prints the resulting state
//   node scripts/play.mjs --games 500 [--seed 1] [--pair] [--tower]             plays whole games and reports them
import { readFile } from 'node:fs/promises'
import { parseArgs } from 'node:util'
import { loadEngine } from '../web/src/engine.js'

const { values, positionals: commands } = parseArgs({
  allowPositionals: true,
  options: { seed: { type: 'string', default: '1' }, games: { type: 'string' }, pair: { type: 'boolean' }, tower: { type: 'boolean' } },
})
const wasm = await readFile(new URL('../web/public/kyrie.wasm', import.meta.url))
const { replay } = await loadEngine(new Response(wasm))
const seed = Number(values.seed)

if (!values.games) {
  console.log(JSON.stringify(replay({ seed, commands }), null, 1))
  process.exit()
}

const CLASSES = ['priestess', 'rogue', 'mage', 'crusader']
const PREFERRED = ['skill tribute 3', 'skill', 'attack', 'reroll', 'drink', 'throw', 'feat', 'strike', 'foresee', 'roll', 'accept', 'buy armor', 'buy meal', 'buy food', 'leave', 'aid', 'place', 'move', 'choose', 'done']

// Not clever: it only avoids clearly bad moves, so real players should do better.
function pick(state) {
  const { actions, hero, combat } = state
  const has = (action) => actions.includes(action)
  if (hero.hp <= 8 && has('drink healing')) return 'drink healing'
  if (has('drink holy')) return 'drink holy'
  if (state.phase === 'Result') return actions[state.die % actions.length]
  if (state.phase === 'Fight' && combat.phase === 'Rolled') {
    const kills = state.damage >= combat.enemy.hp
    if (kills) return 'strike'
    const reroll = combat.dice.findIndex((die) => die.critical)
    if (reroll >= 0 && has(`reroll ${reroll}`)) return `reroll ${reroll}`
    const miss = combat.dice.findIndex((die) => die.total === 0 && !die.feat_used)
    for (const price of ['weapon', 'xp']) if (miss >= 0 && has(`feat ${miss} ${price}`)) return `feat ${miss} ${price}`
    return actions.find((action) => action.startsWith('throw')) ?? 'strike'
  }
  for (const start of PREFERRED) {
    if (start === 'skill tribute 3' && hero.hp < 8) continue
    const found = actions.filter((action) => action.startsWith(start) && (start !== 'skill' || !/tribute|breeze|clairvoyance/.test(action)))
    if (found.length) return found[(state.area + hero.hp) % found.length]
  }
  return actions[0]
}

const PAIRS = CLASSES.flatMap((a, i) => CLASSES.slice(i + 1).map((b) => `${a} and ${b}`))
const PARTIES = values.pair ? PAIRS : CLASSES
const report = Object.fromEntries(PARTIES.map((name) => [name, { games: 0, won: 0, floors: [0, 0, 0, 0] }]))
let longest = 0
let slowest = 0
for (let game = 0; game < Number(values.games); game++) {
  const name = PARTIES[game % PARTIES.length]
  const [first, second] = name.split(' and ')
  const start = `start ${second ?? first} normal${values.tower ? ' tower' : ''}`
  const played = second ? [`pair ${first}`, start] : [start]
  let state
  for (;;) {
    const started = performance.now()
    try {
      state = replay({ seed: seed + game, commands: played })
    } catch (error) {
      console.error('crash', String(error), JSON.stringify({ seed: seed + game, commands: played }))
      process.exit(1)
    }
    slowest = Math.max(slowest, performance.now() - started)
    const problem = state.error || (played.length > 5000 && 'endless')
      || (!state.actions.length && !['Won', 'Lost'].includes(state.phase) && 'stuck')
    if (problem) {
      console.error(problem, JSON.stringify({ seed: seed + game, commands: played }))
      process.exit(1)
    }
    if (!state.actions.length) break
    played.push(pick(state))
  }
  const row = report[name]
  row.games++
  row.floors[state.floor - 1]++
  if (state.phase === 'Won') row.won++
  longest = Math.max(longest, played.length)
}
console.table(Object.fromEntries(Object.entries(report).map(([name, r]) => [name, { games: r.games, won: r.won, 'ended on floor 1/2/3/4': r.floors.join('/') }])))
console.log(`longest game: ${longest} commands, slowest replay: ${slowest.toFixed(1)} ms`)
