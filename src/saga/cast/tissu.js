import * as T from 'three'
import { css, sin, cos, PI, TAU, array, dice, mix } from './moule.js'

// Embroidery, brocade, piping: one sheet per person, painted once.
export function sheet(size, draw, both = false) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d')
  g.scale(size, size)
  draw(g)
  const t = new T.CanvasTexture(c)
  t.flipY = false
  t.premultiplyAlpha = true
  t.anisotropy = 8
  t.wrapS = T.RepeatWrapping
  if (both) t.wrapT = T.RepeatWrapping
  return t
}
// Five pointed lobes on a stem, the leaf of the maple.
export const MAPLE = (() => {
  const tips = [[0, 1], [0.95, 0.8], [1.78, 0.52]], pts = [[0.06, -0.34], [0.05, -0.02]]
  const right = []
  for (let k = tips.length - 1; k >= 0; k--) {
    const [a, r] = tips[k], at = (b, q) => [sin(b) * q, cos(b) * q]
    if (k === 2) right.push(at(a + 0.42, 0.24))
    right.push(at(a + 0.19, r * 0.55), at(a + 0.22, r * 0.68), at(a + 0.08, r * 0.74), at(a, r))
    if (k) right.push(at(a - 0.08, r * 0.74), at(a - 0.22, r * 0.68), at(a - 0.19, r * 0.55), at((a + tips[k - 1][0]) / 2, 0.36))
  }
  const all = [...pts, ...right]
  return [...all, ...all.filter(([x]) => x > 0.001).reverse().map(([x, y]) => [-x, y])]
})()
export function maple(g, x, y, r, turn, fill, line = null, width = 0.1, sx = 1, sy = 1) {
  g.save()
  g.translate(x, y)
  g.scale(sx, sy)
  g.rotate(turn)
  g.scale(r, -r)
  g.beginPath()
  for (const [a, b] of MAPLE) g.lineTo(a, b)
  g.closePath()
  if (fill !== null) { g.fillStyle = css(fill); g.fill() }
  if (line !== null) {
    g.lineJoin = 'round'
    g.strokeStyle = css(line)
    g.lineWidth = width
    g.stroke()
    g.lineWidth = width * 0.55
    g.beginPath()
    for (const a of [-1.78, -0.95, 0, 0.95, 1.78]) { g.moveTo(0, 0); g.lineTo(sin(a) * (a ? 0.55 : 0.75), cos(a) * (a ? 0.55 : 0.75)) }
    g.stroke()
  }
  g.restore()
}
// A swallow on the wing.
export function swallow(g, x, y, r, turn, fill, sx = 1, sy = 1) {
  g.save()
  g.translate(x, y)
  g.scale(sx * r, sy * r)
  g.rotate(turn)
  g.fillStyle = css(fill)
  g.beginPath()
  g.moveTo(0, -0.62)
  for (const s of [1, -1]) {
    const q = s > 0 ? [[0.12, -0.5, 0.13, -0.3], [0.5, -0.5, 1.05, 0.06], [0.55, -0.12, 0.17, 0.06], [0.12, 0.3, 0.42, 0.95], [0.12, 0.62, 0, 0.42]] : [[-0.12, 0.62, -0.42, 0.95], [-0.12, 0.3, -0.17, 0.06], [-0.55, -0.12, -1.05, 0.06], [-0.5, -0.5, -0.13, -0.3], [-0.12, -0.5, 0, -0.62]]
    for (const p of q) g.quadraticCurveTo(...p)
  }
  g.fill()
  g.restore()
}
// Printed cotton, one tile. Shared by everybody who wears it.
const prints = new Map()
export function print(kind, color, size = 512) {
  const key = kind + color + size
  if (prints.has(key)) return prints.get(key)
  const t = sheet(size, (g) => {
    const spots = [[0.14, 0.18], [0.62, 0.1], [0.36, 0.52], [0.86, 0.47], [0.1, 0.82], [0.64, 0.84]]
    const every = (fn) => { for (const [i, [x, y]] of spots.entries()) for (const a of [-1, 0, 1]) for (const b of [-1, 0, 1]) fn(x + a, y + b, i) }
    g.fillStyle = g.strokeStyle = css(color, 0.92)
    if (kind === 'dot') every((x, y) => { g.beginPath(); g.arc(x, y, 0.026, 0, TAU); g.fill() })
    else if (kind === 'leaf') every((x, y, i) => maple(g, x, y, 0.062, i * 1.1, color, null))
    else if (kind === 'blossom') every((x, y, i) => { for (let k = 0; k < 5; k++) { const a = (k / 5) * TAU + i; g.beginPath(); g.ellipse(x + 0.034 * cos(a), y + 0.034 * sin(a), 0.03, 0.019, a, 0, TAU); g.fill() } })
    else if (kind === 'arc') { g.lineWidth = 0.007; for (let j = -1; j < 9; j++) for (let i = -1; i < 5; i++) for (const r of [0.115, 0.08, 0.045]) { g.beginPath(); g.arc((i + (j % 2) / 2) / 4, j / 8, r, PI, TAU); g.stroke() } }
    else if (kind === 'stripe') for (let i = 0; i < 12; i++) g.fillRect((i + 0.4) / 12, 0, 0.01, 1)
    else if (kind === 'check') { g.globalAlpha = 0.35; for (let i = 0; i < 5; i++) { g.fillRect(i / 5, 0, 0.1, 1); g.fillRect(0, i / 5, 1, 0.1) } }
    else if (kind === 'cross') { g.lineWidth = 0.011; every((x, y) => { g.beginPath(); g.moveTo(x - 0.03, y); g.lineTo(x + 0.03, y); g.moveTo(x, y - 0.03); g.lineTo(x, y + 0.03); g.stroke() }) }
  }, true)
  t.shared = true
  prints.set(key, t)
  return t
}
