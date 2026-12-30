import * as T from 'three'
import { make } from './fabrique.js'
import { handheld, ready } from './figure.js'
import { passer } from './passants.js'
import { foyer, hotes, etals, ateliers, tokuha } from './voisins.js'
import { workshopTool } from '../../workshopTools.js'
import { Batch, V } from '../../geo.js'
import { armPose } from '../../shinobi.js'
import { observe, poseClock } from '../../streetMotion.js'
import { mix, clamp, step, sin, cos, atan2, abs, max, exp, hypot } from './moule.js'

// Those who live and work in the villages: neighbours at home, hosts, people of
// the workshops, sellers, and the watchmen of Konoha. src/crowd.js asks for them
// through `folk`; the words that describe them are in voisins.js.
const angle = (u) => atan2(sin(u), cos(u)), follow = (a, b, dt, k) => mix(a, b, 1 - exp(-dt * k))
const smooth = (x) => step(0, 1, x), tierOf = () => (handheld() ? 'phone' : 'crowd')
// The lens of a conversation expects the eyes at this height, times the scale.
const framed = (who, eye) => ((((who.face.eye.y * (who.head ?? 1.05) + (who.chin ?? 1478)) / 1000) * (who.scale ?? 1)) / eye)
// Where the lips are, in the space of the head: a bowl comes to them.
const lips = (who, skull) => [0, (who.chin ?? 1478) / 1000 + (who.face.mouth.y * (who.head ?? 1.05)) / 1000 - 0.94 - skull.position.y, -0.105]
// Somebody speaks and nobody says how: a mouth that keeps the pace of a sentence.
const chatter = (t) => {
  const beat = max(0, sin(t * 5.3) * 0.7 + sin(t * 3.1 + 1) * 0.5), open = max(0, 0.45 + 0.55 * sin(t * 15.7 + 1.4 * sin(t * 4.1))) * step(-0.75, -0.2, sin(t * 2.3))
  return { open, round: max(0, sin(t * 6.7)), beat: clamp(beat), question: false }
}

// Going to a table, up the stairs, to bed. The rooms place `root` and bend the
// limbs with roomPose; what this body adds is its own walk, its face, its cloth.
export function local(parent, mat, person) {
  const spec = foyer[person.name]
  if (!spec) return null
  const build = make(spec), who = build.person, k = who.scale ?? 1, tier = tierOf()
  const root = new T.Group(), anchor = new T.Group()
  root.name = person.name
  root.add(anchor)
  parent.add(root)
  let life = null, last = -1, gone = null, dt = 0.03, speed = 0, metres = 0, mouth = 0, busy = false, rise = 0
  const floor = (x, z) => -rise * z
  const state = { facing: 0, turn: 0, grounded: true, strafe: 0, forward: 1, velocity: 0, verticalSpeed: 0, travelled: 0 }
  const enter = () => {
    life = build(root, mat, { id: who.id, tier, patient: true })
    const { skull, chest, waist, limbs } = life.figure, own = life.legs.rig.restPose
    chest.add(anchor)
    skull.userData.lip = lips(who, skull)
    actor.rig = { limbs, waist, chest, skull, restPose(t, blend, sleep, speech) { own(t, blend, sleep); busy = blend > 0.02; mouth = (speech || 0) * blend } }
    life.legs.reset(0)
  }
  const actor = {
    // No limbs yet: roomPose waits, the head can already be turned.
    root, anchor, rig: { skull: new T.Group() }, scale: k, stride: 1.38 * k, speaking: false,
    walk(t, stride, walking, grade, hero) {
      if (!life) {
        if (!ready(who, tier, root.position.distanceTo(hero), actor.speaking)) return
        enter()
      }
      const real = last < 0 || t < last ? 0.03 : max(0.001, t - last), moved = gone === null ? 0 : clamp(stride - gone)
      last = t
      gone = metres = stride
      dt = Math.min(0.12, real)
      speed = walking ? Math.min(2.4, moved / real) : 0
      rise = grade || 0
      busy = false
      mouth = 0
      Object.assign(state, { localSpace: true, velocity: speed, travelled: moved })
      life.legs.animate(t, dt, state, 0, 0, floor)
    },
    commit(t) {
      life?.pose({ t, dt, focus: actor.speaking, yaw: 0, stride: metres, speed, vertical: 0, gaze: 0, tilt: 0, voice: actor.speaking ? chatter(t) : null, mood: 'calme', breath: mouth, busy, calm: true, move() {} })
    },
    dispose() {
      life?.dispose()
      root.removeFromParent()
    },
  }
  return actor
}
// Cast before the door opens, so that nobody appears late at the table.
export const expect = (name, range) => { const spec = foyer[name]; if (spec) ready(make(spec).person, tierOf(), range) }

// Somebody who keeps a post: turns to whoever comes, looks, answers.
function posted(parent, mat, build, { x, y, z, yaw }, { tier = tierOf(), reach = 8 } = {}) {
  const who = build.person, root = new T.Group()
  root.position.set(x, y, z)
  parent.add(root)
  const clock = poseClock(x + z * 3)
  let body = null, look = 0
  return {
    root, who,
    get body() { return body },
    // Returns true when there was something to pose.
    draw(t, hero, { d, voice = null, facing = yaw, watch, tilt = 0, hands } = {}) {
      if (!body) {
        if (!ready(who, tier, d, !!voice)) return false
        body = build(root, mat, { id: who.id, tier, patient: true })
      }
      const dt = clock(t, voice || d < 8 ? 0 : d < 20 ? 30 : 12)
      if (!dt) return false
      const aim = angle(atan2(root.position.x - hero.x, root.position.z - hero.z) - facing)
      const attention = watch ?? smooth((reach - d) / (reach / 2)) * smooth(1.7 + 2 * cos(aim))
      look = follow(look, clamp(aim, -0.95, 0.95) * attention, dt, 6)
      body.pose({ t, dt, focus: !!voice, yaw: facing, stride: 0, speed: 0, vertical: 0, floor: () => 0, gaze: look, tilt: tilt * attention, voice, mood: 'calme', hands: hands && (() => hands(body.figure.limbs, t, attention)) })
      return true
    },
    dispose() {
      body?.dispose()
      body = null
      root.removeFromParent()
    },
  }
}
// The walk has its own order of angles on the arms: leave it alone.
const E = new T.Euler(), bend = (o, [x, y, z], order = 'XYZ') => o.quaternion.setFromEuler(E.set(x, y, z, order))
const lifted = (hero, y, d) => clamp((hero.y - y) / max(d, 1.6), -0.34, 0.4)

// Whoever welcomes visitors in a room.
export function host(parent, mat, { x, y, z, yaw, name }) {
  const spec = hotes[name]
  if (!spec) return null
  const post = posted(parent, mat, make(spec), { x, y, z, yaw })
  const move = (t, hero, speaking = false) => {
    // Heights count double, so a visitor upstairs is already far away.
    const d = hypot(x - hero.x, 2 * (y - hero.y), z - hero.z)
    post.root.visible = d < 38
    if (post.root.visible) post.draw(t, hero, { d, tilt: lifted(hero, y, d), voice: speaking ? chatter(t) : null })
  }
  move.dispose = post.dispose
  return move
}

// Keep the thumb on the axis of a held object. Pronation belongs in the
// forearm, never in the wrist. In a kata the fist follows the forearm.
const down = V(0, -1, 0), fore = V(), across = V()
const twist = new T.Quaternion(), straight = new T.Quaternion()
export function reachHand(l, at, palm, grip, free = 0, pole = V(l.s * 0.32, -1, 0.31)) {
  const [arm, elbow] = armPose(l.arm, at, pole)
  l.arm.quaternion.copy(arm)
  fore.copy(down).applyQuaternion(elbow).applyQuaternion(arm)
  across.copy(down).applyQuaternion(palm)
  twist.setFromUnitVectors(across, fore).multiply(palm)
  l.hand.quaternion.copy(arm).invert().multiply(twist)
  l.wrist.quaternion.copy(twist).invert().multiply(palm).slerp(straight, free)
  l.fist = grip
}

// Tools are authored with their handles through local -Z. Centre them
// between the pad of the thumb and the curled fingers, clear of the palm.
const toolGrip = V(-0.026, -0.054, 0), rodGrip = V(-0.032, -0.054, 0)
// Called once after the ordinary finger animation. Close the thumb on
// the far side of the shaft. A thicker handle needs a wider opening.
export function grasp(figure, side, radius) {
  for (const finger of figure.fingers) {
    if (finger.side !== -side) continue
    if (finger.thumb) finger.g0.rotation.z -= side * (0.36 + 30 * radius)
    else {
      const room = 0.94 - 13 * radius
      finger.g0.rotation.z *= room
      finger.g1.rotation.z *= room
    }
  }
}
function hold(tip, shaft) {
  const z = shaft.normalize().negate(), x = V().crossVectors(tip, z).normalize().negate()
  return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x, V().crossVectors(z, x), z))
}
const strikeBell = hold(V(-0.2, 0.15, -0.94), V(0.13, 1, 0.13))
const waitBell = hold(V(0.18, -0.02, -0.98), V(-0.23, 1, -0.26))
const startRod = hold(V(0.92, 0.1, -0.32), V(-0.12, -0.35, -0.82))
function mallet(post, l, t) {
  // The nearest chime swings about the string, not the rim. Aim for its
  // inside edge, let the felt rebound, then wait for the next swing.
  const swing = sin(3.22 * t + 2), a = 0.137 * swing, contact = smooth((swing - 0.02) / 0.98)
  const target = V(-0.506 + 0.795 * sin(a) + 0.171, 2.021 - 0.795 * cos(a), 0.42)
  const { chest } = post.body.figure
  chest.worldToLocal(post.root.localToWorld(target))
  target.sub(toolGrip.clone().setZ(-0.17).applyQuaternion(strikeBell))
  const goal = V(0.166, 0.174, -0.246).lerp(target, contact)
  reachHand(l, goal, waitBell.clone().slerp(strikeBell, contact), 0.88)
}
function rod(post, l, t) {
  const w = sin(t * 1.86 + 3)
  const pos = V(0.39 + 0.012 * w, 0.176 + 0.058 * w, -0.217 - 0.032 * w)
  // Flex the cork end in adventureStalls, leaving the next ring fixed.
  // Relative to Tôma on the bridge, including the slight deck slope.
  const ring = V(-0.75, 1.337, -0.06)
  post.body.figure.chest.worldToLocal(post.root.localToWorld(ring))
  const guide = V(0.92, 0.1, -0.32)
  let palm = startRod
  for (let i = 0; i < 2; i++) {
    const grip = rodGrip.clone().applyQuaternion(palm).add(pos)
    palm = hold(guide, grip.sub(ring))
  }
  reachHand(l, pos, palm, 0.8, 0, V(-0.03, -1, -0.2))
}
// The ramen counter, the bridge, the stage of the dojo: people who show a craft.
export function workshop(parent, mat, { x, y, z, yaw, workshop: craft }) {
  const spec = ateliers[craft]
  if (!spec) return null
  const post = posted(parent, mat, make(spec), { x, y, z, yaw }), fishing = craft === 'fishing', b = new Batch()
  // The old man keeps the spare float in his left hand: the right guides the rod.
  workshopTool(b, { hi: true, mid: true, host: true, workshop: craft, obi: make(spec).person.tones?.sash ?? 0xffd877 })
  const tool = b.mesh(new T.Group(), mat)
  // Account for the original centre of the shaft in workshopTools.
  tool.position.set((fishing ? -1 : 1) * (toolGrip.x + 0.012), toolGrip.y + 0.089, 0)
  const hands = ([left, right], t) => {
    const w = sin(1.86 * t + 3)
    right.fist = 0.88
    if (craft === 'ramen') {
      bend(right.arm, [0.48, 0.084, 0.224], 'ZXY')
      bend(right.hand, [1.47 + 0.063 * w, 0, -0.138])
      bend(right.wrist, [-0.38, 0.16, -0.17 + 0.095 * w])
      bend(left.arm, [0.454, -0.11, -0.218], 'ZXY')
      bend(left.hand, [1.257 - 0.028 * w, 0, 0.19])
      bend(left.wrist, [0, 0, 0])
    } else if (fishing) {
      bend(left.arm, [0.152, -0.17, -0.262], 'ZXY')
      bend(left.hand, [1.46 - 0.073 * w, 0, 0.13])
      bend(left.wrist, [-0.027, -0.16, 0.1])
      left.fist = 0.88
      right.fist = 0.8
    }
  }
  const move = (t, hero) => {
    const d = hypot(x - hero.x, z - hero.z)
    post.root.visible = d < 38
    if (!post.root.visible || !post.draw(t, hero, { d, tilt: lifted(hero, y, d), hands })) return
    const right = post.body.figure.limbs[1], { wrist } = right
    if (fishing) rod(post, right, t)
    else if (craft === 'music') mallet(post, right, t)
    grasp(post.body.figure, 1, fishing ? 0.016 : 0.011)
    if (fishing) grasp(post.body.figure, -1, 0.011)
    if (!tool.parent?.parent) (fishing ? post.body.figure.limbs[0].wrist : wrist).add(tool)
    if (!move.grip) return
    wrist.updateWorldMatrix(true, false)
    // The rod keeps this very point: move it, never replace it.
    move.grip.copy(rodGrip).applyMatrix4(wrist.matrixWorld)
    parent.worldToLocal(move.grip)
  }
  if (fishing) move.grip = new T.Vector3(x, y + 0.97, z + 0.43)
  move.dispose = () => {
    post.dispose()
    tool.removeFromParent()
    tool.geometry.dispose()
  }
  return move
}

// Isao, Genjirô and Tokuha at their post. The others who stand in the world are
// not ours to dress.
const watch = { 2: () => look('isao'), 4: () => look('genjiro'), 6: () => make(tokuha) }
let looks = {}
const look = (id) => looks[id]
export const known = (list) => { looks = list }
export function resident(parent, mat, person, footing) {
  const build = !person.character && !person.legend && !person.beast && watch[person.id]?.()
  if (!build) return null
  const post = posted(parent, mat, build, person, { tier: handheld() ? 'phone' : 'close' }), { root } = post
  let base = person.y, shown = person.y, facing = person.yaw, last = -1
  root.name = person.name
  person.scale = framed(build.person, 1.621)
  function update(t, hero, speaking, voice) {
    const talking = speaking === person
    if (person.y !== shown) base = person.y
    shown = person.y = footing(mat, person.x, base, person.z)
    root.position.set(person.x, person.y, person.z)
    const d = root.position.distanceTo(hero)
    root.visible = !person.dueling && d < 85
    if (!root.visible) return
    const dt = last < 0 || t < last ? 0.03 : Math.min(0.12, t - last), eye = talking ? mat.uniforms.eye.value : hero
    last = t
    const to = talking && person.focusYaw !== undefined ? person.focusYaw : atan2(person.x - eye.x, person.z - eye.z)
    const observer = observe(person.yaw, to, d, talking, facing, dt)
    facing = observer.yaw
    post.draw(t, talking ? { x: person.x - sin(to), z: person.z - cos(to) } : hero, { d: talking ? 1 : d, facing, watch: observer.watch, tilt: talking ? 0 : lifted(hero, person.y, d), voice: talking ? voice || chatter(t) : null })
  }
  update.mesh = root
  update.dispose = post.dispose
  return update
}

// Behind a counter: sort the goods, straighten up for whoever stops.
export function vendor(parent, mat, person) {
  const spec = etals[person.name]
  if (!spec) return null
  const build = make(spec), own = passer(parent, mat, build, spec.id), side = person.id % 2
  const q = (t) => t * 0.92 + person.id * 1.41
  let sorting = 1
  const hand = (joint, x, y, z, order = 'XYZ') =>
    joint.quaternion.slerp(twist.setFromEuler(E.set(x, y, z, order)), sorting)
  return {
    ...own, scale: framed(build.person, 1.608),
    work: (t, attention) => smooth(0.41 + 0.62 * sin(q(t) * 1.37)) * (1 - attention),
    pose({ work, attention, ...s }) {
      // Hand over the arm gradually when the seller greets a neighbour.
      sorting = follow(sorting, s.gesture ? 0 : 1, s.dt, 12)
      own.pose({ ...s, hands(limbs, chest, skull) {
        const l = limbs[side], a = q(s.t)
        chest.rotation.x -= 0.1 * work * sorting
        skull.rotation.x -= (0.12 * (1 - attention) + 0.09 * work) * sorting
        hand(l.arm, 0.044 + 0.267 * work + 0.024 * sin(a), l.s * (0.12 + work * 0.24), l.s * (0.297 - 0.11 * work), 'ZXY')
        hand(l.hand, 1.116 + 0.214 * work + 0.133 * sin(a * 1.661), 0, -l.s * 0.228)
        hand(l.wrist, -0.157 + 0.292 * work, l.s * 0.291 * cos(a), l.s * 0.132)
      } })
    },
  }
}
