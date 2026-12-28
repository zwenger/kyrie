// Prompts for the art in art/STYLE.md.
//   node scripts/art.mjs             writes every full prompt to art/PROMPTS.md
//   node scripts/art.mjs --make 5    also paints the next 5 missing images (macOS, needs a signed-in `agy`)
//   node scripts/art.mjs --only id   paints one image again
//   node scripts/art.mjs --only id --from picture.png    adds a picture made elsewhere
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { extname, join } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({ options: { make: { type: 'string', default: '0' }, only: { type: 'string' }, from: { type: 'string' } } })
const root = new URL('../', import.meta.url).pathname
const style = readFileSync(join(root, 'art/STYLE.md'), 'utf8')
const base = /^> (.+)$/m.exec(style)[1]
const cards = [...style.matchAll(/^\| `(\w+)` \| (.*?) \| (.+) \|$/gm)].map(([, id, name, subject]) => ({ id, name, prompt: `${base} ${subject}` }))
const manifestFile = join(root, 'web/assets/manifest.json')
const manifest = JSON.parse(readFileSync(manifestFile, 'utf8'))

const writePrompts = () => writeFileSync(join(root, 'art/PROMPTS.md'), [
  '# Prompts\n\nWritten by `npm run art` from `STYLE.md`. Edit that file, not this one. Ask for a portrait image, 3:4 if 5:7 is not offered. A tick means the game already has the image.\n',
  ...cards.map(({ id, name, prompt }) => `## [${manifest.images[id] ? 'x' : ' '}] ${id}${name ? `: ${name}` : ''}\n\n\`\`\`text\n${prompt}\n\`\`\`\n`),
].join('\n'))

// Originals stay outside the repository.
const originals = join(homedir(), 'kyrie-art/final')
const agy = existsSync(join(homedir(), '.local/bin/agy')) ? join(homedir(), '.local/bin/agy') : 'agy'

let noQuota = false
function paint({ id, prompt }) {
  mkdirSync(originals, { recursive: true })
  if (values.from) return add(id, values.from)
  const ask = `Use your image generation tool exactly once to create one portrait image, aspect ratio 3:4, named ${id}. Do not draw it with code, do not run terminal commands, do not retry. Then reply with the absolute path of the image. Use this prompt verbatim: ${prompt}`
  const { stdout = '' } = spawnSync(agy, ['-p', ask, '--mode', 'accept-edits', '--sandbox', '--print-timeout', '170s'], { cwd: originals, encoding: 'utf8' })
  const file = /\/[^()[\]`\s]+\.(?:jpg|png)/.exec(stdout)?.[0]
  if (!file || !existsSync(file)) {
    noQuota = stdout.includes('429')
    console.log(`${id}: failed. ${/HTTP \d+/.exec(stdout)?.[0] ?? stdout.trim().slice(-200)}`)
    return false
  }
  return add(id, file)
}

/** Keeps the original and puts a 5:7 copy in the game. */
function add(id, file) {
  const original = join(originals, `${id}${extname(file)}`)
  if (file !== original) copyFileSync(file, original)
  const size = execFileSync('sips', ['-g', 'pixelWidth', '-g', 'pixelHeight', original], { encoding: 'utf8' })
  const [width, height] = ['Width', 'Height'].map((side) => Number(new RegExp(`pixel${side}: (\\d+)`).exec(size)[1]))
  const crop = [Math.min(height, Math.round(width * 7 / 5)), Math.min(width, Math.round(height * 5 / 7))]
  const out = join(root, `web/assets/${id}.jpg`)
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-c', ...crop.map(String), original, '--out', out])
  if (crop[0] > 1200) execFileSync('sips', ['-s', 'formatOptions', '82', '--resampleHeight', '1152', out])
  manifest.images[id] = `${id}.jpg`
  writeFileSync(manifestFile, `${JSON.stringify(manifest, null, 2)}\n`)
  console.log(`${id}: ok`)
  return true
}

const todo = values.only ? cards.filter(({ id }) => id === values.only) : cards.filter(({ id }) => !manifest.images[id]).slice(0, Number(values.make))
// A failure can use quota too, so two in a row stop the run.
let failures = 0
for (const card of todo) {
  failures = paint(card) ? 0 : failures + 1
  if (noQuota) { console.log('No image quota left. It comes back weekly.'); break }
  if (failures === 2) { console.log('Stopped after two failures in a row.'); break }
}
writePrompts()
console.log(`${Object.keys(manifest.images).length} of ${cards.length} images done`)
