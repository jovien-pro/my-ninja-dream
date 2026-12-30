import { BufferAttribute, Vector3 } from 'three'

// All levels share the original vertices. In particular animation updates
// one set of positions even when a limb casts a cheaper shadow.
function simplified(g, remap) {
  const full = g.index.array, out = new full.constructor(full.length)
  let n = 0
  for (let i = 0; i < full.length; i += 3) {
    const a = remap[full[i]], b = remap[full[i + 1]], c = remap[full[i + 2]]
    if (a === b || b === c || a === c) continue
    out[n++] = a
    out[n++] = b
    out[n++] = c
  }
  return n > 0 && n < full.length * 0.79 ? out.subarray(0, n) : null
}

// Group points in the same cell in rest space. Keep different materials
// apart in the colour pass, especially the ink, eyes and skin of a face.
// Open addressing avoids creating a Map entry or string for every vertex.
function clustered(g, step, start = 0, paint = true) {
  const p = g.attributes.position.array
  const ink = paint && g.attributes.pigment?.array
  const count = p.length / 3
  const remap = new Uint32Array(count)
  let size = 8
  while (size < (count - start) * 2) size *= 2
  const table = new Uint32Array(size), keys = new Float64Array(size)
  for (let i = start; i < count; i++) {
    const j = 3 * i
    const x = Math.round(p[j] / step), y = Math.round(p[j + 1] / step), z = Math.round(p[j + 2] / step)
    const type = ink ? ink[4 * i + 3] : 0
    const key = ((x * 16384 + y) * 16384 + z) * 256 + type
    let h = (Math.imul(x, 73856093) ^ Math.imul(y, 19349663) ^ Math.imul(z, 83492791) ^ type) & (size - 1)
    while (table[h] && keys[h] !== key) h = (h + 1) & (size - 1)
    if (!table[h]) {
      keys[h] = key
      table[h] = i + 1
    }
    remap[i] = table[h] - 1
  }
  return remap
}

// Leave the complete surface in place between passes for physics and aiming.
function installLevels(mesh, distant, shadow, choose) {
  if (!distant && !shadow) return
  const g = mesh.geometry, full = g.index.array
  const end = full.length + (distant?.length ?? 0)
  const indices = new full.constructor(end + (shadow?.length ?? 0))
  indices.set(full)
  if (distant) indices.set(distant, full.length)
  if (shadow) indices.set(shadow, end)
  g.setIndex(new BufferAttribute(indices, 1))
  g.setDrawRange(0, full.length)
  mesh.onBeforeRender = (_, scene, camera) => {
    if (shadow && camera.userData.actorShadow) g.setDrawRange(end, shadow.length)
    else if (distant && choose(camera)) g.setDrawRange(full.length, distant.length)
  }
  mesh.onAfterRender = () => g.setDrawRange(0, full.length)
}

// Collapse only interior vertices so adjoining cliff sections fit together.
// The sculpted hair and stone ledges behind the grid can be coarsened too.
export function distantGrid(mesh, columns, rows, distance) {
  const g = mesh.geometry
  const remap = clustered(g, 0.48, columns * rows)
  const snap = (n) => 1 + 3 * Math.floor((n - 1) / 3)
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < columns; x++) {
      const i = y * columns + x
      remap[i] = x && y && x < columns - 1 && y < rows - 1 ? snap(y) * columns + snap(x) : i
    }
  }
  const center = new Vector3()
  g.computeBoundingSphere()
  installLevels(mesh, simplified(g, remap), null, (camera) => {
    if (!camera.isPerspectiveCamera) return camera.right > 100
    center.copy(g.boundingSphere.center).applyMatrix4(mesh.matrixWorld)
    return camera.position.distanceToSquared(center) > distance ** 2
  })
}

export function compactShadow(mesh, skull) {
  if (!mesh.isMesh || !mesh.material?.userData?.compactShadows) return
  const g = mesh.geometry
  if (!g.index || g.index.count < 6000 || g.drawRange.count !== Infinity || g.groups.length) return
  // About half of a texel on the 26 m wide actor shadow.
  const small = mesh.material.userData.compactActors
  const shadow = simplified(g, clustered(g, small ? 0.021 : 0.009, 0, false))
  // Keep the eyes, headband and expression intact, even in a wide shot.
  let bone = mesh
  while (bone && bone !== skull) bone = bone.parent
  const distant = small && !bone && simplified(g, clustered(g, 0.008))
  const center = new Vector3()
  installLevels(mesh, distant, shadow, (camera) => {
    if (!camera.isPerspectiveCamera || !camera.userData.actorDetail) return false
    const limit = camera.userData.actorDetail * mesh.matrixWorld.getMaxScaleOnAxis()
    center.setFromMatrixPosition(mesh.matrixWorld)
    return camera.position.distanceToSquared(center) > limit * limit
  })
}
