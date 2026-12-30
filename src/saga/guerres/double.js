import { Euler, Quaternion, Vector3 } from 'three'
import { armPose, shinobi } from '../../shinobi.js'
import { teammate } from '../../adventureSquadModels.js'
import { figure } from '../cast/figure.js'
import { live } from '../cast/jeu.js'
import { hero as heros } from '../cast/heros.js'
import { kaede } from '../cast/kaede.js'
import { rino } from '../cast/rino.js'
import { takeru } from '../cast/takeru.js'
import { gens } from '../cast/gens.js'
import { genjiro } from '../cast/genjiro.js'
import { mio } from '../cast/mio.js'
import { connu, personne } from './visages.js'

// A named person held by every bone: the hero, Takeru, Kaede, Rinô. The body is
// the one of the game; a second copy of it is posed here, over its own walk.
// A pose is 45 numbers and every number is a small spring, so a body arrives
// late, goes a little too far and settles: nothing ever jumps.
//
// Lengths are those of the skeleton before its scale: hips at 0.94 m, shoulders
// 0.45 m above them, 0.57 m of arm. Everybody faces -Z, +X is their right.
//   hanches [x, down, z, rx, ry, rz]     torse, tete [rx, ry, rz]
//   g, d    [x, y, z of the wrist from the hips, elbow direction x, y, z, twist, bend, fist]
//   pg, pd  [x, lift, z, yaw, pitch] of a foot, planted in the world
//   jambes, bras [g, d], buste           how much of the pose replaces the walk
//   yeux                                 1 closes the eyelids
const champs = { hanches: [0, 6], torse: [6, 3], tete: [9, 3], g: [12, 9], d: [21, 9], pg: [30, 5], pd: [35, 5], jambes: [40, 1], bras: [41, 2], buste: [43, 1], yeux: [44, 1] }
export const COUDE = { g: 12, d: 21 }
const N = 45
export const pose = (de, o = {}) => {
  const a = de ? Float32Array.from(de) : new Float32Array(N)
  for (const k in o) {
    if (!champs[k]) throw new Error('Pose inconnue : ' + k)
    const [at, n] = champs[k], v = [].concat(o[k])
    if (v.length !== n && !(k === 'bras' && v.length === 1)) throw new Error('Pose ' + k + ' : ' + n + ' nombres attendus')
    a.set(k === 'bras' && v.length === 1 ? [v[0], v[0]] : v, at)
  }
  return a
}
// The same pose seen in a mirror.
export function miroir(a) {
  const o = Float32Array.from(a), flip = (i) => (o[i] = -o[i])
  o.set(a.subarray(21, 30), 12), o.set(a.subarray(12, 21), 21), o.set(a.subarray(35, 40), 30), o.set(a.subarray(30, 35), 35)
  ;[0, 4, 5, 7, 8, 10, 11, 12, 15, 18, 21, 24, 27, 30, 33, 35, 38].forEach(flip)
  ;[o[41], o[42]] = [a[42], a[41]]
  return o
}
export const DEBOUT = pose(null, {
  hanches: [0, 0.03, 0, 0, 0, 0], torse: [-0.03, 0, 0], tete: [0, 0, 0],
  g: [-0.265, -0.09, -0.07, -0.5, -0.3, 0.7, 0, 0.12, 0.25], d: [0.265, -0.09, -0.07, 0.5, -0.3, 0.7, 0, 0.12, 0.25],
  pg: [-0.115, 0, 0.02, 0.14, 0], pd: [0.115, 0, -0.03, -0.14, 0], jambes: 1, bras: 1, buste: 1, yeux: 0,
})
// Nothing held: the walk of the game.
export const LIBRE = pose(DEBOUT, { jambes: 0, bras: 0, buste: 0 })

const humeurs = {
  calme: { lids: 0, raise: 0.0005, inner: 0, uneven: 0, smile: 0.0012 },
  joie: { lids: 0.12, raise: 0.0042, inner: 0, uneven: 0, smile: 0.0072 },
  colère: { lids: 0.13, raise: -0.0022, inner: -0.0105, uneven: 0, smile: -0.0052 },
  peur: { lids: -0.16, raise: 0.0062, inner: 0.0052, uneven: 0, smile: -0.0036 },
  peine: { lids: 0.24, raise: 0.0004, inner: 0.0094, uneven: 0, smile: -0.0062 },
  doute: { lids: 0.06, raise: 0.0008, inner: -0.0015, uneven: 0.0062, smile: -0.0016 },
  ruse: { lids: 0.2, raise: 0, inner: -0.0032, uneven: -0.0055, smile: 0.0056 },
  épuisé: { lids: 0.42, raise: -0.0012, inner: 0.0046, uneven: 0, smile: -0.003 },
}
const mix = (a, b, k) => a + (b - a) * k, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a))
const up = new Vector3(0, 1, 0), end = new Vector3(), q = new Quaternion(), r = new Quaternion(), sole = new Quaternion(), flat = new Quaternion(), e = new Euler(), v3 = new Vector3(), w3 = new Vector3()
const ANKLE = 0.101

// Two-link leg from the hip to an ankle given in the space of the root.
function jambe({ waist }, limb, goal, foot, amount) {
  const { leg, shin } = limb, turn = e.setFromQuaternion(foot, 'YXZ').y
  r.copy(waist.quaternion).invert()
  const yaw = clamp(wrap(turn - 0) * 0.7, -0.8, 0.8)
  end.copy(goal).sub(waist.position).applyQuaternion(r).sub(leg.position).applyAxisAngle(up, -yaw)
  const drop = Math.hypot(end.x, end.y), a = -shin.position.y, b = -limb.foot.position.y
  const length = clamp(end.length(), 0.14, a + b - 0.0012)
  const knee = -Math.acos(clamp((length * length - a * a - b * b) / (2 * a * b), -1, 1))
  const thigh = Math.atan2(-end.z, drop) - Math.atan2(b * Math.sin(knee), a + b * Math.cos(knee))
  q.setFromEuler(e.set(thigh, yaw, Math.atan2(end.x, -end.y), 'YZX'))
  leg.quaternion.slerp(q, amount)
  shin.quaternion.slerp(q.setFromEuler(e.set(knee, 0, 0, 'XYZ')), amount)
  sole.copy(leg.quaternion).multiply(shin.quaternion).invert().multiply(r).multiply(foot)
  limb.foot.quaternion.slerp(sole, amount)
}

// `who` is somebody of the story, or a face of visages.js.
const MODELES = { takeru, kaede, rino, genjiro, mio }
// Somebody of one war only brings their own model: `{ name, look, person }`.
const modeleDe = (who) => { if (who.person) return who.person; if (who.look) return personne(who.look); const m = MODELES[who] ?? gens[who]; if (!m) throw new Error('Pas de modèle pour ' + who); return m.person ?? m }
// The people of the workshop paint their faces on a canvas: without a page (the
// drawings of the tests) the older bodies stand in for them, bone for bone.
function modele(t, who, yaw) {
  const { game, save } = t.ctx, grade = save?.rank ?? 1
  if (typeof document === 'undefined') {
    const body = who === 'hero' || who === 'oren' ? shinobi(game.actors, game.celMat, { grade, affinity: save?.affinity, name: save?.name ?? 'Toi' }) : teammate(game.actors, game.celMat, who.look ?? who, clamp(grade, 1, 3), save?.level ?? 1)
    body.reset(yaw)
    return body
  }
  const person = who === 'hero' ? heros(grade, save?.affinity) : modeleDe(who), f = figure(game.actors, game.celMat, person), life = live(f, person, { id: who === 'hero' ? 'heros' : who.look ?? who })
  life.legs.reset(yaw)
  return { root: f.root, rig: f, scale: person.scale ?? 1, life, animate: (...a) => life.legs.animate(...a) }
}
export function double(t, who, x, z, yaw = 0) {
  const { ctx } = t, { game } = ctx, haut = (u, w, y) => Math.max(t.sol(u, w, y), t.b?.eau?.surface(u, w) ?? -1e3)
  let body = null
  // The tests never cut a face: at least they say when nobody could.
  if (who.look && !('person' in who) && !connu(who.look)) throw new Error('Pas de modèle pour ' + who.look)
  if (t.vu) {
    body = modele(t, who, yaw)
  }
  const tenus = [] // what was put in their hands
  const scale = body?.scale ?? 1, state = { facing: 0, turn: 0, grounded: true, strafe: 0, forward: 1, velocity: 0, verticalSpeed: 0, travelled: 0 }
  const n = Float32Array.from(DEBOUT), v = new Float32Array(N), o = new Float32Array(N), but = Float32Array.from(DEBOUT)
  const face = { ...humeurs.calme }, pieds = [-1, 1].map((s) => ({ s, x: 0, z: 0, yaw: 0, t: 1, from: null, neuf: true, wx: 0, wz: 0 }))
  const mains = { g: { w: 0, p: null, last: new Vector3() }, d: { w: 0, p: null, last: new Vector3() } }
  let mot = null, fond = DEBOUT, raide = 11, amorti = 0.82, jeu = null, age = 0, seen = true
  const me = {
    // `porte` moves the body; with `marche` it is carried on its own feet.
    who, body, scale, marche: false, x, z, y: haut(x, z), yaw, v: 0, humeur: 'calme', parle: false, cible: null, vie: null, pas: null, but: null, pace: 1.7, porte: null, n,
    get rig() { return body?.rig },
    get root() { return body?.root },
    // The pose to come back to, and how fast: 6 is lazy, 11 calm, 26 a parry.
    tient(p, { vite = 11, mou = 0.82, sec = false } = {}) {
      fond = p
      if (!jeu) (raide = vite), (amorti = mou)
      if (sec) n.set(p), v.fill(0), pieds.forEach((f) => (f.neuf = true))
      return me
    },
    // A movement: [[second, pose, speed], …], then back to the pose above.
    joue(cles, { fin = cles.at(-1)[0] + 0.25, puis = null } = {}) {
      jeu = { cles, i: -1, fin, puis }
      age = 0
      return me
    },
    get joue_() { return !!jeu },
    va(u, w, pace = 1.9, cap = null) { return (me.but = { x: u, z: w, yaw: cap }), (me.pace = pace), me },
    place(u, w, cap = me.yaw, h = null) {
      me.x = u, me.z = w, me.y = h ?? haut(u, w), me.yaw = cap, me.but = null
      pieds.forEach((f) => (f.neuf = true))
      return me
    },
    tourne(cap) { return (me.yaw = cap), me },
    regarde(p) { return (me.cible = p), me },
    // A hand goes to a point of the world, and stays on it. null lets go.
    prend(cote, point) { return (mains[cote].p = point), me },
    // Something put in the hand; it goes with it.
    objet(cote, g, { p = [0, -0.09, 0], tour = [0, 0, 0] } = {}) {
      if (!body || !g) return me
      const limb = body.rig.limbs.find((l) => l.s === (cote === 'd' ? 1 : -1))
      limb.wrist.add(g)
      tenus.push(g)
      g.position.set(...p)
      g.rotation.set(...tour)
      return me
    },
    // Where a bone is, in world metres: 'tete', 'torse', 'hanches', 'g', 'd'.
    os(nom, out = new Vector3(), local = [0, 0, 0]) {
      if (!body) return out.set(me.x, me.y + 1.2, me.z)
      const { rig } = body, node = { tete: rig.skull, torse: rig.chest, hanches: rig.waist }[nom] ?? rig.limbs.find((l) => l.s === (nom === 'd' ? 1 : -1)).wrist
      body.root.updateMatrixWorld()
      const b = ctx.root?.position
      out.set(...local).applyMatrix4(node.matrixWorld)
      return b ? out.sub(b) : out
    },
    montre(on) { return (seen = on), me },
    get cache() { return !seen },
    geste: () => {},
    // Their own lines move their own lips, at the pace of someone reading them.
    entend(w, texte) { mot = w === who || w === (who.name ?? who) ? 0.35 + texte.length / 17 : 0 },
    update,
    clear() {
      if (!body) return
      for (const g of tenus.splice(0)) g.removeFromParent(), g.traverse((m) => m.geometry?.dispose())
      // Shapes of the workshop are shared with everybody who wears the same face.
      if (body.life) body.life.dispose()
      else body.root.removeFromParent(), body.root.traverse((g) => {
        g.geometry?.dispose()
        if (g.material && g.material !== game.celMat && g.material.userData?.disposable) g.material.dispose()
      })
      if (who === 'hero') game.pose?.(null)
      body = null
    },
  }

  function avance(dt) {
    me.v = 0
    if (me.porte) return Object.assign(me, me.porte(dt))
    if (!me.but) return
    const dx = me.but.x - me.x, dz = me.but.z - me.z, d = Math.hypot(dx, dz)
    if (d < 0.05) {
      if (me.but.yaw !== null) me.yaw += wrap(me.but.yaw - me.yaw) * (1 - Math.exp(-dt * 9))
      if (me.but.yaw === null || Math.abs(wrap(me.but.yaw - me.yaw)) < 0.03) me.but = null
      return
    }
    me.v = Math.min(me.pace, d * 3.2 + 0.1)
    const step = Math.min(d, me.v * dt)
    me.x += (dx / d) * step
    me.z += (dz / d) * step
    me.y = haut(me.x, me.z, me.y + 0.9)
    // Under a metre per second people shift sideways; faster, they face the way.
    if (me.v > 1.1) me.yaw += wrap(Math.atan2(-dx, -dz) - me.yaw) * (1 - Math.exp(-dt * 10))
    else if (me.but.yaw !== null) me.yaw += wrap(me.but.yaw - me.yaw) * (1 - Math.exp(-dt * 6))
  }
  function ressorts(dt) {
    but.set(fond)
    let w = raide, zeta = amorti
    if (jeu) {
      age += dt
      while (jeu.i + 1 < jeu.cles.length && age >= jeu.cles[jeu.i + 1][0]) jeu.i++
      const cle = jeu.cles[jeu.i]
      if (cle) but.set(cle[1]), (w = cle[2] ?? 22), (zeta = cle[3] ?? 0.78)
      if (age >= jeu.fin) {
        const { puis } = jeu
        jeu = null
        puis?.()
      }
    }
    if (me.v > 1.1) but[40] = 0
    const steps = Math.ceil(dt * 120), h = dt / steps
    for (let k = 0; k < steps; k++) for (let i = 0; i < N; i++) {
      v[i] += (w * w * (but[i] - n[i]) - 2 * zeta * w * v[i]) * h
      n[i] += v[i] * h
    }
  }
  // Feet stay where they are until the body has really left them.
  function pose_pied(f, at, dt, held) {
    const sn = Math.sin(me.yaw), cs = Math.cos(me.yaw), px = o[at] * scale, pz = o[at + 2] * scale
    const x_ = me.x + px * cs + pz * sn, z_ = me.z - px * sn + pz * cs, yaw_ = me.yaw + o[at + 3]
    if (f.neuf) Object.assign(f, { x: x_, z: z_, yaw: yaw_, t: 1, neuf: false, wx: x_, wz: z_ })
    const vx = (x_ - f.wx) / dt, vz = (z_ - f.wz) / dt
    f.wx = x_
    f.wz = z_
    if (held) return Object.assign(f, { x: x_, z: z_, yaw: yaw_, t: 1 })
    const other = pieds[f.s < 0 ? 1 : 0], off = Math.hypot(x_ - f.x, z_ - f.z), turn = Math.abs(wrap(yaw_ - f.yaw))
    if (f.t >= 1 && (off > 0.1 || turn > 0.32) && (other.t >= 1 || other.t > 0.72 || off > 0.42) && off + turn * 0.3 >= Math.min(other.want ?? 0, 0.3)) {
      f.from = { x: f.x, z: f.z, yaw: f.yaw }
      f.t = 0
      f.dur = clamp(0.25 - 0.09 * (off + turn * 0.3), 0.13, 0.24)
    }
    f.want = off + turn * 0.3
    if (f.t < 1) {
      f.t = Math.min(1, f.t + dt / f.dur)
      const k = f.t * f.t * (3 - 2 * f.t), lead = (1 - f.t) * f.dur + 0.06
      const gx = x_ + clamp(vx * lead, -0.16, 0.16), gz = z_ + clamp(vz * lead, -0.16, 0.16)
      f.x = mix(f.from.x, gx, k)
      f.z = mix(f.from.z, gz, k)
      f.yaw = f.from.yaw + wrap(yaw_ - f.from.yaw) * k
      if (f.t >= 1) me.pas?.(f.x, f.z, f.s)
    }
  }
  function corps(dt, time) {
    const b = ctx.root?.position, { rig, root } = body
    root.visible = seen
    root.position.set(me.x + (b?.x ?? 0), me.y, me.z + (b?.z ?? 0))
    if (!seen) return
    const mood = humeurs[me.humeur] ?? humeurs.calme, soft = 1 - Math.exp(-dt * 6)
    for (const k in face) face[k] = mix(face[k], mood[k], soft)
    rig.skull.userData.mood = { ...face, lids: Math.max(face.lids, o[44]) }
    rig.skull.userData.speaking = me.parle
    Object.assign(state, { facing: me.yaw, velocity: me.v, travelled: me.v * dt })
    // Cloth, fingers and face come after the bones, whoever moved them.
    if (body.life) {
      const mot = me.parle ? { open: 0.42 + 0.3 * Math.sin(time * 13.1) + 0.22 * Math.sin(time * 21.7), round: 0.5 + 0.5 * Math.sin(time * 5.3), beat: 0, question: false } : null
      body.life.pose({ t: time, dt, yaw: me.yaw, speed: me.v, vertical: 0, busy: true, calm: true, mood: me.humeur, wince: clamp(o[44]) / 1.4, voice: mot, move: () => os(dt, time, b) })
    } else os(dt, time, b), body.gesture ? body.gesture(time, 0, 'talk') : body.refit?.()
  }
  function os(dt, time, b) {
    const { rig, root } = body
    body.animate(time, dt, state, 0, me.yaw, () => me.y)
    root.rotation.set(0, me.yaw, 0)
    const { waist, chest, skull, limbs } = rig, J = clamp(o[40]), B = clamp(o[43])
    waist.position.set(mix(waist.position.x, o[0], J), mix(waist.position.y, 0.94 - o[1], J), mix(waist.position.z, o[2], J))
    waist.quaternion.slerp(q.setFromEuler(e.set(o[3], o[4], o[5], 'YXZ')), J)
    const souffle = Math.sin(time * me.souffle_) * me.halete
    chest.quaternion.slerp(q.setFromEuler(e.set(o[6] + souffle, o[7], o[8], 'YXZ')), B)
    let gy = 0, gx = 0
    if (me.cible) {
      const c = me.cible, d = Math.hypot(c.x - me.x, c.z - me.z)
      gy = clamp(wrap(Math.atan2(me.x - c.x, me.z - c.z) - me.yaw - o[4] - o[7]), -1.05, 1.05) * clamp(d * 2)
      gx = clamp(Math.atan2((c.y ?? me.y + 1.5) - me.y - 1.5 * scale, Math.max(0.3, d)), -0.55, 0.5) - 0.6 * (o[3] + o[6])
    }
    me.gy = mix(me.gy, gy, 1 - Math.exp(-dt * 7))
    me.gx = mix(me.gx, gx, 1 - Math.exp(-dt * 7))
    const talk = me.parle ? 0.03 * Math.sin(time * 7.1) + 0.02 * Math.sin(time * 11.3) : 0
    skull.quaternion.slerp(q.setFromEuler(e.set(o[9] + me.gx + talk - souffle * 0.6, o[10] + me.gy, o[11], 'YXZ')), B)
    // Hands: a place near the body, or something they hold in the world.
    root.updateMatrixWorld()
    for (const limb of limbs) {
      const cote = limb.s > 0 ? 'd' : 'g', at = COUDE[cote], hold = mains[cote], point = typeof hold.p === 'function' ? hold.p() : hold.p
      hold.w = mix(hold.w, point ? 1 : 0, 1 - Math.exp(-dt * 12))
      v3.set(o[at], o[at + 1], o[at + 2])
      if (point) hold.last.set(point.x + (b?.x ?? 0), point.y, point.z + (b?.z ?? 0))
      if (hold.w > 0.01) v3.lerp(chest.worldToLocal(w3.copy(hold.last)), hold.w)
      const W = Math.max(clamp(o[limb.s > 0 ? 42 : 41]), hold.w)
      const p = armPose(limb.arm, v3, w3.set(o[at + 3], o[at + 4], o[at + 5]))
      limb.arm.quaternion.slerp(p[0], W)
      limb.hand.quaternion.slerp(p[1], W)
      limb.wrist.quaternion.slerp(q.setFromEuler(e.set(o[at + 7], o[at + 6], 0, 'YXZ')), W)
      if (W > 0.3) limb.seal?.(0, clamp(o[at + 8]))
      const f = pieds[limb.s > 0 ? 1 : 0], k = limb.s > 0 ? 35 : 30
      if (J < 0.05) {
        f.neuf = true
        continue
      }
      pose_pied(f, k, dt, !!me.porte && !me.marche)
      const sn = Math.sin(me.yaw), cs = Math.cos(me.yaw), dx = (f.x - me.x) / scale, dz = (f.z - me.z) / scale
      const lift = f.t < 1 ? 0.062 * Math.sin(f.t * Math.PI) : 0
      v3.set(dx * cs - dz * sn, ANKLE + o[k + 1] + lift, dx * sn + dz * cs)
      flat.setFromEuler(e.set(o[k + 4] - 5 * lift * (1 - f.t), f.yaw - me.yaw, 0, 'YXZ'))
      jambe(rig, limb, v3, flat, J)
    }
  }
  me.gx = me.gy = 0
  me.halete = 0.012 // depth of the breath, radians of the chest
  me.souffle_ = 1.9 // and its pace
  function update(dt, time = 0) {
    if (!(dt > 0)) return
    if (mot !== null) me.parle = (mot -= dt) > 0, mot <= 0 && (mot = null)
    avance(dt)
    ressorts(dt)
    o.set(n)
    me.vie?.(o, time, dt)
    if (who === 'hero') game?.pose?.({ visible: false })
    if (body) corps(dt, time)
  }
  t.props?.add(me)
  return me
}
