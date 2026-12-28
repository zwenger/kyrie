// Art by id. Anything missing from the manifest is simply not shown.
let manifest = { images: {} }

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
