import { freedom } from '../liberte/carnet.js'
import { say } from './typo.js'
import { check } from '../state.js'
import { locate } from '../places.js'
import { byId } from '../../geography.js'
import { ranks } from '../rules.js'
import { teamPage } from './teamPage.js'
import { toggleMember } from './squad.js'
import { simplePad } from '../../padHints.js'
import { menuHints } from './commandes.js'

// The journal of the story: what is under way, what is finished, what the
// story closed on the way. It reads the quest log and decides nothing.
//   ports: { track(id), people(), sound(kind), closed(), faces() → { count, total } }
const esc = (v) => String(v).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const T = (v) => esc(say(v))
const tabs = [['active', 'En cours'], ['team', 'Équipe'], ['liberte', 'Liberté'], ['done', 'Finies'], ['closed', 'Refermées']]
const kinds = { main: 'Histoire principale', side: 'Histoire d’à côté', bond: 'Histoire d’amitié' }
const empty = {
  active: 'Rien en cours. Quelqu’un t’attend sûrement dans une rue voisine.',
  done: 'Aucune histoire finie pour l’instant.', closed: 'Aucune histoire ne s’est arrêtée en route.',
}

// What one page says, apart from its drawing: tested without a browser.
export function chronicle(save, book, id) {
  const q = book.quests[id], s = save.quests[id], over = s.done || s.closed
  const lines = []
  q.steps.forEach((step, i) => {
    if (i > s.step || (i === s.step && s.done)) return
    // A step skipped because of an earlier choice was never lived.
    if (i < s.step && !check(save, step.if)) return
    const state = i < s.step || s.done ? 'done' : s.closed ? 'closed' : 'now', last = lines.at(-1)
    // Two steps in a row may share one goal: one line, at its latest state.
    if (last?.text === step.goal) last.state = state
    else if (step.goal) lines.push({ text: step.goal, state })
  })
  const step = over ? null : q.steps[s.step]
  let where = null
  if (step) {
    const spot = step.spots?.find((_, i) => !s.found.includes(i))
    const at = spot?.at || (step.kind === 'walk' && s.joined ? step.to : step.at || step.to || book.people[step.who]?.at)
    try { where = at ? locate(at) : null } catch {}
  }
  return {
    id, title: q.title, kind: q.kind, letter: q.rank || null, giver: q.from ? book.people[q.from.who]?.name : null, hook: q.hook || '',
    lines, found: step?.spots ? [s.found.length, step.need ?? step.spots.length] : null,
    place: where && { name: where.name, site: byId.get(where.site)?.name || '' }, tracked: save.tracked === id,
  }
}
// The main story first, then the one being followed, then the newest.
export function order(save, book, ids) {
  const weight = (id) => (save.tracked === id ? 0 : book.quests[id].kind === 'main' ? 1 : 2)
  return ids.map((id, i) => ({ id, i })).sort((a, b) => weight(a.id) - weight(b.id) || b.i - a.i).map((x) => x.id)
}

export function journal({ save, book, log, ports = {}, host = document.body }) {
  const dialog = document.createElement('dialog')
  dialog.id = 'sagaJournal'
  dialog.setAttribute('translate', 'no')
  dialog.setAttribute('aria-labelledby', 'jTitle')
  host.append(dialog)
  const extra = freedom(save, ports, dialog)
  const guide = menuHints(true)
  let view = 'active', chosen = null, filter = 'all'

  function draw(focus) {
    const pages = log.journal(), team = view === 'team'
    const outside = view === 'liberte'
    const old = dialog.querySelector('.lbMain')?.scrollTop || 0
    const ids = team || outside ? [] : view === 'active' ? order(save, book, pages.active) : [...pages[view]].reverse()
    const scroll = focus?.[0] === 'recruit' ? dialog.querySelector('.teamGrid')?.scrollTop : 0
    if (!ids.includes(chosen)) chosen = ids[0] ?? null
    const c = chosen && chronicle(save, book, chosen), faces = ports.faces?.(), top = dialog.querySelector('.jList')?.scrollTop || 0
    dialog.innerHTML = `<header><div><small>${esc(save.name)} · ${T(ranks[save.rank])}</small><h2 id="jTitle">${T('Journal')}</h2></div>
      ${faces ? `<button type="button" class="jFaces" data-act="people">${T('Carnet de rencontres')} <b>${faces.count} / ${faces.total}</b></button>` : ''}
      <button type="button" class="jClose" data-act="close" aria-label="${T('Fermer')}"><svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>
      <div class="jTabs" role="tablist">${tabs.map(([id, name]) => `<button type="button" role="tab" aria-selected="${view === id}" data-act="tab" data-arg="${id}">${T(name)} <b>${id === 'team' ? (save.squad?.length || 0) + '/2' : id === 'liberte' ? '' : pages[id].length}</b></button>`).join('')}</div>
      ${outside ? extra.html() : team ? teamPage(save.squad, filter, {bonds: save.bonds}) : `<div class="jPage">${c ? `<div class="jList">${ids.map((id) => {
        const q = book.quests[id]
        return `<button type="button" class="jItem ${q.kind}${id === chosen ? ' on' : ''}" data-act="read" data-arg="${esc(id)}"${id === chosen ? ' aria-current="true"' : ''}><strong>${T(q.title)}</strong><small>${T(kinds[q.kind] || kinds.side)}${save.tracked === id ? ' · ' + T('suivie') : ''}</small></button>`
      }).join('')}</div>
      <article class="jStory ${c.kind}"><small>${T(kinds[c.kind] || kinds.side)}${c.letter ? ' · ' + T('Rang') + ' ' + c.letter : ''}</small><h3>${T(c.title)}</h3>
        ${c.hook ? `<p class="jHook">${T(c.hook)}</p>` : ''}${c.giver ? `<p class="jGiver">${T('Demandé par')} ${T(c.giver)}</p>` : ''}
        <ol>${c.lines.map((l) => `<li class="${l.state}">${T(l.text)}${l.state === 'now' && c.found ? ` <b>${c.found[0]} / ${c.found[1]}</b>` : ''}</li>`).join('')}</ol>
        ${c.place ? `<p class="jPlace">${T(c.place.name)}${c.place.site && c.place.site !== c.place.name ? ' · ' + T(c.place.site) : ''}</p>` : ''}
        ${view === 'active' ? `<button type="button" class="jFollow" data-act="track" data-arg="${esc(c.id)}" ${c.tracked ? 'disabled' : ''}>${T(c.tracked ? 'Le repère te guide' : 'Suivre cette histoire')}</button>` : view === 'closed' ? `<p class="jEnd">${T('Elle s’est arrêtée ici.')}</p>` : ''}</article>`
      : `<p class="jEmpty">${T(empty[view])}</p>`}</div>`}`
    guide.place(dialog.querySelector('header > div'))
    if (outside) {
      extra.mount()
      if (focus?.[0] === 'liberte' && !focus[1].startsWith('nav.') && focus[1] !== 'hit') dialog.querySelector('.lbMain').scrollTop = old
    }
    const list = dialog.querySelector('.jList')
    if (list) list.scrollTop = top
    if (scroll) dialog.querySelector('.teamGrid').scrollTop = scroll
    const at = focus && [...dialog.querySelectorAll('[data-act]')].find((b) => b.dataset.act === focus[0] && (!focus[1] || b.dataset.arg === focus[1]) && !b.disabled && !b.matches('.teamSlot'))
    ;(at || dialog.querySelector('.jItem.on') || dialog.querySelector('[role=tab][aria-selected=true]'))?.focus({ preventScroll: !focus })
  }
  const run = {
    close: () => dialog.close(),
    liberte(key) {
      const next = extra.act(key)
      if (!dialog.open) return
      if (next === 'team') return run.tab('team')
      ports.sound?.('bell')
      draw(['liberte',next || key])
    },
    tab(id) { extra.leave(); view = id; chosen = null; draw(['tab', id]) },
    filter(id) { filter = id; draw(['filter', id]) },
    recruit(id) {
      const next = toggleMember(save.squad, id)
      if (next.length === save.squad?.length) return
      save.squad = next
      ports.team?.(next)
      ports.sound?.('bell')
      draw(['recruit', id])
    },
    read(id) {
      chosen = id
      draw(['read', id])
      // On a phone the story opens under the list.
      if (matchMedia('(max-width: 760px)').matches) dialog.querySelector('.jStory')?.scrollIntoView({ block: 'nearest' })
    },
    track(id) { ports.track?.(id); ports.sound?.('bell'); draw(['read', id]) },
    people() { dialog.close(); ports.people?.() },
  }
  const step = (by) => run.tab(tabs[(tabs.findIndex(([id]) => id === view) + by + tabs.length) % tabs.length][0])
  function move(dx, dy) {
    const here = document.activeElement
    if (simplePad()) {
      const tab = dialog.querySelector('[aria-selected=true]')
      if (!dialog.contains(here) || here?.matches('header button')) return tab?.focus()
      if (dy < 0 && here?.matches('[role=tab]')) return dialog.querySelector('.jFaces')?.focus()
      if (dy > 0 && here === tab && view === 'team') return dialog.querySelector('.teamChoice')?.focus()
      if (dy < 0 && here?.matches('.teamFilters button') && !save.squad?.length) return tab?.focus()
      if (view === 'liberte' && dialog.querySelector('.lbLane')) {
        return dialog.querySelector(here?.dataset.arg === 'hit' ? '[data-arg=cancel]' : '[data-arg=hit]')?.focus()
      }
      // Some chronicle pages and village notes have no active buttons.
      // Let the stick scroll the text and return left to the list.
      if (here?.matches('.jStory, .lbMain')) {
        if (dx < 0) return dialog.querySelector('.jItem.on, .lbNav .on')?.focus()
        if (dy) here.scrollTop += dy * Math.max(48, here.clientHeight / 3)
        return
      }
      if (dx > 0 && here?.matches('.jItem, .lbNav button')) {
        const page = dialog.querySelector('.jStory, .lbMain')
        if (page && !page.querySelector('button:not(:disabled)')) {
          page.tabIndex = -1
          page.focus()
          return
        }
      }
      if (here?.matches('.jFollow')) return dialog.querySelector('.jItem.on')?.focus()
    }
    if (dx && here?.matches('[role=tab]')) return step(dx)
    if (view === 'liberte') {
      const all = [...dialog.querySelectorAll('[role=tab][aria-selected=true], .lb button:not(:disabled)')]
      const nav = dialog.querySelector('.lb .lbNav .on')
      const next = dx && here?.closest('.lb .lbNav') && dx>0 ? dialog.querySelector('.lbMain button:not(:disabled)') :
        dx<0 && here?.closest('.lbMain') ? nav : all[all.indexOf(here)+dy+dx]
      next?.focus()
      return
    }
    if (view === 'team') {
      const rows = [[dialog.querySelector('[aria-selected=true]')], [...dialog.querySelectorAll('.teamHead button')], [...dialog.querySelectorAll('.teamFilters button')]]
      const grid = dialog.querySelector('.teamGrid')
      const cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length
      const cards = [...grid.children]
      for (let i = 0; i < cards.length; i += cols) rows.push(cards.slice(i, i + cols))
      const row = Math.max(0, rows.findIndex(r => r.includes(here)))
      const next = rows[row + dy]
      if (next) next[Math.max(0, Math.min(next.length - 1, rows[row].indexOf(here) + dx))]?.focus()
      return
    }
    if (dx) return dialog.querySelector(dx > 0 ? '.jFollow:not(:disabled)' : '.jItem.on')?.focus()
    const all = [...dialog.querySelectorAll('[role=tab][aria-selected=true], .jItem')], next = all[all.indexOf(here) + dy]
    if (!next) return
    next.matches('.jItem') ? run.read(next.dataset.arg) : next.focus()
  }
  dialog.addEventListener('click', (e) => {
    if (e.target === dialog) return dialog.close()
    const b = e.target.closest('[data-act]')
    if (b && !b.disabled) run[b.dataset.act](b.dataset.arg)
  })
  dialog.addEventListener('keydown', (e) => {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]
    if (view==='liberte' && dialog.querySelector('.lbLane') && ['KeyC','Enter','Space'].includes(e.code)) {
      if (!e.repeat) run.liberte('hit')
    } else if (way) move(...way)
    else if (e.code === 'KeyJ') dialog.close()
    else if (e.key === 'PageDown' || e.key === 'PageUp') step(e.key === 'PageDown' ? 1 : -1)
    else return e.stopPropagation()
    e.preventDefault()
    e.stopPropagation()
  })
  dialog.addEventListener('close', () => { extra.leave(); ports.closed?.() })
  return {
    open(tab = 'active') {
      if (dialog.open) return
      view = tab === 'team' ? 'team' : ['liberte','train'].includes(tab) ? 'liberte' : 'active'
      if(view==='liberte') extra.select(tab)
      filter = 'all'
      chosen = save.tracked
      draw()
      dialog.showModal()
      const first = view === 'team' ? '.teamChoice' : view === 'liberte' ? '.lb .lbNav .on' : '.jItem.on'
      dialog.querySelector(simplePad() && tab === 'active' ? '[role=tab][aria-selected=true]' : first)?.focus()
    },
    pad(pressed, dir) {
      if (!dialog.open) return false
      guide.update()
      if (simplePad() && pressed(1) && dialog.querySelector('.lbLane')) run.liberte('cancel')
      else if (pressed(1)) dialog.close()
      else if (pressed(4)) step(-1)
      else if (pressed(5)) step(1)
      else if (pressed(0) && simplePad() && document.activeElement?.matches('[role=tab][aria-selected=true]')) move(0, 1)
      else if (pressed(0)) document.activeElement?.closest('#sagaJournal [data-act]')?.click()
      else if (dir) move(...{ 12: [0, -1], 13: [0, 1], 14: [-1, 0], 15: [1, 0] }[dir])
      return true
    },
    get active() { return dialog.open },
    dispose: () => { extra.leave(); dialog.remove() },
  }
}
