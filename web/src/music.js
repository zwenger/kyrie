// The music of the table: it follows the mood of the game and obeys the volume. The phones never load it.
import { loadMusic, saveMusic } from './save.js'
import { moodOf, phrase } from './score.js'
import { createSynth } from './synth.js'

const AHEAD = .4 // seconds of notes given to the browser in advance
const TICK = 120 // ms
const FADE = 400 // ms to go silent before stopping

export const canPlay = () => 'AudioContext' in globalThis

export function createMusic({ log }) {
  let { volume, muted } = loadMusic()
  let mood = 'calm'
  let context = null
  let synth = null
  let notes = []
  let next = 0 // when the following phrase starts
  let stopping = null
  let clicked = false

  const wanted = () => clicked && !muted && volume > 0 && !document.hidden

  function write() {
    const now = context.currentTime
    // After a stop, the clock of the browser may be past the plan.
    if (next < now) { next = now + .1; notes = [] }
    while (next < now + AHEAD) {
      const { length, notes: more } = phrase(mood)
      notes.push(...more.map((note) => ({ ...note, at: next + note.at })))
      next += length
    }
    while (notes[0]?.at < now + AHEAD) {
      const note = notes.shift()
      synth.play(note, Math.max(note.at, now))
    }
  }

  /** Starts, stops or changes the volume, whatever the present asks for. */
  function obey() {
    clearTimeout(stopping)
    if (!wanted()) {
      if (!context) return
      synth.volume(0)
      stopping = setTimeout(() => context.suspend().catch(() => {}), FADE)
      return
    }
    if (!context) {
      try {
        context = new AudioContext()
        synth = createSynth(context)
      } catch (error) {
        log('music.failed', { message: String(error) })
        clicked = false
        context?.close()
        context = null
        return
      }
      synth.mood(mood)
      setInterval(() => { if (context.state === 'running' && wanted()) write() }, TICK)
    }
    synth.volume(volume / 100)
    if (context.state !== 'running') context.resume().catch(() => {})
  }

  // Browsers only allow sound after a click or a key. A phone call or a sleeping computer can also stop it, so every click asks again.
  function wake() {
    clicked = true
    if (!context || context.state !== 'running') obey()
  }
  if (canPlay()) {
    addEventListener('click', wake, true)
    addEventListener('keydown', wake, true)
    document.addEventListener('visibilitychange', obey)
  }

  function set(change) {
    ({ volume, muted } = { volume, muted, ...change })
    saveMusic({ volume, muted })
    obey()
  }
  return {
    get now() { return { mood, sounding: context?.state === 'running' && wanted(), muted, volume } },
    follow(state) {
      const before = mood
      mood = moodOf(state)
      if (mood === before || !context) return
      synth.mood(mood)
      // What already sounds fades by itself, and the new mood does not wait for the end of the phrase.
      notes = []
      next = context.currentTime + .15
    },
    setVolume: (level) => set({ volume: level, muted: false }),
    toggle: () => set(muted || volume === 0 ? { muted: false, volume: volume || 60 } : { muted: true }),
  }
}

/** The button of the header and its dialog. */
export function setUpMusic({ opener, dialog, slider, mute }, music) {
  opener.hidden = !canPlay()
  function show() {
    const { muted, volume } = music.now
    const silent = muted || volume === 0
    slider.value = volume
    mute.textContent = silent ? 'Activar la música' : 'Silenciar'
    opener.classList.toggle('silent', silent)
    opener.ariaLabel = opener.title = silent ? 'Música (en silencio)' : 'Música'
  }
  opener.addEventListener('click', () => dialog.showModal())
  slider.addEventListener('input', () => { music.setVolume(Number(slider.value)); show() })
  mute.addEventListener('click', () => { music.toggle(); show() })
  show()
}
