// The sound of the table: the music follows the mood of the game, and the effects what happens. The phones never load it.
import { EFFECTS } from './effects.js'
import { loadSound, saveSound, USUAL } from './save.js'
import { moodOf, phrase } from './score.js'
import { createSynth } from './synth.js'

const AHEAD = .4 // seconds of notes given to the browser in advance
const TICK = 120 // ms
const FADE = 400 // ms to go silent before stopping

export const canPlay = () => 'AudioContext' in globalThis

export function createSound({ log }) {
  let { volume, effects, muted } = loadSound()
  const heard = [] // the last effects, for the tests and to look for problems
  let mood = 'calm'
  let context = null
  let synth = null
  let notes = []
  let next = 0 // when the following phrase starts
  let stopping = null
  let clicked = false

  const wanted = () => clicked && !muted && volume + effects > 0 && !document.hidden
  const musical = () => wanted() && volume > 0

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
      synth.volume('music', 0)
      synth.volume('effects', 0)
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
      setInterval(() => { if (context.state === 'running' && musical()) write() }, TICK)
    }
    synth.volume('music', volume / 100)
    synth.volume('effects', effects / 100)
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
    ({ volume, effects, muted } = { volume, effects, muted, ...change })
    saveSound({ volume, effects, muted })
    obey()
  }
  return {
    get now() { return { mood, sounding: context?.state === 'running' && musical(), muted, volume, effects, heard: [...heard] } },
    follow(state) {
      const before = mood
      mood = moodOf(state)
      if (mood === before || !context) return
      synth.mood(mood)
      // What already sounds fades by itself, and the new mood does not wait for the end of the phrase.
      notes = []
      next = context.currentTime + .15
    },
    /** Plays an effect now, or some seconds later. `force` is from 0 to 1. */
    effect(name, { later = 0, force = 1 } = {}) {
      if (!context || !wanted() || effects === 0) return
      heard.push(name)
      if (heard.length > 200) heard.shift()
      const start = context.currentTime + .01 + later
      for (const note of EFFECTS[name]) synth.play({ ...note, force: note.force * force }, start + note.at, 'effects')
    },
    setVolume: (level) => set({ volume: level, muted: false }),
    setEffects: (level) => set({ effects: level, muted: false }),
    toggle: () => set(muted ? { muted: false } : volume + effects === 0 ? USUAL : { muted: true }),
  }
}

/** The button of the header and its dialog. */
export function setUpSound({ opener, dialog, volume, effects, mute }, sound) {
  opener.hidden = !canPlay()
  function show() {
    const { now } = sound
    const silent = now.muted || now.volume + now.effects === 0
    volume.value = now.volume
    effects.value = now.effects
    mute.textContent = silent ? 'Activar el sonido' : 'Silenciar'
    opener.classList.toggle('silent', silent)
    opener.ariaLabel = opener.title = silent ? 'Sonido (en silencio)' : 'Sonido'
  }
  opener.addEventListener('click', () => dialog.showModal())
  volume.addEventListener('input', () => { sound.setVolume(Number(volume.value)); show() })
  effects.addEventListener('input', () => { sound.setEffects(Number(effects.value)); show() })
  // One die, to hear how loud it is.
  effects.addEventListener('change', () => sound.effect('die.stop'))
  mute.addEventListener('click', () => { sound.toggle(); show() })
  show()
}
