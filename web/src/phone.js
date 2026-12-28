import { inviteFromHash, openPhone } from './link.js'
import { log, onLog, readLog } from './log.js'
import { renderDie } from './die.js'
import { startTelemetry } from './telemetry.js'

startTelemetry({ device: 'phone', onLog })

const $ = (id) => document.getElementById(id)
const status = (text) => { $('status').textContent = text }
const invite = inviteFromHash(location.hash)

if (!invite) {
  status('Scan the code on the big screen to join.')
} else {
  const link = openPhone({
    invite,
    log,
    onState: ({ seat, state }) => {
      $('seat').textContent = `Penitent ${seat + 1}`
      renderDie($('die'), state.rolls.at(-1))
    },
    onStatus: (value) => {
      $('roll').disabled = value !== 'connected'
      status(value === 'connected' ? 'Connected' : 'The table is gone. Waiting for it…')
    },
  })
  $('roll').addEventListener('click', () => link.send('roll'))
}

globalThis.kyrie = { log: readLog }
