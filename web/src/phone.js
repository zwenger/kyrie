import { loadAssets } from './assets.js'
import { setUpGuide } from './guide.js'
import { inviteFromHash, openPhone } from './link.js'
import { log, onLog, readLog } from './log.js'
import { startTelemetry } from './telemetry.js'
import { heroPanel } from './status.js'
import { actionPanel, waitingPanel } from './view.js'

startTelemetry({ device: 'phone', onLog })

const $ = (id) => document.getElementById(id)
const status = (text) => { $('status').textContent = text }
const invite = inviteFromHash(location.hash)
let current = null
setUpGuide($('help'), () => current?.state.phase)

if (!invite) {
  status('Escanea el código de la pantalla grande para unirte.')
} else {
  await loadAssets(log)
  const render = () => {
    if (!current) return
    const { state, seat, turn, phones } = current
    const send = (command) => link.send(command)
    // A phone on its own controls both heroes.
    const mine = state.heroes.length === 2 && phones === 2 ? seat : state.active
    $('hero').replaceChildren(...heroPanel(state, mine, turn ? { play: send, refresh: render } : {}))
    $('actions').replaceChildren(...(turn || !state.actions.length ? actionPanel(state, send, render, { phones }) : waitingPanel(state, send)))
  }
  const link = openPhone({
    invite,
    log,
    onState: (message) => {
      $('seat').textContent = `Penitente ${message.seat + 1}`
      current = message
      render()
    },
    onStatus: (value) => {
      const connected = value === 'connected'
      document.body.dataset.connected = connected
      $('actions').inert = $('hero').inert = !connected
      status(connected ? 'Conectado' : 'Se perdió la mesa. Esperando que vuelva…')
    },
  })
}

globalThis.kyrie = { log: readLog }
