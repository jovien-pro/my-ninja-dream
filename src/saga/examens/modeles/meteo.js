import * as T from 'three'
import { V, PI, TAU, sin, cos, clamp, mix } from '../../../geo.js'

// The weather of a room: whatever a city throws in somebody's face, made with one
// buffer of strokes and one of soft rounds. Bolts of lightning besides, cut in the
// same paper as the pictures. Everything is counted from the middle of `root`.
const wild = (i) => { const s = Math.sin(i * 57.3 + 9.1) * 43758.5453; return s - Math.floor(s) }
// n strokes, v metres per second, l length of a stroke in seconds of its flight.
const genres = {
  suna: { n: 150, v: [7.5, -0.35, 2.2], l: 0.055, c: [1.3, 0.92, 0.5], a: 0.5, haut: 4.2, vague: 0.7 },
  iwa: { n: 90, v: [0.25, -0.5, 0.15], l: 0.08, c: [0.95, 0.88, 0.76], a: 0.5, haut: 5, vague: 0.4 },
  kumo: { n: 230, v: [3.2, -11, 0.8], l: 0.045, c: [0.8, 0.84, 1.35], a: 0.4, haut: 7, vague: 0 },
  kiri: { n: 0, v: [0, 0, 0], l: 0, c: [1, 1, 1], a: 0, haut: 3, vague: 0 },
  ame: { n: 300, v: [0.35, -9.5, 0.2], l: 0.04, c: [0.62, 0.86, 1.02], a: 0.42, haut: 7, vague: 0 },
}
const N = 300, R = 7.4, VOILES = 16

export function meteo(root, { calme = false } = {}) {
  const pos = new Float32Array(N * 6), col = new Float32Array(N * 8), g = new T.BufferGeometry()
  g.setAttribute('position', new T.BufferAttribute(pos, 3).setUsage(T.DynamicDrawUsage))
  g.setAttribute('color', new T.BufferAttribute(col, 4).setUsage(T.DynamicDrawUsage))
  const traits = new T.LineSegments(g, new T.LineBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, fog: false }))
  traits.frustumCulled = false
  traits.renderOrder = 5
  root.add(traits)
  const grains = Array.from({ length: N }, (_, i) => { const a = wild(i) * TAU, r = R * Math.sqrt(wild(i + 400)); return { x: r * sin(a), y: 7 * wild(i + 800), z: r * cos(a), k: wild(i + 1200) } })
  // Soft rounds lying in the air: a mist with a top and an underside.
  const disque = new T.CircleGeometry(1, 26), da = new Float32Array(disque.attributes.position.count * 4)
  for (let i = 0; i < da.length / 4; i++) da.set([1, 1, 1, i ? 0 : 1], i * 4)
  disque.setAttribute('color', new T.BufferAttribute(da, 4))
  const voiles = Array.from({ length: VOILES }, (_, i) => {
    const m = new T.Mesh(disque, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide, fog: false, color: 0xe9f2ee }))
    m.rotation.x = -PI / 2
    m.scale.setScalar(2.1 + 1.5 * wild(i + 60))
    m.renderOrder = 6
    m.visible = false
    root.add(m)
    return { m, a: (i / VOILES) * TAU * 2.6, r: 1.2 + 5.6 * wild(i + 31), y: 0.25 + 1.15 * wild(i + 77), v: (0.05 + 0.06 * wild(i)) * (i % 2 ? 1 : -1) }
  })
  // Three bolts, always the same three, turned another way each time.
  const eclairs = Array.from({ length: 3 }, (_, n) => {
    const p = [], idx = [], pts = []
    for (let i = 0; i <= 9; i++) pts.push(V(i === 0 ? 0 : (wild(n * 40 + i) - 0.5) * (i < 9 ? 1.1 : 0.3), i * 0.95, i === 0 ? 0 : (wild(n * 40 + i + 20) - 0.5) * 0.9))
    for (const [ax, az] of [[1, 0], [0, 1]]) for (let i = 0; i < 9; i++) {
      const w0 = 0.05 + 0.02 * i, w1 = 0.05 + 0.02 * (i + 1), o = p.length / 3, [q, r] = [pts[i], pts[i + 1]]
      p.push(q.x - ax * w0, q.y, q.z - az * w0, q.x + ax * w0, q.y, q.z + az * w0, r.x + ax * w1, r.y, r.z + az * w1, r.x - ax * w1, r.y, r.z - az * w1)
      idx.push(o, o + 1, o + 2, o, o + 2, o + 3)
    }
    const e = new T.BufferGeometry()
    e.setAttribute('position', new T.Float32BufferAttribute(p, 3))
    e.setIndex(idx)
    const m = new T.Mesh(e, new T.MeshBasicMaterial({ color: new T.Color(3.4, 3, 1.7), transparent: true, side: T.DoubleSide, depthWrite: false, fog: false }))
    m.visible = false
    m.frustumCulled = false
    root.add(m)
    return { m, t: 9 }
  })
  let genre = null, force = 0, voile = 0, butVoile = 0, tour = 0, eclat = 0
  return {
    // The weather of a city, or null: it dies down before another one comes.
    de(nom) { genre = genres[nom] ? nom : null; if (nom === 'kiri') butVoile = 0.4; else butVoile = nom === 'ame' ? 0.12 : 0 },
    brume(k) { butVoile = k },
    foudre(x, z) {
      const e = eclairs[tour++ % 3]
      e.t = 0
      e.m.position.set(x, 0, z)
      e.m.rotation.y = tour * 2.1
      e.m.visible = true
      eclat = 1
    },
    // How bright the last bolt still is, for the lamps of the room.
    get eclat() { return calme ? eclat * 0.3 : eclat },
    update(dt, time) {
      const w = genre && genres[genre]
      force += clamp((w ? 1 : 0) - force, -dt * 1.6, dt * 0.8)
      traits.visible = force > 0.01 && !!w?.n
      if (w && traits.visible) {
        const [vx, vy, vz] = w.v, raf = 1 + w.vague * sin(time * 0.9) * sin(time * 0.37 + 1)
        for (let i = 0; i < N; i++) {
          const q = grains[i], o = i * 6, on = i < w.n ? force : 0, s = (0.75 + 0.5 * q.k) * raf, x = vx * s, y = vy * (0.8 + 0.4 * q.k), z = vz * s
          q.x += x * dt; q.y += y * dt; q.z += z * dt
          if (q.y < 0.02) q.y += w.haut
          if (q.y > w.haut) q.y -= w.haut
          if (Math.hypot(q.x, q.z) > R) { q.x = -q.x * 0.98; q.z = -q.z * 0.98 }
          pos[o] = q.x; pos[o + 1] = q.y; pos[o + 2] = q.z
          pos[o + 3] = q.x - x * w.l; pos[o + 4] = q.y - y * w.l; pos[o + 5] = q.z - z * w.l
          const a = w.a * on * (0.5 + 0.5 * q.k), c = i * 8
          for (let k = 0; k < 2; k++) { col[c + k * 4] = w.c[0]; col[c + k * 4 + 1] = w.c[1]; col[c + k * 4 + 2] = w.c[2]; col[c + k * 4 + 3] = k ? 0 : a }
        }
        g.attributes.position.needsUpdate = g.attributes.color.needsUpdate = true
      }
      voile += (butVoile - voile) * (1 - Math.exp(-dt * 0.8))
      for (const u of voiles) {
        u.m.visible = voile > 0.01
        if (!u.m.visible) continue
        u.a += u.v * dt
        u.m.position.set(u.r * sin(u.a), u.y + 0.12 * sin(time * 0.4 + u.r * 3), u.r * cos(u.a))
        u.m.material.opacity = voile * (0.8 + 0.2 * sin(time * 0.6 + u.r))
      }
      eclat *= Math.exp(-dt * 7)
      for (const e of eclairs) {
        if (!e.m.visible) continue
        e.t += dt
        e.m.material.opacity = calme ? mix(0.8, 0, e.t / 0.4) : (e.t % 0.09 < 0.055 ? 1 : 0.25) * (1 - e.t / 0.32)
        if (e.t > (calme ? 0.4 : 0.32)) e.m.visible = false
      }
    },
    clear() {
      for (const o of [traits, ...voiles.map((u) => u.m), ...eclairs.map((e) => e.m)]) { o.removeFromParent(); o.geometry.dispose(); o.material.dispose() }
    },
  }
}
