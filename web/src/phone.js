import { loadAssets } from './assets.js'
import { inviteFromHash, openPhone } from './link.js'
import { log, onLog, readLog } from './log.js'
import { startTelemetry } from './telemetry.js'
import { actionPanel, heroPanel } from './view.js'

startTelemetry({ device: 'phone', onLog })

const $ = (id) => document.getElementById(id)
const status = (text) => { $('status').textContent = text }
const invite = inviteFromHash(location.hash)

if (!invite) {
  status('Scan the code on the big screen to join.')
} else {
  let current = null
  await loadAssets(log)
  const render = () => {
    if (!current) return
    $('hero').replaceChildren(...heroPanel(current))
    $('actions').replaceChildren(...actionPanel(current, (command) => link.send(command), render))
  }
  const link = openPhone({
    invite,
    log,
    onState: ({ seat, state }) => {
      $('seat').textContent = `Penitent ${seat + 1}`
      current = state
      render()
    },
    onStatus: (value) => {
      const connected = value === 'connected'
      document.body.dataset.connected = connected
      $('actions').inert = !connected
      status(connected ? 'Connected' : 'The table is gone. Waiting for it…')
    },
  })
}

globalThis.kyrie = { log: readLog }
