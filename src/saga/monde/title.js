import { language, t } from '../../i18n.js'
import { simplePad } from '../../padHints.js'
import { menuHints } from './commandes.js'

// The register of the Academy: three pages, one game on each. Opened from the
// title screen, above it.
//   ports: { shelf, start(slot, name, affinity), resume(slot), old: { label, run } | null, bell(n) }
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const natures = { wind: ['Vent', 'Frappe vite, frappe de loin.'], water: ['Eau', 'Attrape, retient, puis renverse.'], fire: ['Feu', 'Brûle large et ne recule pas.'] }
const numerals = ['Première page', 'Deuxième page', 'Troisième page']
export const played = (seconds) => {
  const m = Math.floor(seconds / 60)
  return m < 60 ? m + ' min' : Math.floor(m / 60) + ' h ' + String(m % 60).padStart(2, '0')
}

export function register(ports) {
  const dialog = document.createElement('dialog')
  const guide = menuHints()
  dialog.id = 'sagaRegister'
  dialog.setAttribute('translate', 'no')
  dialog.setAttribute('aria-labelledby', 'regTitle')
  document.body.append(dialog)
  let naming = null, erasing = null, nature = 'wind', name = ''

  const page = (s) => {
    const head = `<small>${esc(t(numerals[s.slot]))}</small>`
    if (s.broken) return `<article class="regPage torn">${head}<strong>${esc(t('Page illisible'))}</strong><p>${esc(t('Elle est mise de côté si tu commences une autre partie ici.'))}</p><button type="button" data-do="name" data-slot="${s.slot}">${esc(t('Commencer'))}</button></article>`
    if (s.empty) return `<article class="regPage blank">${head}<strong>${esc(t('Aucun nom'))}</strong><p>${esc(t('La ligne est tracée. Il manque quelqu’un.'))}</p><button type="button" data-do="name" data-slot="${s.slot}">${esc(t('Inscrire un nom'))}</button></article>`
    if (erasing === s.slot) return `<article class="regPage sure">${head}<strong>${esc(s.name)}</strong><p>${esc(t('Rayer ce nom efface la partie pour toujours.'))}</p><button type="button" data-do="erase" data-slot="${s.slot}">${esc(t('Rayer le nom'))}</button><button type="button" class="regQuiet" data-do="keep">${esc(t('Le garder'))}</button></article>`
    return `<article class="regPage">${head}<strong>${esc(s.name)}</strong>
      <p>${esc(t(s.rank))} · ${esc(t('Niveau'))} ${s.level}</p><p class="regBells" aria-label="${s.bells} ${esc(t('cloches sur'))} 5">${Array.from({ length: 5 }, (_, i) => `<i class="${i < s.bells ? 'on' : ''}"></i>`).join('')}</p>
      <p>${esc(played(s.seconds))}</p><button type="button" data-do="resume" data-slot="${s.slot}">${esc(t('Reprendre'))}</button><button type="button" class="regQuiet" data-do="ask" data-slot="${s.slot}">${esc(t('Rayer ce nom'))}</button></article>`
  }
  const form = () => `<form class="regForm" method="dialog"><label for="regName">${esc(t('Ton nom'))}</label>
    <input id="regName" name="name" maxlength="18" autocomplete="off" spellcheck="false" value="${esc(name)}" placeholder="Aki">
    <fieldset><legend>${esc(t('Ta nature'))}</legend>${Object.entries(natures).map(([id, [label, text]]) => `<button type="button" class="regNature ${id}" data-do="nature" data-arg="${id}" aria-pressed="${id === nature}"><b>${esc(t(label))}</b><span>${esc(t(text))}</span></button>`).join('')}</fieldset>
    <div class="regEnd"><button type="submit" data-do="start">${esc(t('Signer'))}</button><button type="button" class="regQuiet" data-do="back">${esc(t('Retour'))}</button></div></form>`

  function draw(focus) {
    const old = ports.old?.()
    dialog.innerHTML = `<h2 id="regTitle">${esc(t(naming === null ? 'Le registre' : 'Inscris-toi'))}</h2>` + (language() === 'en' ? '<p class="regTongue" lang="en">The story is only in French for now.</p>' : '') + (naming === null
      ? `<div class="regPages">${ports.shelf.list().map(page).join('')}</div><div class="regEnd">${old ? `<button type="button" class="regQuiet" data-do="old">${esc(old.label)}</button>` : ''}<button type="button" class="regQuiet" data-do="close">${esc(t('Retour'))}</button></div>`
      : form())
    guide.place(dialog.querySelector('#regTitle'))
    dialog.scrollTop = 0
    ;(dialog.querySelector(focus || '[data-do=resume], [data-do=name], #regName') || dialog.querySelector('button'))?.focus({ preventScroll: true })
  }
  function act(what, el) {
    const slot = Number(el?.dataset.slot)
    const run = {
      name() {
        naming = slot
        name = simplePad() ? 'Aki' : ''
        draw(simplePad() ? '[data-arg=' + nature + ']' : '#regName')
      },
      back() { naming = null; draw() },
      close() { dialog.close(); ports.closed?.() },
      nature() { name = dialog.querySelector('#regName').value; nature = el.dataset.arg; draw(simplePad() ? '[data-do=start]' : '[data-arg=' + nature + ']') },
      ask() { erasing = slot; draw('[data-do=keep]') },
      keep() { erasing = null; draw() },
      erase() { ports.shelf.erase(slot); erasing = null; draw() },
      resume() { dialog.close(); ports.resume(slot) },
      old() { dialog.close(); ports.old().run() },
      start() {
        const chosen = dialog.querySelector('#regName').value.trim() || 'Aki', at = naming
        naming = null
        dialog.close()
        ports.start(at, chosen, nature)
      },
    }[what]
    run?.()
  }
  dialog.addEventListener('click', (e) => {
    const el = e.target.closest('[data-do]')
    if (!el || el.type === 'submit') return
    ports.bell?.(587)
    act(el.dataset.do, el)
  })
  dialog.addEventListener('submit', (e) => {
    e.preventDefault()
    ports.bell?.(784)
    act('start')
  })
  dialog.addEventListener('cancel', (e) => {
    e.preventDefault()
    erasing !== null ? act('keep') : act(naming === null ? 'close' : 'back')
  })
  const move = (step) => {
    const list = [...dialog.querySelectorAll('button:enabled, input')]
    list[(list.indexOf(document.activeElement) + step + list.length) % list.length]?.focus()
  }
  function steer(direction) {
    const here = document.activeElement
    const step = direction === 12 || direction === 14 ? -1 : 1
    if (!simplePad()) return move(step)
    if (erasing !== null) {
      dialog.querySelector(here?.dataset.do === 'keep' ? '[data-do=erase]' : '[data-do=keep]')?.focus()
      return
    }
    if (naming !== null) {
      if (direction === 12 || direction === 13) {
        const rows = ['#regName', '[data-arg=' + nature + ']', '[data-do=start]']
        const at = here?.id === 'regName' ? 0 : here?.matches('.regNature') ? 1 : 2
        dialog.querySelector(rows[(at + step + rows.length) % rows.length])?.focus()
        return
      }
      const row = here?.closest('fieldset, .regEnd')
      if (row) {
        const buttons = [...row.querySelectorAll('button')]
        buttons[(buttons.indexOf(here) + step + buttons.length) % buttons.length]?.focus()
        return
      }
    } else if (direction === 14 || direction === 15) {
      // Move between saves without stopping on an erase button.
      const page = here?.closest('.regPage')
      if (page) {
        const pages = [...dialog.querySelectorAll('.regPage')]
        pages[(pages.indexOf(page) + step + pages.length) % pages.length]?.querySelector('button')?.focus()
        return
      }
    }
    move(step)
  }
  dialog.addEventListener('keydown', (e) => {
    e.stopPropagation()
    if (e.target.id === 'regName' && !['ArrowUp', 'ArrowDown'].includes(e.key)) return
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      move(e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 1)
    }
  })
  return {
    get visible() { return dialog.open },
    open() {
      naming = erasing = null
      draw()
      dialog.showModal()
      draw()
    },
    pad(pressed, direction) {
      guide.update()
      if (pressed(1)) return dialog.dispatchEvent(new Event('cancel', { cancelable: true }))
      if (direction && !(simplePad() && pressed(0))) steer(direction)
      const el = document.activeElement
      if (pressed(0) && dialog.contains(el)) el.tagName === 'INPUT' ? move(1) : el.click()
    },
  }
}
