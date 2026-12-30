import { combined, bondOf } from '../combat/liberte.js'
import { portraits } from '../../castGallery.js'
import { recruits, selection, styles } from './squad.js'
import { say } from './typo.js'

const text = value => String(say(value)).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')
const portrait = id => `<img alt="" src="${portraits[id]}" draggable="false">`
const cross = '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M5 5l14 14M5 19 19 5"/></svg>'
const check = '<svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><path d="M3 10l5 5L18 4"/></svg>'

function slot(id, n, bonds) {
  if (!id) return `<div class="teamSlot vacant"><i>0${n}</i><span>${text('Place libre')}</span></div>`
  const { person, style } = recruits.get(id)
  const bond = bondOf(bonds, id)
  const detail = !bonds ? styles[style].detail : bond >= 2 ? combined[style] : 'Lien ' + bond + '/2 · Gagnez ensemble'
  return `<button type="button" class="teamSlot" data-act="recruit" data-arg="${id}" aria-label="${text('Retirer')} ${text(person.name)}">
    ${portrait(id)}<span><strong>${text(person.name)}</strong><small>${text(detail)}</small></span>${cross}</button>`
}

export function teamPage(ids, filter = 'all', { bonds, back = 'Retour au jeu', help = 'Choisis jusqu’à deux alliés. Ils te suivent et combattent automatiquement en mission.' } = {}) {
  const team = selection(ids), full = team.length === 2
  const list = [...recruits].filter(([, p]) => filter === 'all' || p.style === filter)
  const tabs = [['all', 'Tous'], ...Object.entries(styles).map(([id, s]) => [id, s.name])]
  return `<div class="teamPage">
    <div class="teamHead">
      <div class="teamSlots">${slot(team[0], 1, bonds)}${slot(team[1], 2, bonds)}</div>
      <button type="button" class="teamGo" data-act="close">${text(back)}</button>
      <div class="teamHelp" role="status">${text(bonds && team.some(id => bondOf(bonds, id) >= 2) ? 'Duo prêt. Lance une technique offensive pour attaquer ensemble.' : full ? 'Équipe complète. Retire un allié pour en choisir un autre.' : help)}</div>
    </div>
    <div class="teamFilters">${tabs.map(([id, name]) => `<button type="button" data-act="filter" data-arg="${id}" aria-pressed="${filter === id}">${text(name)}</button>`).join('')}<span>${list.length} ${text('ninjas')}</span></div>
    <div class="teamGrid">${list.map(([id, { person, technique, style }]) => {
      const active = team.includes(id), role = styles[style]
      return `<button type="button" class="teamChoice" data-style="${style}" data-act="recruit" data-arg="${id}" aria-pressed="${active}" aria-disabled="${full && !active}" title="${text(person.name)} · ${text(role.detail)}">
        ${portrait(id)}<span><small>${text(role.name)}${bonds && bondOf(bonds, id) ? bondOf(bonds, id) >= 2 ? ' · Duo' : ' · 1/2' : ''}</small><strong>${text(person.name)}</strong><em>${text(technique)}</em></span>
        ${active ? '<i>' + check + '</i>' : ''}</button>`
    }).join('')}</div>
  </div>`
}
