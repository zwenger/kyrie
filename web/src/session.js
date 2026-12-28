// The table owns the game. Mouse clicks and phones both go through `play`.
// `keep` stores the campaign in progress apart from the present game, and `kept` is the one stored before.
export function createSession({ replay, seed, newSeed, saved, kept = null, keep = () => {}, log }) {
  let commands = []
  // A lesson in progress: a list of steps that only lets its next command through.
  let lesson = null
  let state = replay({ seed, commands })
  if (saved) {
    const restored = replay(saved)
    // A game saved by an older version may no longer be legal.
    if (restored.error) log('save.rejected', { reason: restored.error })
    else ({ seed, commands, state } = { ...saved, state: restored })
  }
  // The campaign to go back to, with its state.
  let campaign = null
  if (kept) {
    const state = replay(kept)
    if (state.error || !state.campaign) log('save.rejected', { reason: state.error || 'not a campaign' })
    else campaign = { game: kept, state }
  }
  function remember() {
    if (lesson || !state.campaign) return
    // An ending leaves nothing to go back to.
    campaign = state.phase === 'Tale' && !state.actions.length ? null : { game: { seed, commands }, state }
    keep(campaign?.game ?? null)
  }
  if (state.campaign) remember()
  const listeners = new Set()
  const step = () => commands.length - lesson.commands.length
  /** What every screen sees. During a lesson the only action is the one being taught. */
  const seen = () => (lesson ? { ...state, lesson: true, actions: lesson.steps.slice(step(), step() + 1).map(({ command }) => command) }
    : campaign && state.phase === 'Setup' && state.heroes.length === 1 ? { ...state, actions: [...state.actions, 'resume'], resume: { hero: campaign.state.hero.class, chapter: campaign.state.campaign.chapter } }
      : state)
  const announce = () => { for (const listener of listeners) listener(seen()) }

  return {
    get state() { return seen() },
    /** The step being taught, from 0, or null outside a lesson. */
    get step() { return lesson && step() },
    /** The state of the campaign to go back to, or null. */
    get campaign() { return campaign?.state ?? null },
    get gameLog() { return { seed, commands: commands.slice() } },
    /** The present and the command that led to it. */
    get moment() { return { game: seed, step: commands.length, command: commands.at(-1) ?? '', state: seen() } },
    onChange(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    /** The state another game would have, or null if these rules do not allow it. */
    preview(game) {
      const other = replay(game)
      return other.error ? null : other
    },
    /** Starts a lesson from its first step. `load` and `restart` leave it. */
    teach(next) {
      lesson = next
      ;({ seed, commands } = { seed: next.seed, commands: next.commands.slice() })
      state = replay({ seed, commands })
      log('lesson.started', {})
      announce()
    },
    /** The lesson becomes a normal game. */
    keep() {
      lesson = null
      log('lesson.kept', {})
      announce()
    },
    /** Goes on from another game, for example a shared one. */
    load(game) {
      const other = replay(game)
      if (other.error) {
        log('save.rejected', { reason: other.error })
        return false
      }
      ;({ seed, commands, state } = { seed: game.seed, commands: game.commands.slice(), state: other })
      lesson = null
      remember()
      log('game.loaded', { seed, commands: commands.length })
      announce()
      return true
    },
    restart(newSeed) {
      seed = newSeed
      commands = []
      lesson = null
      state = replay({ seed, commands })
      log('game.restarted', { seed })
      announce()
    },
    play(command, from) {
      if (typeof command !== 'string' || command.length > 64) {
        log('command.rejected', { from, reason: 'malformed' })
        return false
      }
      if (lesson && !seen().actions.includes(command)) {
        log('command.rejected', { from, command, reason: 'not the step being taught' })
        return false
      }
      if (command === 'resume' && seen().actions.includes(command)) return this.load(campaign.game)
      const next = replay({ seed, commands: [...commands, command] })
      if (next.error) {
        log('command.rejected', { from, command, reason: next.error })
        return false
      }
      commands = [...commands, command]
      state = next
      // Each chapter is a game of its own, so a long campaign stays small and a new try has other dice.
      if (command === 'page') {
        ;({ seed, commands } = { seed: newSeed(), commands: [`campaign ${next.campaign.progress}`] })
        state = replay({ seed, commands })
      }
      remember()
      // Lessons have their own name, so they never count as games.
      log(lesson ? 'lesson.command' : 'command.accepted', { from, command, state })
      if (state.phase === 'Won' || state.phase === 'Lost') {
        log('game.finished', { won: state.phase === 'Won', floor: state.floor, area: state.area, character: state.heroes.map((hero) => hero.class).join(' and ') })
      }
      announce()
      return true
    },
  }
}
