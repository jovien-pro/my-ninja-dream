import { language, setLanguage, t } from './i18n.js'
import { hint, simplePad } from './padHints.js'
import { register } from './saga/monde/title.js'

const $ = (id) => document.getElementById(id)

export function createHome(ui, adventure, audio, saga, battle) {
  const dialog = $('home')
  const modes = $('homeModes')
  const options = $('homeOptions')
  const quick = $('quickLanguage')
  const guide = document.createElement('div')
  guide.className = 'homePad'
  guide.translate = false
  dialog.append(guide)
  const value = (id, text) => ($(id).querySelector('b').textContent = text)

  let guideKey
  function padGuide() {
    if (!simplePad()) return
    const accept = hint('U'), back = hint('X'), key = language() + accept + back
    if (guideKey === key) return
    guideKey = key
    guide.textContent = language() === 'en'
      ? `↕ Choose   ·   ${accept} Confirm   ·   ${back} Back`
      : `↕ Choisir   ·   ${accept} Valider   ·   ${back} Retour`
  }

  function refresh() {
    padGuide()
    const english = language() === 'en'
    const save = adventure.checkpoint, latest = saga.shelf.latest
    $('homeContinue').disabled = !save && !latest
    $('homeSave').textContent = latest
      ? latest.name + ' · ' + t(latest.rank)
      : save
      ? save.name + ' · ' + (save.chapter ? t('Chapitre') + ' ' + save.chapter : 'Hokage')
      : t('Aucune sauvegarde')
    quick.querySelector('span').textContent = english ? 'Français' : 'English'
    quick.lang = english ? 'fr' : 'en'
    value('homeLanguage', english ? 'English' : 'Français')
    value('homeSound', ui.sound)
    $('homeFull').hidden = !document.fullscreenEnabled
    value('homeFull', document.fullscreenElement ? 'Activé' : 'Désactivé')
  }

  function focusFirst() {
    $(options.hidden ? 'homeFree' : 'homeLanguage').focus({ preventScroll: true })
  }
  function settings(visible) {
    options.hidden = !visible
    modes.hidden = visible
    $(visible ? 'homeLanguage' : 'homeSettings').focus()
  }
  function open() {
    ui.menu()
    // The names on this page are read from what is written.
    saga.live?.flush()
    options.hidden = true
    modes.hidden = false
    refresh()
    dialog.showModal()
    focusFirst()
  }
  function start(action) {
    dialog.close()
    audio.init()
    action()
  }
  $('toHome').onclick = open
  // One game at a time: each choice first closes the other two.
  const fresh = (action) => start(() => {
    saga.close()
    action()
  })
  const old = () => adventure.checkpoint && {
    label: t('Reprendre l’ancienne aventure') + ' · ' + adventure.checkpoint.name,
    run: () => fresh(adventure.continueGame),
  }
  const enter = (action) => start(() => {
    adventure.free()
    action()
  })
  const book = register({
    shelf: saga.shelf, bell: audio.bell, old, closed: refresh,
    start: (slot, name, nature) => enter(() => saga.start(slot, name, nature)),
    resume: (slot) => enter(() => saga.resume(slot)),
  })
  $('homeFree').onclick = () => fresh(adventure.free)
  $('homeBattle').onclick = () => fresh(() => {
    adventure.free()
    battle()
  })
  $('homeContinue').onclick = () => {
    const { latest } = saga.shelf
    latest ? enter(() => saga.resume(latest.slot)) : fresh(adventure.continueGame)
  }
  $('homeAdventure').onclick = () => {
    audio.init()
    book.open()
  }
  $('homeSettings').onclick = () => settings(true)
  $('homeBack').onclick = () => settings(false)
  quick.onclick = $('homeLanguage').onclick = () => {
    setLanguage(language() === 'fr' ? 'en' : 'fr')
    refresh()
  }
  $('homeSound').onclick = () => {
    ui.toggleSound()
    refresh()
    audio.init()
    audio.bell(587)
  }
  $('homeFull').onclick = () => $('full').click()
  document.addEventListener('fullscreenchange', refresh)
  dialog.oncancel = (e) => {
    e.preventDefault()
    if (!options.hidden) settings(false)
  }
  function move(step) {
    const list = [...dialog.querySelectorAll('button:enabled')].filter((b) => b.getClientRects().length)
    const index = list.indexOf(document.activeElement)
    list[(index + step + list.length) % list.length]?.focus()
  }
  function key(e) {
    if (book.visible) return
    if (e.altKey || e.ctrlKey || e.metaKey) return
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      move(e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1)
    } else if (e.repeat && ['Enter', ' ', 'Escape'].includes(e.key)) e.preventDefault()
  }
  function pad(pressed, direction) {
    padGuide()
    if (book.visible) return book.pad(pressed, direction)
    if (pressed(1)) return options.hidden ? focusFirst() : settings(false)
    if (pressed(9)) return settings(options.hidden)
    if (direction) move(direction === 12 || direction === 14 ? -1 : 1)
    if (pressed(0)) {
      if (dialog.contains(document.activeElement) && document.activeElement.matches('button:enabled')) document.activeElement.click()
      else if (simplePad()) focusFirst()
    }
  }
  return {
    open,
    key,
    pad,
    focusFirst,
    get visible() {
      return dialog.open
    },
  }
}
