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

export function loadGame() {
  try {
    const { seed, commands } = JSON.parse(localStorage.getItem(KEY))
    const valid = Number.isSafeInteger(seed) && Array.isArray(commands) && commands.every((c) => typeof c === 'string')
    return valid ? { seed, commands } : null
  } catch {
    return null
  }
}

export function saveGame(gameLog) {
  try { localStorage.setItem(KEY, JSON.stringify(gameLog)) } catch { /* private mode or full storage: play on */ }
}
