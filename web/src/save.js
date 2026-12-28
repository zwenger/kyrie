// The current game, kept only in this browser so a reload does not lose it.
const KEY = 'kyrie.game'
const PAIRING = 'kyrie.pairing'

// The invite and who sits where. It lasts as long as the tab, so two tables never share an invite.
export function loadPairing() {
  try { return JSON.parse(sessionStorage.getItem(PAIRING)) } catch { return null }
}

export function savePairing(pairing) {
  try { sessionStorage.setItem(PAIRING, JSON.stringify(pairing)) } catch { /* phones will have to scan again */ }
}

/** A seed and a list of commands, or null. Whether they are legal is for the engine to say. */
export function checked(game) {
  const { seed, commands } = game ?? {}
  const valid = Number.isSafeInteger(seed) && seed >= 0 && Array.isArray(commands) && commands.length <= 5000 && commands.every((c) => typeof c === 'string' && c.length <= 64)
  return valid ? { seed, commands } : null
}

export function loadGame() {
  try {
    return checked(JSON.parse(localStorage.getItem(KEY)))
  } catch {
    return null
  }
}

export function saveGame(gameLog) {
  try { localStorage.setItem(KEY, JSON.stringify(gameLog)) } catch { /* private mode or full storage: play on */ }
}

const MUSIC = 'kyrie.music'

export function loadMusic() {
  let kept = null
  try { kept = JSON.parse(localStorage.getItem(MUSIC)) } catch { /* the usual volume */ }
  const { volume, muted } = kept ?? {}
  return { volume: Number.isInteger(volume) && volume >= 0 && volume <= 100 ? volume : 60, muted: muted === true }
}

export function saveMusic(settings) {
  try { localStorage.setItem(MUSIC, JSON.stringify(settings)) } catch { /* only for this visit, then */ }
}
