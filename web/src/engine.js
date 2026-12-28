// Adapter for the Blood engine: JSON goes in, JSON comes out.
const ABI_VERSION = 2

export async function loadEngine(source) {
  const bytes = await (await source).arrayBuffer()
  const { instance } = await WebAssembly.instantiate(bytes, {})
  const wasm = instance.exports
  wasm.__wasm_call_ctors?.()
  const version = wasm.kyrie_abi_version()
  if (version !== ABI_VERSION) throw new Error(`Engine ABI ${version}, expected ${ABI_VERSION}`)

  let capacity = 16384
  const alloc = (size) => {
    const pointer = wasm.blood_alloc(size, 16) >>> 0
    if (!pointer) throw new Error('Engine is out of memory')
    return pointer
  }

  // `write` fills a buffer and returns the full length, so a short buffer is retried once.
  const read = (write) => {
    for (;;) {
      const size = capacity
      const pointer = alloc(size)
      try {
        const length = write(pointer, size) >>> 0
        if (length <= size) return JSON.parse(new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, pointer, length)))
        capacity = length
      } finally {
        wasm.blood_free(pointer, size)
      }
    }
  }

  return {
    /** The state after playing every command of the log. */
    replay(gameLog) {
      const input = new TextEncoder().encode(JSON.stringify(gameLog))
      const pointer = alloc(input.length)
      try {
        new Uint8Array(wasm.memory.buffer).set(input, pointer)
        return read((out, size) => wasm.kyrie_replay(pointer, input.length, out, size))
      } finally {
        wasm.blood_free(pointer, input.length)
      }
    },
    /** Every card as it reads on a floor. */
    reference: (floor) => read((out, size) => wasm.kyrie_reference(floor, out, size)),
  }
}
