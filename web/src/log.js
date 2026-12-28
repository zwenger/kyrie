// Structured in-memory log. Readable from the console or an automated browser as `kyrie.log()`.
const LIMIT = 2000
const entries = []

export function log(event, data = {}) {
  entries.push({ at: Math.round(performance.now()), event, ...data })
  if (entries.length > LIMIT) entries.shift()
}

export const readLog = () => entries.slice()

addEventListener('error', (e) => log('error', { message: e.message, source: `${e.filename}:${e.lineno}` }))
addEventListener('unhandledrejection', (e) => log('error', { message: String(e.reason) }))
