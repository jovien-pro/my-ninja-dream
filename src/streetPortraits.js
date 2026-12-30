import { V, array, tint, clamp, sin, cos, TAU, CLOTH, METAL, FACE_INK } from './geo.js'

// Separate planes for the chin, mandibular angle and cheek. The eyes, mouth,
// skin and expression targets all sample the same reshaped cross sections.
export function streetJaw(skull, v, age) {
  const jaw = v.slim
    ? [0, 3, 5, 6, 0, 0, 0, 1, 1]
    : v.old
      ? [1, 6, 9, 10, 7, 3, 1, 0, 0]
      : [0, 1, 2, 4, 1, -2, -1, 0, 0]
  const angle = 3.2 * sin(v.id * 3.42)
  for (let i = 1; i < jaw.length; i++) {
    skull[i][1] += jaw[i] + angle * sin((i * Math.PI) / jaw.length)
    skull[i][3] += (v.slim ? 3.6 : 1.8) * clamp((6 - i) / 4)
    if (i < 4) skull[i][0] += (4 - i) * (1.1 - 0.9 * age)
  }
}

// At street distance the full eyelid rig gives way to five small strokes.
// Project these onto the real skull so that it still reads in three-quarter views.
export function distantFace(b, v, point, center, width, tilt, seam, mask, hair) {
  for (const s of [-1, 1]) {
    const p = (t, y, d) => point(s * (center + t * width), y + tilt * t, d)
    b.face(p(-1, -1, 4), p(-0.15, 10, 4), p(1, 2, 4), p(0, -8, 4), 0xf3e7d4, FACE_INK)
    b.face(p(-0.54, 7, 7), p(0.52, 7, 7), p(0.37, -8, 7), p(-0.38, -8, 7), 0x221926, FACE_INK)
    b.tri(p(-1.04, 0, 6), p(-0.21, 14, 6), p(1.09, 5, 6), 0x251820, FACE_INK)
    b.tri(p(-1.09, 17, 4), p(0.14, 27, 4), p(1.14, 19, 4), tint(hair, 0.68), FACE_INK)
  }
  if (!mask)
    b.tri(point(-25, seam(-1), 3), point(0, seam(0) - 4, 4), point(25, seam(1), 3), 0x63282a, FACE_INK)
}

function blossom(b, x, y, z, size, dye) {
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5
    b.place(x + sin(a) * size, y + cos(a) * size, z, [0, 0, -a], () =>
      b.ball(0, 0, 0, size * 0.72, size, size * 0.41, tint(dye, 1 - i * 0.038), CLOTH, 7),
    )
  }
  b.ball(x, y, z - size * 0.44, size * 0.55, size * 0.55, size * 0.41, 0xffc04b, METAL, 7)
}

export function streetHair(b, v, start, detail) {
  // Ink the underlayers and pick out a broken arc of reflected sky across
  // adjacent locks. Bake once into their pigments, including the moving tips.
  const c = b.c
  for (let i = start; i < b.p.length; i += 3) {
    const k = 4 * (i / 3)
    if (c[k + 3] !== 21) continue
    const x = b.p[i],
      y = b.p[i + 1],
      z = b.p[i + 2]
    const band = 0.094 - 1.92 * x * x + 0.011 * sin(38 * x + v.id) + z * 0.071
    const shine = clamp(1 - Math.abs(y - band) * 55) * clamp((Math.abs(z) + Math.abs(x) - 0.082) * 23)
    const shade = 0.8 + 0.21 * clamp(6 * y + 0.49) + 0.34 * shine
    for (let j = 0; j < 3; j++) c[k + j] = Math.min(255, shade * c[k + j] + shine * (j === 2 ? 31 : 21))
  }
  if (!v.mid) return
  if (v.workshop === 'music' || detail === 'flower') {
    blossom(b, 0.097, 0.065, -0.084, 0.017, 0xe64852)
    if (v.hi) {
      blossom(b, 0.108, 0.037, -0.082, 0.011, 0xffefd2)
      const thread = [V(0.117, 0.052, -0.077), V(0.125, -0.025, -0.079), V(0.121, -0.061, -0.077)]
      b.pipe(thread, 0.0016, 0xe4aa37, METAL, 5)
      b.ball(0.121, -0.063, -0.077, 0.005, 0.011, 0.005, 0xf05e4a, CLOTH, 8)
    }
  }
  if (v.workshop === 'ramen') {
    // Folded cotton tenugui with a knotted end and a vermilion border.
    const n = v.hi ? 36 : 17
    b.skin(
      array(7, (j) =>
        array(n, (i) => {
          const a = (i * TAU) / n,
            f = j / 6,
            r = 1 + sin(f * Math.PI) * 0.051
          return V(
            0.116 * sin(a) * r,
            0.082 + f * 0.032 - 0.02 * sin(a) + 0.014 * cos(a),
            0.011 - 0.152 * cos(a) * r,
          )
        }),
      ),
      (i, j) => [0x953226, 0xed7139, 0xffefd4, 0xfff8ea, 0xf6d8b8, 0xbd4937, 0x762518][j],
      CLOTH,
    )
    b.ball(-0.11, 0.107, -0.015, 0.021, 0.021, 0.019, 0xffe6bf, CLOTH, 8)
    for (let s of [-1, 1]) {
      const tip = V(-0.144 + s * 0.02, 0.152 + s * 0.022, -0.016)
      b.pipe(
        [V(-0.11, 0.107, -0.015), V(-0.133 + s * 0.008, 0.133, -0.025), tip],
        [0.005, 0.015, 0.003],
        0xffe6bf,
        CLOTH,
        6,
      )
    }
  }
}
