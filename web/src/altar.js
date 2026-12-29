// The victory over the final boss: a wall of stained glass that lights up from the Blood outwards.
// The hero stands in the middle, or both do, with the bosses of the game at the sides. The one nobody fought stays dark.
import { imageOf } from './assets.js'
import { el } from './dom.js'
import { theHero } from './words.js'

const FINAL = 'og_remains'
// As in `art/draw/victory.py`: the centre, the top, the width and the bottom of each window, and when it lights up.
const CENTRE = [800, 26, 404, 850]
const SIDES = { ghoul: [454, 120, 222, 800, 1], cursed_dragon: [1146, 120, 222, 800, 1], spider_queen: [196, 196, 222, 770, 2], kings_guard: [1404, 196, 222, 770, 2] }
const place = ([centre, top, width, bottom]) => ({ left: `${(centre - width / 2 - 16 + 200) / 20}%`, top: `${(top - 24) / 11.25}%`, width: `${(width + 32) / 20}%`, height: `${(bottom - top + 40) / 11.25}%` })

export const isVictory = ({ phase, boss }) => phase === 'Won' && boss === FINAL
const windowOf = ({ heroes }) => imageOf(`altar_${heroes.map((hero) => hero.class.toLowerCase()).sort().join('_')}`) ?? ''

/** The bosses that the heroes fought in a game. */
export function bossesFought({ seed, commands }, replay) {
  const fought = new Set()
  for (let n = 1; n <= commands.length; n++) {
    const { phase, foe, boss } = replay({ seed, commands: commands.slice(0, n) })
    if (phase === 'Fight' && foe === boss) fought.add(boss)
  }
  return fought
}

/** The words and the buttons of the victory. A phone has the window over them, and the table behind everything. */
export function victoryPanel(state, buttons) {
  const names = state.heroes.map((hero) => theHero(hero.class))
  const who = names.length === 2 ? `${names.join(' y ')} guardan` : `${names[0]} guarda`
  return el('article', { className: 'victory' },
    el('img', { src: windowOf(state), alt: '' }),
    el('div', {}, el('h2', { id: 'prompt' }, 'Malaquías ha caído'), el('p', {}, `${who[0].toUpperCase()}${who.slice(1)} ahora su Sangre.`)),
    el('div', { className: 'actions' }, ...buttons))
}

/** The wall itself, for the table. */
export function altar(state, fought) {
  const pane = (src, where, delay, lit = true) => ['unlit', ...(lit ? ['lit'] : [])].map((className) => {
    const image = el('img', { src, alt: '', className })
    Object.assign(image.style, place(where))
    image.style.setProperty('--delay', `${.4 + delay * 1.05}s`)
    return image
  })
  const windows = () => [
    ...Object.entries(SIDES).flatMap(([boss, where]) => pane(imageOf(`altar_${boss}`) ?? '', where, where[4], fought.has(boss)).map((image) => { image.dataset.boss = boss; return image })),
    ...pane(windowOf(state), CENTRE, 0),
  ]
  const floor = el('div', { className: 'glow' }, ...windows().filter((image) => image.className === 'lit'))
  return el('div', { id: 'altar', ariaHidden: 'true' }, el('div', { className: 'wall' },
    el('img', { src: imageOf('altar_wall') ?? '', alt: '', className: 'stone' }), floor, ...windows(),
    el('div', { className: `beat${state.heroes.length === 2 ? ' two' : ''}` })))
}
