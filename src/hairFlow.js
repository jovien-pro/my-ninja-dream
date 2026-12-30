import { V, array, sin, cos, clamp, PI, TAU, tint, mix } from './geo.js'
import { tuft } from './castCrops.js'

const P = (x, y, z) => V(-x * 0.001, y * 0.001, -z * 0.001)
const noise = (i) => 0.5 + 0.5 * sin(i * 5.461 + 4.9 * sin(i * 1.36))
const ease = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x))

// All guides use the portrait's front view in millimetres. Each width is
// the half span of a lock. Sections have a broad face, an offset crest and
// a tucked return on the underside, with the same UVs as the short crops.
export function hairBrush(b, v, hair) {
  let serial = 0
  return function blade(a, c, d, e, width, normal = [0, 0, 1], color = hair, thickness = 0.5, blunt = 0) {
    const q = noise(++serial)
    const start = V(...a),
      next = V(...c),
      before = V(...d),
      end = V(...e)
    const head = next.clone().sub(start),
      middle = before.clone().sub(next),
      tail = end.clone().sub(before)
    const axis = V(),
      across = V(),
      out = V(),
      center = V(),
      front = normal && V(...normal).normalize()
    const fine = width < 11 || (!v.hi && width < 22)
    const distance = start.distanceTo(end)
    const arcLength = head.length() + middle.length() + tail.length()
    const long = clamp((distance - 136) / 305)
    // Parallel transport from mid-lock, not from its buried root. Locks
    // combed back over the head can turn through 180 degrees in profile.
    const turns = fine ? 4 : 8
    const frames = array(turns + 1, (i) => {
      const t = i / turns,
        r = 1 - t
      const dir = head
        .clone()
        .multiplyScalar(r * r)
        .addScaledVector(middle, 2 * r * t)
        .addScaledVector(tail, t * t)
      if (dir.lengthSq() < 1e-8) dir.subVectors(end, start)
      return { dir: dir.normalize(), side: V() }
    })
    const pivot = turns / 2,
      mid = frames[pivot]
    const facing =
      front ?? V(next.x + before.x, (next.y + before.y) * 0.63, next.z + before.z + 32).normalize()
    mid.side.crossVectors(mid.dir, facing)
    if (mid.side.lengthSq() < 0.0001) mid.side.crossVectors(mid.dir, V(1, 0, 0))
    if (mid.side.lengthSq() < 0.0001) mid.side.crossVectors(mid.dir, V(0, 0, 1))
    mid.side.normalize()
    for (const sign of [-1, 1])
      for (let i = pivot + sign; i >= 0 && i <= turns; i += sign) {
        const { dir, side } = frames[i],
          prev = frames[i - sign]
        const bisector = dir.clone().add(prev.dir)
        side
          .copy(prev.side)
          .addScaledVector(bisector, -prev.side.dot(dir) / Math.max(1e-7, 1 + dir.dot(prev.dir)))
          .normalize()
      }
    let last = -1,
      radius,
      depth,
      lean
    function section(t, u, h) {
      // The centre and transported frame are constant over the entire row.
      if (t !== last) {
        last = t
        const r = 1 - t,
          arc = sin(t * PI)
        center
          .copy(start)
          .multiplyScalar(r ** 3)
          .addScaledVector(next, 3 * r * r * t)
          .addScaledVector(before, 3 * r * t * t)
          .addScaledVector(end, t ** 3)
        axis
          .copy(head)
          .multiplyScalar(r * r)
          .addScaledVector(middle, 2 * r * t)
          .addScaledVector(tail, t * t)
        if (axis.lengthSq() < 1e-8) axis.subVectors(end, start)
        axis.normalize()
        const j = Math.min(turns - 1, Math.floor(t * turns))
        across.copy(frames[j].side).lerp(frames[j + 1].side, t * turns - j)
        across
          .addScaledVector(axis, -axis.dot(across))
          .normalize()
          .applyAxisAngle(axis, (q - 0.5) * (0.52 + 0.47 * long) * t)
        out.crossVectors(across, axis)
        // Keep the roots nested and carry a broader face through long
        // lengths. Pull both flanks in gradually on the shorter points.
        const taper =
          (0.74 + 0.19 * ease(t * 5)) * r + (0.31 + 0.19 * long - 0.1 * t * (1 - long)) * arc + blunt * t ** 3
        radius = width * (0.009 + taper)
        lean = (q - 0.5) * arc * (0.34 + 0.24 * long)
        depth = radius * thickness * (0.93 - 0.12 * long)
        center.addScaledVector(across, width * (lean + long * 0.26 * sin(7 * t + q * 3) * arc))
      }
      const offset = u - lean
      const ridge = 0.97 - 0.81 * Math.abs(offset) ** 1.74 + 0.025 * cos(7 * u + 4 * q + t)
      const w = radius * u,
        z = depth * (ridge + h * 1.79)
      return P(
        center.x + w * across.x + z * out.x,
        center.y + w * across.y + z * out.y,
        center.z + w * across.z + z * out.z,
      )
    }
    const shade = color >> 16 < 70 ? 1.07 : 0.96
    tuft(
      b,
      v,
      section,
      tint(color, shade * (0.94 + 0.11 * q)),
      q,
      blunt > 0.34,
      fine,
      !v.hi,
      arcLength > 326 || arcLength > distance * 1.6,
    )
  }
}

// Combed strands start at the actual part. The crown and fringe therefore
// sweep in the same direction. Short undercuts leave a clear channel under
// the ribbon and an uneven hairline behind each ear.
const parts = {
  itachi: 0,
  tsunade: 0,
  orochimaru: 11,
  hashirama: 0,
  kushina: 29,
  konan: -24,
  kabuto: 7,
  chocho: -36,
  denki: 29,
  sumire: 2,
  nagato: 32,
  shizune: -26,
  rin: 12,
  sai: -21,
  deidara: -37,
  sarada: -27,
  delta: 9,
  deepa: -14,
  inojin: 18,
  kawaki: -41,
  shikamaru: 6,
  shikadai: 2,
  ino: 42,
  amado: -16,
  code: 19,
  karin: 22,
  haku: 1,
  temari: 21,
  boruto: -2,
  kurenai: -17,
  kakashi: -28,
  jiraiya: -20,
  minato: 14,
}
const tied = new Set([
  'shikamaru',
  'shikadai',
  'iruka',
  'haku',
  'ino',
  'choji',
  'deidara',
  'inojin',
  'itachi',
  'tenten',
  'temari',
  'anko',
  'kabuto',
  'koji',
  'bee',
])
const short = new Set([
  'kiba',
  'asuma',
  'jugo',
  'boro',
  'obito',
  'zetsu',
  'tobirama',
  'yamato',
  'kakashi',
  'kisame',
  'minato',
  'toneri',
  'kawaki',
  'boruto',
  'sasori',
  'shisui',
  'mitsuki',
  'konohamaru',
  'danzo',
  'hidan',
  'daemon',
  'shino',
  'amado',
])
export function crown(b, v, p, height, line, fullness, dye, blade) {
  const { hi, mid, character: id } = v
  const n = hi ? 48 : mid ? 24 : 12
  const w = Math.max(p.width + 9, 99) * fullness
  const part = parts[id] ?? 0,
    swept = tied.has(id),
    crop = short.has(id)
  const band = p.band,
    hy = height - 20
  const hat = id === 'choji' || id === 'ayame'
  const wrap = id === 'kawaki' && dye !== p.hair
  function at(a, t, u = 0) {
    const c = cos(a)
    const rear = clamp(-c)
    const cut =
      10 + (line - 11) * ease((c - 0.03) / 0.82) - 73 * ease((rear + 0.05) / 0.95) + 2.6 * sin(a * 8 + 0.4)
    const polar = t * Math.acos((cut - 20) / hy)
    const r = sin(polar) ** 0.78
    const angle = a + (0.27 * sin(a + 1.3) + 0.13 * sin(3 * a)) * sin(t * PI)
    const upper = clamp(0.5 + cos(polar))
    const shield = band ? 3.8 * ease((28 + hy * cos(polar)) / 40) * ease((91 - hy * cos(polar)) / 49) : 0
    const x = (w + u + 4 * upper - shield) * r * sin(angle) + part * (1 - r) * 0.43
    const z =
      (130 + u + 4 * rear + 6 * upper - shield) * r * cos(angle) * (1 + 0.086 * sin(angle) ** 2) -
      12 -
      12 * (1 - r)
    return P(x, 20 + (hy + u) * cos(polar), z)
  }
  const rings = hi ? 15 : mid ? 10 : 7
  b.skin(
    array(rings, (j) => array(n, (i) => at((i * TAU) / n, mix(0.002, 1, j / (rings - 1))))),
    (i, j) => tint(dye, 0.83 + 0.057 * sin(i * 1.34 - j * 0.61) - (0.165 * j) / (rings - 1)),
    21,
  )
  if (!hi || hat || wrap) return

  // The channels run along the grain. They get shallower below headbands
  // so their tips never poke up through the cloth or the metal plate.
  const count = 28
  for (let i = 0; i < count; i++) {
    const q = noise(i * 8 + part),
      a = ((i + 0.18 * q) * TAU) / count
    const front = clamp(cos(a))
    const edge = band ? 0.74 - 0.14 * front : 0.94 + 0.065 * q
    const width = (PI / count) * (1.18 + 0.42 * q)
    const rows = array(13, (j) => {
      const f = j / 12,
        t = mix(0.017, edge, f)
      const bend = (0.11 * sin(a * 2 + q) + 0.13 * sin(a)) * sin(f * PI)
      return array(7, (k) => {
        const s = (2 * k) / 6 - 1
        const ridge = 1 - s * s + 0.093 * cos(6 * s + q * 3)
        const lift = (4.8 + 3.1 * q) * ridge + 0.9 * sin(7 * f + q)
        return at(
          a + bend + s * width * (1 - 0.78 * f ** 6),
          t,
          (lift - 1.6) * sin(f * PI) ** 0.61 - 1.2 * f ** 8,
        )
      })
    })
    b.skin(
      rows,
      (k, j) => tint(dye, 0.77 + 0.22 * q + 0.21 * sin((PI * k) / 6) + 0.073 * sin(2.4 * k - 0.22 * j)),
      21,
      true,
      false,
    )
  }
  if (id === 'shino' || id === 'jigen' || id === 'jura' || id === 'danzo') return
  // Scissor-cut layers under the headband and parting. Distinct from the
  // long outer sheets, these cover the nape in profile and from behind.
  const layers = 13
  for (let j = 0; j < layers; j++) {
    const q = noise(j * 2.7 + part),
      a = mix(1.73, TAU - 1.73, j / (layers - 1))
    const x = sin(a),
      z = cos(a),
      tip = a + 0.09 * sin(2.6 * j + part)
    const span = crop ? 13 : swept ? 0 : 7
    const bottom = -30 - 35 * Math.abs(z) - q * 23 - span
    const r = w + span + q * 6
    blade(
      [x * 73, 67, z * 92 - 12],
      [x * (w + 1), 28, z * 136 - 14],
      [x * (r + 5), -19, z * (137 + span) - 14],
      [sin(tip) * (r - 8 - 13 * Math.abs(z)), bottom, cos(tip) * (97 + span) - 19],
      18 + 4 * q,
      [x, 0, z],
      tint(dye, 0.79 + 0.17 * q),
      0.38,
    )
  }
}
