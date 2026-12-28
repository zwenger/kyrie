// The current game, kept only in this browser so a reload does not lose it.
const KEY = 'kyrie.game'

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
