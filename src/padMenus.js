import { simplePad } from './padHints.js'

const $ = (id) => document.getElementById(id)
const find = (selector) => document.querySelector(selector)
const all = (selector) => Array.from(document.querySelectorAll(selector))
const wrap = (i, n) => (i + n) % n
const first = (selector) => find(selector + '[aria-pressed=true]') || find(selector)
const row = (selector) => all(selector).filter((el) => !el.disabled && el.getClientRects().length)
const column = (selector) => row(selector).map((el) => [el])

function focus(el) {
  if (!el) return
  el.focus({ preventScroll: true })
  const card = el.closest('.shinobiCard')
  const target = card && card.offsetHeight <= $('peopleList').clientHeight ? card : el
  target.scrollIntoView({ block: 'nearest', inline: 'nearest' })
}

function cycle(buttons, selected, step) {
  buttons[wrap(buttons.indexOf(selected) + step, buttons.length)]?.click()
}

function changeFilter(el, step) {
  el.selectedIndex = wrap(el.selectedIndex + step, el.options.length)
  el.dispatchEvent(new Event('change'))
}

// Navigation follows the visible rows, including the responsive portrait grid.
// Use the game's buttons so travel, equipment and filters keep their normal effects.
function rows(view) {
  if (view === 'arts')
    return [
      ...(simplePad() ? [row('#schools button')] : []),
      ...column('#artList button'),
      row('.stageTools button, #equipArt'),
      row('#slots button'),
      [$('weaponSummary')],
      row('.practice input, #rebuild'),
    ]
  if (view === 'atlas')
    return [
      row('.at-filters button'),
      row('.at-count select'),
      ...column('.at-list button'),
      row('.at-choices button'),
      row('.at-nav button, .at-mark button, [data-op=local]'),
    ]
  const result = [row('#menu nav button')]
  if (view === 'help') result.push(row('#padSimpleToggle'))
  if (view === 'map') result.push(...column('#places button'))
  if (view === 'wards') result.push(...column('#wardList button'), row('#wardActions button'))
  if (view === 'people') {
    result.push(row('#peopleHour, #v4Only'), row('.faceFilter button'), [$('peopleSite')])
    const cards = all('.shinobiCard:not([hidden]) .shinobiArt')
    const width = getComputedStyle($('peopleList')).gridTemplateColumns.split(' ').length
    for (let i = 0; i < cards.length; i += width) result.push(cards.slice(i, i + width))
  }
  result.push(row('#menu footer button'))
  return result
}

function navigate(view, current, dx, dy) {
  if (current.id === 'padSimpleToggle' && dy < 0) return focus($('tabHelp'))
  if (dx && current.tagName === 'SELECT') return changeFilter(current, dx)
  const lines = rows(view).filter((line) => line.length)
  let r = lines.findIndex((line) => line.includes(current))
  if (r < 0) return focus(lines[0][0])
  let col = lines[r].indexOf(current)
  if (dy) {
    r = wrap(r + dy, lines.length)
    col = Math.min(col, lines[r].length - 1)
  } else col = wrap(col + dx, lines[r].length)
  const next = lines[r][col]
  if (next.dataset.art || next.closest('#wardList')) next.click()
  focus(next)
}

export function padMenus(book) {
  function atlasList() {
    if (!find('.at-list').getClientRects().length) book.browse(true)
    focus(find('.at-current') || find('.at-list button') || find('.at-filters button'))
  }
  function enter(view) {
    if (view === 'atlas') return atlasList()
    if (view === 'people' && document.activeElement.matches('.shinobiArt')) return
    if (view === 'people')
      return focus(
        find('.shinobiCard.chosen:not([hidden]) .shinobiArt') ||
          find('.shinobiCard:not([hidden]) .shinobiArt') ||
          $('peopleSite'),
      )
    if (view === 'portrait') return focus(simplePad() ? row('#portraitMeet, #portraitPlay, #portraitDuel, #portraitUlt')[0] : $('portraitPlay'))
    if (view === 'arts') return focus(first('#artList button') || $('freeCast'))
    if (view === 'wards') return focus(find('#wardList .selected'))
    if (view === 'map') return focus(find('#places button'))
    focus($('tabHelp'))
    $('menu').scrollTop = 0
  }

  function update(view, pressed, direction, rx, ry, dt) {
    if (!document.activeElement?.closest('#menu, #portraitSheet, #atlas, #scroll')) enter(view)
    const current = document.activeElement
    const dx = (direction === 15) - (direction === 14)
    const dy = (direction === 13) - (direction === 12)
    const tab = pressed(5) - pressed(4)
    const page = pressed(7) - pressed(6)
    const back = pressed(1)
    if (ry && view !== 'atlas') {
      const area = $(view === 'arts' ? 'scroll' : view === 'portrait' ? 'portraitSheet' : 'menu')
      area.scrollTop += ry * dt * 600
    }
    if (view === 'portrait') {
      if (back || pressed(9)) return $('portraitClose').click()
      if (simplePad()) {
        const choices = row('#portraitMeet, #portraitPlay, #portraitDuel, #portraitUlt')
        if (dy) return focus(choices[wrap(choices.indexOf(current) + dy, choices.length)])
        if (pressed(0)) return (choices.includes(current) ? current : choices[0])?.click()
      }
      if (dx || dy || tab) return $(dx + dy + tab < 0 ? 'portraitPrev' : 'portraitNext').click()
      if (pressed(0)) $('portraitPlay').click()
      else if (pressed(2)) $('portraitMeet').click()
      else if (pressed(3)) $('portraitDuel').click()
      else if (pressed(7) && !$('portraitUlt').hidden) $('portraitUlt').click()
      return
    }
    if (view === 'arts') {
      if (back || pressed(9)) return $('exitArts').click()
      if (tab) {
        cycle(all('#schools button'), first('#schools button'), tab)
        return enter(view)
      }
      if (simplePad() && pressed(0) && current.closest('#schools')) {
        current.click()
        return enter(view)
      }
      if (pressed(2)) return focus(first(current.dataset.slot ? '#artList button' : '#slots button'))
      if (current.dataset.art && pressed(0)) return $('equipArt').click()
      if (current.dataset.art && dx) return focus(dx > 0 ? $('pausePreview') : first('#slots button'))
      if (current.dataset.slot && pressed(0)) {
        current.click()
        return focus($('slots').children[current.dataset.slot])
      }
    } else if (view === 'atlas') {
      if (pressed(9)) return find('[data-op=close]').click()
      if (tab) {
        find('[data-op=local]').click()
        if (tab < 0) $('tabHelp').click()
        else if (!$('tabWards').hidden) $('tabWards').click()
        return
      }
      if (back) {
        if (current.closest('.at-choices')) return atlasList()
        return find('[data-op=close]').click()
      }
      if (pressed(3)) return find('[data-op=local]').click()
      if (rx || ry) book.pan(rx * dt * 550, ry * dt * 550)
      if (page) book.zoom(1.48 ** page)
      if (pressed(2) || (current.dataset.place && pressed(0))) {
        if (pressed(2)) book.selectCenter()
        else current.click()
        return focus(find('[data-op=go]'))
      }
    } else {
      if (back || pressed(9) || (view === 'people' && pressed(8))) return $('back').click()
      if (tab) {
        cycle(row('#menu nav button'), find('#menu nav .active'), tab)
        return
      }
      if (view === 'people' && current.matches('.shinobiArt')) {
        const card = current.closest('.shinobiCard')
        if (pressed(2)) return card.querySelector('[data-play]').click()
        if (pressed(3)) return card.querySelector('[data-challenge]').click()
        if (page) {
          const cards = all('.shinobiCard:not([hidden]) .shinobiArt')
          return focus(cards[Math.max(0, Math.min(cards.length - 1, cards.indexOf(current) + page * 12))])
        }
      }
      if (view === 'wards' && pressed(0) && current.closest('#wardList')) {
        current.click()
        return focus($('visitWard'))
      }
    }
    if (dx || dy) return navigate(view, current, dx, dy)
    if (pressed(0)) {
      if (current.tagName === 'SELECT') changeFilter(current, 1)
      else current.click()
    }
  }
  return { enter, update }
}
