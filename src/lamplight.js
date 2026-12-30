import { Matrix4, Vector3 } from 'three'
import { LIGHT } from './geo.js'

// Cluster emissive vertices in the template's local space. This way the
// warm light lands underneath the actual window or lantern when a
// neighbourhood is mirrored, rotated or moved to another floating origin.
const sources = new WeakMap()
function emitters(geometry) {
  if (sources.has(geometry)) return sources.get(geometry)
  const { pigment, position } = geometry.attributes
  const cells = new Map()
  if (pigment)
    for (let i = 0; i < position.count; i++) {
      if (pigment.array[i * 4 + 3] !== LIGHT) continue
      const x = position.getX(i),
        y = position.getY(i),
        z = position.getZ(i)
      const key = Math.round(x / 2.5) * 1048576 + Math.round(y / 2.65) * 1024 + Math.round(z / 2.5)
      let e = cells.get(key)
      if (!e) {
        e = { p: new Vector3(), n: 0 }
        cells.set(key, e)
      }
      e.p.x += x
      e.p.y += y
      e.p.z += z
      e.n++
    }
  const pts = Array.from(cells.values()).map((e) => e.p.multiplyScalar(1 / e.n))
  sources.set(geometry, pts)
  return pts
}
const square = (x, z) => Math.floor(x / 24) * 10000 + Math.floor(z / 24)
export function lamplight(light) {
  const u = light.u
  let bins = new Map(),
    oldX = Infinity,
    oldZ = Infinity,
    oldY = Infinity,
    revision = -1,
    active = false
  const p = new Vector3(),
    instance = new Matrix4()
  function put(x, y, z, w = 1) {
    const id = square(x, z)
    if (!bins.has(id)) bins.set(id, [])
    bins.get(id).push({ x, y, z, w })
  }
  function collect(root, terrain) {
    root.updateWorldMatrix(true, true)
    root.traverseVisible((obj) => {
      if (!obj.isMesh || obj.name === 'Relief' || obj.name.startsWith('Lisière')) return
      const points = emitters(obj.geometry)
      if (!points.length) return
      if (obj.isInstancedMesh) {
        for (let i = 0; i < obj.count; i++) {
          obj.getMatrixAt(i, instance)
          for (const pos of points) {
            p.copy(pos).applyMatrix4(instance).applyMatrix4(obj.matrixWorld)
            put(p.x, p.y, p.z, terrain ? 2.36 : 1.04)
          }
        }
      } else
        for (const pos of points) {
          p.copy(pos).applyMatrix4(obj.matrixWorld)
          put(p.x, p.y, p.z, 1.14)
        }
    })
  }
  return function illuminate(x, y, z, reindex, far, land, boroughs, markers, leaf) {
    if (reindex) {
      bins = new Map()
      if (!leaf) collect(far, false)
      collect(land.root, true)
      collect(boroughs.root, false)
      for (const m of markers) {
        const { x, y, z, a, k, ky } = m
        if (m.kind === 'market') {
          const u = (m.num % 2 ? 1 : -1) * 1.61 * k,
            w = 1.568 * k
          put(
            x + Math.cos(a) * u + Math.sin(a) * w,
            y + 2.248 * ky,
            z - Math.sin(a) * u + Math.cos(a) * w,
            1.22,
          )
        } else if (m.kind === 'flags' && m.num !== 1) put(x, y + 4.2, z, 3.8)
      }
      active = bins.size > 0
    }
    if (
      !reindex &&
      revision === light.damage?.version &&
      (!active || Math.abs(x - oldX) + Math.abs(y - oldY) + Math.abs(z - oldZ) < 3.15)
    )
      return
    revision = light.damage?.version
    oldX = x
    oldY = y
    oldZ = z
    const pool = []
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++) {
        const group = bins.get(square(x + i * 24, z + j * 24))
        if (group)
          for (const e of group) {
            e.dist = (x - e.x) ** 2 + (z - e.z) ** 2 + 0.68 * (y + 1 - e.y) ** 2
            if (e.dist < 26 ** 2) pool.push(e)
          }
      }
    pool.sort((a, b) => a.dist - b.dist)
    let n = 0
    const lamps = u.bazaar.value
    for (const e of pool) {
      if (n === lamps.length) break
      if (light.damage?.excised(e.x, e.y, e.z, 4)) continue
      let close = false
      for (let j = 0; j < n; j++) {
        const a = lamps[j]
        if ((e.x - a.x) ** 2 + (e.y - a.y) ** 2 + (e.z - a.z) ** 2 < 2.61) {
          close = true
          break
        }
      }
      if (!close) lamps[n++].set(e.x, e.y, e.z, e.w * Math.min(1, (26 - Math.sqrt(e.dist)) * 0.142))
    }
    u.lampCount.value = n
  }
}
