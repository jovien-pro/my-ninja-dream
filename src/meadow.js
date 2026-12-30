import { V, Batch, rand, pick, sin, cos, TAU, tint, clamp } from './geo.js'

// Curved ribbons follow the irregular edges of the footpath. Their normals
// progressively tilt up so the tips pick up more skylight than the roots.
function blade(b, x, z, a, height, width, reach, color, broad, mobile) {
  const dx = cos(a),
    dz = sin(a)
  const twist = rand(-1.45, 1.45),
    bend = rand(0.14, 0.43)
  const n = broad ? (mobile ? 3 : 7) : mobile ? 2 : 4
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const l = reach * t * t
    const X = x + dx * l,
      Z = z + dz * l,
      Y = -0.018 + height * t * (1 - bend * t * t)
    const w = width * (broad ? Math.pow(sin(Math.PI * t), 0.77) : (0.72 + 0.9 * t * (1 - t)) * (1 - t ** 2.4))
    const u = a + twist * t
    const normal = V(-0.61 * dx, 0.39 + t, -0.61 * dz).normalize()
    const shade = (0.53 + 0.865 * t) * (0.97 + 0.08 * cos(t * 4.77))
    const k = b.p.length / 3
    if (broad) {
      b.uvs ??= []
      while (b.uvs.length < 2 * k) b.uvs.push(0, 0)
    }
    if (i === n) {
      b.add(V(X, Y, Z), normal, tint(color, shade), 18)
      if (broad) b.uvs.push(0.5, 1)
      b.idx.push(k - 2, k - 1, k)
      return
    }
    for (const s of [-1, 1]) {
      const p = V(X + s * w * sin(u), Y, Z - s * w * cos(u))
      b.add(p, normal, tint(color, shade * (1 + 0.11 * s)), 18)
    }
    if (broad) b.uvs.push(0, t, 1, t)
    if (i) b.idx.push(k - 2, k - 1, k, k, k - 1, k + 1)
  }
}
function cornflower(b, x, z) {
  const h = rand(0.19, 0.52),
    a = rand(0, TAU)
  const top = V(x + h * 0.32 * cos(a), h, z + h * 0.32 * sin(a))
  b.pipe([V(x, -0.01, z), V(x, 0.47 * h, z), top], 0.0021, 0x6a913b, 18, 3)
  const col = pick([0xfff3d9, 0xffefcf, 0xffe098, 0xffcf6e, 0xd193bc, 0xc3b9f4])
  const radius = rand(0.016, 0.039)
  for (let i = 0; i < 7; i++) {
    const a = (TAU * i) / 7
    const p = (f) => top.clone().add(V(radius * cos(a + f), radius * rand(0.12, 0.59), radius * sin(a + f)))
    const left = p(-0.36),
      right = p(0.36),
      tip = left.clone().add(right).sub(top).lerp(top, 0.12)
    b.face(top, left, tip, right, col, 18)
  }
  const heart = top.clone().add(V(0, 0.013, 0))
  for (let i = 0; i < 6; i++) {
    const rim = (k) => top.clone().add(V(0.011 * cos((TAU * k) / 6), 0.005, 0.011 * sin((TAU * k) / 6)))
    b.tri(rim(i + 1), rim(i), heart, 0xffbf3f, 18)
  }
}
export function meadow(parent, mat, detail, mobile = false) {
  const b = new Batch(mobile)
  for (let j = 0; j < 4; j++) {
    const start = 143 + 10 * j
    for (let i = 0; i < (mobile ? 440 : 600); i++) {
      const z = rand(start, start + 10)
      const x = rand(-4.2, 4.2)
      const path = Math.abs(x + 0.57 + 0.65 * sin(z * 0.31))
      const growth =
        clamp((path - 0.36 + rand(-0.27, 0.1)) * 1.6) * clamp((Math.hypot(x, (z - 172) * 0.73) - 0.48) * 1.8)
      if (!growth) continue
      const mound = sin(x * 2 + z * 0.55) * 0.34 + cos(x * 0.9 - z * 2.7) * 0.21
      const broad = i % 16 === 0 && Math.abs(x) > 1.3
      const scale = growth * rand(0.61, 1.38) * (0.84 + mound)
      const c = broad
        ? pick([0x38773a, 0x619c44, 0x6e983e])
        : pick([0x96a949, 0x7d993f, 0x879e43, 0x768c37, 0x86aa55, 0x9cad52])
      const count = broad ? 10 : mobile ? 9 : 21
      for (let k = 0; k < count; k++) {
        const a = rand(0, TAU),
          r = rand(0.012, 0.205),
          h = rand(0.19, 0.57) * scale
        blade(
          b,
          x + r * cos(a),
          z + r * sin(a),
          a,
          h,
          rand(0.007, 0.019) * (broad ? 4.7 : mobile ? 1.7 : 1),
          h * rand(0.19, broad ? 1.26 : 0.73),
          tint(c, rand(0.72, 1.16)),
          broad,
          mobile,
        )
      }
      if (i % 11 === 1 && growth > 0.79)
        for (let k = 0; k < (mobile ? 3 : 4); k++) cornflower(b, x + rand(-0.28, 0.28), z + rand(-0.25, 0.25))
    }
    // A taller, second row of ferns frames the stones and bamboo.
    for (let i = 0; i < 85; i++) {
      const x = (i % 2 ? 1 : -1) * rand(3.84, 8.35),
        z = rand(start, start + 10)
      const shade = pick([0x3f693f, 0x577442, 0x738a44, 0x547346])
      const h = rand(0.49, 1.16)
      if (Math.abs(x) > 4.95 && Math.abs(z - 147 - 4.41 * Math.round((z - 147) / 4.41)) < 1.38) continue
      for (let k = 0; k < (mobile ? 10 : 13); k++) {
        blade(
          b,
          x,
          z,
          rand(0, TAU),
          h * rand(0.63, 1.48),
          rand(0.056, 0.138),
          rand(0.22, 1.28) * h,
          tint(shade, rand(0.78, 1.33)),
          true,
          mobile,
        )
      }
    }
    detail.push({ mesh: b.mesh(parent, mat), p: V(0, 0, start + 5), limit: mobile ? 26 : 55 })
  }
}
