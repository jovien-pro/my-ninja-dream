import { DynamicDrawUsage, Frustum, InstancedBufferGeometry, InstancedInterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, Sphere, Vector3 } from 'three'
import { corps, RECRUES } from './corps.js'
import { graver } from './gestes.js'
import { CRAN, ombres, toileDeRecrue, toileDeSoldat } from './nuancier.js'
import { painting, reach } from '../../cast/recrues.js'

// Draws a whole army. Each fighter is only a place, a gesture and five
// colours; the mesh, the clothes and the bones live on the graphics card.
// Distances where a body loses details, and how many may keep them.
const PALIERS = [4.6, 21, 62, Infinity]
const PLACES = [7, 46, 170, 400]
const TAU = Math.PI * 2
const teinte = (target, base) => {
  let v = 0
  for (const s of [16, 8, 0]) {
    const a = ((target >> s) & 255) / Math.max(6, (base >> s) & 255)
    v = v * 256 + Math.min(255, Math.max(0, Math.round(a * 64)))
  }
  return v
}
const cran = (v) => (v ? Math.min(1023, Math.max(0, Math.round(v / CRAN) + 512)) : 512)
const layer = 2 // seen by the camera, never by the shadow maps

export function* preparer(bodies) {
  for (const _ of graver()) yield 'gestes'
  for (const k of bodies) {
    corps(k)
    yield 'corps'
    for (const q of [3, 2, 1, 0]) {
      if (RECRUES) for (const _ of corps(k).cut(q)) yield 'corps'
      corps(k).level(q)
      yield 'corps'
    }
    if (RECRUES) painting(k)
    yield 'corps'
  }
}

export function legion({ parent, celMat, capacity = 440, bodies, paliers = PALIERS, places = PLACES, gestures }) {
  let step
  const making = graver(gestures)
  do step = making.next()
  while (!step.done)
  const { table, texture, place } = step.value
  // Near and far. The recruits have one for each face, made when it is first seen.
  const toiles = new Map(), toile = (k, far) => {
    const key = (RECRUES ? k * 2 : 0) + (far ? 1 : 0)
    if (!toiles.has(key)) toiles.set(key, RECRUES ? toileDeRecrue(celMat, texture, k, { far }) : toileDeSoldat(celMat, texture, { far }))
    return toiles.get(key)
  }
  const [mark, shade] = ombres(celMat, texture)
  const meshes = [], all = new Set()
  function make(geometry, material, count, order) {
    const g = new InstancedBufferGeometry()
    g.index = geometry.index
    for (const [name, a] of Object.entries(geometry.attributes)) g.setAttribute(name, a)
    const buffer = new InstancedInterleavedBuffer(new Float32Array(count * 16), 16, 1)
    buffer.setUsage(DynamicDrawUsage)
    ;['iPlace', 'iGeste', 'iTeinte', 'iCamp'].forEach((n, i) => g.setAttribute(n, new InterleavedBufferAttribute(buffer, 4, i * 4)))
    g.instanceCount = 0
    const mesh = new Mesh(g, material)
    // Places are written around the camera's origin: far provinces stay exact.
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(layer)
    mesh.renderOrder = order
    mesh.visible = false
    parent.add(mesh)
    const slot = { mesh, g, buffer, data: buffer.array, count: 0, max: count, body: geometry, gear: 0 }
    meshes.push(slot)
    return slot
  }
  const levels = [], base = bodies.length
  // Somebody with a name joins the bodies the day they are called (see `nomme`).
  const rangDe = (k) => {
    let i = k < base ? k : bodies.indexOf(k)
    if (i < 0) i = bodies.push(k) - 1
    return (levels[i] ??= [0, 1, 2, 3].map((q) => ({ q, k: bodies[i], slot: null }))), i
  }
  bodies = [...bodies]
  const slotOf = (i, q) => {
    const l = levels[i][q]
    return (l.slot ??= make(corps(l.k).level(q), toile(l.k, q > 1), Math.min(capacity, q === 0 ? PLACES[0] : q === 1 ? 64 : capacity), 3))
  }
  const caster = corps(bodies[0]).level(3)
  const shadowA = make(caster, mark, capacity, 1), shadowB = make(caster, shade, capacity, 2)
  shadowB.g.setAttribute('iPlace', shadowA.g.attributes.iPlace)
  shadowB.g.setAttribute('iGeste', shadowA.g.attributes.iGeste)
  shadowB.g.setAttribute('iTeinte', shadowA.g.attributes.iTeinte)
  shadowB.g.setAttribute('iCamp', shadowA.g.attributes.iCamp)

  const eye = new Vector3(), from = new Vector3(), ball = new Sphere(new Vector3(), 1.7), frustum = new Frustum(), vp = new Matrix4(), order = []
  function write(slot, s, row, last, mix) {
    const { data } = slot, i = slot.count++ * 16, p = s.p
    slot.gear |= s.gear
    data[i] = p.x - from.x
    data[i + 1] = p.y - from.y
    data[i + 2] = p.z - from.z
    let turn = (s.yaw / TAU) % 1
    if (turn < 0) turn += 1
    data[i + 3] = Math.round(s.scale * 1024) + Math.min(0.9995, turn)
    data[i + 4] = row
    data[i + 5] = last
    data[i + 6] = mix
    data[i + 7] = s.os + 8 * (cran(s.px) + 1024 * cran(s.pz))
    data[i + 8] = s.dye[0]
    data[i + 9] = s.dye[1]
    data[i + 10] = s.dye[2]
    data[i + 11] = s.dye[3]
    data[i + 12] = s.tissu
    data[i + 13] = (s.gear >>> 1) * (s.gear & 1 ? 1 : -1)
    data[i + 14] = Math.floor(Math.min(6, s.lift) * 64) + Math.round((s.nx * 0.5 + 0.5) * 255) / 256 + Math.round((s.nz * 0.5 + 0.5) * 255) / 65536
    // A blow is above zero; below, how far the great bell has taken the colours away.
    data[i + 15] = s.flash > 0 ? s.flash : -(s.cendre ?? 0)
  }
  const drawn = [0, 0, 0, 0]
  const api = {
    table, place, all, drawn, matieres: { toiles, mark, shade },
    // A new fighter. `body` is the rank in `bodies`, or the number of somebody with a name.
    // `os`: the recruit whose gestures they wear.
    enlist({ body = 0, x = 0, y = 0, z = 0, yaw = 0, dyes = {}, camp = 0xffffff, gear = 1, size = 1, geste = 'regarde' }) {
      const rank = rangDe(body), k = bodies[rank], { v, scale, os = k } = corps(k)
      const s = {
        p: new Vector3(x, y, z), yaw, body: k, os, rank, scale: scale * size, gear, lift: 0, nx: 0, nz: 0, px: 0, pz: 0, flash: 0, shown: true, level: 3,
        dye: [teinte(dyes.haut ?? v.top, v.top), teinte(dyes.bas ?? v.pants, v.pants), teinte(dyes.peau ?? v.skin, v.skin), teinte(dyes.cheveux ?? v.hair, v.hair)],
        tissu: teinte(camp, 0xffffff), g: geste, t: 0, was: null, wasT: 0, blend: 0, fade: 0.2, speed: 1, over: false,
      }
      all.add(s)
      return s
    },
    paint(s, camp) { s.tissu = teinte(camp, 0xffffff) },
    dismiss(s) { all.delete(s) },
    // Start a gesture. A loop already running goes on unless `again`.
    play(s, name, { fade = 0.18, again = false, at = 0, speed = 1 } = {}) {
      if (s.g === name && !again) {
        s.speed = speed
        return
      }
      if (!table[name]) throw new Error('Geste inconnu : ' + name)
      s.was = table[s.g].row + s.t
      s.blend = fade > 0 ? 1 : 0
      s.fade = fade
      s.g = name
      s.t = at * table[name].frames
      s.speed = speed
      s.over = false
    },
    seconds: (name) => table[name].seconds,
    // `moved` is the distance walked this frame: feet follow the ground.
    advance(s, dt, moved = 0) {
      const g = table[s.g], stride = g.stride * s.scale
      s.t += stride ? (moved / stride) * g.frames : dt * g.rate * s.speed
      if (g.loop) s.t = ((s.t % g.frames) + g.frames) % g.frames
      else if (s.t >= g.frames - 1) {
        s.t = g.frames - 1.001
        s.over = true
      }
      if (s.blend > 0) s.blend = Math.max(0, s.blend - dt / s.fade)
      if (s.flash > 0) s.flash = Math.max(0, s.flash - dt * 5)
    },
    progress: (s) => s.t / table[s.g].frames,
    row: (s) => table[s.g].row + s.t,
    // World matrix of a bone, for what a hand holds.
    bone(s, bone, target) {
      place(s.os, bone, table[s.g].row + s.t, target)
      const e = target.elements, c = Math.cos(s.yaw), d = Math.sin(s.yaw), sx = 0.95 * s.scale, sy = s.scale, sz = 0.98 * s.scale
      for (let i = 0; i < 16; i += 4) {
        const x = e[i] * sx, y = e[i + 1] * sy, z = e[i + 2] * sz
        // A crowd bends people from the ankles: `px` and `pz` for each metre.
        const h = i === 12 ? Math.max(0, y - 0.09) : y
        e[i] = c * x + d * z + (s.px ?? 0) * h
        e[i + 1] = y
        e[i + 2] = c * z - d * x + (s.pz ?? 0) * h
      }
      e[12] += s.p.x
      e[13] += s.p.y
      e[14] += s.p.z
      return target
    },
    // Fill the buffers for this camera. `origin` is the place of the root.
    draw(camera, origin) {
      from.copy(origin)
      eye.copy(camera.position).add(origin)
      camera.updateMatrixWorld()
      frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse))
      for (const m of meshes) m.count = m.gear = 0
      order.length = 0
      drawn.fill(0)
      for (const s of all) {
        if (!s.shown) continue
        ball.center.copy(s.p).sub(origin)
        ball.center.y += 0.9
        s.away = eye.distanceToSquared(s.p)
        // A shadow can enter the picture before the body does.
        ball.radius = 4.5
        if (!frustum.intersectsSphere(ball)) continue
        ball.radius = 1.7
        s.inside = frustum.intersectsSphere(ball)
        order.push(s)
      }
      order.sort((a, b) => a.away - b.away)
      const zoom = camera.fov ? Math.tan((camera.fov * Math.PI) / 360) / Math.tan((54 * Math.PI) / 360) : 1
      for (const s of order) {
        const d = Math.sqrt(s.away) * zoom, row = table[s.g].row + s.t, last = s.blend > 0 ? s.was : 0, mix = s.blend > 0 ? s.blend * s.blend * (3 - 2 * s.blend) : 0
        // Higher than the card can count, a shadow would hang in the air: none, then.
        if (shadowA.count < capacity && d < 190 && s.lift < 6) write(shadowA, s, row, last, mix)
        if (!s.inside) continue
        let q = 0
        while (q < 3 && (d > paliers[q] * (s.level <= q ? 1.08 : 1) || drawn[q] >= places[q])) q++
        s.level = q
        let slot = slotOf(s.rank, q)
        while (slot.count >= slot.max && q < 3) slot = slotOf(s.rank, ++q)
        if (slot.count >= slot.max) continue
        drawn[q]++
        write(slot, s, row, last, mix)
      }
      shadowB.count = shadowA.count
      shadowB.gear = shadowA.gear
      for (const m of meshes) {
        m.g.instanceCount = m.count
        m.mesh.visible = m.count > 0
        // What nobody of the group carries is not even sent.
        if (m.count) m.g.setDrawRange(0, reach(m.body, m.gear))
        if (!m.count || m === shadowB) continue
        m.buffer.clearUpdateRanges()
        m.buffer.addUpdateRange(0, m.count * 16)
        m.buffer.needsUpdate = true
      }
    },
    shadows(on) { shadowA.mesh.layers.set(on ? layer : 31), shadowB.mesh.layers.set(on ? layer : 31) },
    clear() {
      for (const { mesh, g } of meshes) {
        mesh.removeFromParent()
        // The bodies are shared with the next battle: only free this view.
        for (const n of Object.keys(g.attributes)) if (n[0] !== 'i') g.deleteAttribute(n)
        g.index = null
        g.dispose()
      }
      for (const m of [...toiles.values(), mark, shade]) m.dispose()
      toiles.clear()
      all.clear()
    },
  }
  return api
}
