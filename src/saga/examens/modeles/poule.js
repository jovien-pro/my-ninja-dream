import { Batch, V, CLOTH, GOLD, METAL, CLOTH as LEATHER, TAU, PI, array, tint, mix, clamp, group } from '../../../geo.js'
import { spline, sweep, rings, tube, curve, blend, smooth } from '../../../loft.js'
import { cord } from '../../epreuves/action/shapes.js'

// Capitaine, the hen of Ritsu. Thirty-eight centimetres of authority: a round
// body, a neck that keeps the head still while the feet move, and wings that
// open for balance. Faces -z like everybody.
const rust = 0xb5622e, dark = 0x5a2c1c, cream = 0xf2dcae, gold = 0xe0a040, comb = 0xd5342c, horn = 0xe6b04a
const down = CLOTH
const speck = (p, k = 1) => 0.88 + 0.16 * Math.sin(p.x * 210 + Math.sin(p.z * 160) * 2) * Math.sin(p.y * 190) * k

function feather(b, points, width, color, tip, curl = 0.12) {
  const line = curve(points, 8), n = line.length
  const rows = line.map((p, i) => {
    const t = i / (n - 1), w = width * Math.sin(PI * Math.min(1, 0.18 + t * 0.82)) ** 0.7, along = V().subVectors(line[Math.min(n - 1, i + 1)], line[Math.max(0, i - 1)]).normalize()
    const side = along.clone().cross(V(0, 1, 0.001)).normalize(), up = side.clone().cross(along)
    return array(8, (k) => { const a = (k / 8) * TAU; return p.clone().addScaledVector(side, Math.cos(a) * w).addScaledVector(up, Math.sin(a) * 0.0035 - curl * w * Math.cos(a) ** 2) })
  })
  sweep(b, rows, (p, i, j) => blend(color, tip, smooth(0.45, 0.95, j / (n - 1))), down)
}

export function poule(parent, mat) {
  const root = group(parent), body = group(root, 0, 0.205, 0), neck = group(body, 0, 0.065, -0.085), head = group(neck, 0, 0.115, -0.028)
  root.name = 'Capitaine'
  {
    const b = new Batch()
    // [back z, back y, belly z, belly y, half width, widest]
    const table = spline([
      [-0.137, 0.05, -0.139, 0.03, 0.012, 0.5], [-0.128, 0.088, -0.137, -0.012, 0.052, 0.55], [-0.095, 0.112, -0.112, -0.062, 0.083, 0.6],
      [-0.04, 0.1, -0.05, -0.1, 0.102, 0.6], [0.02, 0.088, 0.015, -0.108, 0.106, 0.58], [0.078, 0.1, 0.07, -0.088, 0.093, 0.55],
      [0.118, 0.13, 0.116, -0.04, 0.062, 0.52], [0.148, 0.158, 0.15, 0.022, 0.032, 0.5], [0.163, 0.17, 0.166, 0.08, 0.01, 0.5],
    ], 5)
    sweep(b, rings(table, 26, (p, a, j) => {
      const row = Math.sin(j * 1.35 + (Math.round((a / TAU) * 26) % 2 ? 1.6 : 0))
      p.x *= 1 + 0.022 * row
      p.y += 0.0022 * row
    }), (p) => tint(blend(rust, cream, smooth(-0.02, -0.095, p.y) * 0.85), speck(p)), down)
    // Tail, two fans of curved feathers.
    for (let i = 0; i < 9; i++) {
      const s = i % 2 ? 1 : -1, k = Math.ceil(i / 2) / 4
      feather(b, [[s * 0.012 * k, 0.115, 0.118], [s * 0.035 * k, 0.2 - 0.02 * k, 0.168], [s * 0.056 * k, 0.262 - 0.055 * k, 0.225 + 0.01 * k]], 0.021, i % 3 ? dark : 0x33202a, 0x1f2c34)
    }
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) feather(b, [[s * (0.02 + 0.012 * i), 0.1, 0.09], [s * (0.035 + 0.017 * i), 0.13 - i * 0.012, 0.15], [s * (0.045 + 0.02 * i), 0.12 - i * 0.022, 0.196]], 0.015, rust, dark)
    b.mesh(body, mat)
  }
  {
    const b = new Batch(), line = curve([[0, -0.045, 0.03], [0, 0.0, 0.008], [0, 0.055, -0.014], [0, 0.112, -0.03]], 14)
    sweep(b, tube(line, array(15, (i) => mix(0.069, 0.036, smooth(0, 1, i / 14))), 20, (a, j) => 1 + 0.07 * Math.sin(a * 10 + j * 1.1)), (p) => tint(blend(gold, rust, smooth(0.075, -0.02, p.y)), speck(p, 1.4)), down)
    // Her rank: a teal kerchief, knotted by Ritsu every morning.
    b.pipe(array(25, (i) => { const a = (i / 24) * TAU; return V(0.063 * Math.sin(a), 0.0 - 0.012 * Math.cos(a), 0.006 + 0.064 * -Math.cos(a)) }), 0.0095, 0x3a8f88, CLOTH, 8)
    b.skin([[V(-0.045, -0.004, -0.052), V(0, 0.006, -0.066), V(0.045, -0.004, -0.052)], [V(-0.024, -0.032, -0.063), V(0, -0.03, -0.074), V(0.024, -0.032, -0.063)], [V(-0.002, -0.066, -0.06), V(0, -0.067, -0.061), V(0.002, -0.066, -0.06)]], (i, j) => tint(0x3a8f88, 1.05 - 0.1 * j), CLOTH, true, false)
    b.mesh(neck, mat)
  }
  const lids = []
  {
    const b = new Batch()
    b.ball(0, 0.012, -0.004, 0.036, 0.036, 0.041, (i, j) => tint(gold, 0.96 + 0.05 * Math.sin(i * 2 + j)), down, 18)
    for (const s of [-1, 1]) {
      b.ball(s * 0.0265, 0.013, -0.018, 0.0155, 0.0155, 0.0155, comb, LEATHER, 12)
      b.ball(s * 0.0355, 0.0165, -0.0215, 0.0072, 0.0082, 0.0082, 0xf6c04a, METAL, 12)
      b.ball(s * 0.0405, 0.0165, -0.0228, 0.0036, 0.0048, 0.0048, 0x140d0c, METAL, 10)
      b.ball(s * 0.0125, -0.03, -0.034, 0.0095, 0.021, 0.0105, comb, LEATHER, 12)
    }
    sweep(b, rings([[-0.034, 0.0175, -0.034, -0.0085, 0.0145], [-0.048, 0.0135, -0.046, -0.0065, 0.0105], [-0.061, 0.006, -0.058, -0.004, 0.0052], [-0.067, -0.0015, -0.066, -0.004, 0.0008]], 12), (p) => tint(horn, p.y < 0 ? 0.82 : 1), METAL)
    // Comb: five points on a flat blade.
    const n = 21, crest = (i) => { const t = i / (n - 1); return [0.006 - 0.052 + t * 0.082, 0.032 + 0.026 * Math.sin(PI * Math.min(1, t * 1.06)) * (0.62 + 0.38 * Math.abs(Math.sin(t * PI * 4.5)))] }
    sweep(b, array(n, (i) => { const [z, y] = crest(i); return array(8, (k) => { const a = (k / 8) * TAU; return V(0.0052 * Math.sin(a) * (0.6 + 0.4 * -Math.cos(a)), mix(0.022, y, 0.5 - 0.5 * -Math.cos(a) * -1), z) }) }), () => comb, LEATHER)
    b.mesh(head, mat)
    for (const s of [-1, 1]) {
      const lid = group(head, s * 0.0265, 0.013, -0.018), q = new Batch()
      q.ball(s * 0.008, 0.0035, -0.003, 0.0098, 0.0098, 0.0098, tint(gold, 0.86), LEATHER, 10)
      q.mesh(lid, mat)
      lids.push(lid)
    }
  }
  const wings = [-1, 1].map((s) => {
    const w = group(body, s * 0.082, 0.058, -0.048), b = new Batch()
    sweep(b, rings(spline([[-0.022, 0.026, -0.026, -0.006, 0.008], [0.0, 0.034, -0.006, -0.044, 0.017], [0.045, 0.028, 0.038, -0.062, 0.017], [0.095, 0.014, 0.09, -0.05, 0.012], [0.135, -0.006, 0.134, -0.028, 0.004]], 4), 16, (p) => { p.x += s * 0.014 }), (p) => tint(blend(rust, dark, smooth(0.03, 0.13, p.z)), speck(p, 1.6)), down)
    for (let i = 0; i < 6; i++) feather(b, [[s * 0.022, -0.012 - i * 0.006, 0.02 + i * 0.006], [s * 0.028, -0.026 - i * 0.004, 0.08 + i * 0.004], [s * 0.022, -0.03 + i * 0.006, 0.138 + 0.006 * Math.sin(i * 2)]], 0.0125, i % 2 ? dark : rust, 0x33202a, 0.05)
    b.mesh(w, mat)
    return w
  })
  const legs = [-1, 1].map((s) => {
    const leg = group(body, s * 0.045, -0.078, 0.006), shin = group(leg, 0, -0.045, 0.008), b = new Batch(), q = new Batch()
    b.lathe(0, 0, 0, [[-0.052, 0.012], [-0.03, 0.021], [0, 0.034], [0.022, 0.03]], (i, j) => tint(cream, 0.86 + 0.05 * j), down, 14)
    b.mesh(leg, mat)
    q.pipe([V(0, 0.004, 0), V(0, -0.03, -0.003), V(0, -0.074, 0)], [0.0068, 0.0056, 0.006], horn, LEATHER, 8)
    for (const a of [-0.5, 0, 0.5]) q.pipe([V(0, -0.074, 0), V(0.028 * Math.sin(a), -0.077, -0.028 * Math.cos(a)), V(0.05 * Math.sin(a), -0.0805, -0.05 * Math.cos(a))], [0.0058, 0.0048, 0.0018], horn, LEATHER, 7)
    q.pipe([V(0, -0.074, 0), V(0, -0.079, 0.026)], [0.0052, 0.002], horn, LEATHER, 7)
    if (s < 0) cord(q, array(9, (i) => V(0.009 * Math.sin((i / 8) * TAU), -0.05, 0.009 * Math.cos((i / 8) * TAU))), 0.0032, 0xd9b867)
    q.mesh(shin, mat)
    return { leg, shin, s }
  })
  let walk = 0, flap = 0, peck = 0, sit = 0, blink = 2, gaze = 0, look = 0, next = 1
  return {
    root, body, head,
    get eye() { return 0.4 },
    // speed in m/s; state: 'marche', 'picore', 'vole', 'assise', 'porte', 'raide'
    pose(t, dt, speed = 0, state = 'marche') {
      if (state === 'raide') return
      walk += dt * Math.min(26, 5 + speed * 7.5) * (speed > 0.05 ? 1 : 0)
      const ease = 1 - Math.exp(-dt * 10)
      flap = mix(flap, state === 'vole' ? 1 : clamp((speed - 3) / 3) * 0.4, ease)
      peck = mix(peck, state === 'picore' ? 1 : 0, ease)
      sit = mix(sit, state === 'assise' || state === 'porte' ? 1 : 0, ease)
      if ((next -= dt) < 0) {
        look = (Math.random() - 0.5) * 1.9
        next = 0.4 + Math.random() * 1.5
      }
      gaze = mix(gaze, peck > 0.4 ? 0 : look, 1 - Math.exp(-dt * 22))
      const stride = speed > 0.05 ? 1 : 0, saw = ((walk / PI) % 1 + 1) % 1, hold = saw < 0.7 ? mix(0.014, -0.02, saw / 0.7) : mix(-0.02, 0.014, (saw - 0.7) / 0.3)
      body.position.y = 0.205 - sit * (state === 'porte' ? 0 : 0.105) + stride * 0.006 * Math.abs(Math.sin(walk)) + flap * 0.012 * Math.sin(t * 34)
      body.rotation.set(-peck * 0.55 + clamp(speed / 7) * -0.16, 0, stride * 0.05 * Math.sin(walk))
      const dip = peck * (0.5 + 0.5 * Math.sin(t * 9))
      neck.rotation.x = -peck * 0.75 - dip * 0.7 - clamp(speed / 6) * 0.35
      neck.position.z = -0.085 + stride * hold * 1.3
      head.rotation.set(0.32 * peck - neck.rotation.x * 0.55 - body.rotation.x * 0.7, gaze * (1 - peck), gaze * 0.16)
      wings.forEach((w, i) => {
        const s = i ? 1 : -1, beat = Math.sin(t * 34)
        w.rotation.z = s * (0.04 + flap * (0.95 + 0.75 * beat))
        w.rotation.y = s * flap * 0.5
        w.rotation.x = -flap * 0.16 * beat
      })
      for (const { leg, shin, s } of legs) {
        const a = Math.sin(walk + (s > 0 ? PI : 0)), up = Math.max(0, Math.cos(walk + (s > 0 ? PI : 0)))
        leg.rotation.x = -body.rotation.x + stride * a * 0.62 + sit * 1.05 + flap * 0.3 * (speed < 0.05 ? 1 : 0)
        shin.rotation.x = -stride * up * 0.95 - sit * 1.9
      }
      if ((blink -= dt) < 0) blink = 1.2 + Math.random() * 3
      for (const lid of lids) lid.rotation.x = blink < 0.09 ? -0.9 : 0.5
    },
    dispose() {
      root.removeFromParent()
      root.traverse((o) => o.geometry?.dispose())
    },
  }
}
