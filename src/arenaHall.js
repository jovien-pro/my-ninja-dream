import { V, WOOD, GOLD, LIGHT, CLOTH, TAU, sin, cos, cylinder, tint } from './geo.js'
import { roomMaterial, contactMap } from './roomLight.js'

const cedar = 0x79402c,
  lacquer = 0xa82d21,
  brass = 0xe7a64e,
  ink = 0x35222d,
  paper = 0xffedc4,
  blue = 0x253454
const sides = [-1, 1]
const sectors = 20,
  step = TAU / sectors
const deck = 0.184

// A flat inlay with a real hole in its centre. Also used on the lintels.
function ring(b, y, radius, width, color, mat = CLOTH, n = 96) {
  const rows = [radius, radius - width].map((r) =>
    Array.from({ length: n }, (_, i) => V(r * sin((TAU * i) / n), y, r * cos((TAU * i) / n))),
  )
  b.skin(rows, color, mat)
}

// The same rising sun as the tournament silk, cut out of the floorboards.
function crest(b, r, color, mat) {
  ring(b, 0, r, 0.032 * r, color, mat, 64)
  ring(b, 0, 0.91 * r, 0.015 * r, color, mat, 64)
  ring(b, 0, 0.314 * r, 0.3139 * r, color, mat, 36)
  for (let i = 0; i < 8; i++) {
    b.place(0, 0, 0, (i * TAU) / 8, () => {
      b.face(
        V(0, 0, 0.363 * r),
        V(-0.165 * r, 0, 0.46 * r),
        V(0, 0, 0.83 * r),
        V(0.165 * r, 0, 0.46 * r),
        color,
        mat,
      )
    })
  }
}

function floor(b) {
  b.box(0, deck - 0.042, 0, 27.5, 0.056, 27.5, ink, 0, WOOD)
  // Stagger the joints, stopping each row underneath the seats.
  for (let j = 0; j < 68; j++) {
    const z = (j - 33.5) * 0.406
    const extent = Math.sqrt(14 ** 2 - z * z) + 0.61
    for (let i = -4; i <= 3; i++) {
      const start = i * 4.25 + (j % 3) * 1.414
      const lo = Math.max(start, -extent),
        hi = Math.min(extent, start + 4.25)
      if (hi - lo < 0.03) continue
      b.box(
        (lo + hi) * 0.5,
        deck - 0.012,
        z,
        hi - lo - 0.008,
        0.024,
        0.401,
        tint(0xcc864a, 0.95 + 0.064 * sin(34 * i + j * 29)),
        0,
        WOOD,
      )
    }
  }
  ring(b, deck + 0.004, 12.58, 2.77, blue)
  ring(b, deck + 0.005, 9.82, 0.12, brass, GOLD)
  ring(b, deck + 0.005, 9.58, 0.29, lacquer)
  ring(b, deck + 0.006, 9.15, 0.046, ink)
  ring(b, deck + 0.006, 5.58, 0.119, paper)
  ring(b, deck + 0.006, 5.31, 0.044, paper)
  b.place(0, deck + 0.006, 0, 0, () => crest(b, 1.51, 0x993829, CLOTH))
  for (const s of sides) b.box(0, deck + 0.004, 1.84 * s, 1.36, 0.007, 0.084, paper, 0, CLOTH)
  for (let i = 0; i < 40; i++) {
    b.place(0, deck + 0.011, 0, (i * TAU) / 40, () => {
      b.place(0, 0, 10.76, Math.PI / 4, () => {
        b.box(0, 0, 0, 0.53, 0.01, 0.53, brass, 0, GOLD)
        b.box(0, 0.006, 0, 0.41, 0.01, 0.41, i % 5 ? blue : lacquer, 0, CLOTH)
      })
      if (i % 5 === 0) b.box(0, 0, 5.45, 0.21, 0.01, 0.73, lacquer, 0, CLOTH)
    })
  }
}

function lantern(b, x, y, z, chain) {
  const r = 0.454
  b.box(x, y + 0.54 + chain / 2, z, 0.046, chain, 0.046, ink)
  const profile = []
  for (let i = -5; i <= 5; i++) profile.push([i * 0.121, r * (1 - 0.37 * (i / 5) ** 4)])
  b.lathe(x, y, z, profile, 0xf77226, LIGHT, 12)
  for (let i = -4; i <= 4; i += 2)
    cylinder(b, x, y + i * 0.121, z, r * (1.015 - 0.37 * (i / 5) ** 4), 0.018, 0xa32c1c, WOOD, 12)
  for (const side of sides) {
    cylinder(b, x, y + side * 0.62 - 0.065, z, 0.315, 0.13, ink, WOOD, 12)
    cylinder(b, x, y + side * 0.63 - 0.015, z, 0.326, 0.032, brass, GOLD, 12)
  }
  cylinder(b, x, y - 0.98, z, 0.052, 0.32, lacquer, CLOTH, 6)
}

// A shoji with frosted glass. Only the coloured light passes through.
// The dark backing is continuous even at the joins between bays.
function shoji(b, i) {
  const bright = i % 5 ? 0xa78a5a : 0x849ca0
  for (let j = -4; j <= 4; j++) {
    const x = j * 0.609
    const edge = Math.abs(j) === 4
    for (let k = 0; k < 3; k++) {
      const color = edge ? 0x854333 : k === 2 ? 0x597d9a : bright
      b.box(x, 4.52 + 1.57 * k, 18.42, 0.621, 1.59, 0.05, tint(color, 1 - 0.08 * k), 0, LIGHT)
    }
    b.box(x + 0.304, 6.1, 18.34, 0.073, 4.75, 0.11, cedar, 0, WOOD)
  }
  for (let k = 0; k <= 6; k++)
    b.box(0, 3.74 + 0.785 * k, 18.29, 5.7, k % 2 ? 0.054 : 0.124, 0.13, cedar, 0, WOOD)
  for (const x of [-2.7, 0, 2.7]) b.box(x, 6.11, 18.23, 0.135, 4.93, 0.18, ink, 0, WOOD)
}

function gate(b) {
  b.box(0, 3.76, 16.35, 6.28, 7.53, 3.64, ink, 0, WOOD)
  for (const s of sides) {
    b.box(1.09 * s, 2.05, 14.48, 2.12, 4.1, 0.2, cedar, 0, WOOD)
    for (let k = 0; k < 5; k++) b.box((0.16 + 0.43 * k) * s, 2.12, 14.33, 0.092, 3.98, 0.14, 0x562b23, 0, WOOD)
    b.box(2.26 * s, 3.61, 14.16, 0.41, 7.27, 0.47, lacquer, 0, WOOD)
    for (const y of [0.42, 3.78, 5.95]) b.box(2.26 * s, y, 14.16, 0.51, 0.19, 0.53, brass, 0, GOLD)
    b.place(0.34 * s, 1.89, 14.27, [Math.PI / 2, 0, 0], () =>
      cylinder(b, 0, -0.17, 0, 0.164, 0.19, brass, GOLD, 12),
    )
  }
  for (const y of [0.61, 3.52, 4.22, 6.21]) b.box(0, y, 14.14, 5.47, 0.19, 0.31, ink, 0, WOOD)
  b.box(0, 5.16, 14.12, 3.41, 1.82, 0.24, brass, 0.045, GOLD)
  b.box(0, 5.16, 13.97, 3.23, 1.65, 0.19, blue, 0.04, WOOD)
  b.place(0, 5.16, 13.86, [-Math.PI / 2, 0, 0], () => crest(b, 0.71, brass, GOLD))
  for (const s of sides) {
    b.box(1.11 * s, 5.16, 13.85, 0.56, 0.052, 0.06, brass, 0, GOLD)
    lantern(b, 1.95 * s, 3.46, 13.51, 2.61)
  }
  for (let j = 0; j < 3; j++)
    b.box(0, 6.31 + 0.28 * j, 14.67, 6.08 - 0.33 * j, 0.285, 3.1 - 0.47 * j, j === 0 ? lacquer : blue, 0, WOOD)
}

function roof(b) {
  // One uninterrupted shell under the rafters, with a gilt centre rosette.
  const profile = [
    [9.01, 20.2],
    [11.74, 13.6],
    [14.07, 6],
    [14.18, 0.026],
  ]
  b.skin(
    profile.map(([y, r]) =>
      Array.from({ length: 40 }, (_, i) => V(r * sin((TAU * i) / 40), y, r * cos((TAU * i) / 40))),
    ),
    0x9e5738,
    WOOD,
  )
  for (const [r, y] of [
    [15, 10.32],
    [12, 11.3],
    [6, 13.46],
    [3.6, 13.57],
  ]) {
    ring(b, y, r, 0.44, ink, WOOD, 80)
    ring(b, y - 0.016, r - 0.14, 0.13, brass, GOLD, 80)
  }
  cylinder(b, 0, 13.51, 0, 3.59, 0.58, blue, WOOD, 40)
  b.place(0, 13.5, 0, 0, () => crest(b, 3.24, 0xbc7337, LIGHT))
}

export function hall(b, seat, flag, drum, sim, root, celMat) {
  const origin = root.position
  floor(b)
  roof(b)
  const original = sim.solids
  const footprint = { x: origin.x, z: origin.z, w: 13.6, d: 13.6, round: true }
  const bounds = [
    { ...footprint, h: deck },
    // Wall running and the follow camera both use the same head clearance.
    {
      ...footprint,
      h: 14.2,
      column(x, z, head, range) {
        const r = Math.hypot(x - origin.x, z - origin.z)
        const ceiling = Math.min(13.45, 14.1 - r * 0.323) - Math.max(0, r - 10.1) * 0.72
        if (range) range.under = ceiling
        return head >= ceiling ? 14.2 : -Infinity
      },
    },
  ]
  for (let i = 0; i < sectors; i++) {
    const a = step * i,
      s = sin(a),
      c = cos(a)
    const entrance = i % 5 === 0
    const local = (x, z) => [x * c + z * s, z * c - x * s]
    bounds.push({ x: origin.x + s * 14.14, z: origin.z + c * 14.14, w: 2.55, d: 2.07, h: 24, a })
    b.place(0, 0, 0, a, () => {
      b.box(0, 4.68, 18.7, 6.08, 9.8, 0.46, ink, 0, WOOD)
      shoji(b, i)
      b.box(0, 8.94, 18.04, 5.97, 0.78, 0.82, cedar, 0, WOOD)
      b.box(0, 8.69, 17.56, 5.79, 0.084, 0.115, brass, 0, GOLD)
      for (const r of [13, 17.7]) {
        const x = r * Math.tan(step / 2)
        b.box(x, 4.58, r, 0.42, 9.17, 0.43, lacquer, 0, WOOD)
        for (const y of [0.47, 1.7, 7.48, 8.56]) b.box(x, y, r, 0.53, 0.19, 0.56, brass, 0, GOLD)
        for (const d of sides)
          b.place(x + d * 0.59, 7.88, r, [0, 0, d * 0.66], () =>
            b.box(0, 0, 0, 1.74, 0.22, 0.33, cedar, 0, WOOD),
          )
      }
      b.box(0, 8.61, 13, 4.38, 0.49, 0.65, ink, 0, WOOD)
      b.box(0, 8.92, 13, 4.38, 0.21, 0.74, lacquer, 0, WOOD)
      b.box(0, 8.36, 12.66, 4.38, 0.079, 0.13, brass, 0, GOLD)
      b.place(0, 11.55, 10.43, [0.304, 0, 0], () => b.box(0, 0, 0, 0.35, 0.53, 18.21, ink, 0, WOOD))
      if (entrance) gate(b)
      else {
        for (let j = 0; j < 4; j++) {
          const r = 14.1 + 1.09 * j,
            h = 1.14 + 0.585 * j
          b.box(0, h / 2, r, r * 0.325, h, 1.12, 0x814323, 0, WOOD)
          b.box(0, h, r, r * 0.325, 0.115, 1.16, 0xba793e, 0, WOOD)
        }
        b.box(0, 0.73, 13.28, 4.32, 1.49, 1.18, cedar, 0, WOOD)
        for (const y of [0.31, 1.39, 1.84]) b.box(0, y, 12.66, 4.17, 0.15, 0.28, ink, 0, WOOD)
        for (const x of [-1.57, -0.91, 0, 0.91, 1.57])
          b.box(x, 1.02, 12.63, 0.118, 1.81, 0.16, lacquer, 0, WOOD)
        lantern(b, 0, 4.89, 12.61, 3.46)
      }
      if (i === 10) for (const d of sides) b.place(d * 1.61, 0.12, 24.31, 0, () => drum(b, 0), 0.296)
    })
    if (entrance) continue
    for (let j = 0; j < 4; j++) {
      const count = j < 2 ? 5 : 6
      for (let k = 0; k < count; k++) {
        const n = i * 233 + j * 13 + k
        const [x, z] = local((k - (count - 1) / 2) * 0.82 + 0.074 * sin(n), 14.12 + 1.09 * j)
        seat(x, 1.16 + 0.585 * j, z, a + Math.PI + 0.17 * sin(n), 0.88, 0.84 + 0.1 * cos(31.7 * n), 0.88, n)
      }
    }
    flag(12.45 * s, 1.91, 12.45 * c, a + Math.PI, 1.32, 1.72, 0.4, i % 3 ? lacquer : blue)
    for (let k = -2; k <= 2; k++) {
      const [x, z] = local(0.79 * k, 12.54)
      flag(x, 8.36, z, a + Math.PI, 0.72, 0.92, 0.72, [brass, paper, lacquer][(i + k + 3) % 3])
    }
  }
  // Only the room shader's actor pass reaches the floor. Trees outside the
  // building must not cast branch shadows across the tournament seal.
  const mat = celMat.uniforms?.actorDepth ? roomMaterial(celMat.uniforms) : celMat
  if (mat !== celMat) {
    mat.uniforms.size.value.set(19, 19)
    mat.uniforms.contacts.value = contactMap([], 19, 19)
    const lamps = mat.uniforms.lamps.value
    for (let i = 0; i < lamps.length; i++) {
      const a = step * (i * 2 + 1)
      lamps[i].set(12.61 * sin(a), 4.89, 12.61 * cos(a), 3.7)
    }
  }
  b.mesh(root, mat)
  // Physics uses the same footprints to stop both fighters, thrown attacks
  // and the follow camera. Never mutate the overworld's original index.
  const solids = original && original.concat(bounds)
  if (solids) sim.index(solids)
  return () => {
    if (solids && sim.solids === solids) sim.index(original)
    if (mat !== celMat) {
      mat.uniforms.contacts.value.dispose()
      mat.dispose()
    }
  }
}
