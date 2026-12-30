import { BufferAttribute, BufferGeometry, MeshBasicMaterial, Mesh, DoubleSide, Color } from 'three'
import { V, WOOD, WATER, tint, sin, cos } from '../../../geo.js'
import { dice } from '../ruse/hasard.js'
import { puff } from '../ruse/vapeur.js'
import { pennant, rubble } from './decor.js'

// What each twist looks like. The rule itself lives in regles.js.
const kinds = {
  vent: { n: 90, w: 0.5, h: 0.018, color: 0xfff3d2, alpha: 0.55, up: [0.3, 3.4], speed: 7, fall: 0, spin: 0 },
  sable: { n: 260, w: 0.3, h: 0.022, color: 0xf0c987, alpha: 0.62, up: [0.05, 1.5], speed: 2.6, fall: 0, spin: 0 },
  feuilles: { n: 130, w: 0.17, h: 0.11, color: 0xd9782f, alpha: 1, up: [0, 5], speed: 0.9, fall: 0.7, spin: 3 },
  pluie: { n: 420, w: 0.013, h: 0.62, color: 0xcfe4ff, alpha: 0.5, up: [0, 9], speed: 0.8, fall: 13, spin: 0 },
  brume: { n: 60, w: 7, h: 2.8, color: 0xe9eef2, alpha: 0.34, up: [0.1, 1.5], soft: true, speed: 0.25, fall: 0, spin: 0 },
}
// Loose quads in a box around the stone, moved by hand: one mesh, one draw.
function drift(s, set, kind, wind) {
  const k = kinds[kind], luck = dice(set.stone.x * 7 + set.stone.z), size = 15
  const bits = Array.from({ length: k.n }, () => ({ x: luck.range(-size, size), z: luck.range(-size, size), y: luck.range(...k.up), a: luck.range(0, 6.28), w: luck.range(0.6, 1.4) }))
  const at = new Float32Array(k.n * 12), color = new Float32Array(k.n * 12), index = [], c = new Color()
  bits.forEach((o, i) => {
    c.set(k.color).multiplyScalar(0.8 + 0.4 * luck.next())
    for (let q = 0; q < 4; q++) color.set([c.r, c.g, c.b], i * 12 + q * 3)
    index.push(i * 4, i * 4 + 1, i * 4 + 2, i * 4, i * 4 + 2, i * 4 + 3)
  })
  const geometry = new BufferGeometry()
  geometry.setAttribute('position', new BufferAttribute(at, 3))
  geometry.setAttribute('color', new BufferAttribute(color, 3))
  geometry.setIndex(index)
  // A bank of mist has no edge.
  if (k.soft) geometry.setAttribute('uv', new BufferAttribute(new Float32Array(bits.flatMap(() => [0, 0, 1, 0, 1, 1, 0, 1])), 2))
  const material = new MeshBasicMaterial({ map: k.soft ? puff() : null, vertexColors: true, transparent: k.alpha < 1, opacity: k.alpha, depthWrite: k.alpha === 1, side: DoubleSide }), mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.position.set(set.stone.x, set.y, set.stone.z)
  s.root.add(mesh)
  return {
    step(dt, t) {
      const l = Math.hypot(wind.x, wind.z) || 1, u = wind.x / l, v = wind.z / l, wrap = (q) => ((q + size) % (2 * size) + 2 * size) % (2 * size) - size, [lo, hi] = k.up
      bits.forEach((o, i) => {
        o.x = wrap(o.x + u * k.speed * o.w * dt)
        o.z = wrap(o.z + v * k.speed * o.w * dt)
        o.y -= k.fall * o.w * dt
        if (o.y < lo) o.y = hi
        o.a += k.spin * dt * o.w
        const flat = k.spin ? cos(o.a) : 1, ax = u * k.w * 0.5 * o.w, az = v * k.w * 0.5 * o.w, ay = k.spin ? sin(o.a) * k.w * 0.4 : 0, h = k.h * 0.5 * o.w * (k.spin ? 0.4 + 0.6 * Math.abs(flat) : 1), lean = k.spin ? k.h * 0.4 * sin(o.a * 1.3) : 0
        const y = o.y + (kind === 'sable' ? 0.12 * sin(o.x + t * 2) : 0)
        at.set([o.x - ax, y - ay - h, o.z - az - lean, o.x + ax, y + ay - h, o.z + az - lean, o.x + ax, y + ay + h, o.z + az + lean, o.x - ax, y - ay + h, o.z - az + lean], i * 12)
      })
      geometry.attributes.position.needsUpdate = true
    },
    clear() { material.dispose() },
  }
}

export function sky(s, set, wind) {
  const flags = [], breeze = wind.x || wind.z ? wind : { x: sin(set.yaw + 1.2), z: cos(set.yaw + 1.2) }
  const air = kinds[s.twist] && drift(s, set, s.twist, breeze)
  if (s.twist === 'vent') set.bells.forEach((b, i) => {
    const pole = s.prop((q) => q.pipe([V(0, 0, 0), V(0.02, 3.1, 0)], 0.035, 0x8a6a3c, WOOD, 7), { x: b.x + 2.2 * cos(set.yaw), y: set.y, z: b.z - 2.2 * sin(set.yaw) })
    const flag = s.prop((q) => pennant(q, [0xb5301f, 0x2f6b67, 0xd8902f, 0x3d5a8c][i]), { x: 0, y: 2.8, z: 0 }, 0, pole)
    flags.push(flag)
  })
  // A shallow pool under the raft.
  const pool = s.twist === 'crue' && s.prop((b) => {
    b.lathe(0, 0, 0, [[0.05, 5.4], [0.055, 4.6], [0.05, 0.05]], (i, j) => tint(0x3f7f8c, j ? 1.1 : 0.8), WATER, 40, (p, a) => {
      const k = 1 + 0.09 * sin(a * 3) + 0.05 * sin(a * 7)
      p.x *= k
      p.z *= k
    })
  }, { ...set.stone, y: set.y })
  return {
    turn(next) { Object.assign(breeze, next) },
    pool,
    step(dt, t) {
      air?.step(dt, t)
      const to = Math.atan2(breeze.x, breeze.z)
      flags.forEach((f, i) => {
        const gap = to + 0.18 * sin(t * 3 + i) - f.rotation.y
        f.rotation.y += Math.atan2(sin(gap), cos(gap)) * (1 - Math.exp(-dt * 3))
        f.rotation.z = 0.06 * sin(t * 7 + i * 2)
      })
    },
    clear() { air?.clear() },
  }
}
export const rock = (s, p, y) => s.prop(rubble, { x: p.x, y, z: p.z })
