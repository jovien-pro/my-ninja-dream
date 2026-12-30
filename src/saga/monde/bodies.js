import { V, clamp, mix, sin, cos, seedGeometry } from '../../geo.js'
import { localWalker, residentAt } from '../../crowd.js'
import { teammate } from '../../adventureSquadModels.js'
import { residents } from '../../encounters.js'
import { createFighter } from '../../playable.js'
import { shinobi } from '../../shinobi.js'
import { guestActing } from './guestActing.js'
import { companionStride } from './companionStride.js'
import { guests } from '../content/shinobi.js'
import { design, figures } from '../../villager.js'
import { goatLook } from './betes.js'

// Every saga character is driven the same way, whoever modelled it.
//
//   build(parent, mat, { id, person, near, grade, level }) returns
//   {
//     root      T.Object3D, feet at its origin, facing local -Z
//     eye       height of the eyes in metres, standing straight
//     skull     the bone of the head, or figure.skull: then eyes() says where the
//               eyes really are above the feet, in this pose and on this ground
//     pose(s)   called when visible. s: { t, dt, yaw, stride, speed, vertical,
//               floor(x, z, y), gaze, tilt, voice, mood, gesture }
//                 stride   metres walked since the start    speed  m/s
//                 gaze     where to look, radians left of the body, -1.2 to 1.2
//                 tilt     radians, up is positive          mood   see rules.js
//                 voice    null, or { open, round, beat, question }, 0 to 1
//                 gesture  null, or { name, age }: salut, non, montre, donne, rire
//     dispose()
//   }
// Chantier 8 registers its models with registerLooks({ neri: build, ... }).
// An animal is a look like any other: body: { look: 'chevre' }.
const looks = new Map([['chevre', goatLook]])
export function registerLooks(list) {
  for (const [id, build] of Object.entries(list)) looks.set(id, build)
}
// Extras a scene invents with a trade and a number, { kind, seed }: the workshop
// answers with the build() of somebody of that trade, always the same.
let extra = null
export const registerExtras = (find) => { extra = find }

// How a mood is carried, from the hips up: [chest pitch, head pitch, head roll, arms].
// Everybody faces -z: a positive pitch leans back and looks up, and brings arms forward.
const bearing = {
  calme: [0, 0, 0, 0],
  joie: [0.01, 0.025, 0.035, 0.055],
  colère: [-0.1, -0.05, 0, 0.16],
  peur: [0.06, -0.03, -0.05, 0.3],
  peine: [-0.1, -0.22, 0.05, -0.02],
  doute: [-0.01, -0.02, 0.15, 0.06],
  ruse: [0.03, -0.07, -0.12, 0.04],
  épuisé: [-0.15, -0.18, 0.07, -0.03],
}
// The same mood on the face: [smile, brows, one brow higher, eyelids].
const faces = {
  calme: [0.1, 0.12, 0, 0],
  joie: [0.62, 0.34, 0, 0.12],
  colère: [-0.5, -0.85, 0, 0.12],
  peur: [-0.32, 0.78, 0, -0.16],
  peine: [-0.55, 0.36, 0.1, 0.2],
  doute: [-0.12, 0.2, 0.62, 0.05],
  ruse: [0.42, -0.12, -0.5, 0.17],
  épuisé: [-0.26, -0.12, 0, 0.36],
}
// And on the painted faces of the companions, in metres: lids, both brows, the
// inner end of the brows alone, one brow more than the other, corners of the mouth.
const painted = {
  calme: { lids: 0, raise: 0.0005, inner: 0, uneven: 0, smile: 0.0012 },
  joie: { lids: 0.12, raise: 0.0042, inner: 0, uneven: 0, smile: 0.0072 },
  colère: { lids: 0.13, raise: -0.0022, inner: -0.0105, uneven: 0, smile: -0.0052 },
  peur: { lids: -0.16, raise: 0.0062, inner: 0.0052, uneven: 0, smile: -0.0036 },
  peine: { lids: 0.24, raise: 0.0004, inner: 0.0094, uneven: 0, smile: -0.0062 },
  doute: { lids: 0.06, raise: 0.0008, inner: -0.0015, uneven: 0.0062, smile: -0.0016 },
  ruse: { lids: 0.2, raise: 0, inner: -0.0032, uneven: -0.0055, smile: 0.0056 },
  épuisé: { lids: 0.42, raise: -0.0012, inner: 0.0046, uneven: 0, smile: -0.003 },
}
function paint(skull) {
  const now = (skull.userData.mood = { ...painted.calme })
  return (s) => {
    const goal = painted[s.mood] || painted.calme, ease = 1 - Math.exp(-s.dt * 6)
    for (const k in now) now[k] = mix(now[k], goal[k], ease)
  }
}
// The game's own expression goes on underneath: it is handed back untouched
// before each frame, and the mood is laid over it.
function mask(face) {
  const held = [...faces.calme], own = { smile: face.smile || 0, brow: face.brow || 0, asym: face.asym || 0 }
  return {
    before() { Object.assign(face, own) },
    after(s) {
      const goal = faces[s.mood] || faces.calme, ease = 1 - Math.exp(-s.dt * 6)
      goal.forEach((v, i) => (held[i] = mix(held[i], v, ease)))
      for (const k in own) own[k] = face[k] || 0
      face.smile = clamp(own.smile + held[0] * .83, -.74, .82)
      face.brow = clamp(own.brow + held[1] * .84, -.83, .85)
      face.asym = clamp(own.asym + held[2] * .65, -.55, .55)
      const blink = face.blink || 0
      face.blink = clamp(blink + held[3] * (1 - blink), -.13, 1)
    },
  }
}
// Absolute pitch targets in radians for the two bones shared by simpler rigs.
// This also limits the reach when a character is already folding their arms.
const gestures = {
  salut: [.72, 1.37],
  montre: [1.01, .38],
  donne: [.48, .72],
  interroge: [.27, .88],
  élan: [.57, .81],
}

// Acting laid over any walk or idle pose, on bones both skeletons share.
function actor(rig, id) {
  const seed = hash(String(id)), primary = seed % 2, energy = .83 + (seed % 16) * .01
  const arms = rig.limbs.map(() => ({ weight: 0, upper: 0, lower: 0 }))
  const held = [0, 0, 0, 0]
  let look = 0, lift = 0, beat = 0, nod = 0, shake = 0, sway = 0
  return (s) => {
    const goal = bearing[s.mood] || bearing.calme, ease = 1 - Math.exp(-s.dt * 4.5)
    goal.forEach((v, i) => (held[i] = mix(held[i], v, ease)))
    look = mix(look, clamp(s.gaze || 0, -1.1, 1.1), 1 - Math.exp(-s.dt * 7))
    lift = mix(lift, clamp(s.tilt || 0, -0.4, 0.5), ease)
    const still = 1 - clamp(s.speed / 1.5)
    const g = s.gesture, age = g?.age || 0
    const k = clamp(age / .29) * clamp((1.45 - age) / .42)
    const easeGesture = 1 - Math.exp(-s.dt * 14)
    beat = mix(beat, (s.voice?.beat || 0) * energy, easeGesture)
    nod = mix(nod, g?.name === 'rire' ? k * (.024 + .036 * sin(age * 13 * energy)) : 0, easeGesture)
    shake = mix(shake, g?.name === 'non' ? .19 * k * sin(age * 10) : 0, easeGesture)
    sway = mix(sway, g?.name === 'salut' ? .11 * k * sin(age * 12) : 0, easeGesture)
    const breath = s.mood === 'épuisé' ? 0.035 * sin(s.t * 5.2) : s.mood === 'peur' ? 0.012 * sin(s.t * 17) : 0
    rig.chest.rotation.x += (held[0] - .68 * nod) * still + breath
    rig.chest.rotation.y += look * 0.25
    rig.skull.rotation.x += held[1] * (0.4 + 0.6 * still) + lift - .032 * beat - nod
    rig.skull.rotation.y += look * 0.72 + shake
    rig.skull.rotation.z += held[2] * still + (s.voice?.question ? 0.05 * beat : 0)
    rig.limbs.forEach((limb, i) => {
      const lead = i === primary
      const a = arms[i], target = gestures[g?.name]
      const active = target && (lead || g.name === 'donne' || g.name === 'élan')
      const pulse = still * (held[3] * .73 + beat * (lead ? .105 : .026))
      const weight = active ? k * energy : 0
      // Smooth the weighted target as well as its influence for skipped lines.
      a.weight = mix(a.weight, weight, easeGesture)
      a.upper = mix(a.upper, active ? weight * target[0] : 0, easeGesture)
      a.lower = mix(a.lower, active ? weight * target[1] : 0, easeGesture)
      limb.arm.rotation.x = (1 - a.weight) * (limb.arm.rotation.x + pulse) + a.upper
      limb.hand.rotation.x = (1 - a.weight) * (limb.hand.rotation.x + 1.4 * pulse) + a.lower
      if (lead) limb.hand.rotation.z += sway
    })
  }
}

// The game's own villagers. Find an individual whose trade is the one asked for.
const trade = (id) => (id * 7 + Math.floor(id / 10) * 5 + (id >= 20 ? 3 : 0)) % 10
export function individual(kind, seed) {
  let id = 100 + (seed | 0)
  while (trade(id) !== kind % 10) id++
  return id
}
const cloth = [0x8c4a3a, 0x3f6d78, 0x6a5a8c, 0x5f7146, 0xb07a3c, 0x7c4460, 0x44587e, 0x9a5b34, 0x50756a, 0x6d4f3d]
// Someone without a model of their own borrows a villager's, always the same.
const hash = (text) => [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7)
function citizen(person, id) {
  let { kind, seed = 0, color, look } = person?.body || {}
  if (kind === undefined) {
    const h = hash(look || id || 'x')
    kind = h % 10
    seed = h % 83
  }
  const who = individual(kind, seed)
  return { citizen: who, color: color ?? cloth[(kind + seed) % cloth.length], traits: traits(person, kind % 10, seed, who) }
}
// The game draws thirty-six walkers, each with a face, a build and clothes that
// go together. Beyond that number it would dress a ninja as a florist and give
// everybody the first face: borrow the clothes of a walker of the same trade,
// and the face of one of the same build and age in another shade.
const walkers = [...figures.keys()], slight = (kind) => [1, 4, 5, 7, 9].includes(kind), elderly = (kind) => kind === 3
const shades = [0x272437, 0x3a2a26, 0x552f2a, 0x6b3b27, 0x7d5230, 0x2c2f3f, 0x4b3340, 0x8a4a2f, 0x3f3a35, 0x5a4a3c], greys = [0x918978, 0xb2a193, 0xc3b9a2, 0x756c61, 0xa29d94]
function traits(person, kind, seed, who) {
  const { face, wear } = person?.body || {}, h = hash(person?.name || String(who))
  const same = walkers.filter((i) => trade(i) === kind), alike = walkers.filter((i) => slight(trade(i)) === slight(kind) && elderly(trade(i)) === elderly(kind))
  const { hair, iris, cut, fringe, age, detail } = design({ id: alike[h % alike.length] }), tones = age > 0.7 ? greys : shades
  return {
    outfit: wear || figures[same[seed % same.length]],
    look: face || [h % 3 ? tones[(h >>> 5) % tones.length] : hair, iris, cut, fringe, age, detail],
  }
}
// The same person for a duel, where the game builds a body with a full rig.
export const fighter = (person, id) => {
  const { kind, seed = 0 } = person?.body || {}
  return { walker: true, model: (modelled(person, id) ?? (person?.character || kind === undefined ? null : extra?.(kind, seed)))?.person, ...citizen(person, id) }
}
function villager(parent, mat, { id, person, near }) {
  const { citizen: look, color, traits } = citizen(person, id)
  const before = seedGeometry(look)
  let actorBody
  try {
    actorBody = localWalker(parent, mat, { look, color, traits, name: person.name || id }, near ? 0 : 1)
  } finally {
    seedGeometry(before)
  }
  const { root, rig } = actorBody, act = actor(rig, id), ahead = { x: 0, y: 0, z: 0 }, mood = near && rig.face ? mask(rig.face) : null
  return {
    root,
    skull: rig.skull,
    eye: 1.6 * actorBody.scale,
    pose(s) {
      root.rotation.y = s.yaw
      // The walk cycle has its own glance: give it a point straight ahead.
      Object.assign(ahead, { x: root.position.x - 40 * sin(s.yaw), y: root.position.y, z: root.position.z - 40 * cos(s.yaw) })
      mood?.before()
      actorBody.walk(s.t, s.stride, s.speed > 0.15, 0, ahead)
      rig.restPose(s.t, 1, false, s.voice?.open || 0)
      act(s)
      mood?.after(s)
      actorBody.commit(s.t)
    },
    dispose: actorBody.dispose,
  }
}

// A guest uses their own playable rig, including their walk and lip movement.
// The resident's position, idle routine and equipment are left alone.
export function guest(parent, mat, person, costume = 'teen') {
  const body = person.character === 'naruto' ? shinobi(parent, mat, costume) : createFighter(parent, mat, person)
  const { rig } = body, act = guestActing(rig, person.character)
  let follow
  // Guests have their own scene rig. Their dialogue hides the weapon rack,
  // so release the weapon grip as well, without touching the player's gear.
  body.setDrawn?.(false)
  let speech = 0
  body.root.name = person.name
  const state = { turn: 0, grounded: true, strafe: 0, forward: 1 }
  let walked
  return {
    root: body.root, skull: rig.skull, eye: 1.62 * body.scale,
    pose(s) {
      if (walked === undefined) body.reset(s.yaw), (walked = s.stride)
      Object.assign(state, { facing: s.yaw, velocity: s.speed, verticalSpeed: s.vertical || 0, travelled: clamp(s.stride - walked),
        turn: s.turn ?? 0, forward: s.forward ?? 1, strafe: s.strafe ?? 0 })
      walked = s.stride
      state.dialogue = s
      body.animate(s.t, s.dt, state, 0, s.yaw, (x, z) => s.floor(x, z))
      if (s.following && !s.gesture && !s.voice) {
        follow ??= companionStride(rig, person.character)
        follow(s)
      } else follow = null
      act(s)
      rig.dialogueFace?.(s)
      const articulation = (.84 - .26 * (s.voice?.round || 0)) * (s.voice?.open || 0)
      speech = body.face?.speech ?? mix(speech,articulation,1-Math.exp(-s.dt*28))
      rig.restPose(s.t, 1, false, speech)
    },
    dispose: body.dispose ?? (() => {
      body.root.removeFromParent()
      body.root.traverse((node) => node.geometry?.dispose())
    }),
  }
}

function squad(parent, mat, { person, grade = 1, level = 1 }) {
  const body = teammate(parent, mat, person.body.squad, clamp(grade, 1, 3), level), act = actor(body.rig, person.body.squad)
  const state = { facing: 0, turn: 0, grounded: true, strafe: 0, forward: 1, velocity: 0, verticalSpeed: 0, travelled: 0 }
  const mood = paint(body.rig.skull)
  let fresh = true, ready = 0, walked = 0
  return {
    root: body.root,
    skull: body.rig.skull,
    eye: 1.62 * body.scale,
    pose(s) {
      if (fresh) body.reset(s.yaw), (walked = s.stride)
      fresh = false
      // The legs want the metres of this step, not those of the whole walk.
      Object.assign(state, { facing: s.yaw, velocity: s.speed, verticalSpeed: s.vertical || 0, travelled: clamp(s.stride - walked),
        turn: s.turn ?? 0, forward: s.forward ?? 1, strafe: s.strafe ?? 0 })
      walked = s.stride
      body.rig.skull.userData.speaking = !!s.voice
      mood(s)
      body.animate(s.t, s.dt, state, 0, s.yaw, s.floor)
      ready = mix(ready, s.speed < 0.22 ? 1 : 0, 1 - Math.exp(-s.dt * 11))
      body.gesture(s.t, s.voice ? ready * 0.35 : ready, 'talk')
      act(s)
      for (const limb of body.rig.limbs) limb.bend?.()
    },
    dispose() {
      body.root.removeFromParent()
      body.root.traverse((o) => {
        o.geometry?.dispose()
        if (o.material && o.material !== mat && o.material.userData?.disposable) o.material.dispose()
      })
    },
  }
}

// Isao, Genjirô and Tokuha keep their own face when the story calls them away
// from their post. They stand and talk. Quests never ask them to walk.
function neighbour(parent, mat, { person }) {
  const own = residents.find((r) => r.id === person.body.resident)
  const double = { ...own, x: 0, y: 0, z: 0, yaw: 0, dueling: false }, update = residentAt(parent, mat, double)
  const root = update.mesh, look = V()
  return {
    root,
    eye: 1.6,
    pose(s) {
      double.yaw = s.yaw
      double.elapsed = (double.elapsed || 0) + s.dt
      double.focusYaw = s.yaw + s.gaze
      double.x = root.position.x
      double.y = root.position.y
      double.z = root.position.z
      // It turns to the hero by itself: show it a point where the scene looks.
      look.set(root.position.x - 3 * sin(s.yaw + s.gaze), root.position.y + s.tilt * 3, root.position.z - 3 * cos(s.yaw + s.gaze))
      update(s.t, look, s.voice ? double : null, s.voice)
    },
    dispose: update.dispose,
  }
}
export const residentOf = (person) => residents.find((r) => r.id === person?.body?.resident) ?? null

// A villager's body comes in two finenesses, near and far.
// A model of the story comes first, under the name in `look`, in `squad`, or
// else under the person's own key in the book. Somebody met in several places
// has one sheet for each: `wears` is the key of the one who has the model.
// Never for a character of the game itself: those keep their own.
export const modelled = (person, id) => (person?.character ? undefined : looks.get(person?.body?.look ?? person?.body?.squad ?? id) ?? looks.get(person?.wears))
export const plain = (person, id) => !extra && !modelled(person, id) && !person.body?.squad && !residentOf(person)
const invented = (person, id) => {
  const { kind, seed = 0 } = person.body || {}, h = hash(person.wears || id || 'x')
  return !person.character && extra?.(kind ?? h % 10, kind === undefined ? h : seed)
}
// Whether this body can appear without holding a picture up. Ask every picture:
// the shapes are cast meanwhile.
export function prepared(person, id, range) {
  const build = modelled(person, id) || (!person.body?.squad && !residentOf(person) && invented(person, id))
  return build?.ready?.(range) ?? true
}
export const embody = (parent, mat, options) => sighted(raise(parent, mat, options))
const gazed = V()
export function sighted(body) {
  const skull = body.figure?.skull || body.skull, { root } = body
  if (!skull || body.eyes) return body
  const above = (o) => o.matrixWorld.elements[13]
  root.updateWorldMatrix(true, true)
  // Measured once, on bones still straight: an exam hands the same body back, bent.
  const own = body.figure ?? body, over = (own.over ??= (body.eye ?? body.figure.eye * (body.scale ?? 1)) - (above(skull) - above(root)))
  body.eyes = () => {
    const e = skull.matrixWorld.elements, size = Math.hypot(e[4], e[5], e[6]) || 1
    return gazed.set(0, over / size, -0.08 / size).applyMatrix4(skull.matrixWorld).y - above(root)
  }
  return body
}
function raise(parent, mat, options) {
  const { person } = options, build = modelled(person, options.id)
  if (guests.has(person.character)) return guest(parent, mat, guests.get(person.character))
  if (person.squadMember) return guest(parent, mat, person.squadMember)
  if (build) return build(parent, mat, options)
  if (person.body?.squad) return squad(parent, mat, options)
  if (residentOf(person)) return neighbour(parent, mat, options)
  return (invented(person, options.id) || villager)(parent, mat, options)
}
