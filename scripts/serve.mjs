// Serves dist/ under /kyrie/, the same kind of sub-path GitHub Pages uses.
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname } from 'node:path'
import { fileURLToPath } from 'node:url'

const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.wasm': 'application/wasm', '.map': 'application/json', '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp3': 'audio/mpeg' }
const files = /^\/kyrie\/((?:assets\/)?[\w-]*(?:\.[\w-]+)*)$/

export function serve(port = 0) {
  const server = createServer(async (request, response) => {
    const match = files.exec(new URL(request.url, 'http://localhost').pathname)
    try {
      const name = match[1] || 'index.html'
      const body = await readFile(new URL(`../dist/${name}`, import.meta.url))
      response.writeHead(200, { 'content-type': types[extname(name)] ?? 'application/octet-stream', 'cache-control': 'no-store' })
      response.end(body)
    } catch {
      response.writeHead(404).end()
    }
  })
  return new Promise((resolve) => server.listen(port, '127.0.0.1', () =>
    resolve({ url: `http://localhost:${server.address().port}/kyrie/`, close: () => server.close() })))
}

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log((await serve(4173)).url)
