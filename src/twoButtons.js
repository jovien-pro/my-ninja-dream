// A gesture belongs to the screen on which it began. Never let a held
// confirmation start an attack, or a late release select the next option.
const holdTime = 440
export function twoButtons({ enabled, context, command, lowAttack, progress }) {
  let primary, secondary, lastMode
  function reset() {
    primary = secondary = lastMode = null
    progress(0)
  }
  function update(state, now, down, pressed, direction) {
    const mode = context()
    const changed = mode !== lastMode
    if (changed) {
      // The practice shortcut explicitly starts a string with the challenge.
      const continueStrike = lastMode === 'intro' && mode === 'fight' && primary && down(2)
      reset()
      lastMode = mode
      if (continueStrike) primary = { sent: true }
    }
    const combat = mode === 'fight'
    const dialogue = mode === 'dialogue'
    const jump = mode === 'field' || mode === 'running'
    const accept = pressed(2) && !down(4)
    const back = pressed(1) && !down(4)
    if (accept) primary = { start: now, sent: false }
    if (back) secondary = { start: now, sent: false, low: combat && lowAttack() }
    state.sprint ||= jump && Math.hypot(state.x, state.z) > .84
    if (dialogue) {
      state.x = state.z = 0
      if (!changed && direction) command(mode, direction === 12 || direction === 14 ? 'prev' : 'next')
    }
    state.interact = !!(primary && down(2) && (mode === 'trial' || mode === 'running'))
    state.attack = !!(primary && down(2) && (combat || mode === 'running' || mode === 'workshop'))
    if (secondary && jump) state.glide = down(1)
    let ratio = 0
    if (primary) {
      if (mode === 'field' || mode === 'inside' || mode === 'photo') {
        if (!primary.sent) {
          const elapsed = now - primary.start
          if (elapsed >= holdTime || !down(2)) {
            primary.sent = true
            command(mode, elapsed >= holdTime ? 'hold' : 'primary')
          } else ratio = elapsed / holdTime
        }
      } else if (accept) {
        primary.sent = true
        command(mode, 'primary')
      }
      if (!down(2)) primary = null
    }
    if (secondary) {
      if (combat) {
        // Remember a sweep seen at either edge of a tap. Opening the menu
        // must never spend chakra on a dodge, even during a warning.
        const elapsed = now - secondary.start
        if (!secondary.sent && (elapsed >= holdTime || !down(1))) {
          secondary.sent = true
          command(mode, elapsed >= holdTime ? 'hold' : secondary.low || lowAttack() ? 'jump' : 'back')
        } else if (!secondary.sent) ratio = elapsed / holdTime
      } else if (back) command(mode, 'back')
      if (!down(1)) secondary = null
    }
    progress(ratio)
  }
  return { enabled, update, reset }
}
