import * as T from 'three'
import { V, TAU, sin, cos, clamp } from '../../geo.js'
import { ease, phaseOf } from '../../strikeMotion.js'
import { spacing } from '../../footwork.js'
import { bladeInk, shearAngle } from '../../bladeInk.js'

// All strokes share one depth-tested mesh. The ink at the trailing edge
// keeps the shape readable against daylight as well as over a dark street.
const amber = [2.4, 0.63, 0.04], ice = [0.09, 1.18, 2.45], jade = [0.08, 1.7, 0.96]
const maxFlashes = 8, maxRays = 6
export function brush(scene) {
  // Two crossing blades, two wave fronts, sixteen streaks and a fixed
  // budget of sparks, independent of how many bodies are in the crowd.
  const capacity = 2 * (2 * 33 + 2 * 65 + 16 * 3 + maxFlashes * maxRays * 3)
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(capacity * 3), 3).setUsage(T.DynamicDrawUsage)
  const colours = new T.BufferAttribute(new Float32Array(capacity * 4), 4).setUsage(T.DynamicDrawUsage)
  const indices = new T.BufferAttribute(new Uint16Array(capacity * 3), 1).setUsage(T.DynamicDrawUsage)
  geometry.setIndex(indices)
  geometry.setAttribute('position', positions)
  geometry.setAttribute('paint', colours)
  geometry.setAttribute('edge', new T.BufferAttribute(Float32Array.from({ length: capacity }, (_, i) => i % 2), 1))
  const material = new T.ShaderMaterial({
    side: T.DoubleSide, transparent: true, depthWrite: false,
    vertexShader: `
      attribute vec4 paint;
      attribute float edge;
      varying vec4 pigment;
      varying float v;
      void main(){
        pigment=paint; v=edge;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader: `
      varying vec4 pigment;
      varying float v;
      void main(){
        float ink=smoothstep(.35,.52,v);
        float rim=smoothstep(.71,.81,v);
        float hair=smoothstep(.10,.17,v)*(1.-smoothstep(.17,.21,v));
        vec3 dye=mix(.035*pigment.rgb,pigment.rgb,ink+hair);
        vec3 light=mix(dye,vec3(3.3,3.8,4.1),rim);
        float opacity=(.37*smoothstep(.18,.48,v)+.63*ink+.56*hair)*(1.-smoothstep(.94,1.,v));
        gl_FragColor=vec4(light,opacity*pigment.a);
      }`,
  })
  material.forceSinglePass = true
  const mesh = new T.Mesh(geometry, material)
  mesh.visible = mesh.frustumCulled = false
  mesh.renderOrder = 12
  scene.add(mesh)
  let count = 0, n = 0
  function pair(i, base, tip, dye, strength) {
    positions.setXYZ(count, base.x, base.y, base.z)
    positions.setXYZ(count + 1, tip.x, tip.y, tip.z)
    colours.setXYZW(count, dye[0], dye[1], dye[2], strength)
    colours.setXYZW(count + 1, dye[0], dye[1], dye[2], strength)
    if (i) {
      indices.setXYZ(n, count - 2, count - 1, count)
      indices.setXYZ(n + 3, count, count - 1, count + 1)
      n += 6
    }
    count += 2
  }
  const buffers = [positions, colours, indices]
  function flush() {
    if (!n && !mesh.visible) return
    mesh.visible = n > 0
    geometry.setDrawRange(0, n)
    if (n) {
      for (const attr of buffers) {
        attr.clearUpdateRanges()
        attr.addUpdateRange(0, attr === indices ? n : count * attr.itemSize)
        attr.needsUpdate = true
      }
      count = n = 0
    }
  }
  return {
    pair, flush,
    dispose() {
      mesh.removeFromParent()
      geometry.dispose()
      material.dispose()
    },
  }
}

export function strikeFx({ scene, light, reduced }) {
  const { pair, flush, dispose } = brush(scene)
  const compact = !!light?.mobile
  const centre = V(), forward = V(), side = V(), radial = V(), inner = V(), outer = V()
  // Swordplay already paints the exact path of the wrist and weapon. A second,
  // tapered stroke shows the plane of the cut and follows its contact clock.
  function cut(p, pose) {
    const { yaw, action, gesture, turn, kind } = pose
    const phase = phaseOf(pose)
    const sword = pose.armed && action !== 'heel' && action !== 'kick' && action !== 'knee' && action !== 'lowkick'
    const blade = sword && bladeInk[kind]
    const strength = sword ? ease(0.19, 0.41, phase) * ease(0.8, 0.49, phase) :
      ease(0.25, 0.42, phase) * ease(0.71, 0.52, phase)
    if (!strength || (pose.diving && phase < 0.45) || light?.casterBeast?.()?.factor) return
    const rising = pose.launcher || pose.edge === 'vault' || gesture === 'upper' || action === 'knee'
    const down = pose.dive || pose.edge === 'drop' || action === 'double' || action === 'split' || gesture === 'hammer'
    const low = action === 'lowkick' || action === 'low' || pose.edge === 'wheel'
    const vertical = !turn && (rising || down)
    const jab = !turn && !vertical && (action === 'jab' || action === 'both' ||
      (action === 'punch' && gesture !== 'swing' && gesture !== 'claw') || gesture === 'left')
    const draw = blade && pose.edge === 'draw'
    const left = action === 'back' || action === 'left' || action === 'rise' || pose.edge === 'return' || draw
    const high = action === 'kick' || action === 'heel'
    const y = low ? 0.52 : high ? 1.35 : gesture === 'body' || pose.dive ? 0.87 : 1.16
    const dye = pose.charge || pose.counter ? amber : blade ||
      (kind === 'wind' || kind === 'kick' ? jade : sword || pose.assault || kind === 'palm' ? ice : amber)
    const reach = spacing(pose)
    const power = turn || pose.heavy || pose.launcher || pose.swing === 2 || pose.edgeEnd
    // On a real blade the lit edge lives on the weapon mesh. Leave just
    // one pressure filament in the air beyond it, or two on a thrust.
    const width = blade ? (jab ? .078 : power ? .15 : .098) :
      jab ? (sword ? 0.095 : 0.18) : power ? 0.32 : sword ? 0.26 : 0.19
    const steps = compact ? 14 : turn ? 32 : 22
    const head = sword ? ease(0.16, 0.7, phase) : ease(0.22, 0.61, phase)
    const tail = sword ? ease(0.36, 0.86, phase) : ease(0.33, 0.72, phase)
    const span = vertical ? 1.22 : low || sword ? 1.5 : 1.12
    const tilt = vertical ? (rising ? 1.36 : -1.36) : draw ? .075 :
      action === 'rise' || pose.edge === 'return' ? 0.6 :
      action === 'cut' || action === 'cross' ? -0.55 : low ? -0.09 : 0.16
    centre.copy(p).y += y
    forward.set(-sin(yaw), 0, -cos(yaw))
    if (jab && !sword && action !== 'both') centre.addScaledVector(radial.set(cos(yaw), 0, -sin(yaw)), (left ? -1 : 1) * 0.12)
    // Narrow second stroke peeling off the tip on a single, drawn cut.
    const echo = sword && !blade && !compact && !jab && action !== 'cross'
    const passes = action === 'cross' || jab || echo ? 2 : 1
    for (let pass = 0; pass < passes; pass++) {
      const thread = echo && pass
      const direction = (left ? 1 : -1) * (pass && !thread ? -1 : 1)
      if (turn) side.set(-cos(yaw) * turn, low ? .024 : 0.13, sin(yaw) * turn)
      else side.set(cos(yaw) * direction * cos(tilt), sin(tilt), -sin(yaw) * direction * cos(tilt))
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, t = tail + (head - tail) * u * (thread ? 0.82 : 1)
        const taper = sin(Math.PI * u) * (0.32 + u) * (thread ? 0.24 : 1)
        if (jab) {
          // A jab pushes two curved pressure lines along the forearm.
          // A thrust has straighter, narrower lines along the blade.
          outer.copy(centre).addScaledVector(forward, reach * (0.23 + (blade ? 1.1 : 1.23) * t))
          outer.addScaledVector(side, sword ? 0.19 * (1 - 0.75 * t) : 0.43 * (1 - 0.79 * t * t))
          if (blade) outer.y += direction * .099 * sin(t * Math.PI)
          if (!sword) outer.y += direction * 0.14 * taper
          inner.copy(outer).addScaledVector(side, -0.5 * width * taper).y -= width * taper
        } else {
          const a = turn ? (pose.spin || 0) * turn - TAU - (1 - u) * 3.9 * head : (2 * t - 1) * span
          radial.copy(forward).multiplyScalar(cos(a)).addScaledVector(side, sin(a))
          const r = reach + 0.1 + (power ? 0.34 : 0.12) * head + (thread ? 0.14 - 0.11 * u : 0)
          outer.copy(centre).addScaledVector(radial, r)
          inner.copy(outer).addScaledVector(radial, -width * taper)
          if (!vertical) inner.y += 0.46 * width * taper
        }
        const opacity = blade ? (power ? .78 : .58) : thread ? .61 : power ? .92 : .76
        pair(i, inner, outer, dye, strength * opacity * ease(0, 0.22, u))
      }
    }
  }

  // Fix the shape when the hit is confirmed. On a slope, sample each ray once
  // and let the front climb it. A rooftop keeps its own level above the street.
  const steps = compact ? 32 : 64, heights = new Float32Array(steps + 1)
  const origin = V(), start = V(), axis = V()
  let extent = 0, spread = 0, angle = 0, age = 1, dash = 1, distance = 0, tint = ice, force = 0
  // The same swing can reach the officers and the rank and file. Only the
  // widest wave is painted and sampled against the terrain this frame.
  let pending = null
  function wave(data) {
    if (!pending || data.radius > pending.radius ||
      (data.radius === pending.radius && data.hits > (pending.hits || 0))) pending = data
  }
  function beginWave({ at, radius, yaw, arc, hits = 1, armed }, pose) {
    origin.copy(at)
    angle = yaw
    spread = Math.acos(clamp(arc, -1, 1))
    extent = radius
    age = 0
    tint = (armed ?? pose?.armed) === false ? amber : bladeInk[pose?.kind] || ice
    force = clamp((hits - 1) / 6)
    const ground = light?.damage?.terrain
    for (let i = 0; i <= steps; i++) {
      const a = angle + spread * (2 * i / steps - 1)
      const h = ground?.(at.x - sin(a) * radius, at.z - cos(a) * radius) - at.y
      heights[i] = Math.abs(h) < 0.95 ? h : 0
    }
  }
  function front(quiet) {
    const t = quiet ? 1 : 1 - (1 - age) ** 3
    const radius = extent * (0.22 + 0.78 * t)
    const fade = (1 - age ** 2) * (quiet ? 0.32 : 0.86)
    for (let j = 0; j < (quiet || compact ? 1 : 2); j++) {
      for (let i = 0; i <= steps; i++) {
        const u = i / steps, a = angle + spread * (2 * u - 1)
        const taper = spread >= Math.PI ? 1 : ease(0, 0.09, Math.min(u, 1 - u))
        const crest = 0.5 + 0.31 * sin(5 * a + t) + 0.19 * cos(9 * a - 2 * t)
        const width = (j ? 0.14 : 0.39) * taper * (0.48 + crest) * (quiet ? 0.64 : (1 + force * 0.24) * (1 - 0.52 * age))
        radial.set(-sin(a), 0, -cos(a))
        outer.copy(origin).addScaledVector(radial, radius * (j ? 0.83 : 1))
        outer.y += 0.09 + heights[i] * t + width * (0.19 + (quiet ? 0 : force * crest * 0.18))
        inner.copy(outer).addScaledVector(radial, -width).y += width * (0.17 * crest - 0.09)
        pair(i, inner, outer, tint, fade * taper * (j ? clamp(crest * 2 - 0.75) : 1))
      }
    }
  }

  // Spread a small number of accents over the entire front. Store the
  // contact points, never a reference to a soldier who may already be gone.
  const flashes = Array.from({ length: compact ? 4 : maxFlashes }, () => ({
    point: V(), age: 1, yaw: 0, steel: false, heavy: false, tint: null, tilt: 0,
  }))
  let lit = false, next = 0
  function armyHit(data) {
    // A chain reaction catches the next rank after the initial shock.
    // Preserve the expanding front and add only sparks at the new bodies.
    if (!data.technique && data.radius > 0 && (data.heavy || data.hits >= 3)) wave(data)
    const { points } = data
    if (!points?.length || reduced()) return
    const n = Math.min(points.length, flashes.length)
    for (let i = 0; i < n; i++) {
      const p = points[Math.floor(i * points.length / n)]
      let overlaps = false
      for (const f of flashes) if (f.age < 0.42 && f.point.distanceToSquared(p) < 0.27) overlaps = true
      if (overlaps) continue
      const f = flashes[next]
      next = (next + 1) % flashes.length
      f.age = 0
      f.point.copy(p)
      f.yaw = data.yaw
      f.steel = data.armed
      f.heavy = data.heavy
      f.tint = f.steel ? bladeInk[data.move?.kind] || ice : amber
      f.tilt = data.move?.armed ? shearAngle(data.move) : i % 2 ? .58 : -.58
      lit = true
    }
  }
  function scatter(dt, quiet) {
    const rays = compact ? 4 : maxRays
    lit = false
    for (let j = 0; j < flashes.length; j++) {
      const flash = flashes[j], { heavy, steel, yaw } = flash
      flash.age = quiet ? 1 : Math.min(1, flash.age + dt * (1 + j % 3 * 0.08) / (heavy ? 0.235 : 0.18))
      const t = flash.age
      if (t >= 1) continue
      lit = true
      side.set(cos(yaw), 0, -sin(yaw))
      forward.set(-sin(yaw), 0, -cos(yaw))
      const fade = 1 - t
      const progress = 1 - fade ** 3
      centre.copy(flash.point).addScaledVector(forward, -0.16 + 0.27 * progress)
      centre.y += 0.22 * t - 0.38 * t * t
      for (let i = 0; i < rays; i++) {
        const f = 0.5 + 0.5 * sin(i * 3.9 + j * 12.7)
        const reverse = steel && i % 4 === 1
        const a = steel ? -flash.tilt + (reverse ? Math.PI : 0) + (i < 2 ? 0 : 1.85 * (f - 0.5)) : TAU * i / rays + j
        const radius = (heavy ? 0.82 : 0.56) * (0.78 + 0.36 * f) * (0.51 + progress * 0.65) * (reverse ? .62 : 1)
        const width = (steel ? 0.098 : 0.145) * fade
        radial.copy(side).multiplyScalar(cos(a)).setY(sin(a))
        for (let k = 0; k < 3; k++) {
          const edge = k === 1 ? width : 0
          const u = k === 0 ? 0.51 * progress : k === 1 ? 0.49 + progress * 0.25 : 1
          outer.copy(centre).addScaledVector(radial, radius * u)
          outer.addScaledVector(forward, (f - 0.5) * u * 0.34)
          inner.copy(outer).addScaledVector(side, -sin(a) * edge).y += cos(a) * edge
          pair(k, inner, outer, steel && i >= 2 ? amber : flash.tint, fade * (k === 1 ? 0.98 : 0.34))
        }
      }
    }
  }

  function rush({ from, to, yaw }) {
    start.copy(from)
    axis.set(-sin(yaw), 0, -cos(yaw))
    distance = Math.hypot(to.x - from.x, to.z - from.z)
    dash = 0
  }
  function streaks(hero) {
    // Follow actual travel so a wall or an interruption shortens the wake.
    const travelled = Math.min(distance, forward.subVectors(hero, start).dot(axis))
    if (travelled < 0.2 || forward.lengthSq() > 14 ** 2) return
    const fade = (1 - dash ** 2) * 0.92
    for (let j = 0; j < (compact ? 9 : 16); j++) {
      const a = j * 2.4, f = 0.5 + 0.5 * sin(j * 13.41)
      radial.set(-axis.z * cos(a), sin(a), axis.x * cos(a))
      const tip = travelled * (0.82 + f * 0.17)
      const length = Math.min(3.4, travelled) * (0.36 + 0.49 * f) * (1 - dash)
      for (let i = 0; i < 3; i++) {
        const u = i === 0 ? 0 : i === 1 ? 0.74 : 1
        outer.copy(start).addScaledVector(axis, tip - length * (1 - u))
        outer.y += 0.94 + (hero.y - start.y) * u
        outer.addScaledVector(radial, 0.37 + 0.26 * f + 0.21 * (1 - u))
        inner.copy(outer).addScaledVector(radial, i === 1 ? -0.075 - 0.08 * f : 0)
        pair(i, inner, outer, ice, fade * u)
      }
    }
  }
  function clear() {
    pending = null
    age = dash = 1
    if (lit) for (const f of flashes) f.age = 1
    lit = false
    next = 0
    flush()
  }
  function update(dt, hero, pose) {
    if (!pose && !pending && age === 1 && dash === 1 && !lit) return flush()
    const quiet = reduced()
    if (pending) {
      beginWave(pending, pose)
      pending = null
    }
    if (pose && !quiet) cut(hero, pose)
    if (age < 1) {
      age = Math.min(1, age + dt / 0.31)
      if (age < 1) front(quiet)
    }
    if (dash < 1) {
      dash = Math.min(1, dash + dt / 0.27)
      if (dash < 1 && !quiet) streaks(hero)
    }
    if (lit) scatter(dt, quiet)
    flush()
  }
  return { wave, rush, armyHit, update, clear, dispose }
}
