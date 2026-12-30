import * as T from 'three'
import { PI, sin, cos, clamp } from './geo.js'

// One fan of articulated flame ribbons per active transformation, facing
// backward in the host's local frame. Both sides of a duel can use it at once.
function flare(scene, bond, back) {
  const root = new T.Group()
  root.scale.setScalar(back ? 1.5 : 2.52)
  root.name = 'Sceau · ' + bond.name
  scene.add(root)
  const tint = new T.Color(bond.color)
  const n = bond.tails
  const length = 23
  const geometry = new T.BufferGeometry()
  const positions = new T.BufferAttribute(new Float32Array(n * length * 3 * 3), 3).setUsage(
    T.DynamicDrawUsage,
  )
  const colors = [],
    index = []
  const gold = tint.clone().lerp(new T.Color(0xfff0cc), 0.74)
  for (let j = 0; j < n; j++)
    for (let i = 0; i < length; i++) {
      for (let a = 0; a < 3; a++) colors.push(...(a === 1 ? gold : tint).toArray(), a === 1 ? 0.96 : 0)
      if (i === length - 1) continue
      const x = (j * length + i) * 3
      for (let a = x; a < x + 2; a++) index.push(a, a + 1, a + 3, a + 1, a + 4, a + 3)
    }
  geometry.setAttribute('position', positions)
  geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 4))
  geometry.setIndex(index)
  const material = new T.MeshBasicMaterial({
    transparent: true,
    vertexColors: true,
    side: T.DoubleSide,
    depthWrite: false,
    blending: T.AdditiveBlending,
  })
  const fan = new T.Mesh(geometry, material)
  fan.frustumCulled = false
  root.add(fan)
  const rings = []
  for (const [width, tilt] of [
    [0.06, 0],
    [0.012, 0],
    [0.024, 0.24],
  ]) {
    const ring = new T.Mesh(
      new T.RingGeometry(1 - width, 1, 80),
      new T.MeshBasicMaterial({
        color: tint,
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
      }),
    )
    ring.rotation.x = PI * 0.5 + tilt
    root.add(ring)
    rings.push(ring)
  }
  const shards = new T.InstancedMesh(
    new T.OctahedronGeometry(1),
    new T.MeshBasicMaterial({
      color: tint,
      transparent: true,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
    68,
  )
  shards.frustumCulled = false
  const chip = new T.Object3D()
  root.add(shards)
  const pulse = new T.Mesh(
    new T.SphereGeometry(1, 32, 24),
    new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
      uniforms: { tone: { value: tint }, fade: { value: 1 } },
      vertexShader: `varying vec3 N; varying vec3 eye;void main(){ vec4 v=modelViewMatrix*vec4(position,1.);eye=-v.xyz;N=normalMatrix*normal;gl_Position=projectionMatrix*v;}`,
      fragmentShader: `varying vec3 N;varying vec3 eye;uniform vec3 tone;uniform float fade;
   void main(){float rim=pow(1.-clamp(dot(normalize(N),normalize(eye)),0.,1.),2.);
   gl_FragColor=vec4(mix(tone,vec3(1.),rim*.44),fade*(.085+rim*.88));}`,
    }),
  )
  root.add(pulse)
  let age = 0
  function update(dt, point, yaw) {
    age += dt
    const t = clamp(age / (back ? 0.69 : 1.04)),
      out = 1 - t,
      ease = 1 - out ** 3
    root.position.copy(point)
    root.rotation.y = yaw
    const size = back ? 0.84 : 1.12
    const phase = back ? out : t
    const sweep = back ? out ** 1.5 : ease
    pulse.position.y = 1 + 0.22 * sweep
    pulse.scale.set(1 + 0.99 * sweep, 1.2 + 1.31 * sweep, 1.1 + 1.23 * sweep).multiplyScalar(size)
    pulse.material.uniforms.fade.value = out ** 2
    for (let j = 0; j < n; j++) {
      const a = n === 1 ? 0 : (j / (n - 1) - 0.5) * 3.63
      const base = 2.22 + 0.42 * cos(a * 3.1)
      for (let i = 0; i < length; i++) {
        const u = i / (length - 1),
          q = u * sweep,
          arc = a + 0.44 * sin(5 * q + phase * 6 + j * 0.76) * q
        const r = size * (0.32 + q * base)
        const x = r * sin(arc),
          y = 0.58 + q * (2.03 + 0.76 * cos(a * 1.76) + 0.42 * sin(q * PI * 2 + phase * 5 + j * 0.65)),
          z = r * cos(arc) + 0.1
        const w = size * (0.19 + 0.23 * sin(PI * u)) * (1 - u ** 4) * (0.8 + 0.24 * sin(j + q * 9 + t * 8))
        const k = (j * length + i) * 3
        positions.setXYZ(k, x + w * cos(arc), y - w * 0.72, z - w * sin(arc))
        positions.setXYZ(k + 1, x, y, z)
        positions.setXYZ(k + 2, x - w * cos(arc), y + w * 0.72, z + w * sin(arc))
      }
    }
    positions.needsUpdate = true
    material.opacity = clamp(out * 1.6)
    for (const [i, ring] of rings.entries()) {
      ring.scale.setScalar((0.35 + sweep * (2.72 + i * 0.26)) * size)
      ring.position.y = 0.045 + i * 0.055 + (i === 2 ? phase * 0.96 : 0)
      ring.material.opacity = out * out
    }
    for (let i = 0; i < shards.count; i++) {
      const a = i * 2.39 + phase * (i % 2 ? 0.83 : -0.69),
        r = (0.44 + sweep * (1.46 + 0.76 * sin(i * 5.2))) * size
      const w = 0.021 + 0.012 * cos(i * 71)
      chip.position.set(
        r * cos(a),
        0.2 + phase * (2.6 + 1.53 * sin(i * 1.45)) + (0.51 * (i % 5)) / 5,
        r * sin(a),
      )
      chip.rotation.set(sin(a) * 0.56, a * 0.4, -cos(a) * 0.56)
      chip.scale.set(w, 0.068 + 0.083 * ease, w)
      chip.updateMatrix()
      shards.setMatrixAt(i, chip.matrix)
    }
    shards.instanceMatrix.needsUpdate = true
    shards.material.opacity = clamp(out * 2)
    return t < 1
  }
  function dispose() {
    root.removeFromParent()
    for (const mesh of root.children) {
      mesh.geometry.dispose()
      mesh.material.dispose()
    }
    shards.dispose()
  }
  return { update, dispose }
}
export function sealFx(scene, audio) {
  let effect
  function clear() {
    effect?.dispose()
    effect = null
  }
  return {
    clear,
    release(bond, point, yaw, back = false) {
      clear()
      effect = flare(scene, bond, back)
      effect.update(0, point, yaw)
      audio.unseal?.(bond.tails, back)
    },
    update(dt, point, yaw) {
      if (effect && !effect.update(dt, point, yaw)) clear()
    },
  }
}
