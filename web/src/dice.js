// The dice on the screen: in the hand, held while they are dragged or shaken, and rolling until they stop one by one.
import { el } from './dom.js'
import { askPermission, listenToShakes, needsPermission } from './shake.js'
import { hand, throwCommand, throwOf } from './throw.js'

const FIRST = 600 // ms until the first die stops
const NEXT = 300
const DECISIVE = 250 // the last of several dice takes longer
const READ = 550 // to see the last face before the page moves on
const FAR = 60 // px: a shorter drag puts the dice back

const calm = matchMedia('(prefers-reduced-motion: reduce)')
const anyFace = () => String(1 + Math.floor(Math.random() * 6))
const between = (low, high) => low + Math.random() * (high - low)

const show = (die, className = '') => el('span', { className: 'cast' },
  el('span', { className: `die ${die.kind} ${className}`, role: 'img', ariaLabel: die.face === '?' ? die.label : `${die.label}: ${die.face}` }, die.face),
  el('small', { ariaHidden: 'true' }, die.caption))

// What the dice do can be heard: 'knock' in the hand, 'roll' and 'stop' on the table. A phone does not listen.
let sound = () => {}
export const onDice = (listener) => { sound = listener }

// Where the dice were let go, from their place, so that they roll in from there.
const ABOVE = { x: 0, y: -90 }
let released = { ...ABOVE }
// The dice this screen has in its hand now.
let current = null

// Only phones and tablets can be shaken. An iPhone asks first.
let allowed = !needsPermission()
function hint() {
  if (!matchMedia('(pointer: coarse)').matches) return el('p', { className: 'quiet-text' }, 'Arrastra los dados y suéltalos para tirar.')
  const text = el('p', { className: 'quiet-text' }, allowed ? 'Sacude el teléfono, o arrastra los dados y suéltalos.' : 'Arrastra los dados y suéltalos para tirar.')
  if (allowed) return text
  const allow = el('button', { type: 'button', className: 'quiet', onclick: async () => {
    allowed = await askPermission()
    if (allowed) both.replaceWith(hint())
    else allow.remove()
  } }, 'Tirar sacudiendo el teléfono')
  const both = el('div', { className: 'allow' }, text, allow)
  return both
}

/**
 * The dice waiting for a throw. `play` lets this screen throw them, and `onHold` hears when they are taken and let go.
 */
export function tray(state, { play, onHold } = {}) {
  const command = throwCommand(state)
  const dice = hand(state).map((die) => show(die))
  const faces = dice.map((die) => die.firstChild)
  const node = el('div', { className: 'dice tray' }, ...dice)
  const at = faces.map(() => ({ x: 0, y: 0 }))
  let target = { x: 0, y: 0 }
  let energy = 0
  let shaken = false
  let held = false
  let flick = 0

  function tick(time) {
    if (!node.isConnected || !held) return
    if (shaken) energy = 1
    energy *= .94
    const flicks = energy > .15 && time - flick > 70
    if (flicks) {
      flick = time
      sound('knock', energy)
    }
    // The column of the table can be drawn smaller, and the dice still have to follow the pointer.
    const zoom = node.currentCSSZoom ?? 1
    faces.forEach((face, i) => {
      // Each die follows the hand at its own pace, so they knock about.
      const pace = .34 / (1 + i * .35)
      at[i].x += (target.x - at[i].x) * pace
      at[i].y += (target.y - at[i].y) * pace
      const loose = calm.matches ? 0 : 4 + energy * 16
      const turn = calm.matches ? 0 : 3 + energy * 28
      face.style.transform = `translate(${at[i].x / zoom + between(-loose, loose)}px, ${at[i].y / zoom + between(-loose, loose)}px) rotate(${between(-turn, turn)}deg)`
      if (flicks && !calm.matches) face.textContent = anyFace()
    })
    requestAnimationFrame(tick)
  }
  const self = {
    /** `mine` is false when another screen holds them. */
    hold(shaking, mine = true) {
      if (held) return
      held = true
      shaken = shaking
      node.classList.add('held')
      if (mine) onHold?.(true)
      requestAnimationFrame(tick)
    },
    rest(mine = true) {
      if (!held) return
      held = shaken = false
      target = { x: 0, y: 0 }
      node.classList.remove('held')
      faces.forEach((face, i) => {
        at[i] = { x: 0, y: 0 }
        face.style.transform = ''
        face.textContent = '?'
      })
      if (mine) onHold?.(false)
    },
    release() {
      if (!held || !play) return
      released = shaken ? { x: between(-60, 60), y: -110 } : { ...target }
      self.rest()
      play(command)
    },
  }
  current = { node, ...self, playable: Boolean(play) }

  if (play) {
    let start = null
    let far = 0
    node.classList.add('mine')
    node.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || held) return
      event.preventDefault()
      node.setPointerCapture(event.pointerId)
      start = { x: event.clientX, y: event.clientY }
      far = 0
      self.hold(false)
    })
    node.addEventListener('pointermove', (event) => {
      if (!start) return
      const next = { x: event.clientX - start.x, y: event.clientY - start.y }
      energy = Math.min(1, energy + Math.hypot(next.x - target.x, next.y - target.y) / 60)
      target = next
      far = Math.max(far, Math.hypot(next.x, next.y))
    })
    node.addEventListener('pointerup', () => {
      if (!start) return
      start = null
      if (far >= FAR) self.release()
      else self.rest()
    })
    node.addEventListener('pointercancel', () => {
      start = null
      self.rest()
    })
  }
  return el('div', { className: 'throwing' }, node, play && hint())
}

const inHand = () => (current?.node.isConnected && !current.node.closest('[inert]') && !document.querySelector('dialog[open]') ? current : null)
/** From now on, shaking this device takes and throws the dice in its hand. */
export const throwByShaking = () => listenToShakes({
  onReady: () => {
    allowed = true
    document.querySelector('.allow')?.replaceWith(hint())
  },
  onHold: () => { const dice = inHand(); if (dice?.playable) dice.hold(true) },
  onThrow: () => inHand()?.release(),
})
/** Another screen holds the same dice. */
export const mirrorHold = (held) => { const dice = current?.node.isConnected ? current : null; if (held) dice?.hold(true, false); else dice?.rest(false) }

/**
 * Follows the game on one screen. `draw` paints the present, and `stage(before, dice)` paints the page while they roll.
 * A command that throws nothing, a jump to another game or a tap goes straight to the present.
 */
export function createRoller({ draw, stage }) {
  let last = null
  let timers = []
  let since = 0

  function clear() {
    timers.forEach(clearTimeout)
    timers = []
    removeEventListener('click', skip, true)
    removeEventListener('keydown', skip, true)
  }
  function finish() {
    clear()
    draw()
  }
  function skip(event) {
    if (event.type === 'keydown' && (event.repeat || !['Enter', ' ', 'Escape'].includes(event.key))) return
    // The gesture that threw the dice can end in a click.
    const early = performance.now() - since < 250
    if (early || event.type === 'keydown' || event.target.closest?.('#actions')) {
      event.preventDefault()
      event.stopPropagation()
    }
    if (early) return
    sound('stop')
    finish()
  }
  function roll(before, thrown) {
    const nodes = thrown.map((die) => show(die, die.stop === null ? '' : 'rolling'))
    const table = el('div', { className: 'dice' }, ...nodes)
    stage(before, table)
    table.scrollIntoView({ block: 'nearest' })
    const zoom = table.currentCSSZoom ?? 1
    since = performance.now()
    const rolling = thrown.filter((die) => die.stop !== null).length
    const end = (stop) => FIRST + NEXT * stop + (rolling > 1 && stop === rolling - 1 ? DECISIVE : 0)
    thrown.forEach((die, i) => {
      if (die.stop === null) return
      const face = nodes[i].firstChild
      face.ariaLabel = die.label
      face.textContent = anyFace()
      face.style.setProperty('--x', `${released.x / zoom}px`)
      face.style.setProperty('--y', `${released.y / zoom}px`)
      face.style.setProperty('--time', `${end(die.stop)}ms`)
      const slow = () => 1 - Math.min(.8, (performance.now() - since) / end(die.stop))
      const spin = setInterval(() => {
        face.textContent = anyFace()
        // It bounces less and less.
        if (Math.random() < .25 + slow() / 2) sound('roll', slow())
      }, 75)
      timers.push(spin, setTimeout(() => {
        clearInterval(spin)
        sound('stop')
        face.classList.replace('rolling', 'stopped')
        face.ariaLabel = `${die.label}: ${die.face}`
        face.textContent = die.face
      }, end(die.stop)))
    })
    released = { ...ABOVE }
    timers.push(setTimeout(finish, end(rolling - 1) + READ))
    addEventListener('click', skip, true)
    addEventListener('keydown', skip, true)
  }

  return {
    get rolling() { return timers.length > 0 },
    /** `step` counts the commands of the game and `command` is the last one. */
    follow({ game, step, command, state }) {
      const before = last
      last = { game, step, state }
      const same = before?.game === game
      // The same moment again, for example because a phone arrived. The dice keep rolling.
      if (same && step === before.step && timers.length) return
      const thrown = same && step === before.step + 1 && throwOf(before.state, command, state)
      clear()
      if (thrown && !calm.matches) return roll(before.state, thrown)
      if (thrown) sound('stop')
      draw()
    },
  }
}
