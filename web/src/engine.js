// Adapter for the Blood engine: a JSON log goes in, the JSON state comes out.
const ABI_VERSION = 1

export async function loadEngine(source) {
  const bytes = await (await source).arrayBuffer()
  const { instance } = await WebAssembly.instantiate(bytes, {})
  const wasm = instance.exports
  wasm.__wasm_call_ctors?.()
  const version = wasm.kyrie_abi_version()
  if (version !== ABI_VERSION) throw new Error(`Engine ABI ${version}, expected ${ABI_VERSION}`)

  let capacity = 4096
  const alloc = (size) => {
    const pointer = wasm.blood_alloc(size, 16) >>> 0
    if (!pointer) throw new Error('Engine is out of memory')
    return pointer
  }

  return function replay(gameLog) {
    const input = new TextEncoder().encode(JSON.stringify(gameLog))
    const inputPointer = alloc(input.length)
    try {
      for (;;) {
        const size = capacity
        const outPointer = alloc(size)
        try {
          new Uint8Array(wasm.memory.buffer).set(input, inputPointer)
          const length = wasm.kyrie_replay(inputPointer, input.length, outPointer, size) >>> 0
          if (length <= size) {
            return JSON.parse(new TextDecoder().decode(new Uint8Array(wasm.memory.buffer, outPointer, length)))
          }
          capacity = length
        } finally {
          wasm.blood_free(outPointer, size)
        }
      }
    } finally {
      wasm.blood_free(inputPointer, input.length)
    }
  }
}
