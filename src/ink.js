import * as T from 'three'
import { V, TAU, sin, cos, rand, SIGN, LEAF } from './geo.js'
function canvas(size, paint) {
  const el = document.createElement('canvas')
  el.width = el.height = size
  paint(el.getContext('2d'))
  const tex = new T.CanvasTexture(el)
  tex.anisotropy = 4
  return tex
}
export const words = [
  '火',
  '木ノ葉',
  '一楽',
  'ラーメン',
  '忍',
  '薬',
  '茶',
  '団子',
  '食事処',
  '酒',
  '宿',
  '焼肉',
  '風',
  '湯',
  '寿司',
  '道場',
  '花',
  '甘味',
  '団子屋',
  '忍具',
  '門',
  '市',
  '里',
  '葉',
  '弁当',
  'うどん',
  '祭',
  '魚',
  '天ぷら',
  '氷',
  '麺',
  '森',
  '油',
  '学',
  '木',
  '楽',
]
export function ink(compact = false) {
  return canvas(compact ? 1024 : 2048, (c) => {
    if (compact) c.scale(0.5, 0.5)
    for (let i = 0; i < 64; i++) {
      let word = words[i % words.length],
        x = (i % 8) * 256,
        y = Math.floor(i / 8) * 256
      c.save()
      c.translate(x + 128, y + 128)
      c.textAlign = 'center'
      c.textBaseline = 'middle'
      c.font = '900 203px "Hiragino Mincho ProN","Yu Mincho",serif'
      c.fillStyle = c.strokeStyle = i === 0 ? '#51271e' : i % 3 === 0 ? '#fce5b3' : '#271923'
      if (i >= 36 && i <= 41) {
        const glyph = '一楽ラーメン'[i - 36]
        c.fillStyle = c.strokeStyle = i <= 37 ? '#2d1f24' : '#f9d99b'
        c.lineWidth = 7
        c.fillText(glyph, 0, 11)
        c.strokeText(glyph, 0, 11)
      }
      c.scale(1, 1 / word.length)
      for (let j = 0; j < word.length; j++) {
        if (i >= 36 && i <= 41) {
          rand()
          continue
        }
        c.save()
        c.translate(0, (j - (word.length - 1) * 0.5) * 246 + 13)
        c.rotate(rand(-0.052, 0.052))
        c.lineWidth = 7
        c.strokeText(word[j], 0, 0, 236)
        c.fillText(word[j], 0, 0, 236)
        c.restore()
      }
      c.restore()
    }
  })
}
// Four independently drawn sprays. The grayscale values encode veins and
// self-shading. The mesh supplies species colour and light direction.
export function foliage(compact = false) {
  return canvas(compact ? 768 : 1536, (c) => {
    if (compact) c.scale(0.5, 0.5)
    for (let i = 0; i < 4; i++) {
      c.save()
      c.translate((i % 2) * 768, Math.floor(i / 2) * 768)
      c.beginPath()
      c.rect(4, 4, 760, 760)
      c.clip()
      const flower = i < 2
      const bunches = []
      function branch(x, y, a, l, level) {
        let X = x + cos(a) * l,
          Y = y + sin(a) * l
        c.lineWidth = 0.85 + level * 0.94
        c.strokeStyle = '#483630'
        c.beginPath()
        c.moveTo(x, y)
        c.quadraticCurveTo(x + 0.58 * (X - x), y + 0.63 * (Y - y) + 9, X, Y)
        c.stroke()
        if (level > 1) {
          let count = level >= 4 ? 3 : 2
          for (let k = 0; k < count; k++) {
            let b = (k - (count - 1) * 0.5) * rand(0.49, 0.95)
            branch(X, Y, a + b + rand(-0.23, 0.23), l * rand(0.53, 0.87), level - 1)
          }
        }
        if (level < 4) bunches.push([X, Y, a, level])
      }
      for (let j = -2; j <= 2; j++) branch(378, 703, -1.59 + j * 0.367 + rand(-0.15, 0.15), rand(128, 179), 5)
      for (let [x, y, a, l] of bunches) {
        const shade = rand(0.7, 1.11)
        for (let j = 0; j < (flower ? 9 : 10); j++) {
          let t = Math.min(254, rand(135, 254) * shade + 25 - (31 * y) / 768)
          let X = x + rand(-36, 36),
            Y = y + rand(-31, 32)
          c.save()
          c.translate(X, Y)
          c.rotate(rand(-1.43, 1.43) + a + 1.57)
          const k = rand(0.53, 1.16)
          // Thin out the outermost layer instead of revealing the edges of the sheet.
          const edge = Math.max(0.018, Math.min(1, (378 - Math.hypot(X - 384, Y - 379)) * 0.0128))
          c.scale(k * edge, k * edge)
          c.fillStyle = 'rgb(' + t + ',' + t + ',' + t + ')'
          if (flower && j > 1) {
            c.beginPath()
            for (let f = 0; f < 5; f++) {
              c.moveTo(0, 0)
              c.bezierCurveTo(-9, -7, -7, -18, 0, -13)
              c.bezierCurveTo(8, -18, 10, -6, 0, 0)
              c.rotate(TAU / 5)
            }
            c.fill()
            c.fillStyle = '#be8142'
            c.beginPath()
            c.arc(0, 0, 3.8, 0, TAU)
            c.fill()
          } else {
            c.beginPath()
            c.moveTo(0, 12)
            c.bezierCurveTo(-13, -3, -9, -11, 1, -27)
            c.quadraticCurveTo(18, -4, 0, 12)
            c.fill()
            c.fillStyle = 'rgba(20,29,19,.24)'
            c.beginPath()
            c.moveTo(0, 12)
            c.lineTo(1, -27)
            c.quadraticCurveTo(18, -4, 0, 12)
            c.fill()
            c.lineWidth = 0.9
            c.strokeStyle = '#ccc99e'
            c.beginPath()
            c.moveTo(0, 11)
            c.lineTo(1, -21)
            c.stroke()
          }
          c.restore()
        }
      }
      c.restore()
    }
  })
}
export function quad(b, corners, n, color, kind, x = 0, y = 0, s = 1) {
  if (b.layoutOnly) return
  let start = b.p.length / 3
  b.uvs ??= []
  while (b.uvs.length < start * 2) b.uvs.push(0, 0)
  for (let i = 0; i < 4; i++) {
    b.add(corners[i], Array.isArray(n) ? n[i] : n, color, kind)
    b.uvs.push(x + (i === 1 || i === 2 ? s : 0), y + (i >= 2 ? s : 0))
  }
  b.idx.push(start, start + 1, start + 2, start, start + 2, start + 3)
}
export function sign(b, x, y, z, w, h, i) {
  quad(
    b,
    [
      V(x - w / 2, y - h / 2, z),
      V(x + w / 2, y - h / 2, z),
      V(x + w / 2, y + h / 2, z),
      V(x - w / 2, y + h / 2, z),
    ],
    V(0, 0, 1),
    0xffffff,
    SIGN,
    ((i % 8) + 0.012) / 8,
    (7 - Math.floor(i / 8) + 0.012) / 8,
    0.122,
  )
}
export function spray(b, p, n, size, color) {
  const u = n
    .clone()
    .cross(V(rand(-1, 1), rand(-1, 1), rand(-1, 1)))
    .normalize()
  const v = u.clone().cross(n)
  const corners = [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].map(([x, y]) =>
    p
      .clone()
      .addScaledVector(u, x * size)
      .addScaledVector(v, y * size),
  )
  quad(
    b,
    corners,
    corners.map((r) => r.clone().sub(p).normalize().add(n).normalize()),
    color,
    LEAF,
    0.002,
    0.002,
    0.496,
  )
}
