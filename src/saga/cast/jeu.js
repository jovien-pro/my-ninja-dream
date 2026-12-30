import * as T from 'three'
import { dialogueArms } from './gestes.js'
import { expressionStyle, laugh, nuance } from './expressions.js'
import { duelFocus } from './regard.js'
import { followThrough, looseEnds } from './inertie.js'
import { allures } from './allures.js'
import { duelMotion } from './duelMotion.js'
import { attitude } from './attitudes.js'
import { locomotion, armPose } from '../../shinobi.js'
import { figure, ready as cast, handheld, EXPRESSIONS } from './figure.js'
import { plan as posture, wayOf } from './assise.js'
import { lead } from './portraits.js'
import { mix, clamp, step, sin, cos, abs, max, min, exp, PI, hypot } from './moule.js'

// How a person of the story lives: walk, stance, breath, glance, face, hands.
const V = (x, y, z) => new T.Vector3(x, y, z), Q = (x, y, z, o = 'YXZ') => new T.Quaternion().setFromEuler(new T.Euler(x, y, z, o))
const follow = (a, b, dt, k) => mix(a, b, 1 - exp(-dt * k))

// [chest pitch, head pitch, head roll, shoulders up] and the face that goes with it.
const MOODS = {
  calme: { body: [0, 0, 0, 0], face: { smile: 0.16 } },
  joie: { body: [-.018, -.017, 0, .002], face: {} },
  colère: { body: [-.053, -.016, 0, .007], face: { squint: .105 } },
  peur: { body: [.044, -.026, -.031, .014], face: {} },
  peine: { body: [-.059, -.098, .042, -.006], face: { shut: .13 } },
  doute: { body: [-.01, -.012, .073, .002], face: { frown: .19, browOut: .54, squint: .079 } },
  ruse: { body: [.016, -.046, -.064, .001], face: { squint: .19, browOut: .49 } },
  épuisé: { body: [-.094, -.112, .046, -.02], face: { shut: .33, browIn: .38 } },
}
// ready(range): true once the shapes are there. Asked again every picture, it casts
// them little by little, the nearest person first.
export function embodied(person) {
  const build = (parent, mat, options = {}) => live(figure(parent, mat, person, options.tier, options.patient), person, options)
  return Object.assign(build, { person, ready: (range) => cast(person, handheld() ? 'phone' : 'close', range) })
}
//   assis: 'sol', 'chaise' or 'lit', to begin seated. sit(kind) changes it later, and so
//   does pose({ assis }). Whoever walks is on their feet.
export function live(f, person, { id = person.id, key, style = false, assis = null, person: sheet = null } = {}) {
  const { root, waist, chest, skull, tail, limbs, skirts, fingers, weights, skin } = f, own = skin.uniforms
  const courier = person.id === 'nao'
  let bankNow = 0, effort = 0, asleep = 0
  const seed = [...(person.id || id || 'x')].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 997, 7)
  const expression = expressionStyle(person, seed)
  const laughter = { eyes: 0, burst: 0, breath: 0 }
  let stress = 0, attention = 0, downcast = 0
  const state = { facing: 0, turn: 0, grounded: true, strafe: 0, forward: 1, velocity: 0, verticalSpeed: 0, travelled: 0 }
  // Arms at rest: where each wrist goes, in the space of the chest, left arm first.
  const pose = (limb, at, pole, palm) => {
    const p = armPose(limb.arm, V(limb.s * at[0], at[1], at[2]), V(limb.s * pole[0], pole[1], pole[2]), palm && Q(palm[0], limb.s * palm[1], limb.s * palm[2]))
    // Some hands are held the other way round, see lutte.js.
    if (palm && limb.handFrame) p[2].multiply(limb.handFrame)
    return p
  }
  const [left, right] = limbs, stance = person.stance || {}, down = { at: [0.212, -0.1, -0.03], pole: [0.35, 0, 0.95] }
  const rest = [pose(left, (stance.left || down).at, (stance.left || down).pole, stance.left?.palm), pose(right, (stance.right || down).at, (stance.right || down).pole, stance.right?.palm)]
  const styleAtRest = attitude(person, seed, limbs, pose)
  const gait = allures(person, seed, styleAtRest, limbs, pose)
  if (gait.runner) gait.inertia = followThrough(chest,skull,limbs)
  const legs = locomotion({ root, waist, chest, skull, tail, limbs, key, gait, scarf: (t, force, lean, bank) => (bankNow = bank), look: (_, dt, k) => { if (dt) effort = k || 0; else asleep = 2 }, poise: person.poise || { lead: 1, forward: 0.05, width: 0.105 } }, style, person.scale ?? 1)
  const duel = style === 'cast' || id === 'heros' ? duelMotion(person, legs.rig) : null
  const focusInCombat = duel && duelFocus(f, expression, styleAtRest)
  const strands = duel && looseEnds(f, person.trail)
  // A guard may interrupt a spontaneous gesture with either elbow raised.
  // Catch the previous pose only during the handover. Never filter strikes,
  // parries, weapon sockets or the contact frame of a technique.
  const transition = duel && [chest, skull, ...limbs.flatMap(l => [l.arm, l.hand, l.wrist])]
    .map(node => ({ node, previous: new T.Quaternion() }))
  let speechArms, returning = false
  let fightingLast, settling = 0
  // Carry on the palm. Turn each thumb out, keeping the fingers in line
  // with the forearm. The receiver reaches inside the giver's two hands.
  const offer = (at, pole, pitch, inward, roll) => limbs.map(l => {
    const p = pose(l, at, pole)
    const facing = Q(pitch, l.s * inward, -l.s * roll).multiply(Q(PI / 2, 0, 0))
    p[2] = p[0].clone().multiply(p[1]).invert().multiply(facing)
    if (l.handFrame) p[2].multiply(l.handFrame)
    return p
  })
  // Only the two participants in the handover need these poses.
  let parcel
  const carryingPoses = () => ({
    reach: [new T.Quaternion(), new T.Quaternion(), new T.Quaternion()],
    plis: offer([.143, .253, -.453], [.48, -.66, -.05], .11, .04, 1.20),
    reçoit: offer([.079, .462, -.493], [.37, -.68, -.07], .17, .16, 1.24),
    range: offer([.111, .245, -.25], [.38, -.77, .23], .30, .26, 1.12),
  })
  // Seated: the hands lie on the thighs, or on the knees when the legs are crossed.
  const palm = (sd, pitch, yaw = 0) => new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V(0, sd, 0), V(0, 0, 1), V(sd, 0, 0))).premultiply(Q(pitch, sd * yaw, 0))
  const lay = (at, pole, pitch, yaw) => limbs.map((l) => { const p = pose(l, at, pole); const q = l.arm.quaternion.clone().identity().multiply(p[0]).multiply(p[1]); p[2] = q.invert().multiply(palm(l.s, pitch, yaw)); if (l.handFrame) p[2].multiply(l.handFrame); return p })
  const laps = { chaise: lay([0.125, 0.114, -0.25], [0.45, -0.25, 0.85], -0.12, 0.25), genoux: lay([0.11, 0.13, -0.24], [0.45, -0.25, 0.85], -0.2, 0.3), tailleur: lay([0.255, 0.075, -0.21], [0.5, -0.2, 0.8], -0.35, -0.3), lit: lay([0.1, 0.15, -0.155], [0.6, -0.3, 0.75], -1.05, 1), pente: (k) => lay([0.125, 0.114 - 0.25 * k, -0.25], [0.45, -0.25, 0.85], -0.12 - Math.atan(k), 0.25) }
  // Under a cape the elbows stay in.
  if (person.caped) laps.chaise = lay([0.1, 0.114, -0.22], [0.25, -0.3, 0.9], -0.12, 0.35), laps.pente = (k) => lay([0.1, 0.114 - 0.22 * k, -0.22], [0.25, -0.3, 0.9], -0.12 - Math.atan(k), 0.35), laps.genoux = lay([0.09, 0.13, -0.2], [0.25, -0.3, 0.9], -0.2, 0.35), laps.tailleur = lay([0.1, 0.06, -0.2], [0.25, -0.3, 0.9], -0.3, 0.5)
  // Pale wood in the sand, dark wood in the mountain.
  const wood = sheet?.bois ?? { suna: 0xb98d5a, iwa: 0x6e4a33, kiri: 0x7c6a58 }[String(id).split('.')[0]]
  let wanted = assis, low = null, sunk = 0
  // On a high or a low seat the thighs slope, and the hands with them.
  const lap = ({ way, slope }) => (Math.abs(slope) < 0.03 ? laps[way] : (laps[slope] ??= laps.pente(slope)))
  // Where the eyes of somebody lying down are, and how far the hips go to keep the
  // head where the person stands.
  const neck = skull.position.clone(), rib = chest.position.clone(), beds = new Map()
  const rests = (low) => {
    if (!low.tilt) return { fall: low.drop, ahead: 0 }
    if (!beds.has(low)) {
      const p = V(0, f.eye - 0.94 - rib.y - neck.y, -0.08).applyAxisAngle(V(1, 0, 0), -low.nod).add(neck).applyAxisAngle(V(1, 0, 0), low.lean).add(rib).applyAxisAngle(V(1, 0, 0), low.tilt)
      beds.set(low, { fall: f.eye - (0.94 - low.drop + p.y), ahead: p.z + 0.08 })
    }
    return beds.get(low)
  }
  const settled = (kind) => {
    const siege = sheet?.siege, way = kind && wayOf(person, kind)
    return way && posture(way, f.made.B.legX, siege && (way === 'chaise' || way === 'lit') ? Math.round((siege * 1000) / (person.scale ?? 1)) : undefined)
  }
  const blendArm = (i, [a, h, w], k) => {
    if (k < 0.002) return
    const l = limbs[i]
    l.arm.quaternion.slerp(a, k)
    l.hand.quaternion.slerp(h, k)
    l.wrist.quaternion.slerp(w || l.handFrame || still, k)
  }
  const A = V(0, 0, 0), D = V(0, 0, 0), qa = new T.Quaternion()
  const THIGH = 0.426, SHIN = 0.401, WAIST = 0.94
  // On the way down the bones do it, with the feet on the ground. Once seated the
  // legs have another shape, which hangs from the waist.
  const lower = (k) => {
    const deep = WAIST - low.drop
    waist.quaternion.slerp(low.tilt ? qa.setFromAxisAngle(A.set(1, 0, 0), low.tilt) : still, k)
    waist.position.x *= 1 - k
    waist.position.z = mix(waist.position.z, -rests(low).ahead, k)
    chest.quaternion.slerp(qa.setFromEuler(new T.Euler(low.lean, 0, 0)), k)
    skull.quaternion.slerp(qa.setFromEuler(new T.Euler(-low.nod, 0, 0)), k)
    let feet = 0
    limbs.forEach((l, i) => {
      ;[l.leg, l.shin, l.foot].forEach((o, j) => o.quaternion.slerp(low.bones[i][j], k))
      D.set(0, -SHIN, 0).applyQuaternion(l.shin.quaternion).add(A.set(0, -THIGH, 0)).applyQuaternion(l.leg.quaternion).add(l.leg.position)
      feet = min(feet, D.applyQuaternion(waist.quaternion).y)
    })
    waist.position.y = mix(0.101 - feet, deep, k ** 4)
  }
  const still = new T.Quaternion(), curls = { rest: 1.35 * (person.curl ?? 1), fist: 3.4 }
  const now = Object.fromEntries(EXPRESSIONS.map((k) => [k, 0])), held = [0, 0, 0, 0], spread = [0, 0]
  let sinceSpeech = 2, clock = 0, blinked = -9, planned = null
  let fresh = true, ready = 0, blinkAt = 1 + (seed % 23) / 10, look = 0, lift = 0, eyeX = 0, eyeY = 0, dartAt = 0, dart = [0, 0]
  const gust = V(0, 0, 0)
  const flow = V(0, 0, 0), wind = V(0, 0, 0), was = V(0, 0, 0), here = V(0, 0, 0), drift = V(0, 0, 0), speedy = V(0, 0, 0), hand = [curls.rest, curls.rest]
  const chance = (n) => { const x = sin(seed * 12.9 + n * 78.2) * 43758.5; return x - Math.floor(x) }
  let throws = 0, walked = 0, scarfPhase = 0
  const hang = (q) => q.g.rotation.set(q.a, 0, q.x * (0.03 + 0.05 * abs(q.a)) + bankNow * 0.2)
  const clench = (t) => {
    for (const { side: sd, finger, g0, g1, curl, thumb } of fingers) {
      const i = sd > 0 ? 0 : 1, closed = max(hand[i], limbs[i].fist * curls.fist), c = mix(curl * closed * (1 + 0.05 * sin(t * 1.1 + finger)), finger < 2 ? 0.05 : thumb ? 0.6 : 1.1, clamp(limbs[i].mudra))
      // Open the thumb and fan the fingers as a palm turns toward the listener.
      const fan = spread[i] * (thumb ? .18 : (1.4 - finger) * .028)
      g0.rotation.set(fan, g0.rotation.y, sd * c * (thumb ? 0.5 : 1))
      g1.rotation.z = sd * c * (thumb ? 0.6 : 1.25)
    }
  }
  return {
    // The limbs were moved after the pose: bring cloth and fingers along.
    refit() {
      clench(clock + seed * .37)
      strands?.refit()
      for (const q of skirts) {
        const swing = limbs[q.x < 0 ? 0 : 1].leg.rotation.x - waist.rotation.x * 0.5
        q.a = q.z < 0 ? max(q.a, max(0, swing) * 0.92) : min(q.a, min(0, swing) * 0.9)
        hang(q)
      }
    },
    root, figure: f, legs, duel,
    // As high as the eyes really are: the lens and those who listen look there.
    get eye() { return (f.eye - (low ? rests(low).fall * step(0, 1, sunk) : 0)) * (person.scale ?? 1) },
    get assis() { return low && wanted },
    sit(kind) { wanted = kind || null },
    pose(s) {
      f.suit(false, s.focus, s.battle?.combat && s.battle.selected)
      // A trial starts its own clock again: what was planned moves back with it, or
      // the lids would run wild, then never shut any more.
      if (s.t < clock) { const back = clock - s.t; blinkAt -= back; blinked -= back; dartAt -= back; if (planned !== null) planned = blinkAt }
      clock = s.t
      const dt = min(0.1, max(1e-4, s.dt)), t = s.t + seed * 0.37, mood = MOODS[s.mood] || MOODS.calme
      if (transition) {
        const fighting = !!s.fight
        if (s.armed || (s.busy && !s.fight?.waiting) || fresh) settling = 0
        else if (fighting !== fightingLast) settling = .294
        fightingLast = fighting
        if (settling > 0) for (const q of transition) q.previous.copy(q.node.quaternion)
      }
      // Fade the idle shift through short steps and ramp changes. Even a
      // fraction of a millimetre of ground height used to drop it at once.
      const idle = s.busy ? 0 : (1 - step(.08, .56, s.speed)) * (1 - step(.2, 1.6, abs(s.vertical || 0)))
      ready = follow(ready, idle, dt, s.busy ? 24 : idle < ready ? 14 : 9)
      const calm = 1 - clamp(s.speed / 1.5), breath = sin(t * (s.mood === 'épuisé' ? 3.4 : s.mood === 'peur' ? 2.9 : 1.55))
      // Shift the pelvis before solving the legs. Feet retain the floor height
      // from locomotion, and sitting, tools, hits and the flight rig take priority.
      const act = styleAtRest, cycle = t * act.pace + act.phase
      const breathIn = sin(cycle), sway = sin(cycle * 0.47), glance = sin(cycle * 0.79 + act.phase)
      const standing = s.busy && !s.leaping ? 0 : ready
      const resting = s.assis || wanted || low || s.hands ? 0 : standing
      gait.rest = resting
      gait.sway = sway
      gait.tall = standing * (person.stands ?? 1)
      if (s.move) s.move()
      else {
        if (fresh) legs.reset(s.yaw)
        Object.assign(state, {
          facing: s.yaw, turn: s.turn ?? 0, forward: s.forward ?? 1, strafe: s.strafe ?? 0,
          velocity: s.speed, verticalSpeed: s.vertical || 0, travelled: fresh ? 0 : clamp(s.stride - walked),
        })
        walked = s.stride
        legs.animate(s.t, dt, state, 0, s.yaw, s.floor || (() => root.position.y))
      }
      const kind = s.assis === undefined ? wanted : s.assis, away = s.speed >= 0.25 || !!s.busy, next = kind && !away ? settled(kind) : null
      if (next) low = next
      // Somebody who leaves is up at once, and leaves the stool behind.
      sunk = fresh ? +!!next : clamp(sunk + (next ? dt : away ? -dt * 4.5 : -dt) / 0.55)
      if (!sunk) low = null
      const down = step(0, 1, sunk)
      f.sit(sunk < 1 ? null : low)
      f.place(!away && (low?.way === 'chaise' || low?.way === 'lit') && !sheet?.siege ? low : null, wood, low ? rests(low).ahead : 0)
      if (low) lower(down)
      // On one leg the hips go out and the chest comes back over the feet.
      const lean = (0.65 * waist.position.x) / 0.546, up = ready
      chest.rotation.z = mix(chest.rotation.z, lean - waist.rotation.z, up)
      skull.rotation.z = mix(skull.rotation.z, -0.7 * lean, up)
      // A settled stance leads with one shoulder. The eyes still track the speaker.
      const turn = act.turn + 0.028 * sway
      chest.rotation.y += resting * turn
      chest.rotation.z += resting * (0.4 * act.shift + 0.009 * breathIn)
      chest.rotation.x += resting * (act.pitch + 0.02 * breathIn + act.nod * 0.5)
      skull.rotation.y += resting * (-0.53 * turn + 0.044 * glance)
      skull.rotation.x += resting * (act.nod + 0.023 * sin(cycle - 0.56))
      skull.rotation.z += resting * (act.nod * 0.7 + 0.022 * sway)
      duel?.finish()
      // Weight, shoulders and breath.
      const attentive = s.focus || s.voice || s.gesture?.dialogue
      attention = follow(attention, attentive && !s.busy ? 1 : 0, dt, 6)
      const tilt = mood === MOODS.joie ? expression.tilt : mood.body[2]
      for (let i = 0; i < 4; i++) {
        const value = i === 2 ? tilt : mood.body[i]
        held[i] = follow(held[i], value, dt, 5 * expression.tempo)
      }
      chest.rotation.x += held[0] * calm + 0.012 * breath * calm
      for (const l of limbs) {
        const shoulder = gait.body?.shoulder[l.s > 0 ? 1 : 0]
        l.arm.position.y = (1391 - 940) * .001 + held[3] + .0032 * breath + (shoulder?.up ?? 0)
        if (shoulder) l.arm.position.z = shoulder.back
      }
      // Arms: stance, then the gesture of a phrase, then a named gesture.
      for (const i of [0, 1]) {
        blendArm(i, rest[i], ready * (stance.weight ?? 1))
        const arm = act.arms[i]
        if (arm) {
          const weight = resting * (0.946 + 0.042 * sin(cycle + i * PI))
          blendArm(i, arm.goal, weight)
          limbs[i].arm.rotation.z += limbs[i].s * weight * 0.024 * sway
        }
        if (low) blendArm(i, lap(low)[i], down)
        const grip = (arm ? mix(curls.rest, arm.close, resting) : curls.rest) + gait.clench(i)
        hand[i] = follow(hand[i], grip, dt, 6)
      }
      const accent = act.gesture(s.t, !s.voice && !s.gesture && !s.focus && mood === MOODS.calme ? resting : 0, blendArm, hand, chest, skull, dt, s.busy || s.hands || s.vertical)
      const g = s.gesture, carrying = g?.dialogue && (g.name === 'reçoit' || g.name === 'plis')
      // The giver withdraws as soon as the packet rests on the receiver.
      const release = carrying && g.name === 'plis' ? step(.66, 1.14, g.age) : g ? step(1.15, carrying ? 1.48 : 1.55, g.age) : 0
      const k = g ? step(0, .32, g.age) * (1 - release) : 0
      // A street greeting gets the same soft release as a line in close-up.
      if (((g || s.voice) && !carrying) || returning) {
        speechArms ??= dialogueArms(person, seed, limbs, pose, act, rest)
        returning = speechArms(s, dt, !!low, hand, spread, blendArm, carrying, max(ready, down))
      }
      if (carrying) {
        parcel ??= carryingPoses()
        const { reach, range } = parcel
        const gather = g.name === 'reçoit' ? step(.76, 1.14, g.age) : 1 - step(.12, .48, g.age)
        // Blend the reach before lowering the arms to avoid a second forward flick.
        for (const [i, p] of parcel[g.name].entries()) {
          for (let j = 0; j < 3; j++) reach[j].slerpQuaternions(p[j], range[i][j], gather)
          blendArm(i, reach, k)
          hand[i] = mix(hand[i], .62, k)
        }
      }
      // Hands at work, for those who have a trade to show.
      s.hands?.(limbs, chest, skull)
      clench(t)
      // Head: it leads with the eyes, the neck follows, the chest a little.
      stress = follow(stress, s.voice?.beat || 0, dt, 13 * expression.tempo)
      look = follow(look, clamp(s.gaze || 0, -1.1, 1.1), dt, 6 * expression.tempo)
      lift = follow(lift, clamp(s.tilt || 0, -0.4, 0.5), dt, 5)
      chest.rotation.y += look * 0.22
      skull.rotation.y += look * 0.7 + 0.018 * sin(t * 0.61)
      skull.rotation.x += held[1] * (.4 + .6 * calm) + lift - .056 * stress + .010 * sin(t * .83)
      skull.rotation.z += held[2] * calm + (s.voice?.question ? expression.tilt * stress : 0) + .012 * sin(t * .47)
      // Let the listener see both eyes even when the resting posture is hunched.
      skull.rotation.x -= attention * resting * .7 * (act.pitch + 1.5 * act.nod)
      if (g?.dialogue) {
        const nod = sin(PI * step(.12,.75,g.age))
        if (g.name === 'acquiesce') skull.rotation.x -= .155 * expression.brow * k * nod
        if (g.name === 'incline') { skull.rotation.x -= .083*k; chest.rotation.x -= .044*k }
        if (g.name === 'surpris') { skull.rotation.z += .078*k; skull.rotation.x += .076*k*nod }
        if (g.name === 'interroge') { skull.rotation.z -= .073*k; chest.rotation.y -= .072*k }
        if (g.name === 'recul' || g.name === 'élan') {
          chest.rotation.x += (g.name === 'recul' ? .087 : .031) * k * nod
          for (const l of limbs) l.arm.position.y += .018 * k * nod
        }
        if (g.name === 'plis' || g.name === 'reçoit') {
          chest.rotation.y *= 1-.95*k
          chest.rotation.x = mix(chest.rotation.x,-.094,k)
          skull.rotation.x -= k * (.12+.17*nod)
        }
      }
      if (g?.name === 'non') skull.rotation.y += .193 * k * sin(g.age * 9.1) * expression.brow
      laugh(g?.name === 'rire' ? g.age : 0, expression, laughter)
      const { burst, breath: pulse } = laughter
      if (burst) {
        chest.rotation.x -= .042 * pulse
        skull.rotation.x -= (expression.closed ? .077 : -.008) * burst + .047 * pulse
        skull.rotation.z += .9 * expression.tilt * burst
        for (const l of limbs) l.arm.position.y += .008 * pulse
      }
      if (settling > 0) {
        const residual = exp(-dt * 11.6) * step(0, .136, settling)
        for (const q of transition) q.node.quaternion.slerp(q.previous, residual)
        settling -= dt
      }
      if (gait.inertia) {
        const free = s.travel && !attentive && !low && !s.hands && !s.armed
        gait.inertia.advance(dt, !s.busy, free)
      }
      const combat = focusInCombat?.(dt, s, settling, t)
      if (s.t > dartAt) {
        dartAt = s.t + (.7 + 2.2 * chance(throws++)) / expression.tempo
        dart[0] = (chance(throws++) - .5) * 1.5
        dart[1] = (chance(throws++) - .5) * .8
      }
      const awayEyes = mood === MOODS.peine ? 1 : mood === MOODS.épuisé ? .7 : 0
      downcast = follow(downcast, awayEyes, dt, 5)
      const range = expression.gaze
      const x = combat ? combat.x : (clamp(s.gaze || 0, -1.1, 1.1) - look) * 10 + look * 1.36 + (gait.body?.look ?? 0) * 2.8
      const y = combat ? combat.y : (s.tilt || 0) * 5 + 2.7 * ((s.tilt || 0) - lift) - 1.62 * downcast
      const glanceWeight = combat ? combat.alert ? 0 : .18 : 1
      eyeX = follow(eyeX, clamp(x + dart[0] * (1 - .4 * attention) * glanceWeight, -range, range), dt, combat ? 46 : 26)
      eyeY = follow(eyeY, clamp(y + dart[1] * glanceWeight, -.55 * range, .55 * range), dt, combat ? 43 : 24)
      own.gaze.value.set(eyeX, eyeY)
      // Face.
      const goal = { ...mood.face }, v = s.voice
      if (mood === MOODS.calme && !s.busy && !low) {
        goal.smile = clamp(act.smile * .79 + .044 * glance + .046 * attention)
        goal.frown = act.focus
        goal.browOut = 0.12 + 0.08 * sway + 0.27 * accent
        goal.squint = .035 + act.focus * .22 + max(0, breathIn) * .039
      }
      sinceSpeech = v || s.busy ? 0 : min(2, sinceSpeech + dt)
      if (mood === MOODS.calme && !s.busy && !v && !low) {
        if (courier) {
          const grin = step(1.15, 1.78, sinceSpeech) * step(-.65, .66, breathIn + .44 * glance)
          goal.smile = .35 + .21 * grin
          goal.squint = .092 + .105 * grin
          goal.browOut *= .4
        } else if (person.id === 'kaede' || person.id === 'ikue') {
          goal.squint += .05
          goal.smile += .101
        } else if (person.id?.startsWith('heros-')) {
          goal.squint += .036
          goal.smile *= .44
        }
      }
      if (!combat) nuance(goal, expression, s.mood, stress, v?.question, laughter)
      if (s.move && !s.calm) {
        goal.frown = max(goal.frown || 0, .81 * clamp(effort))
        goal.squint = max(goal.squint || 0, .145 * clamp(effort))
        goal.smile = (goal.smile || 0) * (1 - clamp(effort))
      }
      if (gait.body && !v && !s.busy && !attentive && !low) {
        const b = gait.body
        goal.open = b.effort*.107 + Math.max(0,b.breath)*.105
      }
      // Shape consonants with the lips and vowels with the jaw. A rounded
      // vowel replaces the wide mouth rather than opening the jaw twice.
      const vowel = clamp(v?.open || 0), round = clamp(v?.round || 0)
      goal.open = vowel * (1 - .78 * round) * expression.jaw
      goal.round = vowel * round * .86
      goal.broad = vowel * (1 - round) * .226
      if (combat) Object.assign(goal, combat.face)
      if (burst) {
        goal.open = mix(goal.open, expression.jaw * ((expression.closed ? .397 : .18) + .448 * pulse), burst)
        goal.broad *= 1 - burst
        goal.round *= 1 - burst
      }
      if (s.breath) {
        goal.open = max(goal.open, .66 * s.breath)
        goal.round = max(goal.round, .34 * s.breath)
      }
      const jaw = 1 - exp(-dt * 39), eyes = 1 - exp(-dt * (combat ? 24 : 9) * expression.tempo), lips = 1 - exp(-dt * (combat ? 19 : 7) * expression.tempo)
      for (const key in now) {
        const speed = key === 'open' || key === 'round' || key === 'broad' ? jaw : key === 'smile' || key === 'sad' ? lips : eyes
        now[key] = mix(now[key], clamp((goal[key] || 0) * (person.face_?.[key] ?? 1)), speed)
      }
      own.flush.value = follow(own.flush.value, .33 * (now.smile || 0) + .45 * burst, dt, 5)
      // If a natural blink is due during a strike, wait for a quiet beat.
      // Once the protective reflex closes the eyelids it owns the reopening.
      if (combat?.alert && blinkAt - s.t < .05) blinkAt = planned = s.t + .14
      if (combat?.close >= 1) blinked = s.t - .3 * expression.flash
      if (s.t > blinkAt) blinkAt = s.t + (chance(throws++) < .115 ? .31 : 2.28 + 3.33 * chance(throws++))
      const since = (s.t - blinked) / expression.flash
      const shut = step(0, .071, since) * (1 - step(.115, .256, since))
      if (blinkAt - s.t < 0.001 || planned !== blinkAt) { if (planned !== null) blinked = s.t; planned = blinkAt }
      // The morphs add displacements relative to rest. A closed eyelid
      // must cancel the aperture from fear, effort or a smile as well.
      // A blink during the laugh would pull the lids down through the arc.
      const laughingEyes = laughter.eyes
      const closure = asleep ? 1 : max(now.shut, shut * (1 - laughingEyes), clamp(combat?.close ?? ((s.wince || 0) * 1.4)))
      EXPRESSIONS.forEach((key, i) => {
        let w = now[key]
        if (key === 'shut') w = closure
        if (key === 'wide') w *= (1 - closure) * (1 - laughingEyes)
        if (key === 'squint') w = mix(w, 1, laughingEyes) * (1 - closure)
        weights[i] = w
      })
      if (combat) f.express()
      if (asleep) asleep--
      // Hair, layered hems and the long scarf get the same gust as the trees.
      // Delay from root to tip, and damp in dialogue so the eyes stay clear.
      const air = own.breeze?.value, wx = air?.x ?? 0, wz = air?.y ?? 0
      const pressure = (s.assis ? .19 : s.focus || v ? .61 : 1) * (.89 + .11 * sin(3.2*t + seed))
      gust.x = follow(gust.x, wx * pressure, dt, 5)
      gust.z = follow(gust.z, wz * pressure, dt, 5)
      const behind = gust.x * sin(root.rotation.y) + gust.z * cos(root.rotation.y)
      // Skirts follow the thighs and trail behind; hair floats a little late.
      skirts.forEach((q, i) => {
        const l = limbs[q.x < 0 ? 0 : 1], swing = l.leg.rotation.x - waist.rotation.x * 0.5, aim = q.z < 0 ? max(0, swing) * 0.92 - 0.03 * s.speed * 0.2 : min(0, person.gown ? swing + 0.42 * min(0, l.shin.rotation.x) : swing) * 0.9 - 0.045 * min(6, s.speed) - 0.02 * sin(t * 1.3 + i)
        // Keep the delayed return stable even when distant NPCs update less often.
        const steps = Math.ceil(dt * 60), h = dt / steps
        for (let j = 0; j < steps; j++) {
          q.v += ((aim - .025 * behind * (.81 + .19 * sin(4*t+i)) - q.a) * (person.gown ? 95 : 132) - q.v * 13) * h
          q.a += q.v * h
        }
        if (q.z < 0) q.a = max(q.a, max(0, swing) * 0.8)
        hang(q)
      })
      skull.updateWorldMatrix(true, false)
      here.setFromMatrixPosition(skull.matrixWorld)
      const reset = fresh || here.distanceToSquared(was) > 1
      if (reset) was.copy(here), drift.set(0, 0, 0), speedy.set(0, 0, 0)
      speedy.lerp(wind.subVectors(here, was).divideScalar(dt), 1 - exp(-dt * 7))
      was.copy(here)
      drift.lerp(wind.copy(speedy).multiplyScalar(-0.03).clampLength(0, 0.12), 1 - exp(-dt * 6))
      const flutter = .017 + .003 * sin(t * 6.4 + seed)
      own.sway.value.set(drift.x + .004*sin(t*1.7) + .003*sin(t*2.9) + flutter*gust.x,
        drift.y * .4 + .0009 * gust.lengthSq(), drift.z + .004*cos(t*1.4) + flutter*gust.z)
      // A long scarf hangs, streams behind a runner, rises in a fall. It never
      // goes through the chest.
      if (person.trail) {
        wind.set(-.24 * speedy.x + .155 * gust.x, -1 - .2 * speedy.y, -.24 * speedy.z + .155 * gust.z)
        const ahead = -wind.x * sin(root.rotation.y) - wind.z * cos(root.rotation.y)
        if (ahead > 0) wind.x += ahead * sin(root.rotation.y), wind.z += ahead * cos(root.rotation.y)
        wind.normalize()
        wind.y += 1
        flow.lerp(wind, 1 - exp(-dt * 5.5))
        // Integrate speed. Multiplying the entire scene clock by a changing
        // rate made the cloth flicker on even tiny changes in walking speed.
        scarfPhase += dt * (3.4 + 2.6 * min(1, speedy.length() / 9))
        own.trail.value.set(flow.x * person.trail, flow.y * person.trail, flow.z * person.trail, scarfPhase)
      }
      strands?.advance(dt, combat, reset)
      fresh = false
    },
    dispose: f.dispose,
  }
}

// The one the player leads: the same life, moved by the game itself. The rest of
// the actor (its rig, its weapon, its feet) is the one of ../../shinobi.js.
// `says` holds what a conversation gives: { voice, mood, gaze, tilt, gesture }.
export const says = {}
export function fighting(state, cast, release) {
  if (!state.combat || state.flinch > 0 || !state.grounded || state.dash || state.climb || state.flight) return null
  return { waiting: !release && !cast && !state.guarding,
    hit: release?.sword ? sin(PI * clamp(release.phase ?? 0)) : 0 }
}

export function champion(parent, mat, person) {
  const f = figure(parent, mat, person), life = live(f, person, { id: 'heros' }), { legs } = life, actor = Object.create(legs), leave = lead(person.id)
  let stepped = false, gone = false
  // Read again each time: it goes down when the hero sits.
  Object.defineProperty(actor, 'eye', { get: () => life.eye })
  return Object.assign(actor, {
    figure: f, sit: life.sit, refit: life.refit,
    dispose() {
      if (!gone) leave()
      gone = true
      life.dispose()
    },
    animate(t, dt, state, cast, yaw, floor, portrait = false, release = null) {
      const busy = cast > 0 || !!release || !!state.plant || !!state.combat || !state.grounded || !!state.climb || !!state.flight || !!state.dash || state.flinch > 0 || state.takeoff > 0
      const leaping = !state.grounded && !(cast > 0 || release || state.combat || state.dash || state.flinch || state.climb)
      life.duel.begin(t, dt, state, cast, release, false)
      life.pose({ ...says, t, dt, yaw: state.facing, speed: state.velocity, vertical: 0, busy, leaping,
        fight: fighting(state, cast, release), battle: state, cast, release, breath: legs.breath,
        travel: !portrait && !state.combat && !release && !cast && !state.flinch && !state.dash &&
          !state.ledge && !state.kick && !state.plant && !state.branch,
        move: () => (stepped = legs.animate(t, dt, state, cast, yaw, floor, portrait, release)) })
      return stepped
    },
  })
}
