import { say as phrase } from '../monde/typo.js'

// The plate of a great opponent: the movement of the duel, the gauge of its rule
// and the sentence that teaches it. Also the count of a group and the meals.
//   const hud = bossHud()      hud.update(saga.status, dt) every frame
//   hud.say(text)              a short sentence above the plate, in any fight
const make = (tag, name, parent) => {
  const el = document.createElement(tag)
  el.className = name
  parent.append(el)
  return el
}
export function bossHud(host = document.getElementById('hud') || document.body) {
  const root = make('section', 'bossPlate', host)
  root.setAttribute('translate', 'no')
  root.setAttribute('aria-label', phrase('Règle du duel'))
  root.hidden = true
  const said = make('p', 'bossSaid', root), head = make('div', 'bossHead', root), name = make('strong', '', head), pips = make('span', 'bossPips', head)
  const track = make('div', 'bossTrack', root), fill = make('i', '', track), label = make('span', '', track)
  const wary = make('span', 'bossWary', head)
  const hint = make('p', 'bossHint', root), side = make('small', 'bossSide', root)
  hint.setAttribute('aria-live', 'polite')
  said.setAttribute('role', 'status')
  said.hidden = wary.hidden = true
  // The word melee/ writes above the opponent, for eyes that are on the plate.
  wary.textContent = phrase('Méfiance')
  const last = {}
  let left = 0
  const put = (key, el, value) => {
    if (last[key] === value) return
    last[key] = value
    el.textContent = phrase(value)
  }
  return {
    root,
    say(text) {
      left = 1.7 + text.length / 16
      said.textContent = phrase(text)
    },
    update(s, dt = 0) {
      left = s ? Math.max(0, left - dt) : 0
      const known = !!s && !!(s.phase || s.group), on = known || left > 0
      if (root.hidden === on) root.hidden = !on
      if (said.hidden === left > 0) said.hidden = !left
      if (!on) return
      head.hidden = hint.hidden = !known
      if (!known) track.hidden = side.hidden = true
      if (!known) return
      side.hidden = false
      put('name', name, s.phase ? s.phase.name : s.group.count > 1 ? 'Vague ' + (s.group.index + 1) + ' sur ' + s.group.count : 'Groupe')
      const dots = s.phase ? s.phase.count + ':' + s.phase.index : ''
      if (last.dots !== dots) {
        last.dots = dots
        pips.replaceChildren(...Array.from({ length: s.phase?.count || 0 }, (_, i) => Object.assign(document.createElement('i'), { className: i < s.phase.index ? 'past' : i === s.phase.index ? 'here' : '' })))
      }
      track.hidden = !s.gauge
      if (s.gauge) {
        put('label', label, s.gauge.name)
        fill.style.transform = `scaleX(${Math.min(1, Math.max(0, s.gauge.value)).toFixed(3)})`
        root.classList.toggle('good', !!s.gauge.good)
      }
      wary.hidden = !(s.wary > 0)
      if (!wary.hidden) wary.style.setProperty('--left', Math.min(1, s.wary / 4).toFixed(2))
      root.classList.toggle('shut', s.shut)
      root.style.setProperty('--pulse', Math.max(0, s.pulse || 0).toFixed(2))
      put('hint', hint, s.hint || (s.group ? s.group.left + (s.group.left > 1 ? ' adversaires debout' : ' adversaire debout') : ''))
      put('side', side, s.gap > 4 ? 'Bien plus fort que toi' : '')
    },
    dispose: () => root.remove(),
  }
}
