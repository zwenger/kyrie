// Structured in-memory log. Readable from the console or an automated browser as `kyrie.log()`.
const LIMIT = 2000
const entries = []
const observers = new Set()

export function log(event, data = {}) {
  const entry = { at: Math.round(performance.now()), event, ...data }
  entries.push(entry)
  if (entries.length > LIMIT) entries.shift()
  for (const observer of observers) observer(entry)
}

export const onLog = (observer) => { observers.add(observer) }
export const readLog = () => entries.slice()

addEventListener('error', (e) => log('error', { message: e.message, source: `${e.filename}:${e.lineno}`, error: e.error }))
addEventListener('unhandledrejection', (e) => log('error', { message: String(e.reason), error: e.reason instanceof Error ? e.reason : undefined }))
