// Prompts for the art in art/STYLE.md.
//   node scripts/art.mjs             writes every full prompt to art/PROMPTS.md
//   node scripts/art.mjs --make 5    also paints the next 5 missing images (macOS, needs a signed-in `agy`)
//   node scripts/art.mjs --only id   paints one image again
import { execFileSync, spawnSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { homedir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'

const { values } = parseArgs({ options: { make: { type: 'string', default: '0' }, only: { type: 'string' } } })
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

function paint({ id, prompt }) {
  mkdirSync(originals, { recursive: true })
  const ask = `Use your image generation tool exactly once to create one portrait image, aspect ratio 3:4, named ${id}. Do not draw it with code, do not run terminal commands, do not retry. Then reply with the absolute path of the image. Use this prompt verbatim: ${prompt}`
  const { stdout = '' } = spawnSync(agy, ['-p', ask, '--mode', 'accept-edits', '--sandbox', '--print-timeout', '170s'], { cwd: originals, encoding: 'utf8' })
  const file = /\/[^)`\s]+\.(?:jpg|png)/.exec(stdout)?.[0]
  if (!file || !existsSync(file)) {
    console.log(`${id}: failed. ${/HTTP \d+/.exec(stdout)?.[0] ?? stdout.trim().slice(-200)}`)
    return false
  }
  const original = join(originals, `${id}.jpg`)
  copyFileSync(file, original)
  // 3:4 becomes 5:7 by trimming the sides.
  const height = Number(/pixelHeight: (\d+)/.exec(execFileSync('sips', ['-g', 'pixelHeight', original], { encoding: 'utf8' }))[1])
  execFileSync('sips', ['-s', 'format', 'jpeg', '-s', 'formatOptions', '82', '-c', String(height), String(Math.round(height * 5 / 7)), original, '--out', join(root, `web/assets/${id}.jpg`)])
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
  if (failures === 2) { console.log('Stopped after two failures in a row.'); break }
}
writePrompts()
console.log(`${Object.keys(manifest.images).length} of ${cards.length} images done`)
