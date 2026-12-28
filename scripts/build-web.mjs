import { build } from 'esbuild'
import { cp, mkdir, rm } from 'node:fs/promises'

const root = new URL('../', import.meta.url)
const at = (path) => new URL(path, root)
await rm(at('dist'), { recursive: true, force: true })
await mkdir(at('dist'))
await build({
  absWorkingDir: root.pathname,
  entryPoints: { table: 'web/src/table.js', phone: 'web/src/phone.js' },
  outdir: 'dist',
  bundle: true,
  splitting: true,
  format: 'esm',
  target: 'es2022',
  minify: true,
  sourcemap: true,
})
for (const file of ['index.html', 'phone.html', 'style.css', 'icon.svg']) await cp(at(`web/${file}`), at(`dist/${file}`))
await cp(at('web/public/kyrie.wasm'), at('dist/kyrie.wasm'))
await cp(at('web/assets'), at('dist/assets'), { recursive: true, filter: (source) => !source.endsWith('.md') })
