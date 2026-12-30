import * as T from 'three'
import { V, TAU, sin, cos, clamp } from './geo.js'
import { bladeInk, shearAngle } from './bladeInk.js'

// Dimensions in metres, time in seconds. The rim is normal to the impulse,
// so it fans out from the contact even when viewed from behind the fighter.
const styles = {
  //          radius  time   lift  spokes  colour in the linear HDR buffer
  light: [0.64, 0.23, 0.14, 11, [2.4, 0.74, 0.075]],
  heavy: [1.01, 0.31, 0.23, 16, [3.1, 0.46, 0.046]],
  taken: [0.73, 0.24, 0.12, 12, [2.4, 0.26, 0.061]],
  guard: [0.52, 0.21, 0.08, 9, [0.24, 0.74, 1.28]],
  parry: [1.01, 0.32, 0.05, 21, [0.14, 2.45, 3.1]],
  evade: [0.66, 0.25, 0, 8, [0.13, 1.24, 1.81]],
  launch: [1.06, 0.36, 1.8, 21, [2.6, 0.89, 0.074]],
  chase: [0.85, 0.32, 3.2, 12, [0.11, 0.92, 2.4]],
  air: [0.84, 0.26, 0.21, 14, [0.19, 1.05, 2.6]],
  slam: [1.14, 0.36, -4, 22, [3, 0.32, 0.052]],
  ground: [2.85, 0.51, 0, 29, [2.7, 0.76, 0.14]],
  break: [1.5, 0.42, 0.4, 26, [3.4, 2.6, 0.6]],
  shatter: [1.2, 0.36, 0.2, 20, [0.5, 0.9, 2.6]],
  finish: [1.9, 0.5, 0.5, 32, [3.6, 0.62, 0.1]],
}
const steel = [0.22, 1.14, 2.9],
  ember = [3.7, .61, .07],
  hot = [4.3, 3.8, 2.74],
  cold = [2.65, 4.1, 5.1]
const rock = [
  [0.074, 0.042, 0.034],
  [0.31, 0.205, 0.135],
  [0.51, 0.37, 0.226],
  [0.15, 0.087, 0.06],
]
const ink = [0.009, 0.004, 0.006],
  lip = [0.64, 0.42, 0.23]
const dust = [
  [0.38, 0.28, 0.19],
  [0.29, 0.22, 0.18],
  [0.48, 0.35, 0.23],
]
const capacity = 5

// One transparent pass for dust, stone and fissures, another for pressure
// waves and sparks. Only dust and the small glow around the contact face
// the camera. All strokes and fragments are triangles in world space.
export function impactBatch(scene, light, size = capacity * 1152) {
  const geo = new T.BufferGeometry()
  const attr = (name, n) => {
    const a = new T.BufferAttribute(new Float32Array(size * n), n).setUsage(T.DynamicDrawUsage)
    geo.setAttribute(name, a)
    return a
  }
  const pos = attr('position', 3),
    pigment = attr('pigment', 4),
    offset = attr('offset', 4)
  const indices = new T.BufferAttribute(new Uint16Array(size * 5), 1).setUsage(T.DynamicDrawUsage)
  geo.setIndex(indices)
  const material = new T.ShaderMaterial({
    transparent: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: light ? T.AdditiveBlending : T.NormalBlending,
    vertexShader: `
    attribute vec4 pigment, offset;
    varying vec4 paint;
    varying vec2 uv0;
    void main() {
      vec4 p=modelViewMatrix*vec4(position,1.);
      p.xy += offset.xy * offset.zw;
      gl_Position=projectionMatrix*p;
      paint=pigment;
      uv0=offset.xy;
    }`,
    fragmentShader: `
    varying vec4 paint;
    varying vec2 uv0;
    void main() {
      float rr=dot(uv0,uv0);
      vec4 c=paint;
      ${
        light
          ? `
        c.a*=max(0., .83*exp(-rr*12.) + .17*exp(-rr*3.) - rr*.009);
      `
          : `
        float rolls=sin(uv0.x*11.+uv0.y*7.)*sin(uv0.y*12.);
        float p=rr+.094*rolls;
        c.a*=(1.-smoothstep(.18,.98,p))*(.91+.09*rolls);
        c.rgb*=1.+.54*uv0.y+.07*rolls;
      `
      }
      gl_FragColor=c;
    }`,
  })
  const mesh = new T.Mesh(geo, material)
  mesh.frustumCulled = mesh.visible = false
  material.forceSinglePass = true
  mesh.renderOrder = light ? 14 : 11
  scene.add(mesh)
  let count = 0,
    n = 0
  function vertex(p, c, a, x = 0, y = 0, w = 0, h = 0) {
    pos.setXYZ(count, p.x, p.y, p.z)
    pigment.setXYZW(count, c[0], c[1], c[2], a)
    offset.setXYZW(count, x, y, w, h)
    return count++
  }
  function triangle(i, j, k) {
    indices.array[n++] = i
    indices.array[n++] = j
    indices.array[n++] = k
  }
  function quad(i) {
    triangle(i, i + 1, i + 2)
    triangle(i + 2, i + 1, i + 3)
  }
  function mist(p, c, a, w, h) {
    const i = vertex(p, c, a, -1, -1, w, h)
    vertex(p, c, a, 1, -1, w, h)
    vertex(p, c, a, -1, 1, w, h)
    vertex(p, c, a, 1, 1, w, h)
    quad(i)
  }
  const attributes = [pos, pigment, offset, indices]
  function reset() {
    count = n = 0
  }
  function flush() {
    mesh.visible = n > 0
    geo.setDrawRange(0, n)
    if (n)
      for (const attr of attributes) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, attr === indices ? n : count * attr.itemSize)
        attr.needsUpdate = true
      }
  }
  return { vertex, triangle, quad, mist, flush, reset }
}

// Split the floor along a few crooked seams. Sample once at contact and
// keep vertices relative to the impact, dropping lines at ledges/walls.
function fractures(at, floor, phase) {
  const lines = []
  function trace(p, a, span, width, steps, branch) {
    for (let i = 0; i < steps; i++) {
      const angle = a + 0.39 * sin(phase + i * 13.9 + a * 11)
      const reach = span * (1 + 0.23 * cos(i * 13.4 + a))
      const q = p.clone().add(V(cos(angle) * reach, 0, sin(angle) * reach))
      if (floor) q.y = floor(at.x + q.x, at.z + q.z, 0.06, at.y + p.y + 0.21, true) - at.y + 0.025
      if (!Number.isFinite(q.y) || Math.abs(q.y - p.y) > 0.18) break
      const w = V(-sin(angle), 0, cos(angle)).multiplyScalar(width * (1 - i / steps))
      const tip = w.clone().multiplyScalar(1 - 1 / (steps - i))
      lines.push({
        time: p.length() * 0.041,
        edge: [p.clone().sub(w), p.clone().add(w), q.clone().sub(tip), q.clone().add(tip)],
      })
      if (branch && i === 2) trace(q, a + (sin(a * 15) < 0 ? -0.9 : 0.9), span * 0.69, width * 0.45, 3, false)
      p = q
    }
  }
  for (let i = 0; i < 10; i++) {
    const a = phase + (TAU * i) / 10 + 0.18 * cos(i * 7.7)
    trace(V(0.08 * cos(a), 0.025, 0.08 * sin(a)), a, 0.27 + 0.058 * sin(a * 22), 0.046, 6, i % 2)
  }
  return lines
}

export function impactFx(scene, audio, floor = null) {
  const glow = impactBatch(scene, true),
    debris = impactBatch(scene, false)
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')
  const active = []
  const temp = V(),
    radial = V(),
    across = V(),
    centre = V()
  let counter = 0
  function hit(point, direction, kind, armed = false, silent = false, strike = null) {
    const [radius, duration, lift, count, tint] = styles[kind] || styles.light
    const ground = kind === 'ground'
    const axis = V(direction.x, 0, direction.z)
    if (!axis.lengthSq()) axis.z = -1
    axis.normalize()
    const right = V(-axis.z, 0, axis.x)
    if (ground) axis.set(0, 1, 0)
    else axis.setY(lift).normalize()
    const up = V().crossVectors(axis, right)
    const phase = 2.4 * (++counter % 89)
    // A kick in a weapon combo still lands with the foot.
    const action = strike?.action
    const contact = kind === 'light' || kind === 'heavy' || kind === 'air' || kind === 'finish' || kind === 'launch'
    const blade = contact && armed && !['heel', 'kick', 'lowkick', 'knee'].includes(action)
    const color = blade ? bladeInk[strike?.kind] || steel : tint
    const quiet = !!reduced?.matches
    // A wide attack must never evict its main contact for the last bystander.
    const full = active.length === capacity
    if (full) {
      const replace = active.findIndex(h => h.silent)
      if (silent && replace === -1) return
      active.splice(Math.max(0, replace), 1)
    }
    const effect = {
      point: point.clone(),
      kind,
      phase,
      axis,
      right,
      up,
      radius: radius * (silent ? 0.57 : 1),
      duration: duration * (silent || quiet ? 0.7 : 1),
      count: silent ? 5 : count,
      color,
      silent, quiet, blade,
      punch: !blade && (kind === 'light' || kind === 'heavy'),
      cross: action === 'cross',
      tilt: shearAngle(strike),
      thrust: action === 'jab' || strike?.edge === 'drill',
      end: strike?.edgeEnd,
      core: color[2] > color[0] ? cold : hot,
      age: 0,
      travel: !quiet && (kind === 'launch' || kind === 'slam') ? V() : null,
      lines: ground && !quiet ? fractures(point, floor, phase) : null,
    }
    active.push(effect)
    if (!silent) {
      if (strike?.kind || strike?.edge) audio?.impact?.(kind, contact ? blade : armed, strike)
      else audio?.impact?.(kind, contact ? blade : armed)
    }
    // On a sweep, append the next contact to this frame's buffers instead
    // of redrawing the entire crowd for every additional opponent.
    if (full) update(0)
    else {
      draw(effect)
      glow.flush()
      debris.flush()
    }
  }
  // Use the victim's actual flight for these long strokes. They stop at a
  // canopy, hang during hit stop, and only reach the floor at touchdown.
  const normal = V(),
    tangent = V()
  function wake(hit, t) {
    const { point, travel, right, color, core, phase } = hit
    const distance = travel.length()
    if (distance < 0.22 || distance > 12) return
    normal.copy(travel).divideScalar(distance)
    tangent.crossVectors(normal, right).normalize()
    const fade = clamp((distance - 0.22) * 1.6) * clamp((1 - t) * 1.9)
    const tipDistance = Math.max(0.08, distance - 0.21)
    for (let i = 0; i < 11; i++) {
      const a = i * 2.4 + phase,
        k = 0.5 + 0.5 * cos(a * 14.1)
      const w = (0.008 + 0.017 * k) * fade
      const length = Math.min(tipDistance, 1.12 + 1.53 * k)
      const r = 0.29 + 0.35 * k
      radial.copy(right).multiplyScalar(cos(a)).addScaledVector(tangent, sin(a))
      across.copy(right).multiplyScalar(-sin(a)).addScaledVector(tangent, cos(a))
      centre.copy(point).addScaledVector(normal, tipDistance).addScaledVector(radial, r)
      const j = glow.vertex(centre, core, 0.63 * fade)
      temp
        .copy(centre)
        .addScaledVector(normal, -length * 0.24)
        .addScaledVector(radial, 0.045)
      glow.vertex(temp.addScaledVector(across, w), color, fade)
      glow.vertex(temp.addScaledVector(across, -2 * w), core, fade)
      glow.vertex(centre.addScaledVector(normal, -length).addScaledVector(radial, 0.24), color, 0)
      glow.quad(j)
    }
  }

  // The cut opens along the edge, followed by small flecks scattering in
  // the same plane. It does not leave a second large ring across the target.
  function shear(hit, t) {
    const { point, axis, right, up, radius, phase, tilt, core, color, silent } = hit
    const remaining = 1 - t, speed = 1 - remaining ** 3
    const light = clamp(1 - t * 2.45)
    if (light) {
      const size = radius * (0.32 + speed * 0.42)
      glow.mist(temp.copy(point).addScaledVector(axis, -0.09), color, 0.48 * light, size, size)
    }
    const rays = silent ? 4 : hit.end ? 17 : hit.kind === 'light' ? 9 : 13
    for (let i = 0; i < rays; i++) {
      const seed = 0.5 + 0.5 * sin(i * 16.4 + phase)
      const line = !hit.thrust && (i < 2 || (hit.cross && i < 4))
      const strength = line ? light : remaining * clamp(1.38 - t - .35 * seed)
      if (strength < 0.01) continue
      // The trailing side sheds short flakes. Most of the hot sparks race
      // ahead of the edge. Stabs spray outwards from a single puncture.
      const reverse = line ? i % 2 : i % 4 === 3
      const angle = hit.cross && i % 4 >= 2 ? -tilt : tilt
      const a = hit.thrust ? phase + i * 2.4 :
        angle + (reverse ? Math.PI : 0) + (line ? 0 : (seed - .5) * 1.52)
      radial.copy(right).multiplyScalar(cos(a)).addScaledVector(up, sin(a))
      across.copy(right).multiplyScalar(-sin(a)).addScaledVector(up, cos(a))
      const scale = hit.thrust ? .71 : reverse ? .58 : hit.end ? 1.26 : 1
      const r = radius * scale * (line ? .53 + speed : (.16 + speed) * (.8 + .46 * cos(i * 17 + phase)))
      const w = radius * strength * (line ? .041 : .012 + .011 * seed)
      centre.copy(point).addScaledVector(axis, -.105 + (line ? 0 : speed * (seed - .56)))
      if (!line) centre.y -= 4.9 * hit.age ** 2
      const head = line ? core : hot, tail = line ? color : ember
      const first = glow.vertex(temp.copy(centre).addScaledVector(radial, r), head, strength * (line ? .24 : .96))
      temp.copy(centre).addScaledVector(radial, r * (line ? .12 : .82 + t * .16))
      glow.vertex(temp.addScaledVector(across, w), head, strength)
      glow.vertex(temp.addScaledVector(across, -2 * w), tail, strength)
      glow.vertex(centre.addScaledVector(radial, line ? 0 : r * (.19 + .74 * t)), tail, line ? strength : 0)
      glow.quad(first)
    }
  }

  function wave(hit, t) {
    const { point, kind, axis, right, up, radius, count, color, core, phase } = hit
    const ground = kind === 'ground',
      chase = kind === 'chase'
    const fall = 1 - t,
      progress = 1 - fall * fall
    const travel = ground ? 0.09 + progress * 0.13 : (chase ? 2.45 : kind === 'slam' ? 1.39 : 0.55) * progress
    centre.copy(point).addScaledVector(axis, travel)
    if (!chase && !hit.silent) {
      // The push toward the striking hand keeps the burst off the back
      // of the victim when the contact is given at their centre of mass.
      const size = (ground ? 1.69 : radius * (hit.punch ? 0.65 : 0.89)) * (0.86 + 0.45 * progress)
      glow.mist(
        temp.copy(point).addScaledVector(axis, ground ? 0.19 : -0.21),
        color,
        0.77 * fall ** 3,
        size,
        size * (ground ? 0.59 : 1),
      )
    }
    // A pressure front with a broken, finer second edge. The inward
    // gradient leaves the silhouettes legible through the centre.
    for (let band = 0; band < (hit.silent ? 0 : hit.punch ? 1 : 2); band++) {
      const r = radius * (0.21 + 0.79 * progress) * (band ? 1.13 : 1)
      const width = radius * (band ? 0.025 : hit.punch ? 0.16 : 0.091) * (0.38 + 0.62 * fall)
      const alpha = fall ** 1.45 * (band ? 0.61 : 0.82)
      const segments = hit.punch ? 32 : 56
      for (let j = 0; j <= segments; j++) {
        const a = phase + (TAU * j) / segments
        radial.copy(right).multiplyScalar(cos(a)).addScaledVector(up, sin(a) * (hit.punch ? 0.62 + 0.38 * progress : 1))
        const f = 0.67 + 0.26 * cos(a * 3 + phase) + 0.12 * sin(a * 7)
        const weight = band ? clamp((f - 0.59) * 3) : clamp((f - 0.24) * 2.2)
        const edge = r * (1 + 0.024 * cos(5 * a + phase + t * 2) + 0.012 * cos(11 * a))
        const start = glow.vertex(
          temp.copy(centre).addScaledVector(radial, edge - width * f * 1.87),
          color,
          0,
        )
        glow.vertex(temp.copy(centre).addScaledVector(radial, edge - width * f * 0.27), color, alpha * weight)
        glow.vertex(temp.copy(centre).addScaledVector(radial, edge), core, alpha * weight)
        if (j) {
          const i = start - 3
          glow.triangle(i, i + 1, start)
          glow.triangle(start, i + 1, start + 1)
          glow.triangle(i + 1, i + 2, start + 1)
          glow.triangle(start + 1, i + 2, start + 2)
        }
      }
    }

    // Tapered kites start in a compact star, break into sparks and shed
    // their tails. The pursuit sends long vertical strokes after the leap.
    for (let i = 0; i < count; i++) {
      const a = phase + i * 2.4,
        seed = 0.5 + 0.5 * sin(a * 37)
      const u = clamp(t * (1 + seed * 0.45))
      if (u >= 1) continue
      const reach = (0.75 + 0.75 * seed) * radius * (hit.punch ? 0.76 : 1)
      const length = (1 - u) * reach * (i % 3 ? 0.47 : 0.79)
      const w = (hit.punch ? 0.031 + 0.036 * seed : 0.012 + 0.022 * seed) * (1 - u) * Math.sqrt(radius)
      const d = (0.38 + 1 - (1 - u) ** 3) * reach
      const push = ground ? 0.033 + u * (1 - u) * seed * 1.94 : travel * (0.43 + 0.87 * seed)
      const tail = chase ? 1.17 : kind === 'slam' ? 0.85 : ground ? 0 : 0.19
      radial.copy(right).multiplyScalar(cos(a)).addScaledVector(up, sin(a))
      across.copy(right).multiplyScalar(-sin(a)).addScaledVector(up, cos(a))
      centre.copy(point).addScaledVector(axis, push).addScaledVector(radial, d)
      if (hit.punch && !hit.silent && i < 4) {
        const size = radius * (0.13 + 0.25 * u)
        debris.mist(centre, dust[i % 3], 0.2 * fall, size, size * 0.73)
      }
      const i0 = glow.vertex(centre, core, 1 - u)
      temp
        .copy(centre)
        .addScaledVector(radial, -length * 0.28)
        .addScaledVector(axis, -tail * 0.28 * (1 - u))
      glow.vertex(temp.addScaledVector(across, w), color, 1 - u)
      glow.vertex(temp.addScaledVector(across, -2 * w), core, 1 - u)
      glow.vertex(
        temp
          .copy(centre)
          .addScaledVector(radial, -length)
          .addScaledVector(axis, -tail * (1 - u)),
        color,
        0.28 * (1 - u),
      )
      glow.quad(i0)
    }
  }
  const corners = [V(), V(), V(), V()]
  function crater(hit) {
    const { point, lines, age, phase } = hit
    const fade = clamp((1.45 - age) / 0.43)
    for (const line of lines) {
      if (line.time > age) continue
      for (let j = 0; j < 4; j++) corners[j].copy(point).add(line.edge[j])
      const i = debris.vertex(corners[0], ink, fade)
      debris.vertex(corners[1], ink, fade)
      debris.vertex(corners[2], ink, fade)
      debris.vertex(corners[3], ink, fade)
      debris.quad(i)
      // Thin sunlit edge of the split stone.
      debris.vertex(temp.copy(corners[1]).lerp(corners[0], -0.39), lip, 0.54 * fade)
      debris.vertex(temp.copy(corners[3]).lerp(corners[2], -0.39), lip, 0.54 * fade)
      debris.triangle(i + 1, i + 3, i + 4)
      debris.triangle(i + 4, i + 3, i + 5)
    }
    if (age > 1.08) return
    for (let j = 0; j < 20; j++) {
      const a = j * 2.4 + phase,
        k = 0.5 + 0.5 * sin(37 * a)
      // The debris follows a ballistic arc, then a short damped bounce.
      const vy = 2.36 + 3.46 * k
      const flight = vy / 8.5
      const time = age < flight ? age : age - flight
      const v = age < flight ? vy : 0.31 * vy
      const h = Math.max(0, time * (v - 8.5 * time))
      const r = 0.2 + (1.33 + 1.83 * (0.5 + 0.5 * cos(a * 24))) * Math.min(age, flight * 1.31)
      const fade = clamp((0.36 + flight - age) / 0.26)
      if (!fade) continue
      const w = (0.039 + k * 0.081) * fade
      centre.copy(point).add(temp.set(cos(a) * r, h + 0.58 * w, sin(a) * r))
      const spin = a + Math.min(age, flight * 1.31) * (8 + 11 * k)
      const dx = cos(spin) * w,
        dz = sin(spin) * w
      corners[0].copy(centre).add(temp.set(dx, 0.83 * w, dz))
      corners[1].copy(centre).add(temp.set(-0.35 * dx + dz, -0.54 * w, -0.35 * dz - dx))
      corners[2].copy(centre).add(temp.set(-0.94 * dx, 0.39 * w, -0.94 * dz))
      corners[3].copy(centre).add(temp.set(0.6 * dx - dz, -0.58 * w, 0.6 * dz + dx))
      for (let f = 0; f < 4; f++) {
        const i = debris.vertex(corners[f], rock[f], fade)
        debris.vertex(corners[(f + 1) % 4], rock[f], fade)
        debris.vertex(corners[(f + 2) % 4], rock[f], fade)
        debris.triangle(i, i + 1, i + 2)
      }
    }
    for (let j = 0; j < 25; j++) {
      const a = phase + j * 2.4,
        k = 0.5 + 0.5 * cos(a * 19)
      const t = clamp((age - 0.013 - 0.04 * k) / (0.69 + k * 0.33))
      if (!t || t >= 1) continue
      const r = 0.31 + (1.37 + 0.97 * k + 0.19 * sin(a * 31)) * (1 - (1 - t) ** 3)
      const w = (0.32 + 0.48 * k) * (0.43 + t)
      const alpha = clamp(7 * t) * (1 - t) ** 1.43
      centre.copy(point).add(temp.set(r * cos(a), w * 0.28 + t * (0.21 + 0.51 * k), r * sin(a)))
      debris.mist(centre, dust[j % 3], 0.66 * alpha, w, w * (0.45 + 0.47 * k))
    }
  }
  function draw(hit, targetFeet) {
    if (hit.lines) crater(hit)
    if (hit.age >= hit.duration) return
    const t = hit.age / hit.duration
    if (hit.quiet) {
      const r = Math.min(0.36, hit.radius * 0.48)
      glow.mist(hit.point, hit.color, 0.5 * (1 - t), r, r)
    } else if (hit.blade) shear(hit, t)
    else wave(hit, t)
    if (hit.travel) {
      if (targetFeet) {
        hit.travel.subVectors(targetFeet, hit.point)
        hit.travel.y += 1.1
      }
      wake(hit, t)
    }
  }
  function update(dt, targetFeet) {
    if (!active.length) return
    glow.reset()
    debris.reset()
    for (let j = 0; j < active.length; ) {
      const hit = active[j]
      hit.age += dt
      if (hit.age >= (hit.lines ? 1.45 : hit.duration)) active.splice(j, 1)
      else {
        draw(hit, targetFeet)
        j++
      }
    }
    glow.flush()
    debris.flush()
  }
  return {
    hit,
    update,
    shift(delta) {
      for (const h of active) h.point.add(delta)
      update(0)
    },
    clear() {
      active.length = counter = 0
      glow.reset()
      debris.reset()
      glow.flush()
      debris.flush()
    },
  }
}
