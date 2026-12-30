import { hint } from '../../padHints.js'

// The names of the controls during a fight, for the device in the player's hands.
// `hint` knows the keyboard and the pad outside of a duel. A few buttons change
// their meaning once the fight has started.
const touch = { U: 'Frappe', Y: 'Lourd', C: 'Garde', X: 'Esquive', Espace: 'Saut', R: 'Cible', H: 'Duel', E: 'Technique' }
const mode = () => (typeof document === 'undefined' ? '' : document.body.classList.contains('touch') ? 'touch' : document.body.classList.contains('usingPad') ? 'pad' : '')
export function control(key) {
  const now = mode()
  if (now === 'touch') return touch[key] || key
  // The right shoulder holds the guard, where the thumb never has to leave the blows.
  if (now === 'pad' && key === 'C') return hint('F')
  return hint(key)
}
export { mode as device }
