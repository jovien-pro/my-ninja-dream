import { BufferAttribute, BufferGeometry, Mesh, ShaderMaterial, DoubleSide, AdditiveBlending } from 'three'
import { V, cos, sin, clamp, TAU } from './geo.js'

// Batch the fading ripples and the sparks at each wall step. Keep the small
// gold circle over a reachable branch readable through the leaf cards.
export function ninjaWake(scene, fx, reduced) {
  const count = 14, facets = 32
  const waves = Array.from({ length: count }, () => ({ point: V(), age: 2 }))
  const geometry = new BufferGeometry()
  const position = new BufferAttribute(new Float32Array((2 * count + 1) * facets * 18), 3)
  const tint = new BufferAttribute(new Float32Array(position.array.length), 3)
  geometry.setAttribute('position', position)
  geometry.setAttribute('tint', tint)
  const material = new ShaderMaterial({
    transparent: true, depthWrite: false, side: DoubleSide, blending: AdditiveBlending, premultipliedAlpha: true,
    vertexShader: `attribute vec3 tint; varying vec3 ink;
      void main(){ ink=tint; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
    fragmentShader: `varying vec3 ink; void main(){ gl_FragColor=vec4(ink,0.); }`,
  })
  const marker = material.clone()
  marker.depthTest = false
  marker.forceSinglePass = material.forceSinglePass = true
  const mesh = new Mesh(geometry, [material, marker])
  mesh.frustumCulled = mesh.visible = false
  mesh.renderOrder = 11
  mesh.name = 'Appuis'
  scene.add(mesh)
  let current = 0, drawn = 0, climb = 0, surface = false
  function mark(point, angle, wall, size) {
    const wave = waves[current++ % count]
    wave.point.copy(point)
    Object.assign(wave, { angle, wall, size, age: 0 })
  }
  function ring(point, angle, wall, radius, width, fade, target = false) {
    const c = cos(angle), s = sin(angle)
    let n = 0
    for (let i = 0; i < facets; i++) {
      if (target && i % 8 === 0) continue
      for (const j of corners) {
        const a = TAU * (i + (j >> 1)) / facets
        const reach = radius + width * (j & 1) * (.8 + .2 * sin(7 * a))
        const x = reach * cos(a), z = reach * sin(a)
        position.setXYZ(drawn + n, point.x + c * x + (wall ? 0 : s * z),
          point.y + (wall ? z : .048), point.z - s * x + (wall ? 0 : c * z))
        const k = fade * (.69 + .31 * sin(3 * a + radius * 2))
        if (target) tint.setXYZ(drawn + n, 1.12 * k, .84 * k, .31 * k)
        else tint.setXYZ(drawn + n, .24 * k, .68 * k, .95 * k)
        n++
      }
    }
    drawn += n
  }
  const corners = [0, 1, 2, 1, 3, 2]
  return (dt, time, p, state, ankle, active) => {
    if (!active) {
      mesh.visible = surface = false
      climb = 0
      for (const wave of waves) wave.age = 2
      return
    }
    drawn = 0
    if (state.water) {
      if (!surface || ankle) {
        const at = ankle || p.clone()
        at.y = p.y
        mark(at, state.facing, false, surface ? .83 : 1.26)
        if (!reduced) fx.burst(at, 1, surface ? 4 : 11, 1.7)
      }
    }
    surface = state.water
    if (state.climb && !state.ledge && state.verticalSpeed > 1) {
      climb -= dt
      if (climb <= 0) {
        const angle = state.facing, side = current % 2 ? .14 : -.14
        const pt = V(p.x + side * cos(angle) - .21 * sin(angle), p.y + .31,
          p.z - side * sin(angle) - .21 * cos(angle))
        mark(pt, angle, true, .39)
        if (!reduced) fx.burst(pt, 1, 4, 1.11)
        climb = .17
      }
    } else climb = 0
    for (const w of waves) {
      w.age += dt
      const u = w.age / (w.wall ? .32 : .63)
      if (u >= 1) continue
      const r = (.13 + u * (1.55 - u * .64)) * w.size
      const k = (1 - u) * (reduced ? .43 : .9)
      ring(w.point, w.angle, w.wall, r, .049 * (1 - u) + .008, k)
      if (!w.wall) ring(w.point, w.angle, false, .65 * r, .026 * (1 - u), .6 * k)
    }
    geometry.clearGroups()
    if (drawn) geometry.addGroup(0, drawn, 0)
    if (state.branch) {
      const start = drawn
      const fade = clamp((p.distanceTo(state.branch) - .55) / 1.25)
      ring(state.branch, reduced ? 0 : time, false, .34, .043, .88 * fade, true)
      geometry.addGroup(start, drawn - start, 1)
    }
    mesh.visible = drawn > 0
    if (!drawn) return
    geometry.setDrawRange(0, drawn)
    position.needsUpdate = tint.needsUpdate = true
  }
}
