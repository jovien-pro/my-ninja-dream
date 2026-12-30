import { Group } from 'three'
import { mire } from '../armee/vallee.js'
import { porte, rame } from '../armee/flotte.js'
import { double, pose as pose_ } from '../double.js'
import { liens } from './contenus.js'
import { caisse } from './epaves.js'
import { pose } from './objets.js'
import { flotte } from './onde.js'
import { deuxMains } from './outils.js'
import { cap } from './portes.js'
import { LEVEE, SERRE } from './poses.js'
import { ROLES, tenu } from './lieu.js'

// Three things that go by while one is busy: a man with one boot, a man with a
// pole, and two people who would rather not be saved before they have finished.
const { hypot, sin, cos, exp, min, PI } = Math
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const surface = (t, x, z) => Math.max(t.b.eau?.surface(x, z) ?? -1e3, t.sol(x, z))

// Takeru runs on water. With one sole that sticks and one that slips, it goes round.
export function takeru(t, K, centre) {
  const me = { ...centre, r: 3.1, a: 0.6, v: 4.7, tourne: true }
  t.props.add({ update(dt) {
    if (!me.tourne) return
    me.a += (dt * me.v) / me.r
    const x = me.x + me.r * cos(me.a + 0.35), z = me.z + me.r * sin(me.a + 0.35)
    if (d(K, { x, z }) > 9) K.va(x, z, 6)
    else K.va(x, z, me.v + 1.4 * sin(me.a * 3))
  }, clear() {} })
  return me
}

// Yahei, on his back, tied to the pole that measures how high the water is.
export function yahei(t, f, { x, z }) {
  const o = flotte(t, { x, z, yaw: 0.8, phase: 2 }, { poids: 0.7, tour: 0.14 }), me = { o, la: true }
  Object.assign(f, { etat: 'scene', nage: false, sec: true, tient: true, solide: false, but: null, regard: null, shown: true })
  t.b.joue(f, 'couche', { fade: 0, tenir: true })
  const g = new Group()
  if (t.vu) {
    const m = mire(g, t.ctx.game.celMat), l = liens(g, t.ctx.game.celMat)
    m.position.set(-0.1, 0, 0.32), l.position.set(0, 0, 0)
    t.ctx.root.add(g)
  }
  t.props.add({ update(dt) {
    o.va(dt)
    const c = cos(o.yaw), s = sin(o.yaw), y = o.y - 0.06, k = -0.94
    f.p.set(o.x, y, o.z), (f.yaw = o.yaw)
    Object.assign(f, { gy: y, saut: 0, hx: o.x, hz: o.z, vx: 0, vz: 0, pas: 0 })
    // Upright it was behind him; lying down it is under him, and it is what floats.
    g.position.set(o.x + s * k, y + 0.28, o.z + c * k)
    g.rotation.set(PI / 2 + o.tangage * 0.5, o.yaw, o.roulis * 0.5, 'YXZ')
  }, clear() { g.removeFromParent(), g.traverse((m) => m.geometry?.dispose()) } })
  return me
}

// Oren and the lady: a door in the middle of the lake, two people standing on it.
// It keeps its distance: the breath of the hero never lasts that long.
export function dispute(t, { x, z, vers, v = 1.5, loin = 19 }) {
  const me = { x, z, y: 0, yaw: 0.5, a: 0, fini: false, vx: 0, vz: 0, coup: 1.2 }, bord = (a, c) => { const k = cos(me.yaw), s = sin(me.yaw); return { x: me.x + k * a - s * c, z: me.z - s * a - k * c } }
  const g = pose(t, porte, { x, y: -50, z }, { seed: 9, teinte: 0x7f5a3c }), O = double(t, ROLES.oren, x, z, 0), W = double(t, ROLES.dame, x, z, 0)
  const RAMASSE = pose_(LEVEE, { hanches: [0, 0.14, -0.05, -0.12, 0.3, 0], torse: [-0.3, 0.35, 0], g: [0.12, 0.2, -0.42, -0.9, -0.4, -0.2, 0, 0.1, 1], d: [0.3, 0.42, -0.42, 0.9, -0.3, 0.3, 0, 0.1, 1] })
  const TAPE = pose_(SERRE, { torse: [-0.1, 0.2, 0], tete: [0.12, 0.1, 0], d: [0.28, 0.62, -0.34, 0.8, -0.6, 0.1, 0.3, 0.1, 1], yeux: 0 }), POSE = pose_(SERRE, { torse: [-0.2, 0.2, 0], tete: [0.02, 0.1, 0], d: [0.14, 0.24, -0.42, 0.8, -0.4, 0.1, 0.3, 0.3, 1], yeux: 0 })
  O.porte = () => { const p = bord(0.05, 0.52); return { ...p, y: me.y, yaw: cap(p, bord(0, -0.6)) + 0.25, v: 0 } }
  W.porte = () => { const p = bord(-0.05, -0.55); return { ...p, y: me.y, yaw: cap(p, bord(0, 0.5)), v: 0 } }
  O.tient(SERRE, { sec: true }), (O.humeur = 'peur'), W.tient(LEVEE, { sec: true }), (W.humeur = 'colère')
  const oar = pose(t, rame, { x, y: -50, z }), tambour = pose(t, caisse, { x, y: -50, z })
  deuxMains(t, W, oar, { prise: 0.95 }), tenu(t, () => ({ x: O.x, y: O.y, z: O.z, yaw: O.yaw }), tambour, { h: 0.86, f: 0.37, tx: 0.42 })
  t.props.add({ update(dt) {
    const h = t.hero(), l = d(me, h) || 1, k = 1 - exp(-dt * 1.2), r = d(me, vers) || 1
    // Whoever runs after them pushes the water, and the water pushes the door.
    const fuit = min(1, Math.max(0, (loin - l) / 6)), ux = (vers.x - me.x) / r, uz = (vers.z - me.z) / r
    me.vx += (ux * v + ((me.x - h.x) / l) * 7 * fuit - me.vx) * k, (me.vz += (uz * v + ((me.z - h.z) / l) * 7 * fuit - me.vz) * k)
    me.x += me.vx * dt, (me.z += me.vz * dt), (me.a += dt)
    if (r < 3) me.fini = true
    me.yaw += dt * 0.16
    me.y = surface(t, me.x, me.z) + 0.03
    g.position.set(me.x, me.y - 0.04, me.z), g.rotation.set(0.05 * sin(me.a * 1.7), me.yaw, 0.07 * sin(me.a * 2.1), 'YXZ')
    if ((me.coup -= dt) < 0) {
      // An argument has a rhythm: she swings and misses, he plays the answer.
      me.coup = 2.6
      W.joue([[0, LEVEE, 12], [0.35, RAMASSE, 26, 0.7], [0.9, LEVEE, 8]], { fin: 1.4 })
      O.joue([[0, SERRE, 16], [1.1, TAPE, 16], [1.35, POSE, 30, 0.7], [1.6, TAPE, 16], [1.85, POSE, 30, 0.7], [2.2, SERRE, 9]], { fin: 2.5 })
      t.apres(0.42, () => t.son.plouf(l, 0.4)), t.apres(1.36, () => t.son.toc?.(l * 0.5)), t.apres(1.86, () => t.son.toc?.(l * 0.5))
    }
  }, clear() {} })
  return Object.assign(me, { O, W })
}
