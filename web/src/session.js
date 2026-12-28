// The table owns the game. Mouse clicks and phones both go through `play`.
export function createSession({ replay, seed, log }) {
  let commands = []
  let state = replay({ seed, commands })
  const listeners = new Set()

  return {
    get state() { return state },
    get gameLog() { return { seed, commands: commands.slice() } },
    onChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    play(command, from) {
      if (typeof command !== 'string' || command.length > 64) {
        log('command.rejected', { from, reason: 'malformed' })
        return false
      }
      const next = replay({ seed, commands: [...commands, command] })
      if (next.error) {
        log('command.rejected', { from, command, reason: next.error })
        return false
      }
      commands = [...commands, command]
      state = next
      log('command.accepted', { from, command, state })
      for (const listener of listeners) listener(state)
      return true
    },
  }
}
