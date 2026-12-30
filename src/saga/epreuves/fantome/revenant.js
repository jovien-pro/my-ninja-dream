import { embody, modelled } from '../../monde/bodies.js'
import { make } from '../../cast/fabrique.js'
import { caster } from '../../cast/matiere.js'
import { T, facing } from '../ruse/scene.js'
import { hash } from '../ruse/hasard.js'
import { plain } from './regles.js'

// Who walks in the echo: the absent person's own body when the book knows it,
// somebody from the workshop otherwise. Always a copy: the real one may be alive.
function likeness(s) {
  const wanted = plain(s.options.name), people = s.ctx.book?.people ?? {}
  const id = Object.keys(people).find((k) => plain(people[k].name) === wanted)
  const small = /enfant|petit|bebe|gamin|fillette/.test(wanted), h = hash(wanted)
  if (id) {
    // A model made for this person is kept under the look, or under the person's own key.
    const body = people[id].body ?? {}
    return { id, person: { ...people[id], body: { ...body, look: body.look ?? body.squad ?? id } } }
  }
  const build = make(small
    ? { id: 'absent.' + wanted, seed: h, sex: 'h', age: 8, trade: 'enfant', tones: 'mousse', hair: { cut: 'epis', color: 'noir', fringe: 'epis' }, extras: ['écharpe'], motif: null }
    : { id: 'absent.' + wanted, seed: h, sex: h % 2 ? 'f' : 'h', age: 22 + (h % 40) })
  return { id: 'absent', build, person: { name: s.options.name } }
}

const turn = (a) => Math.atan2(Math.sin(a), Math.cos(a))
// Poses that read from ten metres: up, down, left, right.
const poses = {
  up: { lean: -0.1, roll: 0, sink: 0, tilt: 0.45, gesture: 'salut' },
  down: { lean: 0.46, roll: 0, sink: 0.1, tilt: -0.35, gesture: 'donne' },
  left: { lean: 0, roll: 0.3, sink: 0.02, gaze: 0.8, gesture: 'montre' },
  right: { lean: 0, roll: -0.3, sink: 0.02, gaze: -0.8, gesture: null },
}
const rest = { lean: 0, roll: 0, sink: 0, tilt: 0, gaze: 0 }

export function revenant(s, room, spot, { strength = 0.95 } = {}) {
  const { id, build, person } = likeness(s), root = new T.Group()
  let mat = room.stuff.veil(strength)
  root.position.set(spot.x, spot.y ?? s.floor(spot.x, spot.z), spot.z)
  s.root.add(root)
  // The street decides what bodies exist. Without a page, a place is enough.
  let body = null
  if (typeof document !== 'undefined') {
    const inner = new T.Group()
    root.add(inner)
    // A villager takes the veil at once. A person from the workshop is born in the
    // paint of the game and changes afterwards, see dress().
    const own = build || modelled(person, id), options = { id: id + '.echo', person, near: true, grade: 1, level: 1 }
    body = own ? own(inner, s.mat, options) : embody(inner, mat, options)
    if (body.figure) mat = room.stuff.veil(strength, undefined, body.figure.skin.uniforms)
    dress()
    body.root.traverse((o) => o.layers.set(2))
    body.root.rotation.order = 'YXZ'
  }
  // The fine shapes arrive a little after the person, in the paint of the living.
  function dress() {
    for (const m of body?.figure?.meshes ?? []) {
      if (m.material !== mat && m.material !== caster()) m.material = mat
      m.layers.set(2)
    }
  }
  let yaw = spot.yaw ?? 0, want = yaw, goal = null, pace = 1.7, stride = 0, speed = 0, held = { ...rest }, pose = rest, left = 0, gesture = null, melt = -1, gone = null
  const p = root.position
  const self = {
    p, root,
    get moving() { return !!goal },
    get yaw() { return yaw },
    face: (y) => (want = y),
    look: (q) => (want = facing(p, q)),
    walk(to, v = 1.7) { goal = to; pace = v },
    stop() { goal = null },
    pose(name, seconds = 0.9) {
      pose = poses[name] ?? rest
      left = seconds
      if (pose.gesture) gesture = { name: pose.gesture, age: 0 }
    },
    gesture(name) { gesture = { name, age: 0 } },
    // How visible it is, 0 to 1.
    show(k) { if (mat.uniforms) mat.uniforms.strength.value = strength * k },
    // From the feet up, like breath off a window. Then back in one piece.
    dissolve(seconds = 2.4) { gone = seconds; melt = 0 },
    appear(q) {
      gone = goal = null
      p.copy(q)
      root.visible = true
      if (mat.uniforms) mat.uniforms.melt.value = -999
    },
    update(dt, time) {
      const old = p.clone()
      if (goal) {
        const dx = goal.x - p.x, dz = goal.z - p.z, gap = Math.hypot(dx, dz), step = Math.min(gap, pace * dt)
        if (gap > 0.04) {
          p.x += (dx / gap) * step
          p.z += (dz / gap) * step
          p.y = s.floor(p.x, p.z, p.y + 0.5)
          if (!Number.isFinite(p.y)) p.y = s.base.y
          want = Math.atan2(-dx, -dz)
        } else goal = null
      }
      const moved = Math.hypot(p.x - old.x, p.z - old.z)
      stride += moved
      speed += (moved / Math.max(dt, 1e-4) - speed) * (1 - Math.exp(-dt * 10))
      yaw += turn(want - yaw) * (1 - Math.exp(-dt * 8))
      if (left > 0 && (left -= dt) <= 0) pose = rest
      const ease = 1 - Math.exp(-dt * 9)
      for (const k of Object.keys(held)) held[k] += ((pose[k] ?? 0) - held[k]) * ease
      if (gesture && (gesture.age += dt) > 1.5) gesture = null
      if (gone) {
        melt += (dt * 2.4) / gone
        if (mat.uniforms) Object.assign(mat.uniforms, { melt: { value: melt }, foot: { value: root.matrixWorld.elements[13] } })
        if (melt > 2.4) root.visible = false
      }
      if (!body) return
      body.root.rotation.set(held.lean, body.root.rotation.y, held.roll)
      body.root.position.y = 0.03 - held.sink + 0.012 * Math.sin(time * 1.9)
      body.pose({
        t: time, dt, yaw, stride, speed, vertical: 0, floor: () => 0, gaze: held.gaze, tilt: held.tilt, voice: null, mood: 'calme', gesture,
      })
      dress()
    },
  }
  const end = s.clear
  s.clear = () => {
    end()
    body?.dispose()
    body = null
  }
  return self
}
