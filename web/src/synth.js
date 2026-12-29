// The instruments of the music and the things that make noise, all inside a large stone church.
const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12)

// How loud each voice of the drone is in each piece: D, A, high D, and the E flat that rubs against it.
const DRONE = {
  calm: [.5, .28, .16, 0],
  guitar: [.22, .12, .05, 0],
  march: [.45, .2, .06, 0],
  organ: [.3, .1, .05, 0],
  lament: [.35, .22, .06, 0],
  fight: [.5, .2, .1, .05],
  boss: [.5, .25, .1, .04],
  curse: [.6, .1, .1, .16],
  venom: [.45, .05, .12, .2],
  death: [0, 0, 0, 0],
  won: [.4, .3, .22, 0],
  lost: [.45, .12, 0, .03],
}
const PIPES = [0, 1, .7, .35, .4, .1, .18, .05, .16]
// Partials of a church bell: how high, how loud and how long.
const BELL = [[.5, .5, 1], [1, .8, .8], [1.19, .45, .6], [1.5, .3, .45], [2, .5, .4], [2.52, .2, .25], [2.67, .15, .2], [4.1, .1, .12]]
// The resonances of a mouth that sings "o".
const VOWEL = [[430, 1, 5], [820, .55, 7], [2500, .12, 9]]
// The same for deep men's voices, and for a high open "ah".
const MONKS = {
  a: [[620, 1, 6], [1060, .6, 8], [2450, .22, 10], [2900, .14, 11]],
  o: [[400, 1, 6], [760, .5, 8], [2400, .12, 10], [2800, .08, 11]],
  u: [[320, 1, 6], [620, .3, 8], [2300, .06, 10], [2700, .03, 11]],
}
const AH = [[850, 1, 5], [1250, .6, 7], [2900, .25, 9]]

/** Works on any audio context, so a test can listen to it without speakers. */
export function createSynth(context) {
  const { sampleRate } = context
  // Everything the present note is made of.
  let parts = []
  const node = (kind, settings = {}) => {
    const made = context[`create${kind}`]()
    for (const [name, value] of Object.entries(settings)) {
      if (made[name] instanceof AudioParam) made[name].value = value
      else made[name] = value
    }
    parts.push(made)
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

  const limiter = node('DynamicsCompressor', { threshold: -14, ratio: 8, attack: .005, release: .3 })
  const church = node('Convolver', { buffer: noise(4.5, (at) => (1 - at) ** 3, 2) })
  church.connect(limiter).connect(context.destination)
  // The music and the effects have their own volume.
  const channel = () => {
    const [dry, wet] = [node('Gain', { gain: 0 }), node('Gain', { gain: 0 })]
    dry.connect(limiter)
    wet.connect(church)
    return { dry, wet }
  }
  const channels = { music: channel(), effects: channel() }
  // The notes of the present piece go through their own gate, so another piece can silence them.
  const gate = () => {
    const [dry, wet] = [node('Gain'), node('Gain')]
    dry.connect(channels.music.dry)
    wet.connect(channels.music.wet)
    return { dry, wet }
  }
  let playing = gate()
  let to = channels.music
  const place = (sound, near, far = 1) => {
    const [close, distant] = [node('Gain', { gain: near }), node('Gain', { gain: far })]
    sound.connect(close).connect(to.dry)
    sound.connect(distant).connect(to.wet)
  }

  const pipes = context.createPeriodicWave(new Float32Array(PIPES.length), Float32Array.from(PIPES))
  const hit = noise(.2, (at) => (1 - at) ** 2)
  const hiss = noise(3, () => 1)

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

  /** Noise through a filter that moves from one height to another. */
  function rub(time, lasts, type, from, until, Q) {
    const source = node('BufferSource', { buffer: hiss, loop: true })
    const filter = node('BiquadFilter', { type, Q })
    filter.frequency.setValueAtTime(from, time)
    filter.frequency.exponentialRampToValueAtTime(until, time + lasts)
    source.connect(filter)
    source.start(time, Math.random() * 2)
    source.stop(time + lasts + .05)
    return filter
  }

  /** A plucked string: a burst of noise that goes round and loses its edge at each turn (Karplus-Strong). */
  const strings = new Map()
  function pluck(midi) {
    if (strings.has(midi)) return strings.get(midi)
    const period = Math.floor(sampleRate / hertz(midi))
    const buffer = context.createBuffer(1, sampleRate * 4, sampleRate)
    const data = buffer.getChannelData(0)
    let finger = 0
    for (let i = 0; i <= period; i++) data[i] = finger += (Math.random() * 2 - 1 - finger) * .45
    for (let i = period + 1; i < data.length; i++) data[i] = .4985 * (data[i - period] + data[i - period - 1])
    const peak = data.reduce((most, x) => Math.max(most, Math.abs(x)), 0)
    for (let i = 0; i < data.length; i++) data[i] /= peak
    // The turn takes half a sample more than the period, and must be a whole number: the speed corrects the pitch.
    const string = { buffer, speed: hertz(midi) * (period + .5) / sampleRate }
    strings.set(midi, string)
    return string
  }

  const VOICES = {
    guitar(time, { midi, lasts, force }) {
      const { buffer, speed } = pluck(midi)
      const string = node('BufferSource', { buffer, playbackRate: speed })
      const wood = node('BiquadFilter', { type: 'lowpass', frequency: 900 + force * 3200, Q: .5 })
      const [gain, end] = swell(time, { attack: .002, lasts, release: .5, level: force * .95 })
      string.connect(wood).connect(gain)
      run(string, time, end)
      place(gain, .9, .45)
    },
    viol(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: Math.min(.22, lasts / 2), lasts, release: .35, level: force * .5 })
      const vibrato = node('Oscillator', { frequency: 5.2 })
      const wide = node('Gain', { gain: 0 })
      // The hand starts to tremble once the note is there.
      wide.gain.setValueAtTime(0, time + .3)
      wide.gain.linearRampToValueAtTime(14, time + .9)
      vibrato.connect(wide)
      run(vibrato, time, end)
      const body = node('BiquadFilter', { type: 'lowpass', frequency: 1300, Q: .7 })
      for (const detune of [-5, 4]) {
        const bow = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi), detune })
        wide.connect(bow.detune)
        bow.connect(node('Gain', { gain: .35 })).connect(body)
        run(bow, time, end)
      }
      body.connect(gain)
      place(gain, .6, .8)
    },
    /** A choir of deep voices. Each singer reaches the note from a little below, and none agrees with the others.
     * With a `line`, they sing all its notes in one breath: { after, midi, loud, vowel } for each. */
    monks(time, { midi, lasts, force, vowel = 'o', line = [], alone = false }) {
      const short = lasts < .3
      const [gain, end] = swell(time, { attack: short ? .025 : Math.min(.22, lasts / 3), lasts, release: short ? .12 : .55, level: force * .5 })
      // A syllable is over before anybody can count the singers, and many of them come together.
      const singers = alone ? [-4, 5] : short ? [-12, 11] : [-17, -8, 1, 9, 16]
      const throats = node('Gain', { gain: singers.length < 3 ? .4 : .2 })
      // From each note to the next the voice slides, faster when there is less time.
      const slides = line.slice(1).map((to, i) => [time + to.after, Math.min(.28, (to.after - line[i].after) * .45), to, line[i]])
      const slide = (param, of) => {
        param.setValueAtTime(of(line[0]), time)
        for (const [at, takes, to, from] of slides) {
          param.setValueAtTime(of(from), at)
          param.linearRampToValueAtTime(of(to), at + takes)
        }
      }
      for (const detune of singers) {
        const singer = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi) })
        singer.detune.setValueAtTime(detune - (short ? 30 : 70), time)
        singer.detune.linearRampToValueAtTime(detune, time + (short ? .04 : .18))
        if (line.length) slide(singer.frequency, (note) => hertz(note.midi))
        singer.connect(throats)
        run(singer, time, end)
      }
      if (line.length) slide(throats.gain, (note) => note.loud * (alone ? .4 : .2))
      for (const [i, [frequency, level, Q]] of MONKS[vowel].slice(0, short ? 2 : 4).entries()) {
        const mouth = node('BiquadFilter', { type: 'bandpass', frequency, Q })
        const open = node('Gain', { gain: level })
        if (line.length) {
          slide(mouth.frequency, (note) => MONKS[note.vowel][i][0])
          slide(open.gain, (note) => MONKS[note.vowel][i][1])
        }
        throats.connect(mouth).connect(open).connect(gain)
      }
      // The chest, under the vowel.
      const chest = node('BiquadFilter', { type: 'lowpass', frequency: 210, Q: .7 })
      throats.connect(chest).connect(node('Gain', { gain: .7 })).connect(gain)
      place(gain, .5, .9)
    },
    /** High voices that come from nothing and slip `slide` semitones away from their note. */
    wail(time, { midi, lasts, force, slide = 0 }) {
      const [gain, end] = swell(time, { attack: lasts * .55, lasts: lasts * .8, release: lasts * .4, level: force * .75 })
      const tremble = node('Oscillator', { frequency: 5.6 + Math.random() })
      const wide = node('Gain', { gain: 18 })
      tremble.connect(wide)
      run(tremble, time, end)
      const throats = node('Gain', { gain: .33 })
      for (const detune of [-11, 0, 12]) {
        const singer = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi), detune })
        singer.frequency.setValueAtTime(hertz(midi), time + lasts * .5)
        singer.frequency.exponentialRampToValueAtTime(hertz(midi + slide), end)
        wide.connect(singer.detune)
        singer.connect(throats)
        run(singer, time, end)
      }
      for (const [frequency, level, Q] of AH) throats.connect(node('BiquadFilter', { type: 'bandpass', frequency, Q })).connect(node('Gain', { gain: level })).connect(gain)
      place(gain, .15, 1)
    },
    /** One syllable without voice. `midi` is how sharp its hiss is. */
    whisper(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: lasts * .3, lasts: lasts * .5, release: lasts * .6, level: force * 3 })
      const air = node('BufferSource', { buffer: hiss, loop: true })
      for (const [frequency, Q] of [[hertz(midi) * 1.7, 2.5], [900, 3]]) air.connect(node('BiquadFilter', { type: 'bandpass', frequency, Q })).connect(gain)
      air.start(time, Math.random() * 2)
      air.stop(end + .05)
      place(gain, .55, .5)
    },
    /** A war horn: it opens as the breath pushes, and growls a little at the start. */
    horn(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .06, lasts, release: .25, level: force * .3 })
      const tube = node('BiquadFilter', { type: 'lowpass', Q: 1.2 })
      tube.frequency.setValueAtTime(260, time)
      tube.frequency.linearRampToValueAtTime(500 + force * 1500, time + .12)
      tube.frequency.linearRampToValueAtTime(420 + force * 600, end)
      for (const detune of [-7, 6]) {
        const lips = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi), detune })
        lips.connect(node('Gain', { gain: .5 })).connect(tube)
        run(lips, time, end)
      }
      tube.connect(gain)
      place(gain, .8, .7)
    },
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
    // Bone against wood: a dry click with a short tone.
    bone(time, { midi, lasts, force }) {
      const gain = strike(time, force * .9, lasts)
      const tone = node('Oscillator', { type: 'triangle', frequency: hertz(midi) * (.94 + Math.random() * .12) })
      tone.connect(gain)
      run(tone, time, time + lasts)
      rub(time, lasts, 'bandpass', 2600, 2600, 1.2).connect(node('Gain', { gain: 2 })).connect(gain)
      place(gain, 1, .12)
    },
    step(time, { midi, lasts, force }) {
      const gain = strike(time, force * .9, lasts)
      const heel = node('Oscillator', { frequency: hertz(midi) })
      heel.connect(gain)
      run(heel, time, time + lasts)
      rub(time, lasts, 'lowpass', 700, 250, .5).connect(node('Gain', { gain: 1.5 })).connect(gain)
      place(gain, 1, .5)
    },
    coin(time, { midi, lasts, force }) {
      const all = node('Gain', { gain: force * .55 })
      for (const [ratio, level, share] of [[1, 1, 1], [2.76, .5, .5], [5.4, .2, .25]]) {
        const partial = node('Oscillator', { frequency: hertz(midi) * ratio })
        partial.connect(strike(time, level, lasts * share)).connect(all)
        run(partial, time, time + lasts * share)
      }
      place(all, 1, .4)
    },
    metal(time, { midi, lasts, force }) {
      const all = node('Gain', { gain: force * .22 })
      for (const [i, ratio] of [1, 1.47, 2.09, 2.56, 3.39, 4.08].entries()) {
        const partial = node('Oscillator', { frequency: hertz(midi) * ratio })
        partial.connect(strike(time, 1 / (1 + i * .5), lasts / (1 + i * .3))).connect(all)
        run(partial, time, time + lasts)
      }
      place(all, .9, .5)
    },
    /** A swish through the air that rises to `midi`. */
    blade(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: lasts * .6, lasts: lasts * .7, release: lasts * .3, level: force * 2 })
      rub(time, end - time, 'bandpass', hertz(midi) * .5, hertz(midi) * 2, 2).connect(gain)
      place(gain, 1, .3)
    },
    stone(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .15, lasts, release: .15, level: force * 2.6 })
      // It grinds: the slab catches and lets go.
      const grain = node('Gain', { gain: .6 })
      const catches = node('Oscillator', { type: 'sawtooth', frequency: 13 })
      catches.connect(node('Gain', { gain: .4 })).connect(grain.gain)
      run(catches, time, end)
      rub(time, end - time, 'bandpass', hertz(midi) * 3, hertz(midi) * 2, .8).connect(grain).connect(gain)
      place(gain, 1, .5)
    },
    creak(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .08, lasts, release: .08, level: force * .9 })
      const hinge = node('Oscillator', { type: 'sawtooth' })
      hinge.frequency.setValueAtTime(hertz(midi) * .3, time)
      hinge.frequency.linearRampToValueAtTime(hertz(midi) * .55, end)
      hinge.connect(node('BiquadFilter', { type: 'bandpass', frequency: 1100, Q: 5 })).connect(gain)
      run(hinge, time, end)
      place(gain, 1, .4)
    },
    growl(time, { midi, lasts, force }) {
      const [gain, end] = swell(time, { attack: .25, lasts: lasts * .6, release: lasts * .5, level: force * .7 })
      const mouth = node('BiquadFilter', { type: 'lowpass', frequency: 300, Q: 4 })
      mouth.frequency.setValueAtTime(220, time)
      mouth.frequency.linearRampToValueAtTime(750, time + lasts * .5)
      mouth.frequency.linearRampToValueAtTime(200, end)
      const rough = node('Gain', { gain: .6 })
      const rattle = node('Oscillator', { type: 'square', frequency: 23 })
      rattle.connect(node('Gain', { gain: .35 })).connect(rough.gain)
      run(rattle, time, end)
      for (const detune of [-25, 0, 30]) {
        const throat = node('Oscillator', { type: 'sawtooth', frequency: hertz(midi), detune })
        throat.frequency.linearRampToValueAtTime(hertz(midi) * .75, end)
        throat.connect(node('Gain', { gain: .33 })).connect(mouth)
        run(throat, time, end)
      }
      rub(time, end - time, 'bandpass', 500, 300, 1).connect(mouth)
      mouth.connect(rough).connect(gain)
      place(gain, .9, .5)
    },
    crackle(time, { lasts, force }) {
      for (let at = 0; at < lasts; at += .02 + Math.random() * .11) {
        const spark = strike(time + at, force * (.4 + Math.random() * 1.6), .03)
        rub(time + at, .03, 'bandpass', 1200 + Math.random() * 2500, 1200, 1.5).connect(spark)
        place(spark, 1, .15)
      }
      const [gain, end] = swell(time, { attack: .3, lasts, release: .4, level: force * .8 })
      rub(time, end - time, 'lowpass', 380, 300, .5).connect(gain)
      place(gain, 1, .2)
    },
  }

  return {
    play(note, time, name = 'music') {
      to = name === 'music' ? playing : channels[name]
      parts = []
      VOICES[note.voice](time, note)
      // When its last source ends, the note is taken apart. If not, the silent remains pile up and a long fight stutters.
      const [mine, sources] = [parts, parts.filter((part) => part.stop)]
      let sounding = sources.length
      for (const source of sources) source.onended = () => { if (!--sounding) for (const part of mine) part.disconnect() }
    },
    /** The notes that still sound fade in about a second. */
    hush() {
      for (const side of Object.values(playing)) side.gain.setTargetAtTime(0, context.currentTime, .3)
      playing = gate()
    },
    drone: (name) => DRONE[name].forEach((level, i) => drone[i].gain.setTargetAtTime(level, context.currentTime, .8)),
    /** From 0 to 1, as the ear hears it. */
    volume(name, level) {
      const { dry, wet } = channels[name]
      dry.gain.setTargetAtTime(.5 * level ** 2, context.currentTime, .02)
      wet.gain.setTargetAtTime(.9 * level ** 2, context.currentTime, .02)
    },
  }
}
