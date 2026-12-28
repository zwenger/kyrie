import { loadAssets } from './assets.js'
import { el } from './dom.js'
import { createRoller, throwByShaking } from './dice.js'
import { setUpGuide } from './guide.js'
import { inviteFromHash, openPhone } from './link.js'
import { log, onLog, readLog } from './log.js'
import { startTelemetry } from './telemetry.js'
import { heroPanel } from './status.js'
import { actionPanel, chronicleList, rollingPanel, waitingPanel } from './view.js'

startTelemetry({ device: 'phone', onLog })

const $ = (id) => document.getElementById(id)
const status = (text) => { $('status').textContent = text }
const invite = inviteFromHash(location.hash)
let current = null
let story = null
setUpGuide($('help'), () => current?.state.phase)

const TABS = ['play', 'chronicle']
function open(id) {
  for (const other of TABS) {
    const [tab, panel] = [$(`${other}-tab`), $(other)]
    tab.ariaSelected = String(other === id)
    tab.tabIndex = other === id ? 0 : -1
    // Inert, so that a shake does not throw dice that cannot be seen.
    panel.hidden = panel.inert = other !== id
  }
  showTurn()
  scrollTo(0, 0)
}
/** Reading the chronicle, a player still learns that the other one is done. */
function showTurn() {
  const calls = $('play').hidden && current?.phones === 2 && current.turn && current.state.actions.length > 0
  $('play-tab').textContent = calls ? 'Partida: tu turno' : 'Partida'
}
for (const id of TABS) {
  $(`${id}-tab`).addEventListener('click', () => open(id))
  $(`${id}-tab`).addEventListener('keydown', ({ key }) => {
    if (!['ArrowLeft', 'ArrowRight'].includes(key)) return
    const other = TABS.find((name) => name !== id)
    open(other)
    $(`${other}-tab`).focus()
  })
}
function drawStory() {
  if (!current || !story) return
  const { lines, fresh } = story
  $('chronicle').replaceChildren(...(lines.length
    ? chronicleList(lines, fresh ? lines.slice(-fresh) : [], current.state)
    : [el('p', { className: 'quiet-text' }, 'Todavía no ha pasado nada.')]))
}

if (!invite) {
  status('Escanea el código de la pantalla grande para unirte.')
} else {
  await loadAssets(log)
  const render = () => {
    if (!current || roller.rolling) return
    $('hero').inert = !connected
    const { state, seat, turn, phones } = current
    const send = (command) => link.send(command)
    // A phone on its own controls both heroes.
    const mine = state.heroes.length === 2 && phones === 2 ? seat : state.active
    $('hero').replaceChildren(...heroPanel(state, mine, turn ? { play: send, refresh: render } : {}))
    $('actions').replaceChildren(...(turn || !state.actions.length ? actionPanel(state, send, render, { phones, onHold: (held) => link.hold(held) }) : waitingPanel(state, send)))
    showTurn()
  }
  let connected = false
  const roller = createRoller({
    draw: render,
    stage: (before, dice) => {
      $('hero').inert = true
      $('actions').replaceChildren(...rollingPanel(before, dice))
    },
  })
  const link = openPhone({
    invite,
    log,
    onState: (message) => {
      $('seat').textContent = `Penitente ${message.seat + 1}`
      current = message
      roller.follow(message)
    },
    onStory: (message) => {
      story = message
      drawStory()
    },
    onStatus: (value) => {
      connected = value === 'connected'
      document.body.dataset.connected = connected
      $('actions').inert = !connected
      $('hero').inert = !connected || roller.rolling
      status(connected ? 'Conectado' : 'Se perdió la mesa. Esperando que vuelva…')
    },
  })
}

throwByShaking()
globalThis.kyrie = { log: readLog }
