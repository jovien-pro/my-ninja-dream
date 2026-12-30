import * as T from 'three'
import {
  Batch,
  V,
  PI,
  TAU,
  sin,
  cos,
  cylinder,
  tint,
  rand,
  pick,
  seedGeometry,
  LIGHT,
  WOOD,
  CLOTH,
  GLASS,
  GOLD,
  METAL,
} from './geo.js'
import { sign } from './ink.js'
import { steam } from './life.js'
import { contactMap, motes, roomMaterial } from './roomLight.js'
import { buildingPlan, toWorld } from './roomPlan.js'
import { hallShell, furnishHall } from './roomHalls.js'
import { furnishLiving } from './roomLiving.js'
import { furnishCivic } from './roomCivic.js'
import { villager } from './adventureStalls.js'
import { craft } from './roomCraft.js'

const houses = {
  home: ['Maison', 0x426563, 0x954c36, 0x334965],
  tea: ['Maison de thé', 0x4c7049, 0x35615c, 0x9a3946],
  ramen: ['Restaurant de nouilles', 0xb3321b, 0x94251a, 0x842421],
  inn: ['Auberge', 0x394977, 0x784c75, 0x9f4338],
  shop: ['Échoppe', 0x306782, 0x34604c, 0xb45425],
  garden: ['Pavillon du jardin', 0x36594d, 0x204e50, 0x803034],
  library: ['Bibliothèque', 0x275360, 0x34476b, 0x745052],
  dojo: ['Dōjō', 0x354967, 0x97382b, 0x303743],
  clinic: ['Dispensaire', 0x3c8178, 0x468f94, 0x4a748d],
  office: ['Salle du conseil', 0x943124, 0x244661, 0x922424],
  academy: ['Salle de classe', 0x435f5a, 0x3f536e, 0x946636],
  forge: ['Forge', 0x953028, 0x2d3f51, 0x7d3023],
}
export const roomName = (door) => door.name || houses[door.kind][0]

// A continuous ink wash behind the six paper panels. The two sides of the
// house share one texture. The light changes colour with the outside hour.
function hills() {
  const tile = document.createElement('canvas')
  tile.width = 1536
  tile.height = 344
  const ctx = tile.getContext('2d')
  const sky = ctx.createLinearGradient(0, 0, 0, 264)
  sky.addColorStop(0, '#739dae')
  sky.addColorStop(0.64, '#ffe6b4')
  sky.addColorStop(1, '#fff3cd')
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, 1536, 344)
  ctx.fillStyle = '#fff6db'
  ctx.beginPath()
  ctx.arc(pick([205, 622, 875, 1370]), 112, 62, 0, TAU)
  ctx.fill()
  for (let i = 0; i < 145; i++) {
    ctx.fillStyle = '#fff6de45'
    ctx.fillRect(rand(-140, 1536), rand(18, 176), rand(12, 182), rand(1, 4))
  }
  for (const [j, ink] of ['#afad9d', '#818f8b', '#4b6563'].entries()) {
    const phase = rand(0, TAU)
    ctx.fillStyle = ink
    ctx.beginPath()
    ctx.moveTo(0, 350)
    for (let x = 0; x < 1540; x += 2) {
      const y =
        172 +
        58 * j +
        32 * sin(0.017 * x + phase) +
        35 * cos(0.008 * x + phase) +
        8 * sin(0.047 * x) +
        rand(-4, 4)
      ctx.lineTo(x, y)
    }
    ctx.lineTo(1540, 350)
    ctx.fill()
  }
  // Reed and bamboo silhouettes, irregularly leaning out of shot.
  for (let i = 0; i < 16; i++) {
    ctx.save()
    ctx.translate(pick([75, 480, 1050, 1490]) + rand(-75, 75), 350)
    ctx.rotate(rand(-0.34, 0.34))
    ctx.fillStyle = pick(['#213937ab', '#203f42ba', '#24374066'])
    const w = rand(4, 14)
    for (let y = -50; y > -400; y -= 70) {
      ctx.fillRect(0, y, w, 69)
      ctx.fillRect(-1, y + 1, w + 2, 4)
      if (rand() > 0.53) continue
      for (let k = 0; k < 8; k++) {
        ctx.save()
        ctx.translate(w / 2, y)
        ctx.rotate(rand(-2, 2))
        const size = rand(26, 107)
        ctx.beginPath()
        ctx.moveTo(0, 0)
        ctx.quadraticCurveTo(-15, -size * 0.63, 5, -size)
        ctx.quadraticCurveTo(3, -size * 0.39, 0, 0)
        ctx.fill()
        ctx.restore()
      }
    }
    ctx.restore()
  }
  return new T.CanvasTexture(tile)
}

const brass = 0xd7a45c,
  lacquer = 0x39211d,
  ivory = 0xffe6af

function architecture(b, kind, accent, seed) {
  const tatami = ['tea', 'home', 'inn', 'dojo'].includes(kind)
  const stone = kind === 'forge' || kind === 'garden'
  const pale = kind === 'clinic' || kind === 'academy'
  const woodwork = {
    forge: [0x302935, 0x44332f],
    office: [0x702d24, 0x682929],
    dojo: [0x372b2a, 0x342729],
    garden: [0x59422f, 0x643a2c],
    clinic: [0x465958, 0x6a6654],
  }
  const timber = pick(woodwork[kind] || (pale ? [0x926142, 0x825134] : [0x563222, 0x492826, 0x613720]))
  const plaster = pick(
    pale ? [0xd6ded1, 0xd8d6bb] : stone ? [0x887669, 0x97887b] : [0xebbc89, 0xe9cea0, 0xd6b296],
  )
  const wood = (x, y, z, w, h, d, c = timber) => b.box(x, y, z, w, h, d, c, 0, WOOD)
  const heavy = ['forge', 'dojo', 'office'].includes(kind)
  const round = ['tea', 'garden'].includes(kind) || (kind === 'home' && !!(seed & 32))
  const screens = ['inn', 'home', 'office'].includes(kind)
  wood(0, -0.067, 0, 12.2, 0.1, 12.2, 0x331d17)
  const dx = stone ? 1 : tatami ? 2 : 3
  const dz = stone || tatami ? 1 : 0.3
  const floor = stone ? 0x877b72 : tatami ? pick([0xc3ac77, 0xbfab80, 0xcfb981]) : pale ? 0xc39561 : 0x995332
  for (let j = 0; j < 12 / dz; j++) {
    const offset = !tatami && j % 2 ? dx * 0.5 : 0
    for (let i = 0; i < 12 / dx + Number(!!offset); i++) {
      const left = Math.max(-6, -6 + dx * i - offset)
      const right = Math.min(6, -6 + dx * (i + 1) - offset)
      const x = (left + right) * 0.5,
        z = -6 + dz * (j + 0.5)
      b.box(
        x,
        -0.022,
        z,
        right - left - 0.01,
        0.044,
        dz - 0.009,
        tint(floor, rand(0.87, 1.08)),
        0.003,
        stone ? 0 : tatami ? CLOTH : WOOD,
      )
      if (tatami) wood(x, 0.001, z - 0.488, dx, 0.005, 0.038, 0x45473c)
    }
  }
  wood(0, 4.745, 0, 12.2, 0.19, 12.2, pale ? 0xe7dcbf : tint(timber, 1.5))
  for (let i = -5; i <= 5; i++) {
    wood(i, 4.62, 0, 0.063, 0.078, 12)
    wood(0, 4.62, i, 12, 0.081, 0.063)
  }
  for (const z of [-5.8, -2.45, 2.45, 5.8]) {
    wood(0, 4.23, z, 12, 0.43, 0.32)
    wood(0, 3.994, z, 12, 0.045, 0.346, tint(timber, 1.61))
    for (const s of [-1, 1]) {
      wood(s * 5.5, 3.88, z, 1.01, 0.22, 0.33)
      wood(s * 5.63, 3.73, z, 0.78, 0.11, 0.29)
      b.box(s * 5.17, 4.23, z, 0.09, 0.46, 0.34, brass, 0.012, GOLD)
      if (heavy) {
        b.place(s * 5.08, 3.54, z, [0, 0, -s * 0.589], () => wood(0, 0, 0, 1.98, 0.17, 0.211))
        wood(s * 5.45, 3.39, z, 0.91, 0.145, 0.257)
        b.box(s * 5.16, 3.39, z, 0.07, 0.17, 0.288, brass, 0.008, GOLD)
      }
    }
  }
  const lattice = pick([6, 8, 10])
  for (let i = 0; i < 4; i++)
    b.place(0, 0, 0, (i * PI) / 2, () => {
      if (i === 2) return
      b.box(0, 2.3, -6.09, 12.23, 4.8, 0.18, plaster)
      for (const x of [-5.89, -2, 2, 5.89]) {
        wood(x, 2.31, -5.956, 0.198, 4.7, 0.24)
        for (const y of [0.23, 3.67]) b.box(x, y, -5.94, 0.232, 0.205, 0.251, 0x33262a, 0.014, METAL)
      }
      for (const y of [0.12, 0.78, 3.53, 4.33]) wood(0, y, -5.91, 12, 0.179, 0.17)
      for (let j = 0; j < 42; j++)
        wood(-5.86 + (j * 12) / 42, 0.44, -5.967, 0.272, 0.59, 0.071, tint(timber, rand(1.05, 1.55)))
      for (const x of [-4, 0, 4]) {
        // Carved transoms, repeated diagrid between the two upper lintels.
        b.box(x, 3.92, -5.978, 3.79, 0.65, 0.056, tint(accent, 0.68), 0, CLOTH)
        for (let k = -4; k <= 4; k++)
          for (const s of [-1, 1])
            b.place(x + k * 0.41, 3.93, -5.887, [0, 0, s * 0.556], () =>
              wood(0, 0, 0, 0.032, 0.774, 0.049, tint(timber, 1.58)),
            )
        wood(x, 3.934, -5.87, 3.78, 0.036, 0.048, brass)
        if (i % 2 === 0) continue
        if (kind === 'forge') {
          // Slit windows set into courses of dark firebrick.
          for (let row = 0; row < 5; row++)
            for (let col = 0; col < 5; col++)
              b.box(
                x + (col - 2) * 0.75,
                1.05 + row * 0.328,
                -5.954,
                0.741,
                0.319,
                0.14,
                tint(0x664c48, 0.9 + 0.2 * sin(col * 47 + row * 6)),
                0.015,
              )
          b.box(x, 2.973, -5.96, 3.5, 0.9, 0.13, ivory, 0, GLASS)
          for (let j = -5; j <= 5; j++) wood(x + j * 0.33, 3, -5.81, 0.06, 0.98, 0.097)
          wood(x, 2.52, -5.81, 3.6, 0.109, 0.24)
          continue
        }
        if (round && x !== 0) {
          // Circular moon windows with a second, fine brass lip.
          b.place(x, 2.15, -5.975, [PI / 2, 0, 0], () => cylinder(b, 0, 0, 0, 1.19, 0.047, ivory, GLASS, 56))
          b.ring(x, 2.15, -5.87, 1.19, 1.19, 0.089, timber, WOOD, 56, 8)
          b.ring(x, 2.15, -5.849, 1.087, 1.087, 0.018, brass, GOLD, 56)
          for (let j = -4; j <= 4; j++)
            wood(x + j * 0.24, 2.15, -5.887, 0.023, 2 * Math.sqrt(1.34 - (j * 0.24) ** 2), 0.027)
          for (const y of [1.71, 2.59]) wood(x, y, -5.856, 2.17, 0.029, 0.035)
          continue
        }
        b.box(x, 2.15, -5.961, 3.28, 2.49, 0.102, ivory, 0, GLASS)
        for (let j = -lattice / 2; j <= lattice / 2; j++) {
          const edge = j === 0 || Math.abs(j) === lattice / 2
          wood(x + (j * 3.2) / lattice, 2.15, -5.88, edge ? 0.071 : 0.024, 2.54, 0.085)
        }
        for (let j = -3; j <= 3; j++)
          wood(x, 2.15 + j * 0.4, -5.863, 3.27, Math.abs(j) === 3 ? 0.09 : 0.028, 0.085)
        wood(x, 0.879, -5.817, 3.56, 0.087, 0.314, tint(timber, 1.6))
        if (screens && x !== 0) {
          const hem = kind === 'office' ? 2.32 : 2.86
          for (let y = hem; y < 3.51; y += 0.062) {
            const c = kind === 'office' ? accent : tint(0xb48548, 1 + 0.11 * sin(y * 76))
            b.box(x, y, -5.776, 3.34, 0.056, 0.039, c, 0, kind === 'office' ? CLOTH : WOOD)
          }
          for (const s of [-1, 1])
            wood(x + s * 1.38, (hem + 3.46) / 2, -5.75, 0.039, 3.54 - hem, 0.037, brass)
          wood(x, hem, -5.743, 3.48, 0.076, 0.087)
        }
      }
    })
  return round
}

function fittings(b, room, seed, accent, lamps, blocks, use, decorate) {
  const kind = room.style
  let index = 0
  const { slab, foliage, lantern } = craft(b)
  const block = (x, z, w, d, h, bottom = 0) => blocks.push({ x, z, w: w * 0.5, d: d * 0.5, h, bottom })
  function lamp(x, y, z, r, color) {
    if (index < lamps.length) lamps[index++].set(x, y, z, r * r * 21)
    if (y === 3.45 && ['library', 'inn', 'office', 'clinic', 'garden', 'forge'].includes(kind)) {
      // Box lantern: paper behind a fine lattice, hipped cap and a drip tray.
      const beam = kind === 'forge' ? 0x262735 : lacquer
      const paper = kind === 'clinic' ? 0xffecd4 : color
      b.box(x, y, z, 0.45, 0.64, 0.45, paper, 0, LIGHT)
      slab(x, y - 0.36, z, 0.6, 0.06, 0.6, beam, { r: 0.05, lip: 0.02, k: 2 })
      b.box(x, y - 0.322, z, 0.5, 0.018, 0.5, brass, 0, GOLD)
      slab(x, y + 0.34, z, 0.56, 0.045, 0.56, beam, { r: 0.03, lip: 0.015 })
      const eave = (h, w) => [-1, 1].flatMap((s) => [V(x - w * s, y + h, z + w * s), V(x + w * s, y + h, z + w * s)])
      const rows = [
        [0.355, 0.33],
        [0.375, 0.34],
        [0.43, 0.2],
        [0.5, 0.075],
      ].map(([h, w]) => eave(h, w))
      b.skin(rows, (_, j) => (j ? tint(beam, 1.2) : brass), WOOD, false)
      for (let i = 0; i < 4; i++)
        b.place(x, y, z, (i * PI) / 2, () => {
          b.box(0.236, 0, 0.236, 0.048, 0.66, 0.048, beam, 0.01, WOOD)
          for (const h of [-0.17, 0.17]) b.box(0, h, 0.232, 0.44, 0.016, 0.018, beam, 0, WOOD)
          for (const u of [-0.075, 0.075]) b.box(u, 0, 0.234, 0.014, 0.64, 0.016, beam, 0, WOOD)
          b.box(0, -0.255, 0.236, 0.44, 0.13, 0.014, beam, 0, WOOD)
          for (const u of [-0.12, 0, 0.12]) b.box(u, -0.255, 0.245, 0.05, 0.05, 0.006, brass, 0, GOLD)
        })
      return
    }
    lantern(x, y, z, r, color)
  }
  function plant(x, z, size) {
    block(x, z, 0.343 * size, 0.343 * size, 0.83 * size)
    const turn = rand(0, TAU),
      glaze = pick([0x375355, 0x903d2a, 0x575561])
    const stems = []
    for (let j = 0; j < 8; j++) {
      const stem = { h: rand(0.42, 0.79), lean: rand(0.03, 0.24), leaves: [] }
      for (let i = 0; i < 6; i++)
        stem.leaves.push({ turn: rand(-PI, PI), rise: rand(-0.18, 1.09), c: pick([0x456832, 0x69923d, 0x2a5537, 0x92983f]) })
      stems.push(stem)
    }
    // The tallest pots hold canes, whose crown stays clear of the walkway.
    const habit = size > 1.9 ? 2 : Math.abs(Math.round(x * 3) + Math.round(z * 5) + (seed % 7)) % 3
    b.place(x, 0, z, turn, () => foliage(habit, stems, glaze), size)
  }
  function rug(x, z, w, d, color, plain = false) {
    const band = (y, u, v, c) => b.box(x, y, z, u, 0.007, v, c, 0, CLOTH)
    band(0.008, w, d, tint(color, 0.66))
    band(0.013, w - 0.11, d - 0.11, brass)
    band(0.018, w - 0.157, d - 0.157, color)
    const mark = (points, y, c) => b.face(...points.map(([u, v]) => V(x + u, y, z + v)), c, CLOTH)
    for (const i of [-1, 1])
      for (const j of [-1, 1])
        b.place(x + i * (w * 0.5 - 0.245), 0.025, z + j * (d * 0.5 - 0.245), PI / 4, () => {
          b.box(0, 0, 0, 0.18, 0.007, 0.18, brass, 0, CLOTH)
          b.box(0, 0.005, 0, 0.105, 0.007, 0.105, color, 0, CLOTH)
        })
    if (plain) return
    // Knotted fringe on the short ends, a running border of little waves and,
    // on the larger pieces, a medallion under the table.
    const across = w < d,
      long = across ? d : w,
      short = across ? w : d
    const at = (u, v) => (across ? [v, u] : [u, v])
    const knots = Math.round(short / 0.075)
    for (const s of [-1, 1])
      for (let k = 0; k < knots; k++) {
        const v = ((k + 0.5) / knots - 0.5) * short,
          e = (s * long) / 2
        mark([at(e, v - 0.02), at(e, v + 0.02), at(e + s * 0.075, v + 0.012 + 0.01 * sin(k * 5)), at(e + s * 0.075, v - 0.01 + 0.01 * sin(k * 5))], 0.006, k % 2 ? 0xdcc08a : 0xc9a873)
      }
    // Vines run between the bands, drawn as one unbroken ribbon.
    const line = tint(color, 1.6)
    for (const [length, half] of [
      [long, short / 2 - 0.245],
      [short, long / 2 - 0.245],
    ]) {
      const span = length - 0.94,
        n = 2 * Math.round(span / 0.26)
      for (const s of [-1, 1])
        for (let k = 0; k < n; k++) {
          const turn = (p, q) => (length === long ? at(p, q) : at(q, p))
          const u = (k / n - 0.5) * span,
            e = span / n,
            up = k % 2 ? 0.045 : -0.045,
            y = s * half
          mark([turn(u, y + up - 0.012), turn(u + e, y - up - 0.012), turn(u + e, y - up + 0.012), turn(u, y + up + 0.012)], 0.0235, brass)
          mark([turn(u + e, y - up * 0.1), turn(u + e + 0.034, y + up * 0.65), turn(u + e, y + up * 1.4), turn(u + e - 0.034, y + up * 0.65)], 0.0235, line)
        }
    }
    if (short < 1.6 || long < 2.6) return
    const R = short * 0.27
    const q = (t, r) => [r * sin(t), r * cos(t)]
    const petals = (n, r0, r1, c, y) => {
      for (let k = 0; k < n; k++) {
        const a = (k * TAU) / n,
          half = PI / n
        mark([q(a, r0), q(a + half, r0 + (r1 - r0) * 0.42), q(a, r1), q(a - half, r0 + (r1 - r0) * 0.42)], y, c)
      }
    }
    const hoop = (r, e, c, y) => {
      for (let k = 0; k < 32; k++) {
        const a = (k * TAU) / 32,
          d = TAU / 32
        mark([q(a, r - e), q(a + d, r - e), q(a + d, r + e), q(a, r + e)], y, c)
      }
    }
    hoop(R * 1.08, 0.012, brass, 0.0235)
    petals(16, R * 0.5, R, brass, 0.0235)
    petals(16, R * 0.56, R * 0.92, tint(color, 0.7), 0.0245)
    hoop(R * 0.5, 0.012, brass, 0.0245)
    petals(8, R * 0.05, R * 0.47, line, 0.0235)
    petals(8, R * 0.12, R * 0.38, tint(color, 0.7), 0.0245)
  }
  function scroll(x, y, z, w, h) {
    b.box(x, y, z, w, h, 0.036, accent, 0, CLOTH)
    // Brocade bands and two hanging strips frame the brushed panel.
    for (const s of [-1, 1]) {
      b.box(x, y + s * h * 0.405, z + 0.022, w, h * 0.045, 0.012, tint(accent, 1.5), 0, CLOTH)
      b.box(x + s * w * 0.42, y, z + 0.02, w * 0.028, h * 0.78, 0.01, brass, 0, CLOTH)
      b.box(x + s * w * 0.2, y + h * 0.455, z + 0.028, w * 0.05, h * 0.17, 0.008, 0xf1dbac, 0, CLOTH)
    }
    b.box(x, y, z + 0.025, w * 0.8, h * 0.74, 0.028, 0xf1dbac)
    const glyph = pick([0, 4, 16, 23, 31, 34, 35])
    sign(b, x, y, z + 0.044, 0.67 * w, Math.min(w, h * 0.53), glyph)
    b.box(x + 0.24 * w, y - 0.27 * h, z + 0.044, 0.104 * w, 0.104 * w, 0.013, 0xb73b25)
    for (const s of [-1, 1]) {
      const e = w * 0.5
      b.place(x, y + s * h * 0.5, z, [0, 0, PI / 2], () =>
        b.lathe(
          0,
          0,
          0,
          s > 0
            ? [
                [-e - 0.02, 0.026],
                [e + 0.02, 0.026],
              ]
            : [
                [-e - 0.115, 0.03],
                [-e - 0.105, 0.05],
                [-e - 0.05, 0.053],
                [-e - 0.03, 0.036],
                [e + 0.03, 0.036],
                [e + 0.05, 0.053],
                [e + 0.105, 0.05],
                [e + 0.115, 0.03],
              ],
          (_, j) => (s < 0 && (j < 3 || j > 4) ? brass : lacquer),
          WOOD,
          14,
        ),
      )
    }
    b.pipe([V(x - w * 0.3, y + h * 0.51, z), V(x, y + h * 0.5 + w * 0.16, z), V(x + w * 0.3, y + h * 0.51, z)], 0.007, brass, CLOTH, 4)
    b.ball(x, y + h * 0.5 + w * 0.16, z, 0.022, 0.022, 0.03, 0x33262a, METAL, 8)
  }
  const vapour = []
  const tools = { b, use, kind, seed, accent, block, rug, plant, lamp, scroll, vapour }
  if (room.id !== 'main' && room.id !== 'loft') {
    furnishHall(room, tools)
    return vapour
  }
  const shade = kind === 'ramen' || kind === 'forge' ? 0xff622a : pick([0xffc66c, 0xffdb94, 0xff9f51])
  for (const x of [-2.65, 2.65])
    for (const z of [-2.45, 2.45]) {
      cylinder(b, x, 3.78, z, 0.022, 0.38, lacquer, METAL)
      lamp(x, 3.45, z, 0.318, shade)
      b.pipe([V(x, 2.87, z), V(x, 3.07, z)], 0.009, brass, CLOTH, 5)
      b.ball(x, 2.868, z, 0.034, 0.038, 0.034, brass, GOLD, 10)
      b.lathe(
        x,
        2.69,
        z,
        [
          [0, 0.05],
          [0.09, 0.041],
          [0.15, 0.028],
          [0.172, 0.016],
        ],
        (i, j) => tint(accent, i % 2 ? 1.15 : 0.8 + 0.1 * j),
        CLOTH,
        16,
        (p, a, j) => (p.y += j ? 0 : 0.012 * sin(a * 6)),
      )
    }
  const furnish = ['home', 'tea', 'ramen', 'inn', 'shop', 'garden'].includes(kind)
    ? furnishLiving
    : furnishCivic
  furnish(tools)
  if (room.id === 'main') decorate?.(tools)
  return vapour
}

// Each space uses local coordinates for its lamps and contact shadows. Its
// model matrix moves it into the shared continuous interior, including stairs.
export function makeRoom(door, base, celMat) {
  const { kind, seed } = door
  const before = seedGeometry(seed)
  try {
    const plan = buildingPlan(door),
      scene = new T.Scene()
    const print = hills(),
      items = [],
      blocks = [],
      dispose = [],
      levels = []
    const theme = pick(houses[kind].slice(1))
    let host
    for (const [index, room] of plan.zones.entries()) {
      const roomSeed = (seed + Math.imul(index, 0x9e3779b9)) >>> 0
      seedGeometry(roomSeed)
      const group = new T.Group()
      group.position.set(room.x, room.y, room.z)
      group.rotation.y = room.turn
      scene.add(group)
      const mat = index ? roomMaterial(base.uniforms) : base
      const u = mat.uniforms
      const b = new Batch(),
        local = []
      const large = room.id === 'main' || room.id === 'loft'
      const accent = room.id === 'loft' ? pick(houses[room.style].slice(1)) : theme
      u.size.value.set(room.w, room.d)
      u.roundWindows.value = large && architecture(b, room.style, accent, roomSeed)
      hallShell(room, plan.tall, b, accent)
      b.mesh(group, mat).layers.set(2)
      for (const l of u.lamps.value) l.w = 0
      function use(type, x, y, z, yaw = 0, options = {}) {
        const c = cos(room.turn),
          s = sin(room.turn)
        items.push({
          ...options,
          type,
          room,
          x: room.x + x * c + z * s,
          y: room.y + y,
          z: room.z + z * c - x * s,
          yaw: yaw + room.turn,
        })
      }
      const vapour = fittings(b, room, roomSeed, accent, u.lamps.value, local, use, door.decorate)
      b.mesh(group, mat)
      if (room.style === 'steps') {
        for (const s of [-1, 1]) {
          u.lamps.value[s + 3].set(1.64 * s, 1.64, 3.8, 1.28)
          u.lamps.value[s + 5].set(1.64 * s, 6.39, -3.8, 1.28)
        }
      }
      u.contacts.value = contactMap(local, room.w, room.d)
      u.print.value = print
      u.fire.value = Number(room.style === 'forge')
      let plumes, dust
      if (large) dust = motes(group, u.time, rand)
      if (vapour.length) {
        group.updateMatrix()
        for (const plume of vapour) plume.applyMatrix4(group.matrix)
        plumes = steam(scene, { u }, vapour, 0.053).planes
        plumes.layers.set(2)
        // Each serving can move from its tray to the player's hands. The
        // remaining bowls keep their individual columns of steam.
        for (const item of items) {
          if (item.room !== room || !item.dish) continue
          const { batch, plume } = item.dish
          const dish = batch.mesh(group, mat)
          const plumeTransform = new T.Matrix4()
          plumes.getMatrixAt(plume, plumeTransform)
          item.showDish = (visible) => {
            if (dish.visible === visible) return
            dish.visible = visible
            plumes.setMatrixAt(plume, visible ? plumeTransform : new T.Matrix4().makeScale(0, 0, 0))
            plumes.instanceMatrix.needsUpdate = true
          }
          delete item.dish
        }
      }
      if (!index) host = welcome(scene, celMat, kind, seed, accent, local)
      for (const o of local) blocks.push(toWorld(room, o))
      levels.push({ room, group, plumes })
      dispose.push(() => {
        plumes?.dispose()
        plumes?.material.dispose()
        dust?.material.dispose()
        u.contacts.value.dispose()
        u.contacts.value = u.print.value = null
        if (index) mat.dispose()
      })
    }
    return {
      scene,
      plan,
      items,
      blocks,
      host,
      show(zone) {
        // Keep both ends of a flight in sight. Outside its storey, skip
        // the furniture, dust and steam hidden behind an opaque floor.
        for (const { room, group, plumes } of levels) {
          const visible =
            room.style === 'steps' ||
            room.floor === zone.floor ||
            (zone.style === 'steps' && room.floor === zone.floor + 1) ||
            room.style === 'landing' ||
            room.style === 'vestibule' ||
            room.style === 'attic'
          group.visible = visible
          if (plumes) plumes.visible = visible
        }
      },
      dispose() {
        host?.animate.dispose?.()
        scene.traverse((object) => object.geometry?.dispose())
        for (const release of dispose) release()
        print.dispose()
      },
    }
  } finally {
    seedGeometry(before)
  }
}

// Keep the same host and conversation on return visits. Leave the homes,
// council chambers and gardens quiet.
function welcome(scene, mat, kind, seed, accent, blocks) {
  const s = seed & 1 ? 1 : -1
  const spot = {
    ramen: [
      1.32 * s,
      -2.81,
      'Le bouillon mijote depuis hier soir. Tu sens le gingembre ?',
      'Je reconnais les équipes de retour de mission au nombre de bols vides.',
    ],
    inn: [
      -2.91 * s,
      -4.06,
      'Le parquet grince un peu près de l’entrée. Vas-y doucement.',
      'Un voyageur de passage m’a montré son carnet. Il a dessiné tous les ponts de la région.',
    ],
    shop: [
      1.1 * s,
      -3.85,
      'Chaque potière laisse son empreinte sous le pied du vase. Je reconnais les yeux fermés ceux de ma sœur.',
      'J’emballe les commandes de nuit. Les premiers coursiers passent avant le lever du soleil.',
    ],
    tea: [
      1.57 * s,
      -3.44,
      'Une tasse près de la fenêtre ? C’est là que la lumière est la plus douce.',
      'Quand la bouilloire chante, même mes clients les plus bavards se taisent.',
    ],
    clinic: [
      1.77 * s,
      -2.76,
      'Doucement, les blessés dorment encore.',
      'On a parfumé les draps à la menthe pour couvrir l’odeur des remèdes.',
    ],
    academy: [
      0.76 * s,
      -4.53,
      'Tu vois les rangées du fond ? C’est là que j’ai appris à lancer mes premiers avions en papier.',
      'Le dernier élève à quitter la classe est toujours celui qui efface le tableau.',
    ],
    forge: [
      1.55 * s,
      -2.51,
      'Recule un peu quand je trempe la lame. La vapeur monte jusqu’aux poutres.',
      'Les apprentis commencent par les clous. Il en faut plus de cent pour tenir ce toit !',
    ],
    library: [
      -3.45 * s,
      -2.58,
      'Je garde les plus vieux récits du village tout en haut. La dernière crue nous a servi de leçon.',
      'Chaque fois que je range les cartes, je retrouve un itinéraire que je ne connais pas.',
    ],
    dojo: [
      2.28 * s,
      -3.19,
      'Sur le tatami, essaie de marcher sans faire le moindre bruit.',
      'La cible de gauche porte encore la marque de mon premier lancer. Tout en bas, sur le pied.',
    ],
  }[kind]
  if (!spot) return
  const [x, z, ...lines] = spot
  const [name, id, k] = pick([
    ['Hana', 10, 5],
    ['Masao', 8, 3],
    ['Yui', 17, 5],
    ['Jirô', 20, 3],
    ['Chiyo', 9, 5],
    ['Goro', 15, 3],
  ])
  const top = kind === 'clinic' ? 0xefebce : kind === 'ramen' ? 0xdfcdb0 : accent
  const animate = villager(
    scene,
    mat,
    x,
    0,
    z,
    Math.PI - Math.atan2(x, 3 - z) * 0.64,
    id,
    k,
    top,
    kind === 'ramen' ? accent : brass,
    kind,
    name,
  )
  blocks.push({ x, z, w: 0.26, d: 0.25, h: 1.88 })
  if (seed & 8) lines.reverse()
  return { x, z, animate, name, lines }
}
