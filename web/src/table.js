import QRCode from 'qrcode'
import { loadEngine } from './engine.js'
import { createSession } from './session.js'
import { log, onLog, readLog } from './log.js'
import { renderDie } from './die.js'
import { startTelemetry } from './telemetry.js'

const $ = (id) => document.getElementById(id)
const requestedSeed = new URLSearchParams(location.search).get('seed')
// Seeds stay below 2^53 so JSON keeps them exact.
const seed = /^\d{1,15}$/.test(requestedSeed ?? '')
  ? Number(requestedSeed)
  : crypto.getRandomValues(new Uint32Array(1))[0]

let session = null
startTelemetry({ device: 'table', onLog, game: () => session?.gameLog })

const replay = await loadEngine(fetch('kyrie.wasm'))
session = createSession({ replay, seed, log })

const render = (state) => {
  renderDie($('die'), state.rolls.at(-1))
  $('history').textContent = state.rolls.slice(-12).join(' · ')
}
session.onChange(render)
render(session.state)

$('roll').addEventListener('click', () => session.play('roll', 'table'))
$('roll').disabled = false

$('connect').addEventListener('click', async () => {
  $('connect').disabled = true
  const { openTable, newInvite, inviteToHash } = await import('./link.js')
  const invite = newInvite()
  const url = new URL('phone.html', location.href)
  url.search = ''
  url.hash = inviteToHash(invite)
  openTable({
    invite,
    session,
    log,
    onSeats: (seats) => {
      $('seats').textContent = seats.map((on, i) => `Penitent ${i + 1}: ${on ? 'present' : 'absent'}`).join(' — ')
    },
  })
  await QRCode.toCanvas($('qr'), url.href, { width: 220, margin: 2 })
  $('invite').href = url.href
  $('pairing').hidden = false
})

globalThis.kyrie = { log: readLog, state: () => session.state, gameLog: () => session.gameLog, play: (c) => session.play(c, 'agent') }
log('table.ready', { seed })
document.body.dataset.ready = 'true'
