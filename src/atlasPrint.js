import { localContours } from './topography.js'
import { country } from './relief.js'
// Fixed cartographic units keep pen widths and washes independent of the
// size of the playable world. All engraving is drawn on demand, locally.
import { bounds, lands, coasts, roads, rivers } from './geography.js'
const width = 1600,
  unit = width / (bounds.east - bounds.west),
  height = (bounds.south - bounds.north) * unit
const point = ([x, z]) => [(x - bounds.west) * unit, (z - bounds.north) * unit]
const pi = Math.PI
const polygon = (points, closed = true) => {
  const path = new Path2D()
  points.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
  if (closed) path.closePath()
  return path
}
const landforms = lands.map((l) => [l, polygon(l.points.map(point))])
const coast = new Path2D()
for (const pts of coasts) coast.addPath(polygon(pts.map(point)))
const channels = rivers.map((line) => polygon(line.map(point), false))
// Clip long routes in sections, so close-ups only need to draw the few
// kilometres in view, even when the network spans an entire continent.
const routes = roads.flatMap((line) => {
  const sections = []
  for (let i = 0; i < line.length - 1; i += 40) {
    const points = line.slice(i, i + 41)
    const xx = points.map((p) => p[0]),
      zz = points.map((p) => p[1])
    sections.push({
      path: polygon(points.map(point), false),
      left: Math.min(...xx),
      right: Math.max(...xx),
      top: Math.min(...zz),
      bottom: Math.max(...zz),
    })
  }
  return sections
})
export function lookup(x, z) {
  const region = country(x, z),
    dry = region.id !== 'ocean'
  return { dry, region: dry ? region : null }
}
function kind(land) {
  const str = (land.name + ' ' + land.biome).toLowerCase()
  if (/sable|vent|dune|désert|desert|arid|sand/.test(str)) return 'sand'
  if (/neige|glace|snow|ice|winter|frost/.test(str)) return 'ice'
  if (/terre|mont|pierre|fer|foudre|rock|cliff|alpine|mountain|highland/.test(str)) return 'rock'
  if (/eau|brume|mer|rain|pluie|fog|coast|mist/.test(str)) return 'mist'
  return 'wood'
}
const randomSequence = (n = 76123) => {
  return () => (n = (Math.imul(n, 1664525) + 1013904223) >>> 0) / 4294967296
}
function canvas(w, h) {
  const c = document.createElement('canvas')
  c.width = Math.ceil(w)
  c.height = Math.ceil(h)
  return c
}
// Short fibres and overlapping translucent stains in the hand-made paper.
function grain(ctx, random) {
  const w = 552,
    h = 401
  const tile = canvas(w, h),
    t = tile.getContext('2d')
  const bits = t.createImageData(w, h)
  const layers = [3, 8, 17, 47, 197].map((s) => ({
    s,
    grid: Float32Array.from({ length: s * s }, () => random() - 0.5),
  }))
  for (let i = 0; i < w * h; i++) {
    const x = (i % w) / w,
      y = Math.floor(i / w) / h
    let f = (random() - 0.5) * 0.49
    for (const { s, grid } of layers) {
      const u = x * s,
        v = y * s,
        a = u | 0,
        b = v | 0
      const at = (p, q) => grid[(p % s) + s * (q % s)]
      const ix = u - a,
        iy = v - b
      f +=
        0.24 *
        ((at(a, b) * (1 - ix) + at(a + 1, b) * ix) * (1 - iy) +
          (at(a, b + 1) * (1 - ix) + at(a + 1, b + 1) * ix) * iy)
    }
    bits.data[i * 4] = bits.data[i * 4 + 1] = bits.data[i * 4 + 2] = 128 + f * 165
    bits.data[i * 4 + 3] = 255
  }
  t.putImageData(bits, 0, 0)
  t.strokeStyle = '#503e1640'
  for (let i = 0; i < 630; i++) {
    const x = random() * w,
      y = random() * h
    t.beginPath()
    t.moveTo(x, y)
    t.lineTo(x + 2 + random() * 3, y + 0.5 - random())
    t.lineWidth = 0.31
    t.stroke()
  }
  return ctx.createPattern(tile, 'repeat')
}
function stroke(c, p, color, w = 1) {
  c.strokeStyle = color
  c.lineWidth = w
  c.stroke(p)
}
function ink(c, d, color, border, w = 1) {
  const p = typeof d === 'string' ? new Path2D(d) : polygon(d)
  if (color) {
    c.fillStyle = color
    c.fill(p)
  }
  if (border) stroke(c, p, border, w)
}
function stamp(c, x, y, scale, art) {
  c.save()
  c.translate(x, y)
  c.scale(scale, scale)
  art()
  c.restore()
}
function sea(c) {
  const tile = canvas(72, 36),
    s = tile.getContext('2d')
  for (let j = -1; j < 4; j++)
    for (let i = -1; i <= 1; i++) {
      for (let r = 33; r > 6; r -= 6) {
        s.beginPath()
        s.arc((j % 2) * 36 + i * 72, j * 18 + 13, r, -2.61, -0.53)
        s.strokeStyle = '#f9edc3'
        s.lineWidth = 1.6
        s.stroke()
      }
    }
  c.save()
  c.scale(0.53, 0.53)
  c.fillStyle = c.createPattern(tile, 'repeat')
  c.globalAlpha = 0.132
  c.fillRect(-width, -height, width * 4, height * 4)
  c.restore()
}
function summit(c, rnd, ice) {
  const x = rnd() * 9 - 4,
    y = -20 - rnd() * 10
  const face = [
    [-30, 4],
    [-20, -2],
    [-16, -8],
    [-11, -10],
    [x - 3, y + 4],
    [x, y],
    [x + 5, y + 5],
    [x + 10, -12],
    [x + 13, -11],
    [21, -2],
    [28, 4],
  ]
  ink(c, face, ice ? '#b9c9c4' : '#b8a47f')
  ink(
    c,
    [
      [x, y],
      [x + 3, y + 7],
      [x + 2, y + 12],
      [9, -4],
      [15, 3],
      [28, 4],
      [21, -2],
      [x + 13, -11],
      [x + 10, -12],
      [x + 5, y + 5],
    ],
    ice ? '#668491' : '#786d59',
  )
  ink(
    c,
    [
      [-25, 3],
      [-13, -5],
      [x - 3, y + 8],
      [x - 8, -4],
      [-3, 1],
    ],
    ice ? '#dce4d9' : '#e8c995',
  )
  for (let i = 1; i <= 8; i++) {
    const f = i / 11,
      ax = x + f * 13,
      ay = y + (1 + f * 12)
    stroke(
      c,
      polygon(
        [
          [ax, ay],
          [ax + 3, ay + 6],
          [ax + 4 + f * 4, ay + 11],
        ],
        false,
      ),
      '#453f32a5',
      0.67,
    )
  }
  if (ice || y < -24)
    ink(
      c,
      [
        [x, y],
        [x + 5, y + 5],
        [x + 8, y + 10],
        [x + 4, y + 7],
        [x + 4, y + 11],
        [x, y + 6],
        [x - 4, y + 12],
        [x - 4, y + 9],
        [x - 9, y + 13],
        [x - 3, y + 4],
      ],
      '#fff4d8',
    )
  stroke(c, polygon(face, false), '#4a493c', 1.11)
  stroke(
    c,
    polygon(
      [
        [-27, 5],
        [-10, 4],
        [2, 5],
        [18, 4],
      ],
      false,
    ),
    '#4e4b3b76',
    0.8,
  )
}
function pine(c, rnd) {
  const d = rnd()
  ink(
    c,
    'M-6 2Q-4 0 -3 -4L-5 -3Q-2 -7 0 -14Q1 -9 5 -4L3 -5L6 2L2 1L0 2Z',
    d > 0.6 ? '#6a805e' : d > 0.29 ? '#486755' : '#96a072',
    '#455541',
    0.79,
  )
  ink(c, 'M-5 1L-2 -4L-4 -4L0 -12L-1 -5L1 -6L-1 -2Z', '#dbcc88ae')
  ink(c, 'M-.8 4L0 -5L.8 4Z', '#4a4132')
}
function dune(c, rnd) {
  const h = rnd() * 7
  ink(
    c,
    [
      [-32, 3],
      [-17, -1],
      [0, -9 - h],
      [8, -7 - h],
      [16, -3],
      [31, 2],
      [9, 0],
      [-16, 4],
    ],
    '#e4b468',
  )
  ink(
    c,
    [
      [0, -9 - h],
      [8, -7 - h],
      [16, -3],
      [31, 2],
      [7, -2],
      [-7, 1],
    ],
    '#b77c40',
  )
  stroke(
    c,
    polygon(
      [
        [-32, 3],
        [-17, -1],
        [0, -9 - h],
        [8, -7 - h],
        [16, -3],
        [31, 2],
      ],
      false,
    ),
    '#92592c',
    1.08,
  )
  ink(c, 'M-24 6 Q-9 2 6 5T37 3 M-1 7Q5 6 14 7', null, '#92592c93', 0.8)
}
function ship(c) {
  ink(c, 'M-34 2Q-1 7 28 1L35 -2L23 10L-23 10Z', '#704633', '#304c46', 1.5)
  ink(c, 'M-31 6Q-2 10 30 5M0 4L0 -43M-20 1L-20 -26M19 3V-26', null, '#343c37', 1.8)
  for (let i of [-1, 0, 1]) {
    c.save()
    c.translate(i * 19, i ? 1 : 0)
    if (i) c.scale(0.58, 0.58)
    ink(
      c,
      'M0 -40Q-12 -37 -17 -28Q-11 -24 -15 -19Q-11 -13 -14 -5L9 -2L8 -31Z',
      i ? '#eeddb0' : '#b44b35',
      '#483e30',
      1.1,
    )
    for (let y = -30; y < -6; y += 6)
      ink(
        c,
        [
          [-12, y],
          [8, y - 2],
        ],
        null,
        '#704629',
        0.66,
      )
    c.restore()
  }
  ink(c, 'M0 -43L21 -39L4 -38L0 -39Z', '#963e29')
  ink(c, 'M-35 12Q-10 9 2 13Q13 10 41 11 M-20 15L6 16M-42 9L-32 8', null, '#fff3d4', 1.6)
}
// Small woodblock illustrations on the larger-scale sheets. The map pin
// remains on the exact travel coordinate just below each illustration.
function roof(c, top, face) {
  ink(c, 'M-13 0V-15H13V0Z', face, '#493928', 1.2)
  ink(c, 'M-9 0V-12H-6V0M-3 -1V-11H3V-1M6 -1V-12H9V-1', '#694337')
  ink(c, 'M-19 -14Q-9 -16 -3 -25H5Q10 -17 19 -14L16 -11Q1 -10 -16 -11Z', top, '#3b3730', 1.5)
  ink(c, 'M-16 -14H16M-11 -22Q0 -20 11 -22', null, '#ffe8b5a0', 1.1)
}
export function hamlet(c, s, x, y, large) {
  const seed = [...s.id].reduce((a, ch) => a * 17 + ch.charCodeAt(0), 31)
  const random = randomSequence(seed)
  const village = s.kind === 'leaf'
  stamp(c, x, y - (village ? 17 : 8), large ? 1.2 : 0.88, () => {
    if (s.kind === 'landmark') {
      if (s.style === 'forest' || s.style === 'garden') {
        for (let i = 0; i < 14; i++)
          stamp(c, random() * 48 - 24, -random() * 19, 1.05 + random() * 0.7, () => pine(c, random))
      } else if (['temple', 'shrine'].includes(s.style)) {
        ink(c, 'M-12 0L-10 -24H10L12 0M-16 -15H16M-20 -26Q0 -21 20 -26', null, '#6d3326', 5)
        ink(c, 'M-12 0L-10 -24H10L12 0M-16 -15H16M-20 -26Q0 -21 20 -26', null, '#c95330', 2)
        ink(c, 'M-21 -29Q0 -24 21 -29', null, '#3f4035', 3)
      } else if (s.style === 'train') {
        ink(
          c,
          'M-23 -1L-14 -7H18L26 -1M-15 -1L-24 -6M-3 -1L-12 -6M9 -1L0 -6M21 -1L12 -6',
          null,
          '#4e473e',
          1.3,
        )
        stamp(c, -8, -6, 0.82, () => roof(c, '#576064', '#efce8d'))
        stamp(c, 12, -6, 0.6, () => roof(c, '#576064', '#efce8d'))
      } else stamp(c, 0, -1, 0.86, () => summit(c, random, s.style === 'snow'))
      return
    }
    const sand = s.country === 'wind',
      mist = s.country === 'water' || s.country === 'rain'
    const tile = mist ? '#35586a' : sand ? '#aa734f' : s.country === 'earth' ? '#66503d' : '#a83922'
    for (let j = 0; j < (village ? 3 : 2); j++) {
      stamp(c, (j - 1) * 21, -4 - random() * 9, 0.9, () => summit(c, random, false))
    }
    for (let j = -2; j <= 2; j++) {
      stamp(c, j * 14, -2 - random() * 5, 0.42 + random() * 0.21, () =>
        roof(c, j === 1 ? tile : '#445454', '#ebcb8c'),
      )
    }
    for (let j = 0; j < (village ? 3 : 1); j++) {
      stamp(c, 0, -14 * j, 1.09 - 0.172 * j, () => roof(c, tile, '#ffdea6'))
    }
    for (let j of [-1, 1]) {
      stamp(c, j * 33, -1, 1.11, () => pine(c, random))
      stamp(c, j * 39, 0, 0.81, () => pine(c, random))
    }
    ink(c, 'M-42 1L41 1M-31 4H18', null, '#5e593c94', 1.31)
  })
}
function flock(c) {
  ink(
    c,
    'M-9 -5Q-4 -6 0 0Q4 -6 10 -6M12 -15Q16 -16 19 -11Q22 -16 26 -15M18 0Q22 -1 25 4Q27 -1 33 -1',
    null,
    '#244942',
    1.85,
  )
}
function vapor(c) {
  ink(
    c,
    'M-89 3H-40C-34 3 -32 -3 -40 -3H-63Q-68 -6 -63 -9H-10C-4 -9 -4 -16 -12 -16H-23Q-29 -19 -23 -22H36Q43 -19 36 -16H19Q12 -14 18 -10H78Q84 -6 78 -3H50Q44 1 50 3H96M-72 9H32Q40 11 33 15H-22',
    '#f9edc184',
    '#f9edc1b0',
    0.98,
  )
}
const swatches = { rock: '#cfb492', mist: '#b6cba2', ice: '#c2d3cc', wood: '#bcc58b', sand: '#e8c283' }
function texture() {
  const random = randomSequence()
  const scale = 1.95
  const image = canvas(width * scale, height * scale)
  const c = image.getContext('2d')
  c.scale(scale, scale)
  c.lineJoin = 'round'
  c.lineCap = 'round'
  const here = (x, y) => c.isPointInPath(coast, x * scale, y * scale)
  c.save()
  // Clip the wash to dry land. The mask is shared by all territorial inks.
  c.clip(coast)
  c.fillStyle = '#ded0a0'
  c.fillRect(0, 0, width, height)
  for (const [land, path] of landforms) {
    const biome = kind(land)
    c.fillStyle = swatches[biome]
    c.fill(path)
    c.globalAlpha = 0.3
    c.fillStyle = land.color
    c.fill(path)
    c.globalAlpha = 1
    c.save()
    c.clip(path)
    const [x, y] = point([land.x, land.z])
    const wash = c.createRadialGradient(x, y, 0, x, y, 308)
    wash.addColorStop(0, '#ffecb286')
    wash.addColorStop(1, '#ffdf9700')
    c.fillStyle = wash
    c.fillRect(x - 309, y - 309, 618, 618)
    c.restore()
  }
  for (let i = 0; i < 2500; i++) {
    const x = random() * width,
      y = random() * height
    if (!here(x, y)) continue
    const r = random() * 67 + 6
    const stain = c.createRadialGradient(x, y, 1, x, y, r)
    stain.addColorStop(0, random() < 0.58 ? '#fff5b866' : '#76602b30')
    stain.addColorStop(1, '#e1de9e00')
    c.fillStyle = stain
    c.fillRect(x - r, y - r, 2 * r, 2 * r)
  }
  stroke(c, coast, '#705a3427', 19)
  stroke(c, coast, '#fff1c884', 11)
  const forest = []
  for (let i = 0; i < 480; i++) {
    const x = random() * width,
      y = random() * height
    if (!here(x, y)) continue
    const found = landforms.find(([, p]) => c.isPointInPath(p, x * scale, y * scale))
    const biome = found ? kind(found[0]) : 'mist'
    const mount = biome === 'rock' || biome === 'ice' || random() < 0.246
    const sand = biome === 'sand' && !mount
    const count = 3 + Math.floor(random() * (mount ? 6 : 11))
    const s = 0.54 + random() * 0.72,
      theta = (random() - 0.5) * 1.95
    for (let j = 0; j < count; j++) {
      const along = (j - count * 0.5) * (mount || sand ? 18 : 9) * s
      const px = x + Math.cos(theta) * along + random() * 11,
        py = y + Math.sin(theta) * along + random() * 18
      if (here(px, py))
        forest.push({ x: px, y: py, s: s * (0.58 + random() * 0.58), mount, sand, ice: biome === 'ice' })
    }
  }
  forest.sort((a, b) => a.y - b.y)
  for (const p of forest)
    stamp(c, p.x, p.y, p.s, () =>
      p.mount ? summit(c, random, p.ice) : p.sand ? dune(c, random) : pine(c, random),
    )
  for (const [, path] of landforms) {
    stroke(c, path, '#fff4c34a', 3)
    c.setLineDash([5, 3.8])
    stroke(c, path, '#90563cc9', 1.53)
    c.setLineDash([])
  }
  c.restore()
  stroke(c, coast, '#fff2c3', 4.1)
  stroke(c, coast, '#534632', 1.67)
  return image
}
// On regional and local sheets the pictograms are engraved afresh instead
// of enlarging the overview. Each cell has a stable, world-anchored seed.
function reliefStamps() {
  const all = {}
  const rnd = randomSequence()
  for (const biome of Object.keys(swatches)) {
    all[biome] = Array.from({ length: 6 }, (_, n) => {
      const tile = canvas(258, 164),
        c = tile.getContext('2d')
      c.translate(129, 99)
      c.scale(2, 2)
      c.lineJoin = 'round'
      c.lineCap = 'round'
      if (n === 0 && biome === 'mist') {
        stamp(c, 0, 0, 0.6, () => vapor(c))
        return tile
      }
      const mountain = n === 0 || n === 2 || (biome === 'rock' && n < 5) || (biome === 'ice' && n < 5)
      for (let i = 0; i < 5; i++) {
        const x = (i - 2) * 15 + 6 * rnd(),
          y = 9 * rnd() + i * 2 - 10,
          s = 0.57 + rnd() * 0.59
        stamp(c, x, y, s, () =>
          mountain ? summit(c, rnd, biome === 'ice') : biome === 'sand' ? dune(c, rnd) : pine(c, rnd),
        )
      }
      return tile
    })
  }
  return all
}
function detail(c, k, x0, y0, w, h, stamps) {
  const inkWeight = 1 / k
  const transform = c.getTransform()
  const frame = new Path2D()
  frame.rect(x0, y0, w / k, h / k)
  c.save()
  c.fillStyle = '#85b6b0'
  c.fill(frame)
  const spacing = 96 / 2 ** Math.round(Math.log2(k))
  const left = Math.floor(x0 / spacing) - 1,
    top = Math.floor(y0 / spacing) - 1
  for (let row = top; row <= (y0 + h / k) / spacing + 1; row++) {
    for (let col = left; col <= (x0 + w / k) / spacing + 1; col++) {
      const random = randomSequence(Math.imul(1664525, col) ^ Math.imul(494171, row) ^ 1283)
      const a = (col + random() * 0.76) * spacing,
        b = (row + random() * 0.76) * spacing
      if (c.isPointInPath(coast, (a - x0) * transform.a, (b - y0) * transform.d)) continue
      stamp(c, a, b, spacing * 0.0083, () => {
        const f = random()
        if (f < 0.049) ship(c)
        else if (f < 0.14) flock(c)
        else
          ink(
            c,
            'M-19 -3Q-16 0 -12 -3T-5 -3T2 -3T9 -3T16 -3M-7 1Q-4 4 0 1T7 1T14 1T21 1',
            null,
            '#efebbd8c',
            1.5,
          )
      })
    }
  }
  // Pale bands of shallow water are drawn with a screen-space width.
  for (const n of [84, 58, 33, 16]) stroke(c, coast, '#fff5b845', n / k)
  c.save()
  c.clip(coast)
  c.fillStyle = '#ebd9aa'
  c.fill(frame)
  const pivot = 67 / k
  for (const [land, path] of landforms) {
    c.fillStyle = swatches[kind(land)]
    c.fill(path)
    c.save()
    c.globalAlpha = 0.23
    c.fillStyle = land.color
    c.fill(path)
    c.restore()
  }
  for (let row = top; row <= (y0 + h / k) / spacing + 1; row++) {
    for (let col = left; col <= (x0 + w / k) / spacing + 1; col++) {
      const random = randomSequence(Math.imul(14620829, col) ^ Math.imul(732529, row) ^ 731821)
      const a = (col + random() * 0.91) * spacing,
        b = (row + random() * 0.91) * spacing
      const land = landforms.find(([, p]) =>
        c.isPointInPath(p, (a - x0) * transform.a, (b - y0) * transform.d),
      )
      const biome = land ? kind(land[0]) : 'mist'
      const r = pivot * (0.7 + random() * 1.34)
      const wash = c.createRadialGradient(a, b, 0, a, b, r)
      wash.addColorStop(0, random() > 0.27 ? '#ffedab9e' : '#61421f42')
      wash.addColorStop(1, '#ecd69600')
      c.fillStyle = wash
      c.fillRect(a - r, b - r, r * 2, r * 2)
      if (random() > 0.56 || k * unit > 0.045) continue
      const tile = stamps[biome][Math.floor(random() * 6)]
      const size = spacing * (0.59 + random() * 0.68)
      c.drawImage(tile, a - size * 0.5, b - size * 0.36, size, size * 0.636)
    }
  }
  // Keep the territorial line below the paths and travel markers.
  for (const [, path] of landforms) stroke(c, path, '#87542b75', 1.18 * inkWeight)
  c.restore()
  stroke(c, coast, '#ffeecc', 5 * inkWeight)
  stroke(c, coast, '#5e5137', 1.86 * inkWeight)
  c.restore()
}
let cached
export function printMap() {
  if (cached) return cached
  const margin = width * 0.32,
    sc = 1.45
  const water = canvas((width + 2 * margin) * sc, (height + 2 * margin) * sc)
  const c = water.getContext('2d')
  c.scale(sc, sc)
  c.translate(margin, margin)
  const wash = c.createLinearGradient(0, -100, 0, height + 100)
  wash.addColorStop(0, '#6f9fa0')
  wash.addColorStop(0.64, '#7bb4b2')
  wash.addColorStop(1, '#89b7ac')
  c.fillStyle = wash
  c.fillRect(-margin, -margin, width + 2 * margin, height + 2 * margin)
  c.lineJoin = 'round'
  for (let i = 16; i > 0; i--) stroke(c, coast, '#fcebb314', i * i * 0.79)
  for (const i of [63, 43, 28, 16, 8]) stroke(c, coast, '#fff4c042', i)
  sea(c)
  const random = randomSequence(),
    marks = []
  for (let i = 0; i < 450; i++) {
    const x = random() * (width + 2 * margin) - margin,
      y = random() * (height + 2 * margin) - margin
    const near = [
      [-65, 0],
      [65, 0],
      [0, -56],
      [0, 56],
      [0, 0],
    ].some(([u, v]) => c.isPointInPath(coast, (x + u + margin) * sc, (y + v + margin) * sc))
    if (near || marks.some(([u, v]) => (x - u) ** 2 + (y - v) ** 2 < 167 ** 2)) continue
    marks.push([x, y])
    stamp(c, x, y, 0.81 + random() * 0.62, [ship, vapor, flock, vapor, flock][marks.length % 5].bind(null, c))
  }
  const relief = texture()
  const paper = grain(c, random),
    stamps = reliefStamps()
  cached = {
    draw(ctx, x, z, s, w, h) {
      const k = s / unit
      const dx = (bounds.west - x) * s + w * 0.5,
        dy = (bounds.north - z) * s + h * 0.5
      ctx.save()
      ctx.translate(dx, dy)
      ctx.scale(k, k)
      if (k < 3.12) {
        ctx.fillStyle = '#7badab'
        ctx.fillRect(-dx / k, -dy / k, w / k, h / k)
        ctx.drawImage(water, -margin, -margin, width + margin * 2, height + margin * 2)
        ctx.drawImage(relief, 0, 0, width, height)
      } else detail(ctx, k, -dx / k, -dy / k, w, h, stamps)
      ctx.save()
      ctx.translate(-dx / k, -dy / k)
      ctx.scale(1 / k, 1 / k)
      localContours(ctx, s, x, z, w, h)
      ctx.restore()
      const line = Math.max(1.05, Math.min(2.2, k * 1.98))
      ctx.lineJoin = 'round'
      ctx.lineCap = 'round'
      ctx.save()
      ctx.clip(coast)
      for (const path of channels) {
        stroke(ctx, path, '#e2efe490', (line + 0.7) / k)
        stroke(ctx, path, '#427e87db', Math.max(line * 0.78, 22 * s) / k)
      }
      ctx.restore()
      ctx.setLineDash([(line * 2.7) / k, (line * 2.1) / k])
      for (const { path, left, right, top, bottom } of routes) {
        if (
          left > x + (w * 0.5 + 4) / s ||
          right < x - (w * 0.5 + 4) / s ||
          top > z + (h * 0.5 + 4) / s ||
          bottom < z - (h * 0.5 + 4) / s
        )
          continue
        stroke(ctx, path, '#fff0c1e0', (line + 1.32) / k)
        stroke(ctx, path, '#84472ddd', line / k)
      }
      ctx.restore()
      ctx.save()
      ctx.globalCompositeOperation = 'overlay'
      ctx.globalAlpha = 0.34
      ctx.fillStyle = paper
      ctx.fillRect(0, 0, w, h)
      ctx.restore()
    },
  }
  return cached
}
