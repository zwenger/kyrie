// The table owns the game. Mouse clicks and phones both go through `play`.
export function createSession({ replay, seed, saved, log }) {
  let commands = []
  let state = replay({ seed, commands })
  if (saved) {
    const restored = replay(saved)
    // A game saved by an older version may no longer be legal.
    if (restored.error) log('save.rejected', { reason: restored.error })
    else ({ seed, commands, state } = { ...saved, state: restored })
  }
  const listeners = new Set()
  const announce = () => { for (const listener of listeners) listener(state) }

  return {
    get state() { return state },
    get gameLog() { return { seed, commands: commands.slice() } },
    /** The present and the command that led to it. */
    get moment() { return { game: seed, step: commands.length, command: commands.at(-1) ?? '', state } },
    onChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    /** The state another game would have, or null if these rules do not allow it. */
    preview(game) {
      const other = replay(game)
      return other.error ? null : other
    },
    /** Goes on from another game, for example a shared one. */
    load(game) {
      const other = replay(game)
      if (other.error) {
        log('save.rejected', { reason: other.error })
        return false
      }
      ;({ seed, commands, state } = { seed: game.seed, commands: game.commands.slice(), state: other })
      log('game.loaded', { seed, commands: commands.length })
      announce()
      return true
    },
    restart(newSeed) {
      seed = newSeed
      commands = []
      state = replay({ seed, commands })
      log('game.restarted', { seed })
      announce()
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
      if (state.phase === 'Won' || state.phase === 'Lost') {
        log('game.finished', { won: state.phase === 'Won', floor: state.floor, area: state.area, character: state.heroes.map((hero) => hero.class).join(' and ') })
      }
      announce()
      return true
    },
  }
}
