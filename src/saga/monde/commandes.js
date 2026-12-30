import { hint, simplePad } from '../../padHints.js'
import { say } from './typo.js'

// Keep the legend across redraws. A controller can take over an already open
// dialog, including the register before the player starts a new game.
export function menuHints(tabs = false) {
  const bar = document.createElement('span')
  bar.className = 'sagaPad'
  bar.setAttribute('aria-hidden', 'true')
  const accept = document.createElement('kbd'), back = document.createElement('kbd')
  let keys
  if (tabs) bar.append('← → ' + say('Onglets') + '   ·   ')
  bar.append(accept, ' ' + say('Valider') + '   ·   ', back, ' ' + say('Retour'))
  function update() {
    if (!simplePad()) return
    const a = hint('U'), b = hint('X')
    if (accept.textContent === a && back.textContent === b && keys) return
    accept.textContent = a
    back.textContent = b
    keys ??= bar.closest('dialog')?.querySelectorAll('[data-pad-key]')
    for (const key of keys ?? []) key.textContent = hint(key.dataset.padKey)
  }
  return {
    update,
    place(parent) {
      parent.append(bar)
      keys = null
      update()
    },
  }
}
