import { Matrix4, Quaternion } from 'three'

// Adjacent shells share their final row, right at the joint. Turn each
// cross-section towards the other bone by up to half its relative rotation.
// Working in bone space also lets residents use the same deformation before
// the whole character is packed into one world-space buffer.
export function bendRings(rings, rig, positions, normals) {
  const q = new Quaternion(), rotation = new Matrix4()
  // The hand is modelled along +Y, whereas both forearm and shin use -Y.
  const reverse = new Quaternion(0, 0, 1, 0),
    relative = new Quaternion()
  const strips = rings.map(({ first, end, side, knee, hip, wrist, lower, weight }) => {
    const limb = rig.sides[side > 0 ? 1 : 0]
    const joint = hip ? limb.leg : wrist ? limb.wrist : knee ? limb.shin : limb.forearm
    return {
      first,
      end,
      wrist,
      lower,
      weight,
      joint,
      rest: positions.slice(first, end),
      shading: normals.slice(first, end),
    }
  })
  return () => {
    for (const { first, end, wrist, lower, weight, joint, rest, shading } of strips) {
      const pivot = lower ? 0 : joint.position.y
      relative.copy(joint.quaternion)
      if (wrist) relative.multiply(reverse)
      q.identity().slerp(relative, weight)
      if (lower) {
        q.invert()
        if (wrist) q.premultiply(reverse).multiply(reverse)
      }
      // Every vertex and normal in this ring has the same rotation.
      const m = rotation.makeRotationFromQuaternion(q).elements
      for (let i = first, j = 0; i < end; i += 3, j += 3) {
        const x = rest[j], y = rest[j + 1] - pivot, z = rest[j + 2]
        positions[i] = m[0] * x + m[4] * y + m[8] * z
        positions[i + 1] = m[1] * x + m[5] * y + m[9] * z + pivot
        positions[i + 2] = m[2] * x + m[6] * y + m[10] * z
        const a = shading[j], b = shading[j + 1], c = shading[j + 2]
        normals[i] = m[0] * a + m[4] * b + m[8] * c
        normals[i + 1] = m[1] * a + m[5] * b + m[9] * c
        normals[i + 2] = m[2] * a + m[6] * b + m[10] * c
      }
    }
  }
}
