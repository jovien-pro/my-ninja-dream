import { DynamicDrawUsage, Quaternion, Euler } from 'three'
import { V, clamp } from './geo.js'

const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// Kamatari's two forelimbs share the waistcoat mesh. Rotate around the
// sleeve opening and elbow, interpolating only the short band at each
// joint. The hand, shaft and blade follow the very same wrist endpoint.
export function sickleGrip(mesh, hand, rightStart, leftStart) {
  const { position, normal } = mesh.geometry.attributes
  position.setUsage(DynamicDrawUsage)
  normal.setUsage(DynamicDrawUsage)
  const rest = position.array.slice(rightStart)
  const normals = normal.array.slice(rightStart)
  const origin = hand.position.clone()
  const v = V(),
    u = V(),
    a = V(),
    b = V(),
    c = V()
  const q = new Quaternion(),
    fore = new Quaternion(),
    e = new Euler()
  function bind(side, first, end) {
    const right = side > 0
    const shoulder = V(side * 0.202, 0.708, -0.033)
    const elbow = right ? V(0.227, 0.62, -0.078) : V(-0.246, 0.615, -0.043)
    const weights = new Float32Array((end - first) / 3)
    const arms = new Float32Array(weights.length)
    for (let j = first, i = 0; j < end; j += 3, i++) {
      const p = v.fromArray(rest, j)
      weights[i] = right ? smooth((-0.024 - p.z) / 0.131) : smooth((0.68 - p.y) / 0.138)
      arms[i] = smooth(p.distanceTo(shoulder) / 0.067)
    }
    return (upperX, upperY, upperZ, lowerX) => {
      q.setFromEuler(e.set(upperX, upperY, upperZ, 'YXZ'))
      fore.setFromEuler(e.set(lowerX, 0, 0))
      a.subVectors(elbow, shoulder).applyQuaternion(q).add(shoulder)
      if (right) hand.position.subVectors(origin, elbow).applyQuaternion(fore).applyQuaternion(q).add(a)
      for (let j = first, i = 0; j < end; j += 3, i++) {
        const w = weights[i],
          follow = arms[i]
        v.fromArray(rest, j)
        u.subVectors(v, elbow)
        b.copy(u).applyQuaternion(fore)
        u.lerp(b, w).applyQuaternion(q).add(a)
        v.lerp(u, follow).toArray(position.array, j + rightStart)
        v.fromArray(normals, j)
        u.copy(v).applyQuaternion(fore)
        c.copy(v).lerp(u, w).applyQuaternion(q)
        v.lerp(c, follow)
          .normalize()
          .toArray(normal.array, j + rightStart)
      }
    }
  }
  const right = bind(1, 0, leftStart - rightStart)
  const left = bind(-1, leftStart - rightStart, rest.length)
  return (m) => {
    const { attack: a, walk, roll, tuck, bank, guard } = m
    // Leave the blade outboard while sprinting. The free paw swings in
    // opposition then reaches forward to arrest the rotation of the cut.
    right(
      -0.15 * walk + 0.172 * roll + 0.29 * tuck + 0.143 * guard + 0.39 * a.strike - 0.43 * a.wind,
      -0.28 * walk - 0.37 * a.wind + 0.15 * a.strike,
      0.13 * walk - 0.11 * bank - 0.13 * a.snap,
      -0.24 * roll + 0.19 * tuck - 0.16 * a.strike,
    )
    left(
      -0.64 * roll + 0.37 * walk + 0.88 * tuck + 0.45 * guard - 0.39 * a.snap + 1.01 * a.free,
      0.22 * walk + 0.5 * tuck + 0.28 * a.snap,
      -0.31 * walk - 0.13 * bank - 0.58 * tuck - 0.32 * a.snap,
      0.177 * walk + 0.31 * roll + 0.54 * tuck + 0.39 * guard + 0.27 * a.snap + 0.43 * a.free,
    )
    position.needsUpdate = normal.needsUpdate = true
  }
}
