import { t } from '../../i18n.js'
import { kinds } from '../rules.js'
import { gap } from '../places.js'
import { byId } from '../../geography.js'
import { station } from './journey.js'
import { gateway, known, named } from './routes.js'

// The story on the game's two maps: the plan of a village (buttons over the
// drawing) and the atlas of the world (drawn on its canvas), plus the rule for
// moving from a map while a story runs.
const weight = (m) => (m.tracked ? 0 : m.kind === 'main' ? 1 : m.offer ? 3 : 2)
const gold = '#f3aa35', ink = '#171d2d', paper = '#fff4d6', red = '#b2331e', teal = '#1f6d68'
const tint = (m) => (m.tracked ? gold : m.kind === 'main' ? red : m.offer ? paper : teal)

// The most important first, and one pin for everything within reach of it.
export function gather(markers, near) {
  const out = []
  for (const m of [...markers].sort((a, b) => weight(a) - weight(b))) {
    const at = out.find((o) => near(o, m))
    if (at) at.others.push(m)
    else out.push({ ...m, others: [] })
  }
  return out
}

//   w: { game, save, book, story, road, notify(text), free() }
export function maps(w) {
  const { game, save, book } = w
  const title = (m) => book.quests[m.quest].title
  const about = (m) => [m, ...m.others].map((q) => t(title(q)) + ' : ' + t(q.text || '')).join('\n')

  // The plan of the village: `which` is 'map' (centre of Konoha) or 'wards'.
  function plan(which) {
    // The first one is always Konoha, even seen from another country.
    const box = document.getElementById(which === 'map' ? 'pins' : 'wardPins'), town = game.env.plan, here = game.env.place?.id
    const place = which === 'map' ? byId.get('konoha') : game.env.place
    box.querySelectorAll('.sagaPin').forEach((e) => e.remove())
    if (!place || (which === 'wards' && !town)) return
    const R = town ? town.radius * 1.14 : 0
    const spot = (m) => {
      const x = m.x - place.x, z = m.z - place.z
      return which === 'map' ? [(x + 150) / 3, (z + 130) / 3.32] : [50 + (50 * x) / R, 50 + (50 * z) / R]
    }
    // Leaving the country starts at the relay: the goal shows there.
    const pins = w.story.log.markers().filter((m) => m.site === place.id)
    const goal = here === place.id && w.story.log.markers().find((m) => m.tracked && m.site !== here)
    if (goal) pins.push({ ...goal, ...station(here), text: goal.text })
    let named = false
    for (const m of gather(pins, (a, b) => { const [p, q] = [spot(a), spot(b)]; return Math.hypot(p[0] - q[0], p[1] - q[1]) < 3 })) {
      const [x, y] = spot(m)
      if (x < 0 || x > 100 || y < 0 || y > 100) continue
      const pin = document.createElement('button')
      // A goal in several places at once is written once: the labels would cover one another.
      const again = m.tracked && named
      named ||= m.tracked
      pin.className = 'sagaPin' + (again ? ' again' : '') + (m.tracked ? ' tracked' : m.kind === 'main' ? ' main' : m.offer ? ' offer' : '') + (x > 62 ? ' left' : '')
      pin.style.left = x + '%'
      pin.style.top = y + '%'
      pin.title = about(m)
      const mark = document.createElement('i'), text = document.createElement('span'), head = document.createElement('b'), rest = document.createElement('em')
      mark.textContent = m.offer ? '!' : m.others.length ? m.others.length + 1 : ''
      head.textContent = t(title(m))
      rest.textContent = t(m.text || '')
      text.append(head, ' ', rest)
      pin.append(mark, text)
      // Following a story is one press on its pin.
      pin.onclick = () => {
        if (!m.offer) w.story.log.track(m.quest)
        w.story.log.touch()
        plan(which)
      }
      box.append(pin)
    }
  }

  let drawn = []
  // The atlas, over its own places. `at(point)` gives pixels.
  function draw(c, at, width, height) {
    drawn = gather(w.story.log.markers(), (a, b) => { const p = at(a), q = at(b); return Math.hypot(p.x - q.x, p.y - q.y) < 28 })
      .map((m) => ({ m, ...at(m) })).filter((o) => o.x > -20 && o.y > -20 && o.x < width + 20 && o.y < height + 20)
    for (const { m, x, y } of [...drawn].reverse()) {
      const r = m.tracked ? 14 : 10
      c.save()
      c.translate(x, y - r - 9)
      if (m.tracked) {
        c.beginPath()
        c.arc(0, 0, r + 7, 0, Math.PI * 2)
        c.fillStyle = gold + '55'
        c.fill()
      }
      // A seal on a point: the point stands on the place.
      c.beginPath()
      c.arc(0, 0, r, Math.PI * 0.79, Math.PI * 0.21)
      c.lineTo(0, r + 9)
      c.closePath()
      c.lineJoin = 'round'
      c.lineWidth = 5
      c.strokeStyle = paper
      c.stroke()
      c.lineWidth = 2
      c.strokeStyle = ink
      c.stroke()
      c.fillStyle = tint(m)
      c.fill()
      c.fillStyle = m.tracked || m.offer ? ink : paper
      if (m.offer || m.others.length) {
        c.font = '700 ' + (m.tracked ? 16 : 13) + 'px system-ui, sans-serif'
        c.textAlign = 'center'
        c.textBaseline = 'middle'
        c.fillText(m.offer && !m.others.length ? '!' : m.others.length + 1, 0, 1)
      } else {
        c.rotate(Math.PI / 4)
        c.fillRect(-r * 0.32, -r * 0.32, r * 0.64, r * 0.64)
      }
      c.restore()
    }
  }
  const pick = (u, v) => {
    const o = drawn.find(({ m, x, y }) => Math.hypot(u - x, v - (y - (m.tracked ? 23 : 19))) < (m.tracked ? 19 : 15))
    return o && { x: o.m.x, z: o.m.z, name: t(title(o.m)), description: about(o.m), tale: kinds[o.m.kind] }
  }

  // A journey asked from a map. True when the story answers in place of the game.
  function travel(to) {
    if (!w.free()) return w.notify('Termine d’abord ce que tu as commencé.'), true
    // A pin of the story carries no id, only the exact place of its marker.
    const from = game.env.place, markers = w.story.log.markers(), pin = markers.find((m) => gap(m, to) < 1)
    const site = to.id ? byId.get(to.id) : byId.get(pin?.site) || nearest(to)
    if (!site) return w.notify('Aucun relais ne mène là-bas. Pose un repère et vas-y à pied.'), true
    if (site.id === from?.id) return false
    if (save.rank < 1) return w.notify('Un aspirant ne quitte pas encore Konoha.'), true
    if (!known(save, site.id, markers)) {
      const first = gateway(site.id, save, markers)
      return w.notify(first ? 'On en parle ' + named(first, 'à') + '. Passe d’abord par là.' : 'Tu ne connais pas encore la route ' + named(site.id, 'de') + '.'), true
    }
    if (!from || !w.road.ride(site.id)) return w.notify('Rejoins d’abord un relais : les attelages ne s’arrêtent pas ici.'), true
    return true
  }
  // The place a point of the map belongs to. A landmark is small, and several
  // stand at the gates of a village.
  const ground = { leaf: 2500, town: 2500, landmark: 300 }
  const nearest = (p) => {
    let best = null, d = Infinity
    for (const s of byId.values()) {
      const e = gap(s, p)
      if (e < Math.min(d, ground[s.kind])) [best, d] = [s, e]
    }
    return best
  }
  return { plan, draw, pick, travel }
}
