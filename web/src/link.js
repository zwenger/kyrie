// Pairs a table with up to two phones over WebRTC. Nothing here knows the rules.
import { joinRoom } from 'trystero'

const APP_ID = 'kyrie-liturgy-of-dice-9d41c7'
const SEATS = 2

const randomHex = (bytes) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, '0')).join('')

export const newInvite = () => ({ room: randomHex(8), secret: randomHex(16) })
export const inviteToHash = ({ room, secret }) => `#${room}.${secret}`
export function inviteFromHash(hash) {
  const match = /^#([0-9a-f]{16})\.([0-9a-f]{32})$/.exec(hash)
  return match && { room: match[1], secret: match[2] }
}

const join = ({ room, secret }, log) => {
  const joined = joinRoom({ appId: APP_ID, password: secret, maxUsers: SEATS + 1 }, room)
  joined.onError((error) => log('link.error', { code: error.code, message: error.message }))
  return joined
}

/**
 * `seats` are the known phones, by user id. `mayPlay(command, seat, online)` decides whose turn it is.
 * `chronicle()` gives what the phones show in their tab. Call the returned `tell` when it changes.
 */
export function openTable({ invite, seats = [], session, mayPlay, chronicle, onSeats, onHold, log }) {
  const room = join(invite, log)
  const command = room.makeAction('command')
  const state = room.makeAction('state')
  const hold = room.makeAction('hold')
  const story = room.makeAction('story')
  const online = new Set()

  const tellTo = (target) => story.send(chronicle(), { target }).catch((error) => log('link.error', { message: String(error) }))
  // A long chronicle is worked out in many small parts, and the phones only need the last one.
  let telling
  const tell = () => {
    clearTimeout(telling)
    telling = setTimeout(() => { for (const userId of online) tellTo(userId) }, 100)
  }

  const sendTo = (userId) => {
    const seat = seats.indexOf(userId)
    return state.send({ seat, phones: online.size, turn: mayPlay('', seat, online.size), ...session.moment }, { target: userId })
      .catch((error) => log('link.error', { message: String(error) }))
  }
  const sendAll = () => { for (const userId of online) sendTo(userId) }
  // Who may act depends on how many phones are here, so everyone hears about it.
  const report = () => {
    onSeats(seats.slice(), seats.map((userId) => online.has(userId)))
    sendAll()
  }

  room.onUserJoin(({ userId }) => {
    if (!seats.includes(userId)) {
      const free = seats.length < SEATS ? seats.length : seats.findIndex((id) => !online.has(id))
      if (free === -1) return log('seat.refused', {})
      seats[free] = userId
    }
    online.add(userId)
    log('seat.joined', { seat: seats.indexOf(userId) })
    report()
    tellTo(userId)
  })
  room.onUserLeave(({ userId }) => {
    if (!online.delete(userId)) return
    log('seat.left', { seat: seats.indexOf(userId) })
    report()
  })
  command.onMessage((name, { userId }) => {
    if (!online.has(userId)) return
    const seat = seats.indexOf(userId)
    if (mayPlay(name, seat, online.size)) session.play(name, `phone-${seat + 1}`)
    else log('command.rejected', { from: `phone-${seat + 1}`, command: String(name).slice(0, 64), reason: 'not your turn' })
  })
  // Only for show: the big screen moves the dice that a phone holds.
  hold.onMessage((held, { userId }) => {
    if (online.has(userId) && mayPlay('', seats.indexOf(userId), online.size)) onHold(held === true)
  })
  session.onChange(sendAll)
  return { tell }
}

export function openPhone({ invite, onState, onStory, onStatus, log }) {
  const room = join(invite, log)
  const command = room.makeAction('command')
  const state = room.makeAction('state')
  const hold = room.makeAction('hold')
  const story = room.makeAction('story')
  let table = null

  // The table is the only one that sends state, so the first sender is the table.
  state.onMessage((message, { userId }) => {
    table ??= userId
    if (userId !== table) return
    log('state.received', message)
    onStatus('connected')
    onState(message)
  })
  story.onMessage((message, { userId }) => {
    table ??= userId
    if (userId === table) onStory(message)
  })
  room.onUserLeave(({ userId }) => { if (userId === table) onStatus('disconnected') })

  return {
    hold(held) {
      if (table) hold.send(held, { target: table }).catch((error) => log('link.error', { message: String(error) }))
    },
    send(name) {
      if (!table) return
      log('command.sent', { command: name })
      command.send(name, { target: table }).catch((error) => log('link.error', { message: String(error) }))
    },
  }
}
