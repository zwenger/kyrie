// The current game, kept only in this browser so a reload does not lose it.
import { THEMES } from './score.js'

const KEY = 'kyrie.game'
const CAMPAIGN = 'kyrie.campaign'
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

/** The campaign has its own place, so that a normal game never takes it away. */
export function loadCampaign() {
  try { return checked(JSON.parse(localStorage.getItem(CAMPAIGN))) } catch { return null }
}

export function saveCampaign(gameLog) {
  try { gameLog ? localStorage.setItem(CAMPAIGN, JSON.stringify(gameLog)) : localStorage.removeItem(CAMPAIGN) } catch { /* as above */ }
}

const SOUND = 'kyrie.sound'
export const USUAL = { volume: 60, effects: 80, muted: false }

export function loadSound() {
  let kept = null
  try { kept = JSON.parse(localStorage.getItem(SOUND)) } catch { /* the usual volume */ }
  const level = (name) => (Number.isInteger(kept?.[name]) && kept[name] >= 0 && kept[name] <= 100 ? kept[name] : USUAL[name])
  return { volume: level('volume'), effects: level('effects'), muted: kept?.muted === true, theme: Object.hasOwn(THEMES, kept?.theme) ? kept.theme : 'calm' }
}

export function saveSound(settings) {
  try { localStorage.setItem(SOUND, JSON.stringify(settings)) } catch { /* only for this visit, then */ }
}
