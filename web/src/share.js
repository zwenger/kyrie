// A whole game as a short text. The seed and the commands rebuild it, so dice, cards and wounds travel along.
import { checked } from './save.js'

const MARK = '#partida='
const MAX_TEXT = 200000

const toText = (bytes) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join('')).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '')
const toBytes = (text) => Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))

/** Reads a stream, but gives up on a small text that unpacks into a huge one. */
async function collect(stream) {
  const reader = stream.getReader()
  const chunks = []
  let size = 0
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    size += value.length
    if (size > MAX_TEXT) { await reader.cancel(); throw new Error('Too long') }
    chunks.push(value)
  }
  return new Uint8Array(await new Blob(chunks).arrayBuffer())
}

/** `z` marks a compressed game and `j` a plain one, for browsers that cannot compress. */
export async function encodeGame({ seed, commands }) {
  const bytes = new TextEncoder().encode(JSON.stringify([seed, ...commands]))
  if (!globalThis.CompressionStream) return `j${toText(bytes)}`
  return `z${toText(await collect(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate-raw'))))}`
}

async function decodeGame(code) {
  let bytes = toBytes(code.slice(1))
  if (code[0] === 'z') bytes = await collect(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')))
  const [seed, ...commands] = JSON.parse(new TextDecoder().decode(bytes))
  return checked({ seed, commands })
}

export const linkTo = (code) => `${location.origin}${location.pathname}${MARK}${code}`
export const isShared = (hash) => hash.startsWith(MARK)

/** Reads a link, its code or the text of a downloaded file. Anything else gives null. */
export async function readGame(text) {
  const clean = text.trim()
  if (clean.length > MAX_TEXT) return null
  try {
    if (clean.startsWith('{')) return checked(JSON.parse(clean))
    return await decodeGame(clean.slice(clean.includes(MARK) ? clean.indexOf(MARK) + MARK.length : 0))
  } catch {
    return null
  }
}
