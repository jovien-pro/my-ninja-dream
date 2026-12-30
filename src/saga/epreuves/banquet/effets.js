import * as T from 'three'
import { dice } from '../ruse/hasard.js'

// Steam, crumbs and weather: small clouds of points, one draw call each.
// Everything with its own material goes in s.bin, freed at the end of the phase.
let soft = null
function cloud() {
  if (typeof document === 'undefined') return null
  if (soft) return soft
  const canvas = document.createElement('canvas'), pen = canvas.getContext('2d'), size = (canvas.width = canvas.height = 64)
  const g = pen.createRadialGradient(32, 32, 1, 32, 32, 31)
  for (const [at, a] of [[0, 1], [0.35, 0.62], [0.7, 0.2], [1, 0]]) g.addColorStop(at, `rgba(255,255,255,${a})`)
  pen.fillStyle = g
  pen.fillRect(0, 0, size, size)
  return (soft = new T.CanvasTexture(canvas))
}
const below = -500

export function effects(s) {
  const luck = dice(s.options.guests?.length ?? 1), live = []
  const keep = (thing) => (s.bin.add(thing), thing)
  function points(n, options) {
    const g = new T.BufferGeometry(), at = new Float32Array(n * 3).fill(below), dye = new Float32Array(n * 3).fill(1)
    g.setAttribute('position', new T.BufferAttribute(at, 3))
    g.setAttribute('color', new T.BufferAttribute(dye, 3))
    const mesh = new T.Points(g, keep(new T.PointsMaterial({ vertexColors: true, transparent: true, depthWrite: false, ...options })))
    mesh.frustumCulled = false
    s.root.add(mesh)
    return { g, at, dye, mesh }
  }

  // ---- crumbs: soup drops, slices, ice, chilli, sparks
  const bits = 110, dust = points(bits, { size: 0.055 }), parts = Array.from({ length: bits }, () => ({ left: 0, vx: 0, vy: 0, vz: 0 }))
  const colour = new T.Color()
  let turn = 0
  function spray(p, hex, n = 10, { speed = 1.7, up = 2, fall = 8, life = 0.7, wide = 0.04 } = {}) {
    colour.set(hex)
    for (let i = 0; i < n; i++) {
      const k = turn++ % bits, a = luck.range(0, 6.28), v = speed * luck.range(0.25, 1), q = parts[k]
      Object.assign(q, { left: life * luck.range(0.6, 1), vx: v * Math.sin(a), vy: up * luck.range(0.4, 1), vz: v * Math.cos(a), fall })
      dust.at.set([p.x + luck.range(-wide, wide), p.y + luck.range(-wide, wide), p.z + luck.range(-wide, wide)], k * 3)
      colour.toArray(dust.dye, k * 3)
    }
    dust.g.attributes.color.needsUpdate = true
  }
  live.push((dt) => {
    let moved = false
    for (let k = 0; k < bits; k++) {
      const q = parts[k]
      if (q.left <= 0) continue
      moved = true
      if ((q.left -= dt) <= 0) {
        dust.at[k * 3 + 1] = below
        continue
      }
      q.vy -= q.fall * dt
      dust.at[k * 3] += q.vx * dt
      dust.at[k * 3 + 1] += q.vy * dt
      dust.at[k * 3 + 2] += q.vz * dt
    }
    if (moved) dust.g.attributes.position.needsUpdate = true
  })

  // ---- steam: a column of soft puffs, `power` 0 to 1.
  function steam(p, { n = 7, tint = 0xfff4e2, size = 0.62, rise = 0.75, width = 0.16, most = 0.34 } = {}) {
    const map = cloud(), puffs = []
    for (let i = 0; i < n; i++) {
      const m = keep(new T.SpriteMaterial({ map, color: tint, transparent: true, opacity: 0, depthWrite: false })), sprite = new T.Sprite(m)
      s.root.add(sprite)
      puffs.push({ m, sprite, k: i / n, a: i * 2.4 })
    }
    const self = { power: 1, p }
    live.push((dt, time) => {
      for (const q of puffs) {
        if ((q.k += (dt * rise) / 1.5) > 1) {
          q.k -= 1
          q.on = self.power
        }
        const sway = width * (0.4 + q.k)
        q.sprite.position.set(self.p.x + sway * Math.sin(q.a + time * 0.7), self.p.y + 1.5 * q.k, self.p.z + sway * Math.cos(q.a * 1.7 + time * 0.6))
        q.sprite.scale.setScalar(size * (0.35 + 0.9 * q.k))
        q.m.opacity = most * (q.on ?? self.power) * Math.min(1, q.k * 6) * (1 - q.k)
        q.sprite.visible = q.m.opacity > 0.004
      }
    })
    return self
  }

  // ---- the sky of the evening
  const skies = {
    pluie: { n: 420, color: 0xbcd6ea, size: 0.05, opacity: 0.6, fall: 11, drift: 0.8, streak: true },
    feuilles: { n: 60, color: 0xd98a35, size: 0.2, opacity: 0.95, fall: 0.75, drift: 0.8, sway: 0.8 },
    sable: { n: 260, color: 0xe2b878, size: 0.09, opacity: 0.6, fall: 0.12, drift: 5.2, sway: 0.5 },
    vent: { n: 90, color: 0xf2ead6, size: 0.07, opacity: 0.7, fall: 0.1, drift: 2, sway: 0.4 },
    brume: { n: 26, color: 0xdfe7ea, size: 7.5, opacity: 0.2, fall: 0, drift: 0.25, sway: 0.7, fog: true },
  }
  const sky = { gust: 0 }
  const kind = skies[s.twist]
  if (kind) {
    const box = 13, height = kind.fog ? 2.6 : 6
    const seeds = Array.from({ length: kind.n }, () => [luck.range(-box, box), luck.range(0, height), luck.range(-box, box), luck.range(0, 6.28)])
    let g, mesh
    if (kind.streak) {
      g = new T.BufferGeometry()
      g.setAttribute('position', new T.BufferAttribute(new Float32Array(kind.n * 6), 3))
      mesh = new T.LineSegments(g, keep(new T.LineBasicMaterial({ color: kind.color, transparent: true, opacity: kind.opacity, depthWrite: false })))
      mesh.frustumCulled = false
      s.root.add(mesh)
    } else ({ g, mesh } = points(kind.n, { size: kind.size, opacity: kind.opacity, map: s.twist === 'feuilles' ? null : cloud(), color: kind.color }))
    const at = g.attributes.position
    let gone = 0
    const wrap = (x, w) => ((((x + w) % (2 * w)) + 2 * w) % (2 * w)) - w
    live.push((dt, time) => {
      gone += dt * (1 + 3.2 * sky.gust)
      seeds.forEach(([x, y, z, a], i) => {
        const X = s.base.x + wrap(x + kind.drift * gone + (kind.sway ?? 0) * Math.sin(time + a), box)
        const Y = s.base.y + (kind.fall ? (((y - kind.fall * gone) % height) + height) % height : y), Z = s.base.z + wrap(z + 0.3 * kind.drift * gone, box)
        if (kind.streak) {
          at.setXYZ(i * 2, X, Y, Z)
          at.setXYZ(i * 2 + 1, X + 0.03, Y + 0.42, Z)
        } else at.setXYZ(i, X, Y, Z)
      })
      at.needsUpdate = true
    })
  }
  return { spray, steam, sky, update(dt, time) { for (const f of live) f(dt, time) } }
}
