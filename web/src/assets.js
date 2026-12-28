// Art and music by id. Anything missing from the manifest is simply not shown or played.
let manifest = { images: {}, sounds: {} }

export async function loadAssets(log) {
  try {
    const response = await fetch('assets/manifest.json')
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    manifest = { ...manifest, ...await response.json() }
  } catch (error) {
    log('assets.missing', { message: String(error) })
  }
}

export const imageOf = (id) => manifest.images[id] && `assets/${manifest.images[id]}`

let music = null
/** Browsers only allow sound after a click, so call this from one. */
export function startMusic() {
  if (music || !manifest.sounds.music) return
  music = new Audio(`assets/${manifest.sounds.music}`)
  music.loop = true
  music.play().catch(() => { music = null })
}
