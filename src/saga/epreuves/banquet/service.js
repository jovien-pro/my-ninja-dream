import { near, facing } from '../ruse/scene.js'
import { V, sin, PI } from '../../../geo.js'
import { dice } from '../ruse/hasard.js'
import { same } from './regles.js'
import { modest } from './salle.js'
import * as decor from './decor.js'
import * as text from './textes.js'

// The guests at their tables, and one dish going from station to station.
export const kindOf = { feu: 'louche', etuve: 'étuve', planche: 'couteau', epices: 'dose', glace: 'maillet', passe: 'dressage' }
const baseAt = { bouillon: 'feu', vapeur: 'etuve', cru: 'planche' }
export const hot = ({ base }) => base === 'bouillon' || base === 'vapeur'
export const planOf = (want, { dress = true } = {}) =>
  [baseAt[want.base], want.touch === 'piquant' || want.touch === 'miel' ? 'epices' : want.touch === 'glace' ? 'glace' : null, dress ? 'passe' : null].filter(Boolean)
const mean = (list) => (list.length ? list.reduce((a, b) => a + b, 0) / list.length : 1)
const dots = (k) => '●'.repeat(Math.ceil(4 * k - 0.001)) + '○'.repeat(4 - Math.ceil(4 * k - 0.001))

// ---------------------------------------------------------------------- a dish
// job: { want, plan, at, dish, quality }. `at` counts the stations already done.
export const job = (want, options) => ({ want, plan: planOf(want, options), at: 0, dish: null, marks: [], get next() { return this.plan[this.at] ?? null }, get quality() { return mean(this.marks) } })
// A long evening makes every gesture a little shorter.
export function cookStep(r, j, done) {
  const id = j.next, { want } = j, { cuts, leaf, sand, slope } = r.rules, less = r.long ? 1 : 0
  j.dish ??= { base: want.base, touch: 'nature', shape: want.shape, food: want.food, level: 3 }
  if (id === baseAt[want.base]) r.carry(null)
  r.gesture(kindOf[id], { bubbles: 3 - less, cuts: cuts - less, touch: want.touch, dish: j.dish, law: { leaf, sand, slope } }, (quality) => {
    j.marks.push(quality)
    if (id === 'epices' || id === 'glace') j.dish.touch = want.touch
    j.at++
    if (!j.next) j.fresh = r.s.time
    r.carry(j.dish)
    r.judge(quality)
    done?.(quality, id)
  })
}
// A dish through the air, from the head of the player to somebody's table.
export function toss(r, dish, seat, landed) {
  const { s } = r, h = s.hero, from = V(h.x, h.y + 1.95, h.z), to = V(seat.p.x, seat.p.y + decor.casktop, seat.p.z)
  r.carry(null)
  const p = r.plate({ ...dish }, s.root, from)
  s.tween(0.75, (k) => {
    if (!p.g) return
    p.g.position.lerpVectors(from, to, k)
    p.g.position.y += 2.2 * sin(PI * k)
    p.g.rotation.set(0, 9 * k, 0.5 * sin(PI * k))
  }, () => {
    r.fx.spray(to.clone().setY(to.y + 0.1), 0xfbf6ea, 10)
    s.bell(520)
    landed(p)
  })
}
// The plate nobody wants goes to the neighbour, who asked for nothing better. He
// forgets none of them: { d: the dish, a: for whom, why }.
export function toNeighbour(r, dish, why, a) {
  r.missed++
  if (r.memory.failed.length < 24) r.memory.failed.push({ d: { base: dish.base, touch: dish.touch }, why, a })
  toss(r, dish, r.corner, (p) => {
    r.leftover?.clear()
    r.leftover = p
    r.bidu.gesture('rire')
    r.quip('bidu', 'rate', null, { wait: true })
  })
}

// ------------------------------------------------------------------- the guests
// person: see gens.js. q: the seat, taken at once when `seated`, else reserved for
// later: everybody is made when the phase opens, and stays out of sight until then.
export function guest(r, person, order, q, { seated = false, twin = false } = {}) {
  const { s } = r, { name, who } = twin ? person.twin : person, luck = dice(order.i * 7 + 3)
  const door = s.reach(q.stand, r.at(q.deg * 1.1, q.r + 4.6)), spot = seated ? q.stand : door
  const actor = s.actor(who, { x: spot.x, y: spot.y, z: spot.z, yaw: facing(spot, r.C) })
  // Somebody of the book speaks through the panel too, like everybody here.
  if (typeof who === 'string') actor.who = { name }
  if (seated) q.free = false
  else actor.show(false)
  const sign = modest(s.sign(dots(1), V(), { up: 0, size: 0.3, color: '#ffd27a' }))
  sign.show(false)
  const objects = []
  let there = null, itch = luck.range(1, 5), turn = order.i
  const g = {
    order, person, name, actor, q, objects, who: actor.who, state: seated ? 'wait' : 'away', patience: 1, wrong: 0, job: null, plate: null, away: false,
    say: (line, more, extra) => r.say(g.who, r.one(line, person.young), more, extra),
    quip: (key, more, extra) => r.quip(g.who, key, more, extra),
    // One of the lines that only this person would say.
    own(key, extra) { if (!s.speaking || extra?.now) r.say(g.who, person.lines[key], null, extra) },
    // How many people have already shown the same thing tonight.
    said: (k) => (r.shown[k] = (r.shown[k] ?? order.seed % 2) + 1),
    get waiting() { return g.state === 'wait' || g.state === 'asked' },
    get here() { return g.state !== 'away' && g.state !== 'gone' },
    enter(seat = g.q) {
      g.q = seat
      seat.free = false
      g.state = 'arrive'
      actor.show(true)
      there = r.send(actor, seat.stand, 2.6)
    },
    // Lays on the table what gives the order away.
    lay(keys) {
      keys.forEach((k, i) => objects.push(s.prop(decor.objects[k], V(i ? 0.24 : keys.length > 1 ? -0.22 : -0.06, decor.casktop, i ? 0.22 : 0.16), 0, g.q.g)))
    },
    unlay() { for (const o of objects.splice(0)) r.drop(o) },
    show(v) { sign.show(v) },
    move(next) {
      g.q.free = true
      g.q = next
      next.free = false
      for (const o of objects) next.g.add(o)
      actor.walk(next.stand, 2.8)
    },
    eat(dish) {
      g.unlay()
      g.state = 'served'
      sign.show(false)
      g.plate?.clear()
      g.plate = r.plate({ ...dish }, g.q.g, V(-0.04, decor.casktop, 0.12))
    },
    leave() {
      g.state = 'gone'
      sign.show(false)
      g.unlay()
      g.q.free = true
      actor.walk(s.reach(g.q.stand, r.at(g.q.deg * 1.15, g.q.r + 7)), 2.6)
      s.later(5, () => actor.show(false))
    },
    update(dt, drain) {
      if (!g.here) return
      const p = actor.p
      if (g.state === 'arrive' && there()) {
        g.state = 'wait'
        actor.look(r.C)
      }
      if (r.rules.drift && !g.away && g.state !== 'arrive') actor.drive({ x: g.q.stand.x, y: g.q.stand.y, z: g.q.stand.z, yaw: Math.atan2(g.q.stand.x - r.C.x, g.q.stand.z - r.C.z), speed: 0.4 })
      if (g.waiting && drain) g.patience = Math.max(0, g.patience - drain * dt)
      if (!s.view && !g.away && g.state !== 'arrive' && (itch -= dt) <= 0) fidget(p)
      sign.g.position.set(p.x, p.y + 2.12, p.z)
      sign.show(g.waiting && !s.view && (!r.rules.fog || near(s.hero, p) < 3.6))
      sign.set(dots(g.patience))
    },
    // The guest on the left, the player on the right, the table and its clues between.
    // A question covers the lower half of the page: then everything moves up.
    shot(asking = true) {
      const a = g.q, c = Math.cos(a.yaw), d = Math.sin(a.yaw)
      const at = (x, y, z) => V(a.p.x + x * c + z * d, a.p.y + y, a.p.z - x * d + z * c)
      const side = r.bare(at(-2.4, 0, 0.3)) ? -1 : 1
      s.ctx.place?.(a.serve.x, a.serve.z, facing(a.serve, a.p))
      if (asking) s.cam(at(side * 2.35, 1.72, 0.7), at(0, 0.5, 0.02), 58, 0)
      else s.cam(at(side * 1.95, 1.5, 0.75), at(-side * 0.1, 1.1, -0.28), 48, 0)
    },
  }
  // Nobody waits like a post. They follow the plate that goes by, drum on the cask,
  // lean over to smell, look at what the others got.
  function fidget(p) {
    const hungry = g.waiting, sour = hungry && g.patience < 0.45
    itch = luck.range(2.6, 5.5) * (sour ? 0.55 : 1)
    if (r.held && near(s.hero, p) < 5) return actor.look(s.hero)
    const eating = r.company.filter((o) => o !== g && o.state === 'served').sort((a, b) => near(a.q.p, p) - near(b.q.p, p))[0]
    switch (turn++ % (hungry ? 5 : 3)) {
      case 0: return actor.look(hungry && eating ? eating.q.p : g.q.p)
      case 1: return hungry ? drum(sour) : actor.gesture(turn % 2 ? 'rire' : 'salut')
      case 2: return actor.look(r.C)
      case 3: return sour ? actor.gesture('non') : sniff()
      default: return actor.look(r.st.feu.p)
    }
  }
  function drum(hard) {
    actor.look(g.q.p)
    for (const o of objects) s.tween(0.7, (k) => (o.position.y = decor.casktop + 0.05 * Math.abs(sin(k * PI * (hard ? 5 : 3)))), () => (o.position.y = decor.casktop))
    if (hard && !s.speaking && near(s.hero, g.q.p) < 6) s.bell(140)
  }
  function sniff() {
    if (r.rules.drift) return
    const { stand, p } = g.q
    actor.walk({ x: stand.x + 0.28 * (p.x - stand.x), z: stand.z + 0.28 * (p.z - stand.z) }, 0.9)
    s.later(1.3, () => g.waiting && !g.away && actor.walk(g.q.stand, 0.9))
  }
  r.company.push(g)
  return g
}
// What the text already says stays in the text. The rest is shown, never told.
export function riddle(g) {
  const { order, person, name } = g
  if (g.riddle) return g.riddle
  const need = order.base === 'rien' ? [] : [!order.seen.base && order.base, !order.seen.touch && order.touch].filter(Boolean), clue = person.young ? text.youngClue : text.clue
  const keys = need.length || order.base === 'rien' ? need : [order.base]
  const told = keys.map((k, i) => (i ? (person.f ? 'Elle' : 'Il') : name) + ' ' + clue[k][g.said(k) % 2] + '.')
  return (g.riddle = { keys, text: [text.quote(order.text, 90), ...told].join(' ') })
}
export const wrongLine = (order, dish) => (order.base !== dish.base ? order.base : order.touch)
export const fits = (order, dish) => same(order, dish)
