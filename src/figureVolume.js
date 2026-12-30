import { clamp, CLOTH } from './geo.js'

// At rest the cut, the trim and the equipment are already aligned. Sweep
// them together over the larger planes of the body before binding the joints.
// Height from the pivot, half-span, changes in width and depth, then a small
// outward and front/back offset. Distances are in metres.
const volumes = {
  arm: [
    [0.026, 0.121, 0.112, 0.125, 0.004, 0.002], // shoulder cap
    [0.153, 0.113, 0.055, 0.123, 0, -0.003],  // upper arm
    [0.222, 0.065, -0.044, -0.025, 0, 0],
  ],
  forearm: [
    [0.092, 0.091, 0.113, 0.123, 0.002, 0.001],
    [0.194, 0.056, -0.052, -0.039, 0, 0],
  ],
  leg: [
    [0.22, 0.13, 0.064, 0.108, 0.002, -0.003], // front of thigh
    [0.316, 0.083, -0.047, -0.046, 0, 0],
    [0.364, 0.05, 0.021, 0.047, 0, -0.002],
  ],
  shin: [
    [0.135, 0.132, 0.103, 0.146, 0.002, 0.004], // high calf
    [0.281, 0.085, -0.064, -0.056, 0, 0],
  ],
  jacket: [
    [0.174, 0.105, -0.054, -0.048, 0, 0],
    [0.39, 0.187, 0.047, 0.129, 0, -0.002],
    [0.471, 0.088, 0.031, 0.029, 0, 0.002],
  ],
}

function mound(t) {
  const x = Math.max(0, 1 - t * t)
  return x * x
}

export function shapeLayers(b, first, part, side = 0) {
  const { p, n, c } = b
  const profile = volumes[part]
  const jacket = part === 'jacket'
  const direction = jacket ? 1 : -1
  const thigh = part === 'leg'
  const upper = part === 'arm'
  const knee = thigh || part === 'shin'
  for (let i = first, k = first / 3 * 4; i < p.length; i += 3, k += 4) {
    const x = p[i], h = direction * p[i + 1], z = p[i + 2]
    let w = 1, d = 1, dx = 0, dz = 0, sx = 0, sz = 0
    // Compact support gives exactly zero offset AND slope at the common
    // rows of elbow, knee and wrist. Their original blend weights survive.
    for (let j = 0; j < profile.length; j++) {
      const row = profile[j]
      const t = (h - row[0]) / row[1]
      if (Math.abs(t) >= 1) continue
      const u = 1 - t * t, q = u * u
      const derivative = -4 * t * u * direction / row[1]
      w += row[2] * q
      d += row[3] * q
      dx += side * row[4] * q
      dz += row[5] * q
      sx += derivative * (x * row[2] + side * row[4])
      sz += derivative * (z * row[3] + row[5])
    }
    p[i] = x * w + dx
    p[i + 2] = z * d + dz
    // Inverse transpose of the sweep, so a change of slope also redirects
    // the light. The engine can still reuse the normals on every pose.
    const nx = n[i] / w, nz = n[i + 2] / d, ny = n[i + 1] - nx * sx - nz * sz
    const l = 1 / (Math.sqrt(nx * nx + ny * ny + nz * nz) || 1)
    n[i] = nx * l
    n[i + 1] = ny * l
    n[i + 2] = nz * l
    if (!c || (c[k + 3] !== CLOTH && c[k + 3] !== 23 && c[k + 3] !== 22)) continue
    // Broad occlusion stays readable when an arm is only a few pixels wide.
    // Avoid painting a fixed sun direction into the limbs as they turn.
    let shade
    if (jacket) {
      const side = clamp(Math.abs(x) / 0.18)
      const shoulder = mound((h - 0.406) / 0.164)
      const blade = mound((side - 0.51) / 0.46)
      const spine = mound(x / 0.057) * clamp(z / 0.085)
      const collar = mound((h - 0.48 - side * 0.064) / 0.064)
      shade = 1 + shoulder * (0.117 * blade - 0.145 * spine - 0.15 * side ** 3)
        - 0.224 * collar - 0.169 * mound((h - 0.175 - 0.19 * x) / 0.059)
        - 0.19 * mound((h - 0.055) / 0.076)
    } else {
      const inside = clamp(0.39 - side * x / (knee ? 0.095 : 0.074))
      const inner = knee ? (thigh ? 0.29 : 0.13) : (upper ? 0.26 : 0.13)
      const joint = thigh ? 0.424 - h : upper ? 0.302 - h : h
      const crease = mound((joint - 0.04 - side * 0.32 * x) / (knee ? 0.066 : 0.054))
      const recess = clamp(0.5 + (knee ? z : -z) * 7)
      const top = thigh ? mound((h - 0.028) / 0.136) : upper ? mound((h - 0.114 - 0.6 * x * side) / 0.057) : 0
      shade = 1.02 + 0.66 * (w - 1) - inner * inside ** 2 - 0.22 * crease * recess - 0.168 * top
    }
    if (c[k + 3] === 22) shade = 1 + 0.52 * (shade - 1)
    for (let channel = k; channel < k + 3; channel++)
      c[channel] = Math.min(255, Math.round(c[channel] * shade))
  }
}
