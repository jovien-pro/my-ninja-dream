import { t } from './i18n.js'
import { bijuArts } from './biju.js'
import { schoolFor, affinity } from './discipline.js'
import { techniqueIcon as seal, techniqueColor } from './techniqueIcons.js'
import { hint, simplePad } from './padHints.js'

const $ = (id) => document.getElementById(id)
const kinds = {
  shot: 'Projectile',
  volley: 'Salve',
  beam: 'Jet continu',
  burst: 'Onde autour de toi',
  field: 'Zone ciblée',
  strike: 'Corps à corps',
  rush: 'Ruée',
  bind: 'Entrave',
  blink: 'Déplacement',
  wall: 'Rempart',
  guard: 'Protection',
  heal: 'Soin',
  mode: 'Mode',
  sense: 'Détection',
  clone: 'Clonage',
  summon: 'Invocation',
}
const special = {
  swap: 'Esquive',
  change: 'Changement de tenue',
  recall: 'Récupération',
  strike: 'Ruée',
  steam: 'Onde autour de toi',
  barrage: 'Assaut groupé',
  army: 'Tirs de clones',
  armygiant: 'Tirs de clones',
  palm: 'Frappe à distance',
  kata: 'Corps à corps',
  choir: 'Récupération',
}
const patterns = {
  pair: 'Tir double',
  drill: 'Rafale',
  stars: 'Lancer',
  fan: 'Éventail',
  arc: 'Salve en arc',
}
function category(a) {
  if (a.partner) return 'Ruée avec clone'
  if (a.swap) return 'Échange de position'
  if (a.mark) return 'Téléportation'
  if (a.reflect) return 'Renvoi'
  if ((a.pull && a.kind !== 'blink') || a.seal) return 'Attraction'
  if (a.storm) return 'Tornade'
  if (a.pattern && patterns[a.pattern]) return patterns[a.pattern] + (a.count ? ' × ' + a.count : '')
  if (a.kind) return kinds[a.kind]
  return (
    special[a.id] ||
    (a.group === 5 ? 'Invocation' : a.group === 4 ? 'Mode' : a.copies ? 'Clonage' : 'Projectile')
  )
}
function subtitle(a) {
  return [category(a), affinity(a)].filter(Boolean).join(' · ')
}
const number = (n) => n.toLocaleString('fr-FR', { maximumFractionDigits: 2 })
function details(a, price) {
  const values = [
    ['Chakra', price],
    ['Recharge', number(a.cd) + ' s'],
  ]
  if (a.radius) values.push(['Rayon', number(a.radius) + ' m'])
  if (a.duration) values.push(['Durée', number(a.duration) + ' s'])
  if (a.speed && a.pattern !== 'contact') values.push(['Vitesse', number(a.speed) + ' m/s'])
  else if (a.range && (a.partner || a.pattern !== 'contact')) values.push(['Portée', number(a.range) + ' m'])
  if (a.kind === 'heal') values.push(['Soin', '+' + a.amount + ' PV'])
  if (a.kind === 'clone' || a.id === 'mass' || a.id === 'clone') values.push(['Clones', a.copies])
  if (a.kind === 'mode' || (!a.personal && a.group === 4))
    values.push(['Rayon', '+' + Math.round((a.boost - 1) * 100) + ' %'])
  $('artStats').innerHTML = values
    .map(([label, value]) => '<div><dt>' + label + '</dt><dd>' + value + '</dd></div>')
    .join('')
}
// The same timing drives the arc, the countdown and the actual cast lockout.
function updateButton(button, art, left, price, energy) {
  const meter = button.children[1]
  const seconds = left > 0 ? (Math.ceil(left * 10) / 10).toFixed(1).replace('.', ',') : ''
  if (meter.textContent !== seconds) meter.textContent = seconds
  if (left > 0) meter.style.setProperty('--wait', Math.ceil((360 * left) / art.cd) + 'deg')
  button.classList.toggle('empty', energy < price)
  const title = hint(button.getAttribute('aria-keyshortcuts')) + ' · ' + art.name + ' · ' + price + ' chakra'
  if (button.title !== t(title)) button.title = title
}
export function scrollBook({ preview, pause, rebuild, notify, cost, moves, fire }) {
  const panel = $('scroll'),
    bar = $('hotbar'),
    combo = $('combo')
  const movement = [...$('mobility').querySelectorAll('[data-power]')]
  for (const button of movement)
    button.onclick = () => {
      fire(+button.dataset.power)
      button.blur()
    }
  $('repeatArt').onclick = () => {
    fire(0)
    $('repeatArt').blur()
  }
  const chainWindow = 2.2
  let chainEnd = 0,
    count = 0,
    previous
  function resetCombo() {
    count = chainEnd = 0
    previous = null
    combo.hidden = true
  }
  function trigger(a, time) {
    count = time < chainEnd && a !== previous ? count + 1 : 1
    chainEnd = time + chainWindow
    previous = a
    const button = bar.children[slots.indexOf(a.id)]
    button?.animate(
      [
        { transform: 'scale(0.87)' },
        { transform: 'scale(1.11)', filter: 'brightness(1.7)' },
        { transform: 'scale(1)' },
      ],
      { duration: 255 },
    )
    combo.hidden = count < 2
    if (count > 1) {
      combo.querySelector('strong').textContent = '×' + count
      combo.animate([{ transform: 'scale(1.26)' }, { transform: 'scale(1)' }], {
        duration: 215,
        easing: 'ease-out',
      })
    }
  }
  let slots,
    active,
    current,
    arts,
    byArt,
    memory,
    last = ''
  const search = $('artSearch')
  const normalize = (s) =>
    s
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]/g, '')
  function setFighter(key, name, options = {}) {
    const data = options.school ?? schoolFor(key)
    arts = data.arts
    byArt = new Map(arts.map((a) => [a.id, a]))
    memory = 'konoha.shortcuts' + (key === 'naruto' ? '' : '.' + key)
    if (options.seal) memory += '.seal'
    const initial = options.seal ? bijuArts(arts).map((a) => a.id) : data.defaults
    slots = Array.from({ length: 9 }, (_, i) => initial[i] ?? null)
    try {
      const stored = JSON.parse(localStorage.getItem(memory))
      if (stored?.length === 9 && stored.some(Boolean) && stored.every((id) => id === null || byArt.has(id)))
        slots = [...stored]
    } catch {}
    if (options.slots) slots = [...options.slots]
    if (options.school) {
      // Preserve custom bindings as new lessons become available.
      for (const id of initial) {
        const empty = slots.indexOf(null)
        if (empty >= 0 && !slots.includes(id)) slots[empty] = id
      }
    }
    current = byArt.get(options.active) ?? byArt.get(slots.find(Boolean))
    search.value = ''
    $('artList').replaceChildren()
    $('scrollOwner').textContent =
      name + ' · ' + arts.length + (arts.length === 1 ? ' technique' : ' techniques')
    $('schools').innerHTML = data.groups
      .map((g, i) =>
        arts.some((a) => a.group === i) ? '<button data-group="' + i + '">' + g + '</button>' : '',
      )
      .join('')
    resetCombo()
    active = current
    hotbar()
    choose(active, false)
  }
  function choose(a, announce = true) {
    active = a
    $('activeArt').textContent = a.name
    for (const button of bar.children) button.classList.toggle('equipped', button.dataset.id === a.id)
    if (announce) notify(simplePad() ? a.name : a.name + '  ·  ' + (hint('E') === 'E' ? 'E ou clic droit' : hint('E')))
  }
  function shortcut(i) {
    if (!slots[i]) return notify('Emplacement libre · ' + hint('K') + ' pour attribuer une technique')
    const direct = i < 5
    choose(byArt.get(slots[i]), !direct)
    if (direct) fire(0)
  }
  function hotbar() {
    bar.replaceChildren()
    for (const [i, id] of slots.slice(0, 5).entries()) {
      const art = byArt.get(id),
        button = document.createElement('button')
      const badge = '<kbd data-key="' + (i + 1) + '">' + hint(String(i + 1)) + '</kbd>'
      if (!id) {
        button.className = 'blank'
        button.title = 'Emplacement libre'
        button.innerHTML = badge
        button.onclick = () => open()
        bar.append(button)
        continue
      }
      button.dataset.id = id
      button.classList.toggle('equipped', active === art)
      button.setAttribute('aria-keyshortcuts', i + 1)
      button.setAttribute('aria-label', art.name)
      button.innerHTML = seal(art) + '<span class="cool"></span>' + badge
      button.onclick = () => {
        shortcut(i)
        button.blur()
      }
      bar.append(button)
    }
  }
  function belt() {
    $('slots').innerHTML = slots
      .map((id, i) =>
        !id
          ? '<button class="blank" data-slot="' +
            i +
            '" title="Attribuer ' +
            (i + 1) +
            '">' +
            (i + 1) +
            '</button>'
          : '<button data-slot="' +
            i +
            '" aria-pressed="' +
            (current.id === id) +
            '" title="Attribuer ' +
            (i + 1) +
            ' · ' +
            byArt.get(id).name +
            '">' +
            seal(byArt.get(id)) +
            '<b>' +
            (i + 1) +
            '</b></button>',
      )
      .join('')
  }
  function bind(i) {
    if ($('equipArt').disabled) return
    const from = slots.indexOf(current.id)
    if (from >= 0) slots[from] = slots[i]
    slots[i] = current.id
    try {
      localStorage.setItem(memory, JSON.stringify(slots))
    } catch {}
    hotbar()
    belt()
  }
  function list(group) {
    const words = search.value.trim().split(/\s+/).map(normalize)
    const artsShown = arts.filter((a) => {
      if (!search.value.trim()) return a.group === group
      const full = normalize(
        [a.name, t(a.name), a.alias, a.desc, t(a.desc), subtitle(a), t(subtitle(a)), a.original ? 'creation' : '', a.combo ? 'equipe' : ''].join(
          ' ',
        ),
      )
      return words.every((w) => full.includes(w))
    })
    $('artList').replaceChildren()
    for (const a of artsShown) {
      const entry = document.createElement('button')
      entry.dataset.art = a.id
      entry.style.setProperty('--technique', techniqueColor(a))
      entry.innerHTML = seal(a) + '<span></span><b></b>'
      const summary = document.createElement('em')
      summary.textContent = subtitle(a)
      entry.querySelector('span').append(a.name, summary)
      entry.lastElementChild.title = 'Coût en chakra'
      entry.lastElementChild.textContent = cost(a)
      $('artList').append(entry)
    }
    $('noArts').hidden = !!artsShown.length
    panel.querySelector('.previewArt').hidden = !artsShown.length
    if (!artsShown.length) preview.stop()
    $('equipArt').disabled = !artsShown.length
    return artsShown[0]
  }
  search.oninput = () => {
    const first = list(current.group)
    if (first) pick(first)
    else for (const tab of $('schools').children) tab.setAttribute('aria-pressed', false)
    $('artList').scrollTop = 0
  }
  function pick(a) {
    current = a
    for (const el of $('schools').children)
      el.setAttribute('aria-pressed', !search.value && el.dataset.group == a.group)
    if (!$('artList').querySelector('[data-art="' + a.id + '"]')) list(a.group)
    for (const entry of $('artList').children) {
      entry.setAttribute('aria-pressed', entry.dataset.art === a.id)
      entry.lastElementChild.textContent = cost(byArt.get(entry.dataset.art))
    }
    $('artSeal').innerHTML = seal(a)
    const info = $('artInfo')
    info.querySelector('h3').textContent = a.name
    info.querySelector('p').textContent = a.desc
    info.querySelector('.otherName').textContent = a.alias || ''
    const origin = info.querySelector('small')
    details(a, cost(a))
    $('artCanvas').setAttribute('aria-label', 'Aperçu de ' + a.name + ' · ' + subtitle(a))
    panel.style.setProperty('--technique', techniqueColor(a))
    preview.show(a)
    origin.textContent = a.personal
      ? [
          affinity(a),
          a.rank ? 'Rang ' + a.rank : '',
          a.original ? 'Création du jeu' : 'PDF p. ' + a.page,
          a.book ? 'Roman' : '',
          a.combo ? 'Coopération adaptée en solo' : '',
        ]
          .filter(Boolean)
          .join(' · ')
      : 'Répertoire initial de Naruto'
    belt()
  }
  function show(a) {
    search.value = ''
    list(a.group)
    $('artList').scrollTop = 0
    pick(a)
    $('artList').querySelector('[aria-pressed=true]').scrollIntoView({ block: 'nearest' })
  }
  function open(art = active) {
    pause()
    panel.showModal()
    panel.scrollTop = 0
    show(art)
    $('equipArt').focus({ preventScroll: true })
  }
  function close(equip = false) {
    preview.stop()
    panel.close()
    if (equip && !$('equipArt').disabled && active !== current) choose(current)
    document.activeElement?.blur()
  }
  $('openArts').onclick = () => open()
  $('exitArts').onclick = () => close()
  $('equipArt').onclick = () => close(true)

  panel.onclick = (e) => {
    const b = e.target.closest('button')
    if (!b) return
    if (b.dataset.group) show(arts.find((a) => a.group == b.dataset.group))
    if (b.dataset.art) pick(byArt.get(b.dataset.art))
    if (b.dataset.slot) bind(+b.dataset.slot)
  }
  $('artList').ondblclick = (e) => {
    if (e.target.closest('[data-art]')) close(true)
  }
  $('rebuild').onclick = () => {
    close()
    rebuild()
  }
  $('freeCast').onchange = () => {
    if (!$('equipArt').disabled) pick(current)
  }
  panel.oncancel = (e) => {
    e.preventDefault()
    close()
  }
  function browse(step) {
    const list = $('artList')
    if (!list.children.length) return
    const index = Array.from(list.children).findIndex((b) => b.dataset.art === current.id)
    const next = list.children[(index + step + list.children.length) % list.children.length]
    pick(byArt.get(next.dataset.art))
    next.focus({ preventScroll: true })
    next.scrollIntoView({ block: 'nearest' })
  }
  setFighter('naruto', 'Naruto Uzumaki')
  return {
    setFighter,
    openBook: open,
    shortcut,
    cycle(step) {
      const filled = slots.filter(Boolean)
      const i = filled.indexOf(active.id)
      const next = i < 0 && step < 0 ? filled.length - 1 : (i + step + filled.length) % filled.length
      choose(byArt.get(filled[next]))
    },
    snapshot() {
      return { active: active.id, slots: [...slots] }
    },
    inspect(id) {
      const art = byArt.get(id)
      if (art) open(art)
    },
    equip(id) {
      const art = byArt.get(id)
      if (art) choose(art)
    },
    trigger,
    resetCombo,
    get active() {
      return active
    },
    get open() {
      return panel.open
    },
    get free() {
      return $('freeCast').checked
    },
    get damage() {
      return $('damage').checked
    },
    handle(e, k) {
      const index = /^(Digit|Numpad)[1-9]$/.test(k) ? Number(k.at(-1)) - 1 : -1
      if (panel.open) {
        if (k === 'ArrowUp' || k === 'ArrowDown') {
          e.preventDefault()
          browse(k === 'ArrowUp' ? -1 : 1)
          return true
        }
        if (e.target === search && k !== 'Escape') {
          if (k === 'Enter') {
            e.preventDefault()
            if (!$('equipArt').disabled) close(true)
          }
          return true
        }
        if (index !== -1) bind(index)
        else if (k === 'Escape') close()
        else if (
          k === 'Enter' &&
          document.activeElement?.dataset.art &&
          document.activeElement.dataset.art !== current.id
        )
          pick(byArt.get(document.activeElement.dataset.art))
        else if (k === 'KeyE' || k === 'KeyK' || (k === 'Enter' && document.activeElement?.dataset.art))
          close(true)
        else return true
      } else if (k === 'KeyK') open()
      else if (index !== -1) shortcut(index)
      else return false
      e.preventDefault()
      return true
    },
    update(status, hidden, recharge, energy, time) {
      if (count && time >= chainEnd) resetCombo()
      if (count > 1)
        combo.lastElementChild.style.transform = 'scaleX(' + (chainEnd - time) / chainWindow + ')'
      for (const button of bar.children) {
        const art = byArt.get(button.dataset.id)
        if (!art) continue
        updateButton(button, art, recharge.get(art.id) || 0, cost(art), energy)
      }
      for (const button of movement) {
        const move = moves[button.dataset.power]
        updateButton(button, move, move.left, move.cost, energy)
      }
      if (this.free) status += (status ? '\n' : '') + 'Chakra infini'
      if (!this.damage) status += (status ? '\n' : '') + 'Décor protégé'
      $('sight').hidden = hidden
      if (status !== last) {
        $('artStatus').textContent = last = status
        $('artStatus').hidden = !status
      }
    },
  }
}
