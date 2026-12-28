// Shaking the phone: a few strong jerks take the dice, and calm throws them.
const STRONG = 20 // m/s², about twice gravity: handling the phone stays below
const KEEP = 12 // m/s², enough to go on once the dice are held
const TOGETHER = 500 // ms between jerks of one shake
const APART = 80 // ms: anything closer is the same jerk trembling
const JERKS = 5 // every move there or back is two: it starts and it stops
const CALM = 350 // ms without a jerk

/** Gives a function that takes how strongly the phone moves, without gravity, and the time in ms. */
export function createShake({ onHold, onThrow }) {
  let jerks = 0
  let last = -Infinity
  let started = -Infinity
  let above = false
  let held = false
  return (strength, time) => {
    const strong = strength > (held ? KEEP : STRONG)
    if (strong) {
      if (!above && time - started >= APART) {
        jerks = time - last < TOGETHER ? jerks + 1 : 1
        started = time
      }
      last = time
      if (!held && jerks >= JERKS) {
        held = true
        onHold()
      }
    } else if (held && time - last > CALM) {
      held = false
      jerks = 0
      onThrow()
    }
    above = strong
  }
}

/** iPhones only tell how they move after the player allows it with a tap. */
export const needsPermission = () => typeof globalThis.DeviceMotionEvent?.requestPermission === 'function'
export const askPermission = () => DeviceMotionEvent.requestPermission().then((answer) => answer === 'granted', () => false)

/** `onReady` hears once that this device does tell how it moves. */
export function listenToShakes({ onReady, ...handlers }) {
  const feed = createShake(handlers)
  // Each axis on its own: the direction flips with every shake, and its jerks are told apart by that.
  let previous = 0
  let ready = false
  addEventListener('devicemotion', ({ acceleration, accelerationIncludingGravity: heavy, timeStamp }) => {
    const free = acceleration?.x != null
    const { x, y, z } = (free ? acceleration : heavy) ?? {}
    if (x == null) return
    if (!ready) onReady()
    ready = true
    const strength = Math.abs(Math.hypot(x, y, z) - (free ? 0 : 9.81))
    const side = Math.sign([x, y, z].reduce((most, value) => (Math.abs(value) > Math.abs(most) ? value : most)))
    // A quick change of side can hide the calm between two jerks.
    if (free && side !== previous) feed(0, timeStamp)
    previous = side
    feed(strength, timeStamp)
  })
}
