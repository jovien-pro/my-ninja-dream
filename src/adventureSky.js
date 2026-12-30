import * as T from 'three'

// A circle locks on the ground, then a bolt strikes its centre. It does not
// follow the player after the warning. A jump, an evade or a guard all work.
export function storm({ scene, sim, duel, burst, bell }, protectedByNet = false) {
  const root = new T.Group()
  scene.add(root)
  const hot = new T.MeshBasicMaterial({ color: new T.Color(3.2, 0.18, 0.035), side: T.DoubleSide })
  const blue = new T.MeshBasicMaterial({ color: new T.Color(1.5, 3.2, 5), side: T.DoubleSide })
  const shadow = new T.MeshBasicMaterial({ color: 0xff2411, transparent: true, opacity: 0.13, depthWrite: false })
  function add(shape, color) {
    const mesh = new T.Mesh(shape, color)
    root.add(mesh)
    return mesh
  }
  const radius = 3.1
  const rim = add(new T.RingGeometry(radius - 0.1, radius, 56), hot)
  const wave = add(new T.RingGeometry(radius - 0.06, radius, 56), blue)
  const disk = add(new T.CircleGeometry(radius, 56), shadow)
  rim.rotation.x = wave.rotation.x = disk.rotation.x = -Math.PI / 2
  const points = [new T.Vector3()]
  for (let i = 1; i < 24; i++) points.push(new T.Vector3(Math.sin(5.1 * i) * 0.53, i * 0.74, Math.sin(2.4 * i) * 0.32))
  const bolt = add(new T.TubeGeometry(new T.CatmullRomCurve3(points), 44, 0.105, 5), blue)
  let delay = 0, age = 0, struck = false
  root.visible = false
  function update(dt) {
    if (!duel.active) return
    if (!root.visible) {
      delay -= dt
      if (delay > 0) return
      const { x, z } = sim.p
      root.position.set(x, sim.floor(x,z) + 0.12, z)
      root.visible = true
      bolt.visible = false
      age = 0
      bell(165)
    }
    age += dt
    const t = Math.min(1, age / 1.65)
    wave.scale.setScalar(t)
    shadow.opacity = 0.1 + t * 0.18
    if (t === 1 && !bolt.visible) {
      bolt.visible = true
      burst(root.position)
      bell(83)
      const d = sim.p.distanceTo(root.position)
      if (d < radius && !sim.evading) {
        struck = true
        duel.hazard(protectedByNet ? 12 : 25)
      }
    }
    if (age >= 1.92) {
      root.visible = false
      delay = 1.6
    }
  }
  return { update, get struck() { return struck }, clear() {
    root.removeFromParent()
    for (const mesh of root.children) mesh.geometry.dispose()
    for (const material of [hot, blue, shadow]) material.dispose()
  } }
}

// A short flight of lanterns over the village for the inauguration. Keep
// everything in a single instanced mesh, released on leaving the portrait.
export function lanterns(scene, p) {
  const count = 88
  const geometry = new T.CylinderGeometry(0.19, 0.14, 0.45, 7)
  const mat = new T.MeshBasicMaterial({ color: 0xffffff })
  const lights = new T.InstancedMesh(geometry, mat, count)
  lights.frustumCulled = false
  lights.position.copy(p)
  scene.add(lights)
  const dummy = new T.Object3D()
  let age = 0
  const rows = Array.from({length: count}, (_, i) => {
    const z = 7 + (i*27.3 % 62)
    const x = ((i*323 % 139) / 139 - 0.5) * 2.2 * z
    const y = -1.7 - (i * 3.73 % 8) - z * 0.24
    lights.setColorAt(i, i % 4 === 1 ? new T.Color(4, 0.32, 0.09) : new T.Color(3, 1.77, 0.34))
    return { x, y, z }
  })
  return {
    update(dt) {
      age += dt
      rows.forEach(({x,y,z}, i) => {
        dummy.position.set(x + Math.sin(age * 0.74 + i), y + age * (1.7 + i % 5 * 0.29), z)
        dummy.rotation.set(0.17 * Math.cos(i + age), i + age, 0.12 * Math.sin(i - age))
        dummy.scale.setScalar(1 + 0.07 * Math.cos(age * 5 + i) + z * 0.019)
        dummy.updateMatrix()
        lights.setMatrixAt(i, dummy.matrix)
      })
      lights.instanceMatrix.needsUpdate = true
      return age
    },
    clear() {
      lights.removeFromParent()
      lights.dispose()
      geometry.dispose()
      mat.dispose()
    },
  }
}
