import { V, group, array, sin, cos, TAU, clamp } from './geo.js'

const pearl = 0xfffaff,
  night = 0x100b1b
// Supplemental motifs use the same material and geometry pools as techniqueFX.
// Never allocate geometry in an animation callback.
function bubble(part, parent, radius, color) {
  const globe = group(parent)
  globe.scale.setScalar(radius)
  part(globe, 'round', color, 1, 1, 1, 0.144)
  for (const s of [-1, 1]) {
    const rim = part(globe, 'hoop', s === 1 ? 0xff7cda : 0x74ffec, 0.98, 0.98, 0.98, 0.54, true)
    rim.rotation.x = 0.21 * s
    rim.rotation.y = -0.17 * s
  }
  part(globe, 'round', pearl, 0.108, 0.222, 0.09, 0.89, true).position.set(-0.61, 0.473, 0.619)
  part(globe, 'round', pearl, 0.061, 0.061, 0.068, 0.92, true).position.set(-0.402, 0.73, 0.542)
  return globe
}
export function shotMotif(part, parent, a) {
  if (a.soap) {
    const globe = bubble(part, parent, a.size * 1.94, a.color)
    const beads = array(3, (i) => bubble(part, parent, (0.45 - 0.092 * i) * a.size, a.color))
    return (t) => {
      globe.rotation.z = sin(t * 3) * 0.365
      beads.forEach((g, i) => {
        const u = (t * 2 + i / 3) % 1
        g.position.set(
          a.size * 1.7 * cos(2 * i + u),
          a.size * (u * 1.74 + 0.9 * sin(i * 2)),
          a.size * (-2 - u * 3),
        )
      })
    }
  }
  if (a.arrow) {
    const bolt = group(parent)
    const shaft = part(bolt, 'rod', a.color, 0.037, 1.73, 0.037)
    shaft.rotation.x = Math.PI / 2
    shaft.position.z = -0.49
    part(bolt, 'petal', 0xffe379, 0.13, 0.084, 0.331).position.z = 0.369
    for (let i = 0; i < 3; i++) {
      const keel = group(bolt)
      keel.rotation.z = (i * TAU) / 3
      part(keel, 'petal', a.color, 0.112, 0.018, 0.213).position.set(0.094, 0, -1.132)
    }
    return (t) => {
      bolt.rotation.z = t * 13
    }
  }
  if (a.crystal && a.label.includes('shuriken')) {
    const star = group(parent)
    const r = a.size * 1.73
    for (let i = 0; i < 6; i++) {
      const blade = group(star)
      blade.rotation.z = (TAU * i) / 6
      part(blade, 'petal', a.color, 0.314 * r, r, 0.115 * r, 0.86).position.y = r
      part(blade, 'petal', pearl, 0.047 * r, 0.86 * r, 0.064 * r, 0.61, true).position.set(
        0.119 * r,
        r,
        0.074 * r,
      )
    }
    return (t) => {
      star.rotation.set(0.65, 0.12, t * 25)
    }
  }
  if ((a.key === 'hamura' || a.key === 'hagoromo') && a.label.includes('verite')) {
    part(parent, 'round', night, a.size * 1.14)
    part(parent, 'hoop', pearl, a.size * 1.19, a.size * 1.19, 0.13, 0.68, true)
    return (t) => {
      parent.rotation.y = sin(t * 3) * 0.7
    }
  }
}

export function dustBox(part, parent) {
  const cube = group(parent)
  part(cube, 'box', 0xc1f9ff, 1, 1, 1, 0.159, true)
  const core = part(cube, 'round', pearl, 0.188, 0.188, 0.188, 0.94, true)
  for (let i = 0; i < 3; i++) {
    const plane = group(cube)
    if (i === 1) plane.rotation.z = Math.PI / 2
    if (i === 2) plane.rotation.x = Math.PI / 2
    for (const s of [-0.5, 0.5])
      for (const z of [-0.5, 0.5])
        part(plane, 'box', pearl, 0.014, 1, 0.014, 0.94, true).position.set(s, 0, z)
  }
  return (end, t, x) => {
    cube.position.copy(end)
    cube.scale.setScalar(0.018 + 2.86 * clamp(x * 4) * clamp((1 - x) * 3.29))
    cube.rotation.set(0.123 * t, 0.547 + t, 0.112)
    core.scale.setScalar(0.086 + 0.236 * (1 - x))
  }
}

export function fieldMotif(part, parent, a, radius) {
  if (a.silk) {
    const net = group(parent, 0, 1.15, 0)
    // Ten radials and four descending skeins surround the impact point.
    const r = Math.min(radius * 0.72, 1.72)
    for (let i = 0; i < 10; i++) {
      const spoke = group(net)
      spoke.rotation.z = (i * TAU) / 10
      part(spoke, 'rod', pearl, 0.011, r, 0.011, 0.79, true).position.y = 0.5 * r
    }
    for (const n of [0.19, 0.4, 0.61, 0.811]) part(net, 'hoop', 0xffdf8f, n * r, n * r, n * r, 0.653, true)
    return (t, x) => {
      net.rotation.set(-0.42 + 0.221 * sin(t), t * 0.72, t * 0.22)
      net.scale.setScalar(1 - 0.29 * x)
    }
  }
  if (a.soap) {
    const globes = array(5, (i) => bubble(part, parent, 0.122 + 0.064 * (i % 3), a.color))
    return (t) =>
      globes.forEach((m, i) => {
        const u = (i * 0.373 + t * 0.483) % 1
        m.position.set(1.134 * cos(i * 2 + t), 2.453 * u, 0.99 * sin(i * 2 + t))
      })
  }
  if (a.crystal && a.kind !== 'wall') {
    const shards = array(a.label.includes('cinq') ? 5 : 6, (i) => {
      const g = group(parent)
      const spike = part(g, 'petal', i % 2 ? 0xb12166 : 0xff7fca, 0.492, 1.74, 0.346, 0.64)
      const edge = part(g, 'petal', 0xffc7ec, 0.07, 1.426, 0.079, 0.62, true)
      edge.position.set(0.085, 0, 0.174)
      g.rotation.y = (i * TAU) / 6
      return { g, spike }
    })
    return (t, x) =>
      shards.forEach(({ g, spike }, i) => {
        const u = (TAU * i) / shards.length
        const r = radius * (a.kind === 'field' ? 0.587 : 0.46)
        g.position.set(cos(u) * r, 0.976 + 0.127 * sin(4 * t + i), sin(u) * r)
        g.rotation.set(0.285 * sin(u), -u, 0.379 * cos(u))
        spike.rotation.y = t * 1.27
      })
  }
  if (a.sound || (a.key === 'pain' && a.kind === 'burst')) {
    const waves = array(4, (i) => part(parent, 'hoop', i % 2 ? a.color : pearl, 1, 1, 1, 0.51, true))
    return (t, x) =>
      waves.forEach((wave, i) => {
        const f = (2 * x + i / 4) % 1
        wave.rotation.x = Math.PI / 2 + 0.116 * sin(t * 4 + i)
        wave.scale.setScalar(0.13 + radius * f)
        wave.position.y = 0.56 + 1.06 * f
      })
  }
  if (a.reflect) {
    const mirror = group(parent, 0, 1.032, -1.021)
    part(mirror, 'round', a.color, 0.765, 1.026, 0.061, 0.45)
    for (let i = 0; i < 3; i++)
      part(
        mirror,
        'hoop',
        i === 1 ? pearl : a.color,
        0.763 - 0.095 * i,
        1.014 - 0.133 * i,
        0.064,
        0.697,
        true,
      )
    return (t) => {
      mirror.rotation.y = sin(t * 3) * 0.445
    }
  }
}

export function eyeMotif(part, iris, key) {
  if (key === 'ada') {
    part(iris, 'round', pearl, 0.585, 0.585, 0.035, 0.94, true).position.z = 0.113
    part(iris, 'round', 0x2d4376, 0.49, 0.49, 0.049).position.set(0.146, 0.08, 0.153)
    return true
  }
  if (['pain', 'jigokudo', 'gakido', 'shurado', 'hagoromo', 'momoshiki'].includes(key)) {
    for (const r of [0.283, 0.462, 0.651, 0.823])
      part(iris, 'hoop', night, r, r, 0.06, 0.926).position.z = 0.098
    return true
  }
  return false
}
