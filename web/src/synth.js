// The instruments: a drone that never stops, organ, choir, bell, drum and strings, all inside a large stone church.
const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// How loud each voice of the drone is in each mood: D, A, high D, and the E flat that rubs against it.
const DRONE = {
  calm: [.5, .28, .16, 0],
  fight: [.5, .2, .1, .05],
  boss: [.55, .12, .12, .14],
  won: [.4, .3, .22, 0],
  lost: [.45, .12, 0, .03],
}
const PIPES = [0, 1, .7, .35, .4, .1, .18, .05, .16]
// Partials of a church bell: how high, how loud and how long.
const BELL = [[.5, .5, 1], [1, .8, .8], [1.19, .45, .6], [1.5, .3, .45], [2, .5, .4], [2.52, .2, .25], [2.67, .15, .2], [4.1, .1, .12]]
// The resonances of a mouth that sings "o".
const VOWEL = [[430, 1, 5], [820, .55, 7], [2500, .12, 9]]

/** Works on any audio context, so a test can listen to it without speakers. */
export function createSynth(context) {
  const { sampleRate } = context
  const node = (kind, settings = {}) => {
    const made = context[`create${kind}`]()
    for (const [name, value] of Object.entries(settings)) {
      if (made[name] instanceof AudioParam) made[name].value = value
      else made[name] = value
    }
    return made
  }
  const noise = (seconds, shape, channels = 1) => {
    const buffer = context.createBuffer(channels, sampleRate * seconds, sampleRate)
    for (let c = 0; c < channels; c++) {
      const data = buffer.getChannelData(c)
      let smooth = 0
      for (let i = 0; i < data.length; i++) {
        // Stone swallows the high sounds first.
        const dark = shape(i / data.length)
        smooth += (Math.random() * 2 - 1 - smooth) * (.08 + .5 * dark)
        data[i] = smooth * dark
      }
    }
    return buffer
  }

  const master = node('Gain', { gain: 0 })
  const limiter = node('DynamicsCompressor', { threshold: -14, ratio: 8, attack: .005, release: .3 })
  const church = node('Convolver', { buffer: noise(4.5, (at) => (1 - at) ** 3, 2) })
  const dry = node('Gain', { gain: .5 })
  const wet = node('Gain', { gain: .9 })
  dry.connect(limiter)
  wet.connect(church).connect(limiter)
  limiter.connect(master).connect(context.destination)
  const place = (sound, near) => {
    const close = node('Gain', { gain: near })
    sound.connect(close).connect(dry)
    sound.connect(wet)
  }

  const pipes = context.createPeriodicWave(new Float32Array(PIPES.length), Float32Array.from(PIPES))
  const hit = noise(.2, (at) => (1 - at) ** 2)

  const breath = node('BiquadFilter', { type: 'lowpass', frequency: 420, Q: .5 })
  const sway = node('Oscillator', { frequency: .07 })
  const depth = node('Gain', { gain: 160 })
  sway.connect(depth).connect(breath.frequency)
  sway.start()
  const drone = [38, 45, 50, 51].map((midi) => {
    const level = node('Gain', { gain: 0 })
    // Two pipes slightly out of tune, so the sound moves.
    for (const detune of [-4, 5]) {
      const pipe = node('Oscillator', { frequency: hertz(midi), detune })
      pipe.setPeriodicWave(pipes)
      pipe.connect(level)
      pipe.start()
    }
    level.connect(breath)
    return level
  })
  const under = node('Gain', { gain: .22 })
  breath.connect(under)
  place(under, 1)

  /** A gain that rises, stays and falls. */
  function swell(time, { attack, lasts, release, level }) {
    const gain = node('Gain', { gain: 0 })
    const full = time + attack
    const end = Math.max(full, time + lasts)
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(level, full)
    gain.gain.setValueAtTime(level, end)
    gain.gain.linearRampToValueAtTime(0, end + release)
    return [gain, end + release]
  }
  function strike(time, level, lasts) {
    const gain = node('Gain', { gain: 0 })
    gain.gain.setValueAtTime(0, time)
    gain.gain.linearRampToValueAtTime(level, time + .004)
    gain.gain.exponentialRampToValueAtTime(level / 1000, time + lasts)
    return gain
  }
  const run = (source, time, end) => {
    source.start(time)
    source.stop(end + .05)
  }

  const VOICES = {
    organ(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .12, lasts, release: .5, level: force * .16 })
      const pipe = node('Oscillator', { frequency: hertz(midi) })
      pipe.setPeriodicWave(pipes)
      pipe.connect(gain)
      run(pipe, time, end)
      place(gain, .5)
    },
    choir(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .35, lasts, release: .9, level: force * .5 })
      const vibrato = node('Oscillator', { frequency: 4.6 + Math.random() * .8 })
      const wide = node('Gain', { gain: 11 })
      vibrato.connect(wide)
      run(vibrato, time, end)
      const throat = node('Gain', { gain: .3 })
      for (const detune of [-9, 1, 10]) {
        const singer = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi), detune })
        wide.connect(singer.detune)
        singer.connect(throat)
        run(singer, time, end)
      }
      for (const [frequency, level, Q] of VOWEL) {
        const mouth = node('BiquadFilter', { type: 'bandpass', frequency, Q })
        const loud = node('Gain', { gain: level })
        throat.connect(mouth).connect(loud).connect(gain)
      }
      place(gain, .35)
    },
    bell(time, { midi, lasts, force }) {
      const all = node('Gain', { gain: force * .22 })
      for (const [ratio, level, share] of BELL) {
        const partial = node('Oscillator', { frequency: hertz(midi) * ratio })
        partial.connect(strike(time, level, lasts * share)).connect(all)
        run(partial, time, time + lasts * share)
      }
      place(all, .25)
    },
    drum(time, { midi, lasts, force }) {
      const skin = node('Oscillator')
      skin.frequency.setValueAtTime(hertz(midi) * 2.6, time)
      skin.frequency.exponentialRampToValueAtTime(hertz(midi), time + .09)
      const gain = strike(time, force * .55, lasts)
      skin.connect(gain)
      run(skin, time, time + lasts)
      const stick = node('BufferSource', { buffer: hit })
      const soft = node('BiquadFilter', { type: 'lowpass', frequency: 900 })
      stick.connect(soft).connect(strike(time, force * .5, .12)).connect(gain)
      run(stick, time, time + .15)
      place(gain, 1)
    },
    string(time, { midi, lasts, force }) {
      const bow = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi) })
      const body = node('BiquadFilter', { type: 'lowpass', Q: 1 })
      body.frequency.setValueAtTime(300 + force * 1100, time)
      body.frequency.exponentialRampToValueAtTime(220, time + lasts)
      const [gain, end] = swell(time, { attack: .02, lasts: lasts * .6, release: lasts * .5, level: force * .2 })
      bow.connect(body).connect(gain)
      run(bow, time, end)
      place(gain, .9)
    },
  }

  return {
    play: (note, time) => VOICES[note.voice](time, note),
    mood: (name) => DRONE[name].forEach((level, i) => drone[i].gain.setTargetAtTime(level, context.currentTime, .8)),
    /** From 0 to 1, as the ear hears it. */
    volume: (level) => master.gain.setTargetAtTime(level ** 2, context.currentTime, .08),
  }
}
