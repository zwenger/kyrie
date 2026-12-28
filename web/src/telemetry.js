// Anonymous usage and error reports. No cookies, storage, accounts, autocapture or recordings.
import posthog from 'posthog-js/dist/module.no-external'

// A project token is public by design: it can only send events.
const TOKEN = 'phc_CSKz4N5eCgvyGWNd48zWrG6bFnyZYfgiDXTSbMvfKHxA'
const HOST = 'https://eu.i.posthog.com'
const MAX_ERRORS = 10
const MAX_REPLAY_LENGTH = 20000

// An invite lets anyone join the game and a shared game belongs to whoever sent it, so neither leaves the page.
const INVITE = /#(?:[0-9a-f]{16}\.[0-9a-f]{32}|partida=[\w-]*)/g
function withoutInvites(value) {
  if (typeof value === 'string') return value.replace(INVITE, '')
  if (Array.isArray(value)) return value.map(withoutInvites)
  if (value && Object.getPrototypeOf(value) === Object.prototype) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, withoutInvites(item)]))
  }
  return value
}

/** `game` returns the current game log on the table. Phones do not have one. */
export function startTelemetry({ device, onLog, game }) {
  const local = ['localhost', '127.0.0.1'].includes(location.hostname)
  if (local && !new URLSearchParams(location.search).has('telemetry')) return
  const test = local || navigator.webdriver

  posthog.init(TOKEN, {
    api_host: HOST,
    cookieless_mode: 'always',
    person_profiles: 'never',
    autocapture: false,
    capture_pageview: false,
    capture_pageleave: false,
    capture_exceptions: false,
    capture_performance: false,
    disable_session_recording: true,
    disable_surveys: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    disable_compression: true,
    // Automated browsers are filtered out by default. Ours are labelled as tests instead.
    opt_out_useragent_filter: test,
    before_send: (event) => event && { ...event, properties: withoutInvites(event.properties) },
  })

  const phones = new Set()
  let startedAt = null
  let commands = 0
  let errors = 0
  const common = () => ({ environment: test ? 'test' : 'live', device, phones: phones.size, $geoip_disable: true })
  const send = (event, data, options) => posthog.capture(event, { ...common(), ...data }, options)

  onLog((entry) => {
    if (entry.event === 'command.accepted') {
      commands += 1
      if (startedAt === null) {
        startedAt = performance.now()
        send('game_started', {})
      }
    } else if (entry.event === 'game.finished') {
      send('game_finished', { won: entry.won, floor: entry.floor, area: entry.area, character: entry.character })
      startedAt = null
      commands = 0
    } else if (entry.event === 'game.restarted') {
      startedAt = null
      commands = 0
    } else if (entry.event === 'seat.joined' && !phones.has(entry.seat)) {
      phones.add(entry.seat)
      send('phone_connected', {})
    } else if (entry.event === 'error' || entry.event === 'link.error') {
      if (++errors > MAX_ERRORS) return
      const replay = JSON.stringify(game?.() ?? null)
      posthog.captureException(entry.error ?? new Error(entry.message), {
        ...common(),
        kind: entry.event,
        code: entry.code,
        game: replay.length <= MAX_REPLAY_LENGTH ? replay : 'too long',
      })
    }
  })

  addEventListener('pagehide', () => {
    if (startedAt === null) return
    const seconds = Math.round((performance.now() - startedAt) / 1000)
    startedAt = null
    send('game_left', { commands, seconds }, { transport: 'sendBeacon', send_instantly: true })
    commands = 0
  })
}
