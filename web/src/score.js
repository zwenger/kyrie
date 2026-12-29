// What the music says. Every phrase is new, so it never loops: a mode, a few habits and some luck.
// The luck is not the luck of the game, which must stay repeatable.

export const MOODS = ['calm', 'fight', 'boss', 'curse', 'venom', 'won', 'lost']
/** The background themes to choose from, with the names the player reads. They play while the mood is calm. */
export const THEMES = { calm: 'Vigilia', guitar: 'Guitarra', march: 'Procesión', organ: 'Órgano', lament: 'Lamento' }

/** What to play: the chosen theme, or the music of a mood that has its own. */
export const pieceOf = (mood, theme) => (mood === 'calm' ? theme : mood)

export function moodOf({ phase, foe, boss, boss_part }) {
  if (phase === 'Won') return 'won'
  if (phase === 'Lost') return 'lost'
  if (phase !== 'Fight') return 'calm'
  if (foe !== boss) return 'fight'
  if (boss === 'og_remains') return boss_part === 2 ? 'venom' : 'curse'
  return 'boss'
}

// D Phrygian. Its second step, one semitone above the first, gives the dark colour.
const MODE = [0, 1, 3, 5, 7, 8, 10]
const D2 = 38
const D3 = 50
const D4 = 62
const step = (root, degree) => root + 12 * Math.floor(degree / 7) + MODE[((degree % 7) + 7) % 7]

/** A line of chant: it moves by step, rarely leaps, and comes home at the end. */
function chant(random, count) {
  const line = [random() < .5 ? 4 : 0]
  while (line.length < count - 2) {
    const last = line.at(-1)
    const leap = random() < .2 ? 2 : 1
    const up = last >= 6 ? false : last <= -1 ? true : random() < .5
    line.push(last + (up ? leap : -leap))
  }
  return [...line, 1, 0]
}

// Guitar chords, from the lowest string up. The last one is major: the Phrygian of the south.
const CHORDS = { d: [38, 45, 50, 54, 57, 62], eFlat: [39, 46, 51, 55, 58, 63], f: [41, 48, 53, 57, 60, 65], g: [43, 50, 55, 58, 62, 67] }
const CADENCES = [['g', 'f', 'eFlat', 'd'], ['d', 'eFlat', 'f', 'eFlat', 'd'], ['d', 'eFlat', 'd', 'g', 'eFlat', 'd']]
const pick = (random, list) => list[Math.floor(random() * list.length)]

/** The melody of Malaquías, in semitones over D: it falls back on its second step and climbs to the tritone. Both parts of his fight have it. */
export const MOTIF = [0, 1, 0, 6, 5, 1, 3, 0]

const WRITERS = {
  calm(random) {
    const notes = []
    const voice = random() < .7 ? 'choir' : 'organ'
    const second = random() < .45
    let at = .5
    const line = chant(random, 6 + Math.floor(random() * 5))
    line.forEach((degree, i) => {
      const lasts = i === line.length - 1 ? 4 : 1.1 + random() * .9
      notes.push({ voice, at, midi: step(D3, degree), lasts: lasts + .25, force: .5 })
      // A second voice a fourth below, as in the oldest church music.
      if (second) notes.push({ voice, at, midi: step(D3, degree - 3), lasts: lasts + .25, force: .35 })
      at += lasts
    })
    if (random() < .65) notes.push({ voice: 'bell', at: at - 1, midi: random() < .6 ? D3 : D3 + 7, lasts: 7, force: .4 })
    return { length: at + 3 + random() * 5, notes }
  },

  guitar(random) {
    const beat = .4
    const notes = []
    const chords = pick(random, CADENCES)
    chords.slice(0, -1).forEach((name, i) => {
      const chord = CHORDS[name]
      const start = i * 6 * beat
      const fingers = random() < .6 ? [0, 2, 3, 4, 3, 2] : [0, 3, 2, 4, 3, 5]
      // The hand is never as even as a clock.
      fingers.forEach((string, j) => notes.push({ voice: 'guitar', at: start + j * beat + random() * .025, midi: chord[string], lasts: 2.6, force: j ? .4 + random() * .15 : .7 }))
    })
    // A run down to the last chord, which is strummed.
    const end = (chords.length - 1) * 6 * beat
    if (random() < .7) [67, 66, 63, 62].forEach((midi, i) => notes.push({ voice: 'guitar', at: end - (4 - i) * beat / 2, midi, lasts: 1.2, force: .5 }))
    CHORDS.d.forEach((midi, i) => notes.push({ voice: 'guitar', at: end + i * .07, midi, lasts: 4, force: .6 }))
    if (random() < .4) notes.push({ voice: 'choir', at: end, midi: D3, lasts: 4, force: .3 })
    return { length: end + 5 + random() * 3, notes }
  },

  march(random) {
    const beat = .85
    const notes = [{ voice: 'bell', at: 0, midi: D3 - 5, lasts: 7, force: .45 }]
    const steps = random() < .5 ? [0, 2, 3, 3.5] : [0, 1.5, 2, 3]
    for (let bar = 0; bar < 4; bar++) {
      for (const b of steps) notes.push({ voice: 'drum', at: (bar * 4 + b) * beat, midi: 31, lasts: .7, force: b ? .35 : .75 })
    }
    // Low voices in unison, one long note for every two steps.
    const line = chant(random, 7)
    line.forEach((degree, i) => {
      const lasts = (i === 6 ? 3.5 : 2) * beat
      notes.push({ voice: 'choir', at: i * 2 * beat, midi: step(D3, degree), lasts, force: .5 }, { voice: 'organ', at: i * 2 * beat, midi: step(D2, degree), lasts, force: .4 })
    })
    return { length: 16 * beat, notes }
  },

  organ(random) {
    const beat = 1.5
    const notes = []
    const line = chant(random, 7 + Math.floor(random() * 3))
    let bass = 0
    line.forEach((degree, i) => {
      const last = i === line.length - 1
      const lasts = last ? 4.5 : beat
      // The bass takes the nearest note that sounds well under the melody, and ends at home.
      const good = [-3, -2, -1, 0, 1, 2, 3, 4].filter((low) => [0, 2, 4].includes((((degree - low) % 7) + 7) % 7) && low !== bass)
      bass = last ? 0 : good.reduce((best, low) => (Math.abs(low - bass) < Math.abs(best - bass) ? low : best))
      notes.push({ voice: 'organ', at: i * beat, midi: step(D4, degree), lasts, force: .5 }, { voice: 'organ', at: i * beat, midi: step(D2, bass), lasts, force: .6 })
      // The middle voice comes in late, so the chords open one after another.
      notes.push({ voice: 'organ', at: (i + (last ? 0 : .5)) * beat, midi: last ? D3 + 7 : step(D3, bass + 4), lasts: last ? lasts : beat * .6, force: .35 })
    })
    return { length: line.length * beat + 4 + random() * 3, notes }
  },

  lament(random) {
    const notes = []
    let at = .3
    const line = chant(random, 6 + Math.floor(random() * 3))
    line.forEach((degree, i) => {
      const last = i === line.length - 1
      const lasts = last ? 4.5 : 1.3 + random() * 1.3
      // A sob: the note above, touched for an instant.
      if (!last && random() < .4) {
        notes.push({ voice: 'viol', at, midi: step(D3, degree + 1), lasts: .16, force: .5 })
        at += .2
      }
      notes.push({ voice: 'viol', at, midi: step(D3, degree), lasts, force: .65 })
      at += lasts
    })
    if (random() < .6) notes.push({ voice: 'choir', at: at - 4.5, midi: D3 - 5, lasts: 4, force: .3 })
    return { length: at + 2.5 + random() * 3, notes }
  },

  fight(random) {
    const beat = .6
    const notes = []
    const beats = random() < .5 ? [0, 1.5, 2, 4, 5.5, 6] : [0, 1.5, 3, 4, 5.5, 7, 7.5]
    for (const b of beats) notes.push({ voice: 'drum', at: b * beat, midi: 33, lasts: .5, force: b % 4 ? .5 : .85 })
    const turn = random() < .5 ? [0, 0, 1, 0, 0, 2, 1, 0] : [0, 0, 0, 1, 0, 0, -1, 1]
    for (let i = 0; i < 16; i++) notes.push({ voice: 'string', at: i * beat / 2, midi: step(D2, turn[i % 8]), lasts: .28, force: i % 4 ? .4 : .65 })
    if (random() < .7) {
      const top = [0, 1, 2, 4][Math.floor(random() * 4)]
      notes.push({ voice: 'choir', at: 0, midi: step(D3, top), lasts: 2.3, force: .5 }, { voice: 'choir', at: 4 * beat, midi: step(D3, top - 1), lasts: 2.3, force: .5 })
    }
    return { length: 8 * beat, notes }
  },

  // A gallop, and a horn that calls. An ordinary fight has neither.
  boss(random) {
    const beat = .6
    const third = beat / 3
    const notes = [{ voice: 'bell', at: 0, midi: D3 - 5, lasts: 6, force: .55 }]
    const roots = random() < .5 ? [0, 0, -2, -4] : [0, 3, 1, 0]
    for (let b = 0; b < 16; b++) {
      const root = D2 + roots[Math.floor(b / 4)]
      for (const [t, force] of [[0, .75], [2, .5]]) notes.push({ voice: 'string', at: b * beat + t * third, midi: root + (b % 4 === 3 && t ? 1 : 0), lasts: .2, force })
      notes.push({ voice: 'drum', at: b * beat, midi: b % 2 ? 36 : 29, lasts: .45, force: b % 4 ? .5 : .95 })
      if (b % 2) notes.push({ voice: 'drum', at: b * beat + 2 * third, midi: 36, lasts: .25, force: .4 })
    }
    // Up to the fifth and the octave, and down again.
    const calls = [[[0, 0], [2 / 3, 0], [1, 7], [3, 5], [4, 7], [6, 12]], [[0, 12], [1, 10], [2, 8], [3, 7], [4, 3], [5, 1], [6, 0]]]
    const [ask, reply] = random() < .5 ? calls : [calls[0], calls[0]]
    for (const [start, call] of [[0, ask], [8, reply]]) {
      call.forEach(([b, semitone], i) => notes.push({ voice: 'horn', at: (start + b) * beat, midi: D3 + semitone, lasts: ((call[i + 1]?.[0] ?? 7.6) - b) * beat * .9, force: .7 }))
    }
    if (random() < .6) [0, 8].forEach((b) => notes.push({ voice: 'choir', at: b * beat, midi: D4 + (b ? 1 : 0), lasts: 3.6, force: .4 }))
    return { length: 16 * beat, notes }
  },

  // Malaquías curses: a mass for the dead. Monks sing low over a heart that beats, and others answer from the dark.
  curse(random) {
    const beat = .95
    const notes = [0, 8].map((b) => ({ voice: 'bell', at: b * beat, midi: D3 - 12, lasts: 9, force: .55 }))
    for (let b = 0; b < 16; b += 2) notes.push({ voice: 'drum', at: b * beat, midi: 29, lasts: .6, force: .65 }, { voice: 'drum', at: b * beat + .28, midi: 27, lasts: .5, force: .35 })
    MOTIF.forEach((semitone, i) => {
      const at = i * 2 * beat
      const lasts = 2 * beat * .95
      const vowel = 'oaou'[i % 4]
      notes.push({ voice: 'monks', lead: true, at, midi: D3 + semitone, lasts, force: .95, vowel }, { voice: 'monks', at, midi: D2 + semitone, lasts, force: .95, vowel })
    })
    // High voices enter one by one on notes that rub, and slip down together.
    const cluster = random() < .5 ? [0, 1, 6] : [1, 6, 7]
    const from = random() < .5 ? 4 : 2
    for (const b of [from, from + 8]) cluster.forEach((semitone, i) => notes.push({ voice: 'wail', at: (b + i * .5) * beat, midi: D4 + semitone, slide: -1, lasts: (4 - i * .5) * beat, force: .4 }))
    // Somebody whispers behind you when the choir breathes.
    for (const b of [1, 5.5, 9, 13.5]) {
      const syllables = 3 + Math.floor(random() * 4)
      for (let i = 0; i < syllables; i++) notes.push({ voice: 'whisper', at: b * beat + i * (.15 + random() * .03), midi: 80 + Math.floor(random() * 9), lasts: .11, force: .35 + random() * .25 })
    }
    return { length: 16 * beat, notes }
  },

  // Then he poisons: the mass goes mad. The same melody at more than twice the speed, recited on a step of seven that limps.
  venom(random) {
    const half = .19
    const bar = 7 * half
    const notes = [0, 4].map((i) => ({ voice: 'bell', at: i * bar, midi: D3 - 5, lasts: 5, force: .45 }))
    const crawl = random() < .5 ? [0, 0, 1, 0, 6, 0, 1] : [0, 1, 0, 0, 5, 6, 1]
    for (let i = 0; i < 2 * MOTIF.length; i++) {
      const semitone = MOTIF[i % MOTIF.length]
      const again = i >= MOTIF.length
      const at = (Math.floor(i / 2) * 7 + (i % 2) * 4) * half
      const lasts = (i % 2 ? 3 : 4) * half
      const vowel = 'aoau'[i % 4]
      notes.push({ voice: 'monks', lead: true, at, midi: D3 + semitone, lasts: lasts * .85, force: .7, vowel })
      // Below, the others spit every syllable.
      for (let j = 0; j < (i % 2 ? 3 : 4); j++) notes.push({ voice: 'monks', at: at + j * half, midi: D2 + semitone, lasts: half * .5, force: j ? .55 : .85, vowel: 'oa'[j % 2] })
      if (again) notes.push({ voice: 'monks', at, midi: D3 + 6 + semitone, lasts: lasts * .85, force: .45, vowel })
    }
    for (let i = 0; i < MOTIF.length; i++) {
      const at = i * bar
      crawl.forEach((turn, j) => notes.push({ voice: 'string', at: at + j * half, midi: D2 + turn, lasts: .16, force: [0, 2, 4].includes(j) ? .4 : .22 }))
      for (const [j, force] of [[0, .75], [2, .4], [4, .6]]) notes.push({ voice: 'drum', at: at + j * half, midi: j ? 34 : 29, lasts: .35, force })
      for (const j of random() < .5 ? [3, 5, 6] : [1, 5]) notes.push({ voice: 'bone', at: at + j * half, midi: 76 + (j % 3) * 4, lasts: .07, force: .22 })
      if (i % 2) for (let j = 0; j < 7; j++) notes.push({ voice: 'whisper', at: at + j * half, midi: 80 + Math.floor(random() * 9), lasts: .1, force: .3 + random() * .25 })
    }
    // The high voices climb until they scream.
    const top = random() < .5 ? [0, 1, 6] : [0, 6, 7]
    for (const i of [2, 6]) top.forEach((semitone, k) => notes.push({ voice: 'wail', at: (i + k * .2) * bar, midi: D4 + semitone, slide: i === 6 ? 6 : 1, lasts: (1.9 - k * .2) * bar, force: .45 }))
    return { length: MOTIF.length * bar, notes }
  },

  // The only major chords of the game.
  won(random) {
    const chords = [[0, 7, 12, 16], [-2, 5, 10, 14], [-7, 5, 9, 12], [0, 7, 12, 16]]
    const notes = chords.flatMap((chord, i) => chord.map((semitone) => ({ voice: 'organ', at: i * 3, midi: D3 + semitone, lasts: i === 3 ? 6 : 3.1, force: .4 })))
    for (const [i, semitone] of [12, 16, 19, 24].entries()) notes.push({ voice: 'bell', at: 9 + i * .7, midi: D3 + semitone, lasts: 6, force: .3 })
    notes.push({ voice: 'choir', at: 9, midi: D4 + (random() < .5 ? 4 : 7), lasts: 6, force: .4 })
    return { length: 20, notes }
  },

  lost(random) {
    const notes = [0, 8].map((at) => ({ voice: 'bell', at, midi: D3 - 12, lasts: 9, force: .6 }))
    const line = random() < .5 ? [4, 3, 1, 0] : [2, 1, -1, 0]
    line.forEach((degree, i) => notes.push({ voice: 'choir', at: 2 + i * 2.2, midi: step(D3, degree), lasts: i === 3 ? 5 : 2.4, force: .45 }))
    return { length: 20, notes }
  },
}

/** The next few seconds of a piece, as `pieceOf` names it: its length and its notes in order, in seconds. */
export function phrase(piece, random = Math.random) {
  const { length, notes } = WRITERS[piece](random)
  return { length, notes: notes.sort((a, b) => a.at - b.at) }
}
