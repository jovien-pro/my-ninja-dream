// Hero's textile atlas. All marks use paths so the game and the offline portrait
// painter produce the same image, including on machines without Japanese fonts.
import { css, TAU, cos } from './moule.js'

const gold = '#edbb61',
  wine = '#771c29',
  red = '#c92d27',
  ink = '#232235'
function path(g, color, points) {
  g.fillStyle = color
  g.beginPath()
  for (const [x, y] of points) g.lineTo(x, y)
  g.closePath()
  g.fill()
}
function fire(g, colour) {
  path(g, colour, [
    [-7, -47],
    [8, -43],
    [5, -24],
    [3, -7],
    [-2, 11],
    [-15, 28],
    [-32, 39],
    [-50, 43],
    [-32, 31],
    [-19, 18],
    [-10, 1],
    [-6, -26],
  ])
  path(g, colour, [
    [-4, -9],
    [3, -15],
    [11, 4],
    [25, 20],
    [49, 34],
    [34, 42],
    [19, 31],
    [6, 14],
    [-1, -1],
  ])
  path(g, colour, [
    [-30, -26],
    [-23, -17],
    [-23, -5],
    [-29, 3],
    [-37, 1],
    [-38, -5],
    [-32, -14],
  ])
  path(g, colour, [
    [29, -33],
    [41, -24],
    [30, -14],
    [12, -5],
    [22, -18],
  ])
}
function shadow(g, colour) {
  const block = (x, y, w, h) => g.fillRect(x, y, w, h)
  g.fillStyle = colour
  for (const y of [-44, -34, -23]) block(-39, y, 42, 5)
  for (const x of [-40, -3]) block(x, -44, 7, 26)
  block(-23, -19, 8, 7)
  block(-47, -12, 56, 5)
  for (const y of [-2, 11]) block(-39, y, 41, 5)
  for (const x of [-39, -4]) block(x, 0, 7, 15)
  path(g, colour, [
    [-21, 14],
    [-14, 14],
    [-14, 39],
    [-20, 44],
    [-33, 34],
    [-21, 36],
  ])
  path(g, colour, [
    [-33, 19],
    [-26, 23],
    [-36, 33],
    [-48, 38],
  ])
  path(g, colour, [
    [-9, 19],
    [3, 24],
    [6, 33],
    [0, 35],
  ])
  for (const [x, y] of [
    [35, -48],
    [38, -23],
    [42, 2],
  ])
    path(g, colour, [
      [x, y],
      [x + 8, y + 7],
      [x - 11, y + 22],
      [x - 33, y + 30],
      [x - 16, y + 18],
    ])
}
function flames(g, left, right, base, height, count) {
  const w = (right - left) / count
  for (let i = 0; i < count; i++) {
    g.save()
    g.translate(left + (i + 0.5) * w, base)
    g.scale(w, height * (0.76 + 0.24 * cos(i * 2.35)))
    const flame = (color, k) => {
      g.save()
      g.scale(1, k)
      g.beginPath()
      g.moveTo(-0.51, 0.01)
      g.lineTo(-0.51, -0.14)
      g.bezierCurveTo(-0.09, -0.22, -0.58, -0.41, -0.19, -0.64)
      g.bezierCurveTo(-0.29, -0.49, -0.13, -0.41, -0.1, -0.39)
      g.bezierCurveTo(0.12, -0.57, -0.23, -0.76, 0.27, -1)
      g.bezierCurveTo(0.01, -0.71, 0.37, -0.7, 0.22, -0.42)
      g.bezierCurveTo(0.38, -0.5, 0.34, -0.6, 0.33, -0.66)
      g.bezierCurveTo(0.65, -0.42, 0.12, -0.33, 0.51, -0.14)
      g.lineTo(0.51, 0.01)
      g.fillStyle = color
      g.fill()
      g.restore()
    }
    flame(gold, 1.05)
    flame(red, 1)
    flame(wine, 0.45)
    g.restore()
  }
}
export function regalia(g, grade, rose, accent) {
  if (grade < 4) {
    // The plate on the brow, separate from the hem and sleeve panels.
    rose(g, 0.5, 0.054, 0.044, [0x202338, 0x712032, accent, 0x202338])
    for (const s of [-1, 1])
      for (const y of [0.028, 0.055, 0.082]) {
        const x = 0.5 + s * 0.121
        for (const [dy, c] of [
          [0, ink],
          [-0.003, 0xeee4cc],
        ]) {
          g.fillStyle = typeof c === 'number' ? css(c) : c
          g.beginPath()
          g.arc(x, y + dy, 0.005, 0, TAU)
          g.fill()
        }
      }
    return
  }
  // Fire on the front of the ceremonial hat.
  g.save()
  g.translate(0.162, 0.747)
  g.scale(0.00174, 0.00232)
  fire(g, wine)
  g.restore()
  // The back is unwrapped as one continuous cloth, from shoulder to hem.
  g.save()
  g.translate(0.34, 0.55)
  g.scale(0.64, 0.435)
  g.fillStyle = gold
  for (const x of [0.009, 0.982]) g.fillRect(x, 0, 0.009, 1)
  g.fillStyle = red
  for (const x of [0.019, 0.97]) g.fillRect(x, 0, 0.011, 1)
  flames(g, 0, 1, 0.993, 0.255, 13)
  g.fillStyle = gold
  g.fillRect(0, 0.989, 1, 0.007)
  // Large red sun behind the crest, hand-lettered title below.
  g.save()
  g.translate(0.5, 0.372)
  g.scale(1.33, 0.72)
  g.fillStyle = red
  g.beginPath()
  g.arc(0, 0, 0.083, 0, TAU)
  g.fill()
  rose(g, 0, 0, 0.078, [0xfff5dc, 0xf5bd6a, accent, 0xffdd9b])
  g.restore()
  for (const [draw, y] of [
    [fire, 0.522],
    [shadow, 0.677],
  ]) {
    g.save()
    g.translate(0.5, y)
    g.scale(0.00203, 0.00146)
    draw(g, ink)
    g.restore()
  }
  g.restore()
  flames(g, 0, 1, 0.291, 0.113, 15)
  flames(g, 0, 1, 0.487, 0.074, 7)
}
