import * as T from 'three'
import { figure, handheld } from './figure.js'
import { live, fighting } from './jeu.js'
import { citizen } from './passants.js'
import { make } from './fabrique.js'
import { adversary, stranger } from './adversaires.js'
import { etals, tokuha } from './voisins.js'
import { wield } from '../../weapons.js'
import { min } from './moule.js'
import { neighbor } from '../../neighbors.js'
import { meet } from './portraits.js'

// Those who accept a duel keep their face and their clothes. Same handle as
// createFighter in ../../playable.js: weapons, blows and falls are the game's own.
const V = (x, y, z) => new T.Vector3(x, y, z)

// The game holds its weapons in a hand that points along +Y; the hands of the
// cast point along -Y, down the forearm. One more joint turns one into the other:
// the game moves the new one, the skeleton keeps the old.
function holding(l) {
  const bone = l.wrist, palm = new T.Group()
  l.handFrame = new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, 0, -l.s), V(0, -1, 0), V(-l.s, 0, 0)))
  palm.position.copy(bone.position)
  palm.quaternion.copy(l.handFrame)
  l.hand.add(palm)
  bone.position.set(0, 0, 0)
  bone.quaternion.copy(l.handFrame).invert()
  palm.add(bone)
  l.wrist = palm
  // Open, closed, sign, around a handle.
  l.flex = [0, 0, 0, 0]
  l.seal = (sign, open, sprint = 0, air = 0) => {
    l.flex[0] = open
    l.flex[1] = (1 - sign - open) * (0.13 + 0.28 * sprint + 0.18 * air)
    l.flex[2] = sign
    l.flex[3] = 0
  }
}
const close = (limbs) => { for (const l of limbs) l.fist = min(1, l.flex[1] + l.flex[3]), l.mudra = l.flex[2] }

export function contender(parent, mat, person, key, tier) {
  const f = figure(parent, mat, person, tier, true)
  f.limbs.forEach(holding)
  const life = live(f, person, { id: person.id, key, style: 'cast' }), { legs } = life, weapons = wield(f.root, mat, legs.rig, key), actor = Object.create(legs)
  let stepped = false, down = 0
  Object.defineProperties(actor, {
    blade: { get: () => weapons.blade },
    offhand: { get: () => weapons.offhand },
    drawn: { get: () => weapons.drawn },
  })
  return Object.assign(actor, {
    figure: f, eye: life.eye,
    setDrawn: (value) => weapons.setDrawn(value),
    // After a fall, a blow or a kneeling guard: cloth and fingers follow the limbs.
    refit() {
      close(f.limbs)
      life.refit()
    },
    animate(t, dt, state, cast = 0, yaw, floor, portrait = false, release = null) {
      const busy = cast > 0 || !!release || !!state.combat || weapons.drawn || !state.grounded || !!state.climb || !!state.flight || !!state.dash || state.flinch > 0 || state.takeoff > 0
      down = state.flinch || 0
      life.duel.begin(t, dt, state, cast, release, weapons.drawn)
      life.pose({
        t, dt, yaw: state.facing, speed: state.velocity || 0, vertical: 0, busy, armed: weapons.drawn, mood: down > 0.15 ? 'peine' : state.combat ? 'colère' : 'calme', wince: down,
        fight: fighting(state, cast, release), battle: state, cast, release,
        breath: release?.breath ? legs.breath : 0,
        move() {
          stepped = legs.animate(t, dt, state, cast, yaw, floor, portrait, release)
          // Bare hands too have their guard and their blows in there.
          weapons.update(t, dt, state, release, cast)
          close(f.limbs)
        },
      })
      return stepped
    },
    dispose() {
      weapons.dispose()
      life.dispose()
    },
  })
}

// Who is it? The same person, cut in the same cloth, as the one who was met in
// the street: the shapes are already there and nothing stops when a duel begins.
const crowd = () => (handheld() ? 'phone' : 'crowd'), posts = { 2: 'isao', 4: 'genjiro' }
const plain = (name) => name.normalize('NFD').replace(/[^a-z]/gi, '').toLowerCase()
// Side streets and other towns number their people again and give them a family
// name: the first name still tells which of the thirty-six is walking there.
let first
const passing = (name) => (first ??= Array.from({ length: 36 }, (_, id) => neighbor({ id }).name)).indexOf(name)
function recognise(p, key, looks) {
  if (p.model) return { person: p.model }
  if (p.uniform) return { person: make(p.uniform).person, tier: crowd() }
  const name = p.name || '', given = name.split(' ')[0], street = p.walker && !p.vendor && !p.saga ? (p.id >= 100 && p.id < 136 ? p.id - 100 : passing(given)) : -1
  if (street >= 0) return { person: citizen(street).person, tier: crowd() }
  if (p.vendor && etals[given]) return { person: make(etals[given]).person, tier: crowd() }
  if (!p.walker && posts[p.id]) return { person: looks[posts[p.id]].person }
  if (!p.walker && p.id === 6) return { person: make(tokuha).person }
  // An exam or a great evening fights the same people under a key of its own.
  const id = plain(name), last = String(p.saga).split('.').at(-1), own = adversary(p.saga) || [p.saga, id, last, 'coeur.' + last].map((k) => looks[k]?.person).find(Boolean) || adversary(id)
  return own ? { person: own } : { person: stranger(key, p.id), tier: crowd() }
}
export function opponent(p, key, looks) {
  const who = recognise(p, key, looks)
  meet(p, who.person.id)
  return who
}
