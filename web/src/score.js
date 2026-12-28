// What the music says. Every phrase is new, so it never loops: a mode, a few habits and some luck.
// The luck is not the luck of the game, which must stay repeatable.

export const MOODS = ['calm', 'fight', 'boss', 'won', 'lost']

export function moodOf({ phase, foe, boss }) {
  if (phase === 'Won') return 'won'
  if (phase === 'Lost') return 'lost'
  if (phase !== 'Fight') return 'calm'
  return foe === boss ? 'boss' : 'fight'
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

  boss(random) {
    const beat = .5
    const notes = [{ voice: 'bell', at: 0, midi: D3 - 5, lasts: 6, force: .6 }]
    for (let b = 0; b < 16; b++) {
      notes.push({ voice: 'drum', at: b * beat, midi: 31, lasts: .5, force: b % 4 ? .45 : .95 })
      if (b % 4 === 3) notes.push({ voice: 'drum', at: (b + .5) * beat, midi: 36, lasts: .3, force: .55 })
    }
    // The tritone, D to A flat, that the other moods avoid.
    const turn = random() < .5 ? [0, 0, 6, 0, 1, 0, 6, 5] : [0, 1, 0, 6, 0, 1, 3, 1]
    for (let i = 0; i < 32; i++) notes.push({ voice: 'string', at: i * beat / 2, midi: D2 + turn[i % 8], lasts: .24, force: i % 4 ? .45 : .7 })
    const top = random() < .5 ? [0, 1, 6, 5] : [7, 6, 1, 0]
    top.forEach((semitone, i) => {
      notes.push({ voice: 'choir', at: i * 4 * beat, midi: D3 + semitone, lasts: 1.9, force: .6 }, { voice: 'organ', at: i * 4 * beat, midi: D3 + semitone - 12, lasts: 1.8, force: .5 })
      if (i % 2) notes.push({ voice: 'choir', at: i * 4 * beat, midi: D4 + semitone, lasts: 1.9, force: .35 })
    })
    return { length: 16 * beat, notes }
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

/** The next few seconds of a mood: its length and its notes in order, in seconds. */
export function phrase(mood, random = Math.random) {
  const { length, notes } = WRITERS[mood](random)
  return { length, notes: notes.sort((a, b) => a.at - b.at) }
}
