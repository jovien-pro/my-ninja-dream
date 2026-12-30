import * as T from 'three'
import { css, blend, mix, clamp, step, array, dice, sin, cos, PI, TAU, min, max } from './moule.js'
import { curves, REST } from './tete.js'

// Everything a brush does on a face: complexion, lids, brows, lips, iris.
const W = 1024, H = 1280
const texture = (canvas) => {
  const t = new T.CanvasTexture(canvas)
  t.flipY = true
  t.anisotropy = 8
  t.generateMipmaps = true
  t.minFilter = T.LinearMipMapLinearFilter
  return t
}
const surface = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')] }

export function paintFace(f, look, size = 1) {
  const PX = 6.4 * size, [canvas, g] = surface(W * size, H * size), C = curves(f)
  g.fillStyle = css(look.skin)
  g.fillRect(0, 0, canvas.width, canvas.height)
  // Millimetres, y up, the left of the person on the right of the picture.
  g.setTransform(PX, 0, 0, -PX, 80 * PX, canvas.height - 20 * PX)
  const glow = (x, y, rx, ry, color, a) => {
    g.save()
    g.translate(x, y)
    g.scale(rx, ry)
    const r = g.createRadialGradient(0, 0, 0, 0, 0, 1)
    r.addColorStop(0, css(color, a))
    r.addColorStop(0.5, css(color, a * 0.55))
    r.addColorStop(1, css(color, 0))
    g.fillStyle = r
    g.fillRect(-1, -1, 2, 2)
    g.restore()
  }
  const both = (fn) => { for (const s of [1, -1]) { g.save(); g.scale(s, 1); fn(s); g.restore() } }
  // A stroke with a living width.
  const stroke = (at, wide, color, a = 1, n = 40) => {
    const left = [], right = []
    for (let i = 0; i <= n; i++) {
      const t = i / n, p = at(t), q = at(min(1, t + 0.01)), o = at(max(0, t - 0.01)), dx = q[0] - o[0], dy = q[1] - o[1], l = Math.hypot(dx, dy) || 1, w = wide(t) / 2
      left.push([p[0] - (dy / l) * w, p[1] + (dx / l) * w])
      right.push([p[0] + (dy / l) * w, p[1] - (dx / l) * w])
    }
    g.fillStyle = css(color, a)
    g.beginPath()
    for (const p of [...left, ...right.reverse()]) g.lineTo(p[0], p[1])
    g.fill()
  }
  const { eye: e, nose, mouth } = f, lidUp = (x) => C.lids(x, REST).upper, lidLow = (x) => C.lids(x, REST).lower
  const warm = look.blush, deep = look.shade, full = step(1.3, 5, f.cheek), bridge = step(0.82, 1.56, nose.bridge)
  const cheekX = e.x + 11 - 9 * full, cheekY = e.y - e.low - 11 - 6 * full
  both(() => {
    // A muted, wide wash under the eye, clear of the lower lid.
    glow(cheekX, cheekY + 1, 26 + 5*full, 14 + 5*full, warm, .19 + .2*full)
    glow(cheekX+4,cheekY,17,5,look.skin,.17)
    glow(62, 63, 26, 53, deep, .19)
    glow(22, 107, 17, 15, deep, .106)
    const gleam = look.cheekLight ?? .27
    stroke(t => [cheekX - 6 + 13*t, cheekY + 1 + 4*t], t => 1.23 * sin(PI*t), 0xffedd7, gleam)
    // Eyeshadow: a breath of colour, stronger towards the temple.
    glow(e.x + 9, e.y + e.up * 0.8 + 3, 20, 9, look.shadow, .42)
    glow(e.x + 15, e.y + 1, 9, 6, look.shadow, 0.30)
    glow(e.x - 2, e.y - e.low - 3, 17, 4.5, deep, 0.25)
  })
  // A single, tapered shadow at the underside of the tip. It follows
  // the mesh. The bridge itself is shaded by the changing light.
  const Xn = nose.wide * (7.2 + 1.64*bridge), Yn = nose.y + .05
  stroke(t => [Xn * (2*t-1), Yn - 1.48 - 1.68*sin(PI*t)], t => (6.1+1.3*bridge)*sin(PI*t)**.66, deep, .74)
  stroke(t => [Xn * (.53 + .58*t - .28*t*t), Yn-3.1 + (7+3*bridge)*t], t => 3.4*sin(PI*t), deep, .35)
  // The broken edge on one side of the tip reads as the turn of a plane,
  // even when a soft daylight removes the cast shadow under the nose.
  stroke(t=>[Xn*(.31+.64*sin(t*PI*.72)), Yn - 5.3 + 10*t], t=>(.94 + .38*bridge)*sin(PI*t)**.58, look.fold, .81, 16)
  stroke(t=>[Xn*(.83-.38*t),Yn+2+21*t],t=>1.35*sin(PI*t),look.fold,.14+.21*bridge,20)
  stroke(t=>[-Xn*(.91-.63*t),Yn+.69+16*t],t=>1.54*sin(PI*t),0xfff3d9,.44,16)
  glow(.37, nose.y+.6, 10.1, 6.7, warm, .125)
  glow(0, nose.y - 9, 9, 4, deep, 0.24)
  glow(0, 8, 15, 9, warm, 0.10)
  both(() => {
    // Upper lid: fold, then the liner that the lashes grow from.
    const X = (t) => mix(C.xi, C.xo, t)
    stroke((t) => { const x = X(mix(0.1, 1.04, t)); return [x, lidUp(min(x, C.xo)) + mix(2.2, 5.95, sin(PI * clamp(t * 0.8 + 0.12)))] }, (t) => .16 + .8 * sin(PI * t ** .8), look.fold, .84)
    stroke((t) => [X(t), lidUp(X(t)) + 0.35], (t) => .65 + 2.13 * step(0, .61, t) + .28 * C.sharp * (1 - t), look.lash, 0.95)
    stroke((t) => { const x = X(mix(0.42 - 0.21 * C.sharp, 1, t)); return [x, lidLow(x) - 0.25] }, (t) => .21 + (.77 + .45 * C.sharp) * t ** 1.4, look.lash, .81)
    stroke((t) => { const x = X(mix(0.02, 0.5, t)); return [x, lidLow(x) - 0.2] }, () => 0.28, look.fold, 0.45)
    // Brow: a soft base, then hairs combed outwards.
    const b = f.brow, at = (t) => mix(b.in, b.out, t), hand = dice(11), bold = step(3.2, 7.1, b.thick)
    const weight = t => b.thick * mix(0.25 + 0.54 * bold, 1, step(0, 0.26, t)) * (1 - 0.9 * step((b.peak ?? 0.64) - 0.14 + 0.16 * bold, 1.02, t))
    stroke(t => [at(t), C.browLine(at(t))-.32], t => weight(t)*1.24, blend(look.brow,0x1b0e1e,.42),.97)
    stroke(t => [at(t), C.browLine(at(t))+.37], t => weight(t)*.77, blend(look.brow,look.shadow,.16),.92)
    for (let i = 0; i < 95; i++) {
      const t = i / 95, x = at(t), y = C.browLine(x), w = weight(t), lift = mix(1.25, 0.1, step(0, 0.55, t)), off = hand(-0.5, 0.42) * w, len = mix(3.2, 5.6, t)
      stroke((k) => [x + len * k * cos(lift * (1 - k * 0.6)), y + off + len * k * sin(lift * (1 - k * 0.6)) * 0.55 + (C.browLine(x + len * k) - y) * 0.8 * k], (k) => .37 * (1-k) + .04, look.brow, .44, 6)
    }
    // Small paired accents sit within the same shadow shape.
    stroke(t => [mix(2.46, 6.28, t)*nose.wide, Yn - 3.98 + .69*sin(PI*t)+.64*t],
      t => (.86 + .47 * bridge) * sin(PI * (.05 + .9*t)), look.fold, .87, 14)
  })
  years(g, f, look, { C, stroke, glow, both, lidLow })
  glow(-1.27, nose.y + 2.26, 2.1, 1.35, 0xfff9e3, .79)
  glow(0.4, nose.y + 26, 2.4, 17, 0xffffff, 0.13)
  // Lips.
  const w = mouth.w, seam = (x) => C.lips(clamp(x / w, -1, 1), REST).seam
  const lip = (edge, color, a) => {
    g.fillStyle = css(color, a)
    g.beginPath()
    for (let i = 0; i <= 40; i++) { const x = mix(-w, w, i / 40); g.lineTo(x, seam(x)) }
    for (let i = 40; i >= 0; i--) { const x = mix(-w, w, i / 40); g.lineTo(x, edge(x)) }
    g.fill()
  }
  g.filter = 'blur(' + 2.2 * size + 'px)'
  lip((x) => seam(x) + (1 + mouth.upper * 1.95) * max(0, 1 - (x / w) ** 2) ** 0.8 * (1 - 0.32 * Math.exp(-((x / 2.4) ** 2))), look.lip, .54)
  lip((x) => seam(x) - (1.1 + mouth.lower * 1.8) * max(0, 1 - (x / w) ** 2) ** 0.75, blend(look.lip, 0xffffff, .08), .51)
  g.filter = 'none'
  glow(0, seam(0) - 1.2 * mouth.lower, 5.2, 1.12, 0xfff6d8, .56)
  both(s => glow(w, seam(s * w), 2.6, 1.9, look.seam, 0.53))
  stroke((t) => { const x = mix(-w - 0.6, w + 0.6, t); return [x, seam(clamp(x, -w, w))] }, (t) => 1.31 + .26 * sin(PI*t) + .8 * Math.exp(-(((t - .042)/.05)**2)) + .8 * Math.exp(-(((t-.958)/.05)**2)), blend(look.seam,0x1e0e1b,.46), .95)
  stroke(t=>[mix(-8,8,t),mouth.y-8.6+.8*(2*t-1)**2], t=>2.38*sin(PI*t),deep,.47)
  glow(0, mouth.y-9, 12, 3.7, deep, .22)
  if (look.mark) glow(look.mark[0], look.mark[1], 1.5, 1.5, look.brow, 1)
  look.paint?.(g, { stroke, glow, both, C })
  return texture(canvas)
}

// What time and weather leave on a face: look.age from 0 to 1, look.freckles,
// look.stubble (colours), look.scar [x, y, angle, length].
function years(g, f, look, { C, stroke, glow, both, lidLow }) {
  const { eye: e, nose, mouth } = f, age = look.age || 0, line = blend(look.fold, look.shade, 0.35), d = dice(23)
  if (look.stubble !== undefined) {
    both(() => { glow(44, 20, 24, 26, look.stubble, 0.3); glow(22, 6, 26, 14, look.stubble, 0.34); glow(9, mouth.y + 8.5, 13, 5, look.stubble, 0.3) })
    glow(0, mouth.y - 14, 15, 9, look.stubble, 0.34)
  }
  if (look.freckles !== undefined) both(() => { for (let i = 0; i < 19; i++) glow(d(4, 46), d(58, 76) - 3 * d(), d(0.82, 1.64), d(0.69, 1.52), look.freckles, d(0.45, 0.85)) })
  if (age > 0.05) {
    both(() => {
      glow(47, 47, 13, 24, look.shade, 0.34 * age)
      stroke((t) => [mix(nose.out + 2, mouth.w + 8, t ** 0.75), mix(nose.y, mouth.y - 3, t)], (t) => (0.75 + 0.5 * age) * sin(PI * mix(0.06, 1, t)), line, (0.3 + 0.55 * age) * mix(0.25, 1, step(0.12, 0.55, age)), 20)
      stroke((t) => { const x = mix(C.xi + 2, C.xo - 7, t); return [x, lidLow(x) - 4.6 - 2.4 * sin(PI * t)] }, (t) => 0.85 * sin(PI * t), line, (0.25 + 0.5 * age) * mix(0.2, 1, step(0.12, 0.55, age)), 18)
      if (age > 0.35) for (const k of [-1, 0, 1]) stroke((t) => [C.xo + 5 + 11 * t, e.y + 1 + k * (3 + 5 * t)], (t) => 0.75 * sin(PI * mix(0.2, 1, t)), line, 0.75 * age, 10)
      if (age > 0.6) stroke((t) => [mix(mouth.w + 3, mouth.w + 7, t), mix(mouth.y - 5, mouth.y - 18, t)], (t) => 0.8 * sin(PI * t), line, 0.6 * age, 12)
    })
    if (age > 0.4) for (const [y, w] of [[125, 27], [134, 31], [142, 22]].slice(0, age > 0.7 ? 3 : 2)) stroke((t) => [mix(-w, w, t), y + 1.6 * sin(t * 9 + y)], (t) => 0.85 * sin(PI * t), line, 0.55 * age, 26)
    if (age > 0.5) both(() => stroke((t) => [5.5 - 1.5 * t, mix(f.brow.y - 4, f.brow.y + 6, t)], (t) => 0.75 * sin(PI * t), line, 0.6 * age, 10))
  }
  if (look.scar) {
    const [x, y, a, l] = look.scar, at = (t) => [x + (t - 0.5) * l * cos(a), y + (t - 0.5) * l * sin(a)]
    stroke(at, t => 3.6 * sin(PI * t) ** 0.6, blend(look.skin, look.blush, 0.62), 0.92, 18)
    stroke(t => { const p = at(t); return [p[0] + sin(a), p[1] - cos(a)] }, t => 1.1 * sin(PI * t), 0xffe0c4, 0.8, 18)
    stroke(at, t => 1.35 * sin(PI * t) ** 0.7, look.fold, 0.9, 18)
  }
}

// Iris: deep at the top, luminous below, a crown of fibres round the pupil.
export function paintIris(colors, { pupil, seed } = {}) {
  const S = 256, [canvas, g] = surface(S, S), [dark, mid, light, spark] = colors, hand = dice(seed ?? mid)
  // Keep the eye design stable between the in-game face and its portrait.
  // Amber gets a narrow oval pupil, jade a broad pupil with a luminous rim.
  const red = mid >> 16, green = (mid >> 8) & 255, blue = mid & 255
  const amber = step(0, 110, red - blue), jade = step(0, 100, green - red)
  const oval = 0.92 - 0.19 * amber + 0.08 * jade
  pupil ??= .388 + .031 * jade - .023 * amber
  g.translate(S / 2, S / 2)
  g.scale(S / 2.1, S / 2.1)
  const disc = (r, fill, sx = 1, sy = 1, y = 0) => { g.fillStyle = fill; g.beginPath(); g.ellipse(0, y, r * sx, r * sy, 0, 0, TAU); g.fill() }
  g.save()
  g.beginPath()
  g.ellipse(0, 0, 0.94, 1, 0, 0, TAU)
  g.clip()
  let k = g.createLinearGradient(0, -1, 0, 1)
  k.addColorStop(0, css(dark))
  k.addColorStop(0.34, css(blend(dark, mid, 0.65)))
  k.addColorStop(0.62, css(mid))
  k.addColorStop(1, css(light))
  disc(1.02, k)
  // Fibres.
  g.lineCap = 'round'
  for (let i = 0; i < 170; i++) {
    const a = (i / 170) * TAU + hand(-0.02, 0.02), low = 0.5 + 0.5 * sin(a), r0 = pupil * hand(0.95, 1.2), r1 = hand(0.62, 0.9)
    g.strokeStyle = i % 3 ? css(blend(mid, light, 0.35 + 0.6 * low), 0.16 + 0.3 * low) : css(dark, 0.26)
    g.lineWidth = hand(0.008, 0.024)
    g.beginPath()
    g.moveTo(cos(a) * r0, sin(a) * r0)
    g.lineTo(cos(a) * r1, sin(a) * r1)
    g.stroke()
  }
  // The crescent of light that makes the eye look wet.
  k = g.createRadialGradient(0, 0.62, 0.02, 0, 0.5, 0.62)
  k.addColorStop(0, css(spark, .62))
  k.addColorStop(.45, css(spark, .26))
  k.addColorStop(1, css(spark, 0))
  disc(1, k)
  k = g.createLinearGradient(0, -1, 0, 0.15)
  k.addColorStop(0, css(blend(dark, 0x000000, 0.45), 0.85))
  k.addColorStop(1, css(dark, 0))
  disc(1, k)
  // A broad broken crescent survives the mip levels after the fibres vanish.
  for (const [from, to] of [[0.35, 1.15], [1.32, 2.67]]) {
    g.lineWidth = .067 + .021 * jade
    g.strokeStyle = css(spark, .46)
    g.beginPath()
    for (let i = 0; i <= 18; i++) {
      const a = mix(from, to, i / 18), r = pupil + 0.27
      g.lineTo(r * cos(a) * 0.94, r * sin(a))
    }
    g.stroke()
  }
  for (let i = 0; i < 13; i++) {
    const a = 0.47 + i * 0.18, r = hand(0.56, 0.69)
    g.lineWidth = hand(0.02, 0.052)
    g.strokeStyle = css(spark, hand(0.3, 0.66))
    g.beginPath()
    g.moveTo(r * cos(a), r * sin(a))
    g.lineTo((r + 0.11) * cos(a), (r + 0.11) * sin(a))
    g.stroke()
  }
  // Limbal ring and pupil.
  k = g.createRadialGradient(0, 0, 0.7, 0, 0, 1)
  k.addColorStop(0, css(dark, 0))
  k.addColorStop(0.62, css(dark, 0.45))
  k.addColorStop(1, css(blend(dark, 0x000000, 0.5), 1))
  disc(1.02, k)
  k = g.createRadialGradient(0, 0.02, pupil * 0.7, 0, 0.02, pupil * 1.18)
  k.addColorStop(0, css(blend(dark, 0x000000, 0.7), 1))
  k.addColorStop(0.7, css(blend(dark, 0x000000, 0.6), 0.96))
  k.addColorStop(1, css(dark, 0))
  disc(pupil * 1.2, k, oval, 1.06, 0.02)
  g.restore()
  return texture(canvas)
}
