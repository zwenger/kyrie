import QRCode from 'qrcode'
import { altar, bossesFought, isVictory } from './altar.js'
import { imageOf, loadAssets } from './assets.js'
import { talePage } from './campaign.js'
import { createChronicle } from './chronicle.js'
import { playDeath, prepareDeath } from './death.js'
import { createRoller, mirrorHold, onDice, throwByShaking } from './dice.js'
import { arrival } from './effects.js'
import { loadEngine } from './engine.js'
import { keepFitting } from './fit.js'
import { setUpGuide } from './guide.js'
import { createSession } from './session.js'
import { createSound, setUpSound } from './sound.js'
import { loadCampaign, loadGame, loadPairing, saveCampaign, saveGame, savePairing } from './save.js'
import { log, onLog, readLog } from './log.js'
import { startTelemetry } from './telemetry.js'
import { actionPanel, board, cardsAtHand, chronicleList, el, newsList, rollingPanel } from './view.js'
import { isShared, encodeGame, linkTo, readGame } from './share.js'
import { LESSON, coach } from './tutorial.js'
import { describe, isOpen, OPENS, withoutFalls } from './words.js'
import { party, track } from './status.js'

const $ = (id) => document.getElementById(id)
// Seeds stay below 2^53 so JSON keeps them exact.
const newSeed = () => crypto.getRandomValues(new Uint32Array(1))[0]
const requestedSeed = new URLSearchParams(location.search).get('seed')
// A seed in the address starts a fresh game and leaves the saved one alone.
const fixedSeed = /^\d{1,15}$/.test(requestedSeed ?? '') ? Number(requestedSeed) : null

// A shared game arrives in the address. It leaves at once, so a reload does not open it again.
const arrived = isShared(location.hash) ? location.hash : null
const cleanAddress = () => history.replaceState(null, '', location.pathname + location.search)
if (arrived) cleanAddress()

let session = null
startTelemetry({ device: 'table', onLog, game: () => session?.gameLog })

const [{ replay, reference }] = await Promise.all([loadEngine(fetch('kyrie.wasm')), loadAssets(log)])
session = createSession({ replay, seed: fixedSeed ?? newSeed(), newSeed, saved: fixedSeed === null ? loadGame() : null, ...(fixedSeed === null ? { kept: loadCampaign(), keep: saveCampaign } : {}), log })
const floors = [1, 2, 3, 4].map(reference)
const towerFloors = withoutFalls(floors)
const play = (command) => session.play(command, 'table')
const fit = keepFitting(document.querySelector('.side'))
const sound = createSound({ log })
onDice((what, force) => sound.effect(`die.${what}`, { force }))
const kinds = Object.fromEntries(floors[0].rooms.map(({ id, kind }) => [id, kind]))
// The last moment on the screen. Another game or a reload is not a move.
let shown = null
let leaving = null
/** A few words over the table, which take nothing from the player. The panel of the enemy repeats them for who does not see them. */
function announce(words) {
  clearTimeout(leaving)
  $('omen').textContent = words
  $('omen').hidden = !words
  if (words) leaving = setTimeout(announce, 4500, '')
}
// Who asks for less movement goes straight to the altarpiece.
const calm = matchMedia('(prefers-reduced-motion: reduce)')
let stopDeath = null
function die(state) {
  stopDeath = playDeath({ heroes: state.heroes.length, done: () => { stopDeath = null; showAltar(true); sound.follow(session.state) } })
  sound.follow(state, true)
}
/** The wall lights up once for each victory, and again after the death of the boss. */
let lit = null
function showAltar(again = false) {
  const { state, gameLog } = session
  const now = isVictory(state) ? JSON.stringify(gameLog) : null
  document.body.toggleAttribute('data-victory', now !== null)
  if (now === lit && !again) return
  lit = now
  document.getElementById('altar')?.remove()
  if (now) document.body.append(altar(state, bossesFought(gameLog, replay)))
}
function noticeMoves() {
  const { moment } = session
  if (moment.step !== shown?.step || moment.game !== shown.game) announce('')
  // His second drawing is ready before it is needed.
  if (moment.state.boss === 'og_remains' && moment.state.phase !== 'Won') {
    new Image().src = imageOf('og_remains_open') ?? ''
    if (!calm.matches) prepareDeath().catch(() => {})
  }
  if (shown?.game === moment.game && moment.step > shown.step) {
    if (isVictory(moment.state) && !isVictory(shown.state) && !calm.matches) die(moment.state)
    arrival(shown.state, moment.state, kinds).forEach((name, i) => sound.effect(name, { later: i * 1.1 }))
    if (isOpen(moment.state) && !isOpen(shown.state)) announce(`${OPENS}.`)
  }
  shown = moment
}
const restart = () => session.restart(newSeed())
// The game of the player waits here during the tutorial.
let mine = null
const inProgress = ({ phase }) => !['Setup', 'Won', 'Lost'].includes(phase)
function learn() {
  if (session.step === null) mine = { gameLog: session.gameLog, playing: inProgress(session.state) }
  session.teach(LESSON)
}
const leaveLesson = () => session.load(mine.gameLog)
let confirming = false
let phones = 0

function render() {
  // The end of the throw paints the page.
  if (roller.rolling) return
  const { state } = session
  $('board').inert = $('hero').inert = false
  const over = !state.actions.length && ['Won', 'Lost', 'Tale'].includes(state.phase)
  document.body.dataset.phase = state.phase
  if (!isVictory(state)) stopDeath?.()
  showAltar()
  sound.follow(state, stopDeath !== null)
  $('place').replaceChildren(...track(state))
  const cards = state.tower ? towerFloors : floors
  $('board').replaceChildren(...board(state, play, cards))
  $('cards').replaceChildren(...cardsAtHand(state, cards[state.floor - 1]))
  const remote = phones === 2
  $('hero').replaceChildren(...party(state, remote ? {} : { play, refresh: render }))
  const button = (text, onclick, className = '') => el('button', { type: 'button', onclick, className }, text)
  const { step } = session
  const taught = step !== null && !state.actions.length
  $('lesson').replaceChildren(...(step === null ? [] : [coach(step, mine.playing
    ? [button('Volver a mi partida', leaveLesson)]
    : [button('Seguir esta partida', session.keep), button('Nueva partida', restart, 'quiet')])]))
  $('actions').replaceChildren(...(state.phase === 'Tale' ? talePage(state, play, over ? [button('Volver al principio', restart)] : []) : [
    ...(taught ? [] : actionPanel(state, play, render, { phones, remote, after: [...(over ? [button('Descender de nuevo', restart)] : []), ...(isVictory(state) ? [button('Crónica', () => $('story').showModal(), 'quiet')] : [])] })),
    state.phase === 'Setup' && state.heroes.length < 2 && el('p', { className: 'first-time' }, '¿Es tu primera vez? ', Object.assign(button('Jugar el tutorial', learn, 'quiet'), { id: 'learn' })),
  ]).filter(Boolean))
  confirming = false
  $('restart').textContent = step !== null ? 'Salir del tutorial' : state.campaign ? 'Salir de la campaña' : 'Nueva partida'
  $('save').textContent = state.phase === 'Setup' ? 'Abrir partida' : 'Guardar o compartir'
  $('save').hidden = step !== null
  $('restart').hidden = state.phase === 'Setup' || over || taught
  fit()
}
// Set once the phones can connect. They have the whole chronicle, because they can scroll.
let tellPhones = () => {}
const chronicle = createChronicle({
  replay,
  onChange: () => {
    const { lines, latest } = chronicle
    $('news').hidden = latest.length === 0
    $('latest').replaceChildren(...newsList(latest))
    $('chronicle').replaceChildren(...chronicleList(lines, latest, session.state))
    $('chronicle').scrollTop = 0
    fit()
    tellPhones()
  },
})
const roller = createRoller({
  draw: () => {
    render()
    chronicle.follow(session.gameLog, session.state)
    noticeMoves()
  },
  stage: (before, dice) => {
    $('board').inert = $('hero').inert = true
    $('actions').replaceChildren(...rollingPanel(before, dice))
  },
})
$('tell').addEventListener('click', () => $('story').showModal())
const follow = () => roller.follow(session.moment)
session.onChange(() => {
  if (fixedSeed === null && session.step === null) saveGame(session.gameLog)
  follow()
})
follow()
throwByShaking()

setUpSound({ opener: $('music'), dialog: $('sound'), volume: $('volume'), effects: $('effects'), mute: $('mute'), themes: $('themes') }, sound)
setUpGuide($('help'), () => session.state.phase, learn)

$('restart').addEventListener('click', () => {
  if (session.step !== null) return leaveLesson()
  if (confirming) return restart()
  confirming = true
  $('restart').textContent = session.state.campaign ? '¿Salir? Queda guardada' : '¿Abandonar esta partida?'
})

// Saving and sharing. The link is ready before the click, because some browsers only copy during one.
let link = ''
const notice = (text) => { $('sharing-status').textContent = text }
async function openSharing() {
  const { gameLog, state } = session
  const started = state.phase !== 'Setup'
  $('sharing-title').textContent = started ? 'Guardar o compartir' : 'Abrir partida'
  $('moment').hidden = !started
  notice('')
  $('sharing').showModal()
  if (!started) return
  $('copy').disabled = $('send').disabled = true
  $('moment-text').textContent = describe(state)
  $('send').hidden = !navigator.share
  URL.revokeObjectURL($('download').href)
  $('download').href = URL.createObjectURL(new Blob([JSON.stringify({ game: 'kyrie', ...gameLog })], { type: 'application/json' }))
  $('download').download = `kyrie-piso-${state.floor}-zona-${state.area}.json`
  link = linkTo(await encodeGame(gameLog))
  $('copy').disabled = $('send').disabled = false
  await QRCode.toCanvas($('moment-qr'), link, { width: 260, margin: 2, errorCorrectionLevel: 'L' })
    .then(() => { $('moment-qr').hidden = false }, () => { $('moment-qr').hidden = true })
}
$('save').addEventListener('click', openSharing)
$('copy').addEventListener('click', () => navigator.clipboard.writeText(link).then(() => notice('Enlace copiado.'), () => {
  notice('Tu navegador no deja copiar. Este es el enlace: ')
  $('sharing-status').append(el('a', { href: link }, 'partida'))
}))
$('send').addEventListener('click', () => navigator.share({ title: 'Kyrie', text: describe(session.state), url: link }).catch(() => {}))

/** Opens a game from a link or a file. If one is being played here, the player decides. */
async function receive(text) {
  const game = await readGame(text)
  const theirs = game && session.preview(game)
  if (!theirs) {
    log('save.rejected', { reason: 'unreadable' })
    if (!$('sharing').open) openSharing()
    notice('No se pudo abrir esa partida. Puede estar incompleta o ser de otra versión.')
    return
  }
  $('sharing').close()
  // The question is about the game of the player, not about the lesson.
  if (session.step !== null) leaveLesson()
  const current = session.state
  const same = JSON.stringify(game) === JSON.stringify(session.gameLog)
  // Opening a normal game takes nothing from a campaign, which has its own place. Another campaign takes that place.
  const lost = [!same && current.actions.length > 0 && current.phase !== 'Setup' && !current.campaign && current, theirs.campaign && !same && session.campaign].filter(Boolean)
  if (!lost.length) return session.load(game)
  $('received-text').textContent = describe(theirs)
  $('received-mine').textContent = `La tuya: ${lost.map(describe).join(' ')}`
  $('take').onclick = () => { $('received').close(); session.load(game) }
  $('keep').onclick = () => $('received').close()
  $('received').showModal()
}
$('open-file').addEventListener('change', async ({ target }) => {
  const [file] = target.files
  target.value = ''
  if (file) receive(file.size < 1e6 ? await file.text() : '')
})
addEventListener('hashchange', () => {
  const { hash } = location
  if (!isShared(hash)) return
  cleanAddress()
  receive(hash)
})
if (arrived) receive(arrived)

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
    ;({ tell: tellPhones } = openTable({
      invite,
      seats,
      session,
      mayPlay,
      chronicle: () => ({ lines: chronicle.lines, fresh: chronicle.latest.length }),
      onHold: mirrorHold,
      log,
      onSeats: (known, present) => {
        savePairing({ invite, seats: known })
        const online = present.filter(Boolean).length
        const changed = online !== phones
        phones = online
        $('seats').textContent = present.map((on, i) => `Penitente ${i + 1}: ${on ? 'presente' : 'ausente'}`).join(', ')
        if (changed) render()
      },
    }))
    await QRCode.toCanvas($('qr'), url.href, { width: 260, margin: 2 })
    $('invite').href = url.href
  })()
}
$('connect').addEventListener('click', () => {
  $('pairing').showModal()
  openPairing()
})
if (loadPairing()) openPairing()

globalThis.kyrie = { log: readLog, state: () => session.state, gameLog: () => session.gameLog, sound: () => sound.now, play: (c) => session.play(c, 'agent') }
log('table.ready', { seed: session.gameLog.seed })
document.body.dataset.ready = 'true'
