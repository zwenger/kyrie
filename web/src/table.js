import QRCode from 'qrcode'
import { loadAssets, startMusic } from './assets.js'
import { loadEngine } from './engine.js'
import { createSession } from './session.js'
import { loadGame, loadPairing, saveGame, savePairing } from './save.js'
import { log, onLog, readLog } from './log.js'
import { startTelemetry } from './telemetry.js'
import { actionPanel, board, cardsAtHand, el } from './view.js'
import { party, track } from './status.js'

const $ = (id) => document.getElementById(id)
// Seeds stay below 2^53 so JSON keeps them exact.
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
const requestedSeed = new URLSearchParams(location.search).get('seed')
// A seed in the address starts a fresh game and leaves the saved one alone.
const fixedSeed = /^\d{1,15}$/.test(requestedSeed ?? '') ? Number(requestedSeed) : null

let session = null
startTelemetry({ device: 'table', onLog, game: () => session?.gameLog })

const [{ replay, reference }] = await Promise.all([loadEngine(fetch('kyrie.wasm')), loadAssets(log)])
session = createSession({ replay, seed: fixedSeed ?? newSeed(), saved: fixedSeed === null ? loadGame() : null, log })
const floors = [1, 2, 3, 4].map(reference)
const play = (command) => {
  startMusic()
  session.play(command, 'table')
}
const restart = () => session.restart(newSeed())
let confirming = false
let phones = 0

function render(state = session.state) {
  const over = state.phase === 'Won' || state.phase === 'Lost'
  document.body.dataset.phase = state.phase
  $('place').replaceChildren(...track(state))
  $('board').replaceChildren(...board(state, play, floors))
  $('cards').replaceChildren(...cardsAtHand(state, floors[state.floor - 1]))
  $('hero').replaceChildren(...party(state))
  $('actions').replaceChildren(...actionPanel(state, play, () => render(), { phones, remote: phones === 2, after: over ? [el('button', { type: 'button', onclick: restart }, 'Descender de nuevo')] : [] }))
  confirming = false
  $('restart').textContent = 'Nueva partida'
  $('restart').hidden = state.phase === 'Setup' || over
}
session.onChange((state) => {
  if (fixedSeed === null) saveGame(session.gameLog)
  render(state)
})
render()

$('restart').addEventListener('click', () => {
  if (confirming) return restart()
  confirming = true
  $('restart').textContent = '¿Abandonar esta partida?'
})

// With two phones each one plays its own hero. A single phone, like the mouse, plays them all.
// Potions are the exception: the hero who waits can offer one at any time.
function mayPlay(command, seat, online) {
  if (online < 2) return true
  const { phase, heroes, active } = session.state
  if (heroes.length === 2) return seat === active || String(command).startsWith('aid ')
  return phase !== 'Setup' || seat === 0
}

let opened = null
function openPairing() {
  return opened ??= (async () => {
    const { openTable, newInvite, inviteToHash } = await import('./link.js')
    // After a reload the same invite and seats are used, so phones come back alone.
    const { invite, seats } = loadPairing() ?? { invite: newInvite(), seats: [] }
    savePairing({ invite, seats })
    const url = new URL('phone.html', location.href)
    url.search = ''
    url.hash = inviteToHash(invite)
    openTable({
      invite,
      seats,
      session,
      mayPlay,
      log,
      onSeats: (known, present) => {
        savePairing({ invite, seats: known })
        const online = present.filter(Boolean).length
        const changed = online !== phones
        phones = online
        $('seats').textContent = present.map((on, i) => `Penitente ${i + 1}: ${on ? 'presente' : 'ausente'}`).join(', ')
        if (changed) render()
      },
    })
    await QRCode.toCanvas($('qr'), url.href, { width: 260, margin: 2 })
    $('invite').href = url.href
  })()
}
$('connect').addEventListener('click', () => {
  $('pairing').showModal()
  openPairing()
})
if (loadPairing()) openPairing()

globalThis.kyrie = { log: readLog, state: () => session.state, gameLog: () => session.gameLog, play: (c) => session.play(c, 'agent') }
log('table.ready', { seed: session.gameLog.seed })
document.body.dataset.ready = 'true'
