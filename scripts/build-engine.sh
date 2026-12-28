#!/bin/sh
# Builds the Blood engine to WebAssembly. SIMD is off so older TV browsers can load it.
set -eu
cd "$(dirname "$0")/../engine"
want="0.0.25"
blood="${BLOOD:-$HOME/.blood/bin/blood}"
"$blood" --version | grep -q "^blood $want " || { echo "Blood $want is required" >&2; exit 1; }
if [ -d /opt/homebrew/opt/llvm/bin ]; then
  export BLOOD_CC="${BLOOD_CC:-/opt/homebrew/opt/llvm/bin/clang}"
  export BLOOD_WASM_LD="${BLOOD_WASM_LD:-/opt/homebrew/opt/lld/bin/wasm-ld}"
fi
mkdir -p ../web/public
BLOOD_CPU=-mno-simd128 "$blood" build kyrie.root --emit cdylib \
  --target wasm32-unknown-unknown -o ../web/public/kyrie.wasm
