import { t } from '../../i18n.js'

// The page 'Rencontres', the village plans and the atlas while a story runs:
// who was met, how many are left, and where. Cards, pins and people belong to
// the game. They are only dressed here, and given back when the story is over.
const $ = (id) => document.getElementById(id)
const stranger = 'Visage inconnu', stamp = 'Rencontré'
const jade = '#175a50', ivory = '#fff0c1'
const views = { all: 'Tous', unknown: 'À rencontrer', met: 'Rencontrés', beaten: 'Vaincus' }
const kept = { all: () => true, unknown: (entry) => !entry, met: (entry) => !!entry, beaten: (entry) => entry?.won > 0 }

const many = (n, word) => n + ' ' + word + (n > 1 ? 's' : '')
const list = (...parts) => parts.filter(Boolean).join(' · ')
const where = (person) => person.address || 'Konoha · ' + person.spot
export const tally = ({ met, total }) => met + ' / ' + total + ' rencontrés'
export const record = (letter, { won, lost }) => list('Rang ' + letter, won && many(won, 'victoire'), lost && many(lost, 'défaite'))
// Index of the numbered place of the centre plan next to somebody.
export function nearest(places, p) {
  const far = places.map(([, x, z]) => Math.hypot(x - p.x, z - p.z))
  return far.indexOf(Math.min(...far))
}

function make(tag, name = '', text = '') {
  const el = document.createElement(tag)
  el.className = name
  el.textContent = text
  return el
}
function label({ card }, art, action, who) {
  const button = card.querySelector('[data-meet]')
  card.querySelector('.shinobiArt').setAttribute('aria-label', art)
  button.firstChild.data = action
  button.setAttribute('aria-label', who)
}
// A name of the centre plan, in the list and on the drawing.
function sign({ person, tag, marker }, places, name) {
  tag.lastChild.data = marker.lastChild.data = name
  marker.title = name + ' · ' + places[person.place][0]
}

let undo = null
// The free game gets its own page back, the first time it opens it again.
export function undress() {
  undo?.()
  undo = null
}

//   notebook        meetings.js
//   roster          every character already placed in the world
//   seek(person)    follows somebody, or stops following them; sought() is that person
export function faces({ notebook, roster, seek, sought }) {
  undress()
  const names = new Map([['', 'Tous les lieux'], ...roster.filter((p) => p.siteId).map((p) => [p.siteId, p.location])])
  // Three people of the centre have no page in the notebook: they keep their name.
  const known = (person) => !person.character || !!notebook.entry(person.character)
  const follows = (person) => sought()?.character === person.character
  const action = (person) => (follows(person) ? 'Ne plus suivre' : 'Indiquer')
  const left = (site) => notebook.at(site).left
  let view = 'all', page = null

  // What the notebook adds to the page, made once.
  function build(heroes, tags, places) {
    const head = make('div', 'faceHead'), choice = make('div', 'faceFilter'), tip = make('div', 'padTip'), seal = make('span', 'faceStamp', stamp)
    choice.setAttribute('role', 'group')
    choice.setAttribute('aria-label', 'Filtrer par rencontre')
    for (const [id, text] of Object.entries(views)) {
      const button = make('button', '', text)
      button.type = 'button'
      button.dataset.view = id
      button.onclick = () => {
        view = id
        press()
        $('peopleSite').dispatchEvent(new Event('change'))
      }
      choice.append(button)
    }
    $('peopleHour').before(head)
    $('peopleFilters').append(choice)
    $('padPeople').after(tip)
    $('portraitImage').after(seal)
    const cards = heroes.map(({ person, card }) => {
      const own = [...card.querySelectorAll('h4, .shinobiRole, .loadout')]
      const title = make('h4', '', stranger), mark = make('span', 'faceStamp', stamp), line = make('span', 'faceDuel')
      own[0].before(title)
      card.querySelector('.shinobiArt').append(mark)
      card.querySelector('.shinobiSpot').before(line)
      return { person, card, own, title, mark, line }
    })
    undo = () => {
      for (const el of [head, choice, tip, seal]) el.remove()
      for (const c of cards) {
        for (const el of [c.title, c.mark, c.line]) el.remove()
        for (const el of c.own) el.hidden = false
        delete c.card.dataset.face
        c.card.classList.remove('sought')
        label(c, 'Agrandir le portrait de ' + c.person.name, 'Rejoindre', 'Rejoindre ' + c.person.name)
      }
      for (const option of $('peopleSite').options) if (names.has(option.value)) option.textContent = names.get(option.value)
      for (const row of tags) sign(row, places, row.person.name)
      places.forEach(([name], i) => count(...spots(i), name, []))
      $('peopleSite').value = $('peopleSearch').value = ''
      delete $('portraitSheet').dataset.face
      $('portraitMeet').textContent = 'Rejoindre'
      $('portraitDuel').disabled = false
    }
    return { head, choice, tip, seal, cards }
  }
  function press() {
    for (const button of page.choice.children) button.setAttribute('aria-pressed', String(button.dataset.view === view))
  }
  function dress(heroes, tags, places) {
    page ||= build(heroes, tags, places)
    const { count: met, total, beaten, goal } = notebook
    page.head.replaceChildren(make('strong', '', list(tally({ met, total }), beaten && many(beaten, 'vaincu'))))
    if (goal) {
      const bar = make('progress')
      bar.max = goal.target
      bar.value = goal.count
      bar.setAttribute('aria-hidden', 'true')
      page.head.append(make('span', '', goal.text + ' · ' + goal.count + ' / ' + goal.target), bar)
    }
    press()
    for (const option of $('peopleSite').options) {
      if (!names.has(option.value)) continue
      const at = option.value ? notebook.at(option.value) : { met, total }
      option.textContent = names.get(option.value) + ' · ' + at.met + ' / ' + at.total
    }
    for (const c of page.cards) {
      const { person, card } = c, entry = notebook.entry(person.character), who = entry ? person.name : stranger + ' · ' + where(person)
      card.dataset.face = entry ? 'met' : 'unknown'
      card.classList.toggle('sought', follows(person))
      for (const el of c.own) el.hidden = !entry
      c.title.hidden = !!entry
      c.mark.hidden = c.line.hidden = !entry
      if (entry) c.line.textContent = record(notebook.rating(person), entry)
      label(c, entry ? 'Agrandir le portrait de ' + who : who, action(person), action(person) + ' · ' + who)
    }
    // The game's own line for the pad speaks of playing them and of duels.
    const pad = $('padPeople').textContent.split('·').map((part) => part.trim())
    page.tip.textContent = pad[3] ? [pad[0], $('portraitMeet').dataset.pad + '   Indiquer', pad[3]].join('     ·     ') : ''
    centre(tags, places)
  }
  // The large portrait, once the game has filled it.
  function sheet(person) {
    const entry = notebook.entry(person.character)
    $('portraitSheet').dataset.face = entry ? 'met' : 'unknown'
    page.seal.hidden = !entry
    $('portraitMeet').textContent = action(person)
    $('portraitDuel').disabled = true
    if (entry) return $('portraitGear').append(make('div', 'faceDuel', record(notebook.rating(person), entry)))
    $('portraitName').textContent = stranger
    $('portraitRole').textContent = $('portraitGear').textContent = ''
  }
  // Each time the page opens, it shows the place where the player stands.
  function open(site) {
    view = 'all'
    $('peopleSearch').value = ''
    $('peopleSite').value = notebook.at(site).total ? site : ''
    $('peopleList').scrollTop = 0
  }
  // Somebody not met yet is only found by their place, never by a name or a power.
  const words = (person) => (known(person) ? null : where(person) + ' ' + t(where(person)))
  const hides = (person, site) => {
    const entry = notebook.entry(person.character)
    return !kept[view](entry) || (site === '@biju' && !entry)
  }

  // One numbered pin of a plan and its row: how many faces are left there, and
  // the names of those already met.
  function count(pin, row, box, name, group) {
    pin.querySelector('.faceCount')?.remove()
    box.querySelector('.faceNote')?.remove()
    pin.title = name
    row.removeAttribute('title')
    if (!group.length) return
    const met = group.filter(known), missing = group.length - met.length
    const note = list(tally({ met: met.length, total: group.length }), met.map((p) => p.name).join(', '))
    pin.title = row.title = name + ' · ' + note
    if (missing) {
      const badge = make('i', 'faceCount', missing)
      badge.setAttribute('aria-hidden', 'true')
      pin.append(badge)
    }
    box.append(make('small', 'faceNote', note))
  }
  // A kind of district can stand twice in one village, like the two summits of
  // Kumo. Its people live in the first.
  function ward(plan, district, row, pin) {
    const own = district.kind && plan.districts.find((d) => d.kind === district.kind) === district
    count(pin, row, row.querySelector('span'), district.name, own ? notebook.people(plan.site.id).filter((p) => p.wardKind === district.kind) : [])
  }
  const spots = (i) => {
    const row = $('places').children[i]
    return [$('pins').querySelectorAll('.pin')[i], row, row]
  }
  function centre(tags, places) {
    for (const row of tags) sign(row, places, known(row.person) ? row.person.name : stranger)
    const around = notebook.people('konoha').filter((p) => p.wardKind === 'center')
    places.forEach(([name], i) => count(...spots(i), name, around.filter((p) => nearest(places, p) === i)))
  }

  // The atlas. The badge hangs under the point: the seals of the story stand above.
  const half = (n) => (n > 9 ? 16 : 13)
  function room(site, x, y, r) {
    const n = left(site)
    return n ? [[x - half(n), y + r - 1, x + half(n), y + r + 14]] : []
  }
  function badge(c, site, x, y, r) {
    const n = left(site), w = half(n)
    if (!n) return
    c.save()
    c.translate(x, y + r + 6.5)
    c.lineCap = 'round'
    for (const [size, tint] of [[15, ivory], [12, jade]]) {
      c.beginPath()
      c.moveTo(7.5 - w, 0)
      c.lineTo(w - 7.5, 0)
      c.lineWidth = size
      c.strokeStyle = tint
      c.stroke()
    }
    // Head and shoulders, then the number.
    c.fillStyle = ivory
    c.beginPath()
    c.arc(7.5 - w, -2.2, 1.9, 0, Math.PI * 2)
    c.fill()
    c.beginPath()
    c.arc(7.5 - w, 4, 3.3, Math.PI, 0)
    c.fill()
    c.font = '700 10px system-ui, sans-serif'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.fillText(n, 4.5, 0.5)
    c.restore()
  }
  const row = (site) => {
    const at = notebook.at(site)
    return at.total ? ' · ' + tally(at) : ''
  }
  return { dress, sheet, open, seek, words, hides, ward, left, room, badge, row }
}
