import * as T from 'three'
import { Batch, V, STONE, CLOTH, WOOD, GOLD, TAU, PI, array, tint, mix, group } from '../../../geo.js'
import { cord } from '../../epreuves/action/shapes.js'
import { poule } from './poule.js'

// Everything the exam sets up in the village. Metres; faces -z.
const vermilion = 0xb8402c, brass = 0xc49a4a, straw = 0xd9b867, bamboo = 0xc9b35e, old = 0x9c8a4c, paper = 0xf4ecd6
const wild = (i) => Math.sin(i * 127.1 + 3.7) * 0.5 + 0.5

// One painted word on wood. The brush is drawn once per name, and shared.
const ink = new Map()
function brush(text, { w = 256, h = 384, size = 92, color = '#2b1b14', vertical = true, craie = false } = {}) {
  const key = text + w + h + size + color + craie
  if (ink.has(key)) return ink.get(key)
  if (typeof document === 'undefined') return new T.MeshBasicMaterial()
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')
  Object.assign(canvas, { width: w, height: h })
  g.fillStyle = color
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.translate(w / 2, h / 2)
  if (vertical) g.rotate(PI / 2)
  let k = size
  const fit = () => (g.font = craie ? `700 ${k}px "Chalkduster", "Segoe Print", "Marker Felt", "Avenir Next", system-ui, sans-serif` : `900 ${k}px "Avenir Next", "Trebuchet MS", system-ui, sans-serif`)
  fit()
  while (g.measureText(text).width > (vertical ? h : w) * 0.86) {
    k -= 3
    fit()
  }
  g.fillText(text, 0, 4)
  // Dry brush: thin gaps in the direction of the stroke.
  g.globalCompositeOperation = 'destination-out'
  for (let i = 0; i < 46; i++) {
    g.globalAlpha = 0.16 + 0.3 * wild(i * 3)
    g.fillRect((wild(i) - 0.5) * h, (wild(i + 90) - 0.5) * k, 26 + 70 * wild(i + 7), 1.4)
  }
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  map.anisotropy = 4
  const material = new T.MeshBasicMaterial({ map, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 })
  material.userData.shared = true
  ink.set(key, material)
  return material
}
export function mot(parent, text, { x = 0, y = 0, z = 0, w = 1, h = 0.4, yaw = 0, size, color, vertical = false, craie = false } = {}) {
  const mesh = new T.Mesh(new T.PlaneGeometry(w, h), brush(text, { w: Math.round(320 * Math.min(2.4, w / h)), h: 320, size: size || 190, color, vertical, craie }))
  mesh.position.set(x, y, z)
  mesh.rotation.y = yaw
  parent.add(mesh)
  return mesh
}

// A word that somebody shouts, standing in the air where it was shouted. One
// canvas for the whole round: the word is painted again each time.
export function cri(parent, { x = 0, y = 4, z = 0, yaw = PI, h = 2 } = {}) {
  const root = group(parent, x, y, z)
  root.rotation.y = yaw
  root.visible = false
  if (typeof document === 'undefined') return { root, dit() { return this }, tait() {}, update() {}, clear() { root.removeFromParent() } }
  const canvas = document.createElement('canvas'), g = canvas.getContext('2d')
  Object.assign(canvas, { width: 1024, height: 256 })
  const map = new T.CanvasTexture(canvas)
  map.colorSpace = T.SRGBColorSpace
  const material = new T.MeshBasicMaterial({ map, transparent: true, depthWrite: false, fog: false })
  const mesh = new T.Mesh(new T.PlaneGeometry(4 * h, h), material)
  mesh.renderOrder = 6
  root.add(mesh)
  const calme = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches
  let t = 9, vie = 1, taille = 1
  return {
    root,
    dit(text, { color = '#fff3d2', size = 1, life = 1 } = {}) {
      g.clearRect(0, 0, 1024, 256)
      g.textAlign = 'center'
      g.textBaseline = 'middle'
      g.lineJoin = 'round'
      let k = 190
      const fit = () => (g.font = `italic ${k}px LeafDisplay, "Barlow Condensed", "Avenir Next Condensed", "Arial Narrow", system-ui, sans-serif`)
      fit()
      while (g.measureText(text).width > 940) { k -= 6; fit() }
      g.lineWidth = 26
      g.strokeStyle = 'rgba(28,12,16,.86)'
      g.strokeText(text, 512, 136)
      g.fillStyle = color
      g.fillText(text, 512, 136)
      map.needsUpdate = true
      t = 0
      vie = life
      taille = size
      root.visible = true
      return this
    },
    tait() { t = Math.max(t, vie) },
    update(dt) {
      if (!root.visible) return
      t += dt
      const a = Math.min(1, t / 0.09), fin = Math.max(0, (t - vie) / 0.22)
      // It lands, a little too big, then sits.
      mesh.scale.setScalar(taille * (calme ? 1 : (0.55 + 0.45 * a) * (1 + 0.2 * Math.exp(-t * 13) * (a >= 1 ? 1 : 0))))
      material.opacity = a * (1 - fin)
      if (fin >= 1) root.visible = false
    },
    clear() {
      root.removeFromParent()
      mesh.geometry.dispose()
      material.dispose()
      map.dispose()
    },
  }
}

// A round loaf, slashed in a cross and dusted with flour. One mesh.
export function miche(parent, mat) {
  const b = new Batch(), at = (y) => Math.sqrt(Math.max(0, 1 - ((y - 0.02) / 0.075) ** 2)) * 0.135
  b.lathe(0, 0, 0, [[-0.035, 0], [-0.034, 0.09], [-0.02, 0.122], ...array(9, (i) => [0.005 + i * 0.0108, at(0.005 + i * 0.0108)]), [0.0948, 0]], (i, j) => tint(j < 3 ? 0x9a5f2c : 0xc98a45, 0.92 + 0.12 * wild(i * 5 + j * 3)), CLOTH, 28, (p, a, j) => { const k = 1 + 0.018 * Math.sin(a * 3 + j) + 0.012 * Math.sin(a * 7); p.x *= k; p.z *= k })
  for (const a of [0.4, 0.4 + PI / 2]) b.pipe(array(9, (i) => { const u = (i / 4 - 1) * 0.092; return V(u * Math.cos(a), 0.0205 + 0.0752 * Math.sqrt(1 - (u / 0.138) ** 2), u * Math.sin(a)) }), array(9, (i) => 0.0085 * (1 - (i / 4 - 1) ** 2) + 0.001), 0xf0dcb0, CLOTH, 6)
  for (let i = 0; i < 22; i++) { const a = i * 2.4, u = 0.1 * Math.sqrt(wild(i)); b.ball(u * Math.cos(a), 0.02 + 0.0752 * Math.sqrt(1 - (u / 0.138) ** 2), u * Math.sin(a), 0.008, 0.0016, 0.007, 0xf6ead0, CLOTH, 6) }
  const mesh = b.mesh(group(parent || new T.Object3D()), mat)
  mesh.removeFromParent()
  parent?.add(mesh)
  return mesh
}

// The plaque: hinoki board with a gable top, a cord, a ribbon in the colour of
// its person, and the name on both sides. kind 'papier' has wings that beat.
export function plaque(parent, mat, { name = '', color = 0xd8402c, ailes = false, fendue = false } = {}) {
  const root = group(parent || new T.Object3D()), spin = group(root), b = new Batch()
  if (!parent) root.removeFromParent()
  const w = 0.2, h = 0.4, side = (y) => (y > h * 0.32 ? w * 0.5 * (1 - 0.55 * ((y - h * 0.32) / (h * 0.18))) : w * 0.5)
  const ys = [-h / 2, -h / 2 + 0.012, 0, h * 0.32, h * 0.41, h * 0.5]
  for (const s of [-1, 1]) {
    const rows = ys.map((y) => array(5, (i) => V((i / 2 - 1) * side(y) * s, y, s * -0.016 * -1)))
    b.skin(rows, (i, j) => tint(0xd9b27a, 0.94 + 0.05 * wild(i * 3 + j)), WOOD, false, false)
  }
  const rim = (s) => ys.map((y) => [V(s * side(y), y, 0.016), V(s * side(y), y, -0.016)])
  b.skin(rim(1), 0xb98a52, WOOD, false, false)
  b.skin(rim(-1).map((r) => r.reverse()), 0xb98a52, WOOD, false, false)
  b.box(0, h / 2, 0, side(h / 2) * 2, 0.004, 0.032, 0xb98a52, 0, WOOD)
  b.box(0, -h / 2, 0, w, 0.004, 0.032, 0xb98a52, 0, WOOD)
  for (const y of [-h * 0.43, h * 0.3]) b.box(0, y, 0, w + 0.008, 0.012, 0.04, color, 0.003, CLOTH)
  // Eyelet and ribbon.
  b.pipe(array(13, (i) => V(0.02 * Math.sin((i / 12) * TAU), h * 0.43 + 0.02 * Math.cos((i / 12) * TAU), 0.018)), 0.005, brass, GOLD, 6)
  cord(b, [V(-0.004, h * 0.44, 0.02), V(-0.045, h * 0.62, 0), V(0, h * 0.72, 0), V(0.045, h * 0.62, 0), V(0.004, h * 0.44, -0.02)], 0.0075, straw)
  for (const s of [-1, 1]) {
    const tail = array(8, (i) => { const t = i / 7; return array(4, (k) => V(s * (0.012 + 0.115 * t) + (k / 3 - 0.5) * 0.03, h * 0.44 - 0.02 - t * 0.17, -0.026 - 0.02 * t - 0.018 * Math.sin(t * 6 + s))) })
    b.skin(tail, (i, j) => tint(color, 0.86 + 0.18 * Math.sin(j)), CLOTH, true, false)
    b.skin(tail.map((r) => [...r].reverse()), tint(color, 0.7), CLOTH, true, false)
  }
  if (fendue) b.box(0.03, -0.08, 0, 0.006, 0.2, 0.036, 0x2b1b14, 0, WOOD)
  b.mesh(spin, mat)
  if (name) for (const s of [-1, 1]) {
    const face = new T.Mesh(new T.PlaneGeometry(w * 0.88, h * 0.68), brush(name.toUpperCase(), { size: 118 }))
    face.position.set(0, -0.03, s * 0.0185)
    if (s < 0) face.rotation.y = PI
    spin.add(face)
  }
  const wings = []
  if (ailes) for (const s of [-1, 1]) {
    const wing = group(spin, s * (w * 0.5 + 0.006), h * 0.12, 0), q = new Batch()
    // Folded paper: three creases, scalloped edge.
    const rows = array(7, (j) => array(5, (i) => { const t = j / 6; return V(s * t * 0.46, (i / 4 - 0.5) * (0.06 + 0.42 * Math.sin(Math.min(1, t * 1.15) * PI * 0.62) - 0.14 * t) + 0.09 * t, 0.018 * (j % 2 ? 1 : -1) - 0.02 * Math.sin(i * 1.6)) }))
    q.skin(s > 0 ? rows : rows.map((r) => [...r].reverse()), (i, j) => tint(paper, 0.9 + 0.1 * (j % 2)), CLOTH, false, false)
    q.skin((s > 0 ? rows : rows.map((r) => [...r].reverse())).map((r) => r.map((p) => V(p.x, p.y, p.z - 0.004)).reverse()), (i, j) => tint(paper, 0.84 + 0.08 * (j % 2)), CLOTH, false, false)
    for (let i = 0; i < 2; i++) q.pipe([V(s * 0.05, 0.02 - i * 0.05, -0.03), V(s * 0.38, 0.1 - i * 0.06, -0.03)], 0.004, vermilion, CLOTH, 5)
    q.mesh(wing, mat)
    wings.push({ wing, s })
  }
  return {
    root, spin, name, color,
    beat(t, k = 1) { for (const { wing, s } of wings) wing.rotation.y = s * k * (0.35 + 0.65 * Math.sin(t * 17)) },
    dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) },
  }
}

// Great gong of the avenue, on a red gantry. `frappe` makes the bronze swing.
export function gong(parent, mat, { x = 0, y = 0, z = 0, yaw = 0 } = {}) {
  const root = group(parent, x, y, z), b = new Batch()
  root.rotation.y = yaw
  for (const s of [-1, 1]) {
    b.lathe(s * 1.5, 0, 0, [[0, 0.34], [0.2, 0.34], [0.26, 0.24], [0.34, 0.22]], (i, j) => tint(0x85888c, 0.9 + 0.1 * wild(i + j)), STONE, 12, null, false)
    b.lathe(s * 1.5, 0.3, 0, [[0, 0.135], [1.4, 0.125], [2.95, 0.115]], vermilion, WOOD, 16)
    for (const h of [0.34, 1.7]) b.lathe(s * 1.5, h, 0, [[0, 0.142], [0.02, 0.15], [0.12, 0.147], [0.14, 0.136]], brass, GOLD, 16)
    b.box(s * 1.5, 0.52, 0, 0.12, 0.12, 1.3, tint(vermilion, 0.8), 0.03, WOOD)
    for (const q of [-1, 1]) b.pipe([V(s * 1.5, 0.5, q * 0.62), V(s * 1.5, 1.25, q * 0.08)], 0.05, tint(vermilion, 0.86), WOOD, 8)
  }
  const roof = (Y, lift, half, hh, d, c, m = WOOD) => { for (let i = -7; i < 7; i++) { const s = half / 7, a = i * s, e = a + s, u = (k) => Y + lift * Math.abs(k / half) ** 3; b.place((a + e) / 2, (u(a) + u(e)) / 2, 0, [0, 0, Math.atan2(u(e) - u(a), s)], (q) => q.box(0, 0, 0, s * 1.05, hh, d, c, 0.02, m)) } }
  roof(2.72, 0, 1.62, 0.17, 0.17, tint(vermilion, 0.86))
  roof(3.22, 0.24, 1.98, 0.2, 0.28, vermilion)
  roof(3.38, 0.28, 2.12, 0.11, 0.52, 0x39404a)
  b.box(0, 2.98, 0, 0.44, 0.36, 0.1, 0x39404a, 0.03, WOOD)
  for (let k = 0; k < 7; k++) { const a = -1.2 + k * 0.4; b.pipe([V(a, 3.1, -0.17), V(a + 0.02, 2.93, -0.18), V(a - 0.04, 2.84, -0.17), V(a + 0.05, 2.72, -0.18)], 0.011, paper, CLOTH, 4) }
  // Mallet on its peg.
  b.pipe([V(1.72, 1.55, -0.1), V(1.72, 1.55, -0.22)], 0.025, brass, GOLD, 8)
  b.pipe([V(1.72, 1.72, -0.2), V(1.72, 0.92, -0.2)], 0.028, 0x7a4a2a, WOOD, 10)
  b.place(1.72, 1.74, -0.2, [PI / 2, 0, 0], (q) => q.lathe(0, -0.19, 0, [[0, 0.09], [0.03, 0.115], [0.35, 0.115], [0.38, 0.09]], paper, CLOTH, 16))
  b.mesh(root, mat)
  const swing = group(root, 0, 2.66, 0), d = new Batch()
  for (const s of [-1, 1]) cord(d, [V(s * 0.42, 0.02, 0), V(s * 0.4, -0.24, 0)], 0.026, 0x8c2f25)
  d.place(0, -1.02, 0, [-PI / 2, 0, 0], (q) => {
    const face = [[-0.075, 0.9], [-0.03, 0.93], [0.03, 0.92], [0.062, 0.86], [0.062, 0.66], [0.05, 0.62], [0.062, 0.58], [0.062, 0.33], [0.1, 0.27], [0.135, 0.18], [0.145, 0.08], [0.146, 0.004]]
    const metal = (i, j) => tint(brass, (j === 5 ? 0.6 : j > 8 ? 1.18 : 0.92) + 0.09 * wild(i * 5 + j * 11))
    q.lathe(0, 0, 0, face, metal, GOLD, 48)
    q.lathe(0, 0, 0, [[-0.13, 0.004], [-0.125, 0.3], [-0.1, 0.7], [-0.07, 0.9]], (i, j) => tint(brass, 0.5 + 0.06 * j), GOLD, 40)
    for (let i = 0; i < 24; i++) q.ball(0.76 * Math.sin((i * TAU) / 24), 0.066, 0.76 * Math.cos((i * TAU) / 24), 0.024, 0.018, 0.024, tint(brass, 1.22), GOLD, 8)
  })
  d.mesh(swing, mat)
  let a = 0, v = 0, hum = 0
  return {
    root, swing,
    frappe(k = 1) { v += 2.4 * k; hum = 1 },
    update(dt, t) {
      v += (-22 * a - 1.1 * v) * dt
      a += v * dt
      hum = Math.max(0, hum - dt * 0.7)
      swing.rotation.x = a
      swing.position.x = 0.012 * hum * Math.sin(t * 90)
    },
  }
}

// The mallet of the gong, held by the end of its handle: the head is at +y.
export function maillet(parent, mat) {
  const root = group(parent), b = new Batch()
  b.lathe(0, -0.1, 0, [[0, 0.004], [0.01, 0.026], [0.05, 0.021], [0.4, 0.019], [0.66, 0.022]], (i, j) => tint(0x7a4a2a, 0.9 + 0.12 * wild(i + j * 3)), WOOD, 12)
  for (const h of [0.02, 0.05, 0.08, 0.11]) b.lathe(0, h, 0, [[0, 0.022], [0.012, 0.027], [0.024, 0.022]], 0x8c2f25, CLOTH, 12, null, false)
  b.place(0, 0.6, 0, [PI / 2, 0, 0], (q) => {
    q.lathe(0, -0.15, 0, [[0, 0.004], [0.004, 0.06], [0.03, 0.088], [0.27, 0.088], [0.296, 0.06], [0.3, 0.004]], (i, j) => tint(paper, 0.88 + 0.12 * wild(i * 3 + j)), CLOTH, 20)
    for (const h of [-0.09, 0.07]) q.lathe(0, h, 0, [[0, 0.088], [0.004, 0.095], [0.022, 0.095], [0.026, 0.088]], 0x8c2f25, CLOTH, 20, null, false)
  })
  b.mesh(root, mat)
  return { root, dispose() { root.removeFromParent(); root.traverse((o) => o.geometry?.dispose()) } }
}

// A rope with slack, a tight rope, a rope that shakes: `set(points)`.
export function corde(parent, mat, { n = 24, r = 0.034, color = straw, turns = 34 } = {}) {
  const b = new Batch(), k = 9
  b.skin(array(n, (j) => array(k, (i) => V(r * Math.cos((i / k) * TAU), j * 0.1, r * Math.sin((i / k) * TAU)))), (i, j) => tint(color, ((i + j) % k) % 4 === 0 ? 0.62 : 0.94 + 0.1 * wild(j)), CLOTH)
  const holder = group(parent), mesh = b.mesh(holder, mat), { position, normal } = mesh.geometry.attributes
  position.setUsage(T.DynamicDrawUsage)
  normal.setUsage(T.DynamicDrawUsage)
  mesh.frustumCulled = false
  const u = V(), v = V(), axis = V(), p = V(), q = V()
  return {
    root: holder, n,
    set(points) {
      v.set(0.13, 0.21, 1)
      for (let j = 0; j < n; j++) {
        const f = (j / (n - 1)) * (points.length - 1), i = Math.min(points.length - 2, Math.floor(f)), w = f - i
        p.copy(points[i]).lerp(points[i + 1], w)
        axis.subVectors(points[Math.min(points.length - 1, i + 1 + (w > 0.5 ? 1 : 0))], points[Math.max(0, i - (w < 0.5 ? 1 : 0))]).normalize()
        if (Math.abs(axis.dot(v)) > 0.97) v.set(1, 0, 0)
        u.crossVectors(axis, v).normalize()
        v.crossVectors(u, axis).normalize()
        for (let i = 0; i < k; i++) {
          const a = (i / k) * TAU + (j / n) * turns, c = Math.cos(a), s = Math.sin(a), rr = r * (1 + 0.2 * Math.cos(2 * ((i / k) * TAU))), at = j * k + i
          q.set(u.x * c + v.x * s, u.y * c + v.y * s, u.z * c + v.z * s)
          position.setXYZ(at, p.x + q.x * rr, p.y + q.y * rr, p.z + q.z * rr)
          normal.setXYZ(at, q.x, q.y, q.z)
        }
      }
      position.needsUpdate = normal.needsUpdate = true
    },
    show(on) { holder.visible = on },
  }
}

// Bamboo: knots every forty centimetres, a warm side and a green side.
export function canne(b, from, to, r = 0.07, i = 0) {
  const length = from.distanceTo(to), knots = Math.max(1, Math.round(length / 0.42)), rows = []
  for (let k = 0; k <= knots; k++) {
    const y = (k / knots) * length
    if (k) rows.push([y - 0.02, r * 0.97])
    rows.push([y - (k ? 0.006 : 0), r * 1.12], [Math.min(length, y + 0.012), r * 1.06])
    if (k < knots) rows.push([y + 0.032, r * 0.98])
  }
  const turn = new T.Quaternion().setFromUnitVectors(V(0, 1, 0), V().subVectors(to, from).normalize()), e = new T.Euler().setFromQuaternion(turn)
  b.place(from.x, from.y, from.z, [e.x, e.y, e.z], (q) => q.lathe(0, 0, 0, rows, (a, j) => tint(mix(0, 1, wild(i)) > 0.5 ? bamboo : old, (0.88 + 0.16 * Math.sin((a / 12) * TAU + i)) * (rows[j]?.[1] > r * 1.05 ? 0.78 : 1)), WOOD, 12))
}
export function ligature(b, p, r = 0.1, axis = 'x') {
  for (let k = 0; k < 4; k++) {
    const o = (k - 1.5) * 0.026
    b.pipe(array(15, (i) => { const a = (i / 14) * TAU, c = Math.cos(a) * r, s = Math.sin(a) * r; return axis === 'x' ? V(p.x + o, p.y + c, p.z + s) : axis === 'y' ? V(p.x + c, p.y + o, p.z + s) : V(p.x + c, p.y + s, p.z + o) }), 0.0135, tint(0xb08d4c, 0.86 + 0.1 * (k % 2)), CLOTH, 5)
  }
}
// Deck of split bamboo, w and d half sizes, top at y = 0.
export function plancher(b, w, d, { along = 'z', legs = 0, i = 0 } = {}) {
  const across = along === 'z' ? w : d, long = along === 'z' ? d : w, n = Math.max(2, Math.round((across * 2) / 0.15)), step = (across * 2) / n
  const at = (u, y, v) => (along === 'z' ? V(u, y, v) : V(v, y, u))
  for (let k = 0; k < n; k++) {
    const u = -across + step * (k + 0.5), o = 0.05 * (wild(k + i * 9) - 0.5)
    canne(b, at(u, -0.066, -long + o), at(u, -0.066, long + o), step * 0.47, k + i * 17)
  }
  for (const v of [-0.78, 0, 0.78]) if (long > 1.2 || v) canne(b, at(-across - 0.1, -0.2, v * long), at(across + 0.1, -0.2, v * long), 0.062, k3(v, i))
  if (legs) for (const [u, v] of [[-0.88, -0.78], [0.88, -0.78], [-0.88, 0.78], [0.88, 0.78]]) {
    const top = at(u * across, 0.16, v * long), foot = at(u * across * 1.12, -legs, v * long * 1.06)
    canne(b, foot, top, 0.082, u * 7 + v * 3 + i)
    ligature(b, at(u * across, -0.2, v * long), 0.115, 'y')
  }
  if (legs > 2) for (const s of [-1, 1]) canne(b, at(s * across * 1.08, -legs * 0.8, -long * 0.8), at(s * across * 0.94, -0.42, long * 0.8), 0.045, s + i)
}
const k3 = (v, i) => v * 5 + i

// Table of the exam: list, brush, and a stool that nobody uses.
export function pupitre(b) {
  b.box(0, 0.78, 0, 1.7, 0.06, 0.72, 0x7c4a2c, 0.015, WOOD)
  for (const s of [-1, 1]) for (const q of [-1, 1]) b.box(s * 0.76, 0.38, q * 0.28, 0.08, 0.76, 0.08, 0x65391f, 0.012, WOOD)
  b.skin(array(9, (j) => array(12, (i) => V((i / 11 - 0.5) * 1.78, 0.815 - (j > 2 ? (j - 2) * 0.085 : 0), 0.3 - Math.min(j, 2) * 0.33 - (j > 2 ? 0.012 * Math.sin(i * 1.7) : 0)))), (i, j) => tint(j > 6 ? 0xe9d9a8 : vermilion, 0.94 + 0.08 * Math.sin(i * 1.7)), CLOTH, true, false)
  b.box(-0.2, 0.835, 0.02, 0.62, 0.012, 0.42, paper, 0.002, CLOTH)
  for (let i = 0; i < 8; i++) b.box(-0.42 + 0.055 * i + 0.02, 0.843, 0.02, 0.012, 0.002, 0.16 + 0.12 * wild(i), 0x2b1b14, 0, CLOTH)
  b.lathe(0.42, 0.82, 0.02, [[0, 0.06], [0.05, 0.075], [0.06, 0.06], [0.03, 0.045]], 0x2f2f38, STONE, 14)
  b.pipe([V(0.5, 0.88, 0.02), V(0.72, 0.84, 0.08)], 0.01, 0xc99b5a, WOOD, 6)
}
// Paper garland between two points, for the street.
export function guirlande(parent, mat, from, to, colors, sag = 0.9) {
  const b = new Batch(), n = Math.round(from.distanceTo(to) / 0.62), at = (t) => V(mix(from.x, to.x, t), mix(from.y, to.y, t) - sag * 4 * t * (1 - t), mix(from.z, to.z, t))
  b.pipe(array(25, (i) => at(i / 24)), 0.014, 0x8c5a36, CLOTH, 5)
  const across = V().subVectors(to, from).setY(0).normalize()
  for (let i = 1; i < n; i++) {
    const p = at(i / n), c = colors[i % colors.length]
    const tri = [[-0.2, 0], [0.2, 0], [0, -0.42]].map(([u, y]) => V(p.x + across.x * u, p.y + y, p.z + across.z * u + 0.02 * wild(i)))
    b.tri(...tri, c, CLOTH)
    b.tri(tri[1], tri[0], tri[2], tint(c, 0.86), CLOTH)
  }
  return b.mesh(group(parent), mat)
}
export function capitaine(parent, mat, p) {
  const hen = poule(parent, mat)
  hen.root.position.set(p.x || 0, p.y || 0, p.z || 0)
  hen.root.rotation.y = p.yaw || 0
  for (let i = 0; i < 30; i++) hen.pose((p.t || 0) + i / 30, 1 / 30, p.speed || 0, p.state)
  return hen
}
export const essaiPlancher = (parent, mat, p) => { const b = new Batch(); plancher(b, p.w, p.d, { legs: p.legs, i: 3 }); const g = group(parent, p.x, p.y, p.z); b.mesh(g, mat); return g }
export const essaiCorde = (parent, mat, p) => { const c = corde(parent, mat); c.set(array(12, (i) => V(p.x + i * 0.3, p.y - 0.9 * Math.sin((i / 11) * PI), p.z))); return c }
export const essaiPupitre = (parent, mat, p) => { const b = new Batch(); pupitre(b); const g = group(parent, p.x, 0, p.z); g.rotation.y = p.yaw || 0; b.mesh(g, mat); return g }
export const essaiPlaque = (parent, mat, p) => { const q = plaque(parent, mat, p); q.root.position.set(p.x, p.y, p.z); q.root.rotation.y = p.yaw || 0; q.beat(p.t || 0); return q }
export const essaiGong = (parent, mat, p) => gong(parent, mat, p)
