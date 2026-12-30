import { hint, simplePad } from './padHints.js'
import { t } from './i18n.js'

const $ = (id) => document.getElementById(id)
const text = (node, value) => {
  const label = t(value)
  if (node.textContent !== label) node.textContent = label
}

// Short presses use the action shown under the player. A long press only
// opens the list. The next press confirms the highlighted object.
export function roomPad(visit, action, refresh) {
  const { actions, map } = visit
  const root = document.createElement('div')
  root.id = 'roomPad'
  root.hidden = true
  root.innerHTML = `
    <div id="roomPadList" role="listbox" aria-label="Choisir" hidden></div>
    <div id="roomPadHints" role="status">
      <span></span>
      <span><kbd data-key="U"></kbd><b></b></span>
      <span><kbd data-key="X"></kbd><b></b></span>
    </div>`
  $('roomPrompts').append(root)
  const [list, hints] = root.children
  const [guide, primary, back] = hints.children
  const use = $('roomUse')
  const main = $('roomDo').lastElementChild
  const extra = $('roomMeal')
  let choices, index, waitNeutral = false, direction = 0, repeat = 0

  const talking = () => visit.line >= 0
  const seatedAction = () => actions.seat && !extra.hidden
  const speak = () => visit.speaker && !actions.busy && !seatedAction()
  const talkLabel = () => 'Parler · ' + visit.speaker.name

  function select(next) {
    list.children[index]?.removeAttribute('aria-selected')
    index = (next + choices.length) % choices.length
    const row = list.children[index]
    row.setAttribute('aria-selected', 'true')
    list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2
    actions.preview(choices[index].item)
  }

  function open() {
    choices = actions.choices()
    if (visit.speaker) choices.unshift({ key: 'KeyC', label: talkLabel(), speaker: visit.speaker })
    if (seatedAction()) choices.unshift({ key: 'KeyF', label: extra.lastElementChild.textContent })
    if ($('questCompass')) choices.push({ key: 'journal', label: 'Ouvrir le journal' })
    choices.push({ key: 'KeyM', label: 'Plan de l’étage' })
    if (!visit.player.beast) choices.push({ key: 'KeyP', label: $('roomView').lastElementChild.textContent })
    choices.push({ key: 'KeyR', label: 'Recentrer la caméra' }, { key: 'KeyT', label: 'Changer de moment' })
    list.replaceChildren(...choices.map(({ label }, i) => {
      const row = document.createElement('div')
      row.setAttribute('role', 'option')
      const same = choices.filter((choice) => choice.label === label)
      const number = same.length > 1 ? ' · ' + (same.indexOf(choices[i]) + 1) : ''
      row.textContent = label + number
      return row
    }))
    list.hidden = false
    waitNeutral = true
    direction = 0
    select(0)
  }

  function close() {
    choices = null
    actions.preview(null)
    list.hidden = true
    list.replaceChildren()
    waitNeutral = true
  }

  function press(kind) {
    const cancel = kind === 'back'
    if (choices) {
      const { item, key, speaker } = choices[index]
      close()
      if (cancel || (speaker && speaker !== visit.speaker)) return true
      if (item && !actions.select(item)) return true
      if (key === 'journal') $('questCompass')?.click()
      else action(key)
    } else if (map.enlarged) {
      waitNeutral = true
      action('KeyM')
    } else if (talking()) {
      waitNeutral = true
      if (cancel) {
        visit.line = -1
        refresh()
      } else action('KeyC')
    } else if (cancel) {
      if (!actions.busy && !actions.seat) return false
      action('KeyE')
    } else if (actions.busy) {
      if (kind === 'primary') action('KeyE')
    } else if (kind === 'hold') open()
    else if (speak()) action('KeyC')
    else if (!use.hidden) action(seatedAction() ? 'KeyF' : 'KeyE')
    else open()
    return true
  }

  function steer(dt, stick) {
    if (!simplePad()) return
    const axis = Math.abs(stick.z) >= Math.abs(stick.x) ? stick.z : stick.x
    // Do not turn a walking direction into a selection, or a selection
    // into an immediate step away from a newly chosen seat.
    if (Math.abs(axis) < 0.18) waitNeutral = false
    if (choices || waitNeutral || map.enlarged || talking()) stick.x = stick.z = 0
    if (!choices || waitNeutral) return
    const move = Math.abs(axis) > 0.48 ? Math.sign(axis) : 0
    repeat -= dt
    if (move && (move !== direction || repeat <= 0)) {
      select(index + move)
      repeat = move !== direction ? 0.36 : 0.15
    }
    direction = move
  }

  function display() {
    if (!simplePad()) {
      if (choices) close()
      waitNeutral = false
      root.hidden = true
      return
    }
    root.hidden = map.enlarged || (actions.busy && use.hidden)
    if (root.hidden) return
    const x = hint('U')
    let useLabel = 'Menu', backLabel = 'Sortir', help = ''
    if (choices) {
      useLabel = 'Valider'
      backLabel = 'Retour'
      help = '↕ ' + t('Stick gauche')
    } else if (talking()) {
      useLabel = visit.line === 0 ? 'Suite' : 'Fermer'
      backLabel = 'Retour'
    } else {
      if (actions.busy || actions.seat) backLabel = main.textContent
      if (speak()) useLabel = talkLabel()
      else if (!use.hidden) useLabel = seatedAction() ? extra.lastElementChild.textContent : main.textContent
      if (!actions.busy && useLabel !== 'Menu') help = 'Maintenir ' + x + ' · Menu'
    }
    text(guide, help)
    text(primary.firstElementChild, x)
    text(primary.lastElementChild, useLabel)
    primary.hidden = useLabel === backLabel
    text(back.firstElementChild, hint('X'))
    text(back.lastElementChild, backLabel)
  }

  return { press, steer, display, dispose: () => root.remove() }
}
