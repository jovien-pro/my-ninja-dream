// The archive hoist of the tower, used at night for something else: a beam that
// turns around the crown of lamps, a trolley on it, a rope, and a friend at the
// end of the rope. Pure arithmetic, no mesh: the bench plays it as the game does.
//   polar ground: phi turns, r goes out. y is a height above the floor.
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
export const pivot = 5.86, rMin = 2.7, rMax = 6.9
const g = 9.8

export function potence({ phi = 0, r = 4, corde = 1.25, poids = 1, allonge = 0.62 } = {}) {
  const s = {
    phi, r, vt: 0, vr: 0,
    // Length from the trolley to the belt of whoever hangs, and its speed.
    corde, vc: 0, court: 1.25, long: 5.4,
    // Swing of the body away from the plumb line, along the beam and across it.
    a: 0, b: 0, va: 0, vb: 0,
    poids, allonge, charge: 0, etat: 'libre', depuis: 0, cran: 0,
    get x() { return this.r * Math.sin(this.phi) },
    get z() { return -this.r * Math.cos(this.phi) },
    // Where the body really is.
    get corps() {
      const c = Math.cos(this.phi), n = Math.sin(this.phi), L = this.corde, k = Math.hypot(this.a, this.b), h = Math.sqrt(Math.max(0.2, L * L - k * k))
      return { x: this.x + this.a * n + this.b * c, y: pivot - h, z: this.z - this.a * c + this.b * n }
    },
    get elan() { return Math.hypot(this.a, this.b) },
    get vite() { return Math.hypot(this.va, this.vb) },
  }
  // stick: x across, y out. file: the rope runs. fond: lowest height allowed for the belt.
  s.update = (dt, { x = 0, y = 0, file = false, monte = false, fond = 0.9, frein = 1 } = {}) => {
    s.depuis += dt
    const lourd = 1 + 0.35 * s.charge, vmax = 2.3 / lourd
    const suit = (v, but) => v + clamp(but - v, -(Math.abs(but) > 0.1 ? 5 : 7) * dt, (Math.abs(but) > 0.1 ? 5 : 7) * dt)
    const t0 = s.vt, r0 = s.vr
    s.vt = suit(s.vt, x * vmax)
    s.vr = suit(s.vr, y * vmax * 0.85)
    const q = clamp(s.r + s.vr * dt, rMin, rMax)
    if (q !== s.r + s.vr * dt) s.vr = 0
    s.phi += (s.vt * dt) / Math.max(s.r, 1)
    s.r = q
    // The body follows late, then goes past.
    const L = Math.max(0.9, s.corde), w = g / L, mou = 0.5 * frein * (1 + 0.5 * s.charge)
    s.va += (-w * s.a - mou * s.va - ((s.vr - r0) / dt) * 0.8) * dt
    s.vb += (-w * s.b - mou * s.vb - ((s.vt - t0) / dt) * 0.8) * dt
    s.a += s.va * dt
    s.b += s.vb * dt
    const k = Math.hypot(s.a, s.b), max = Math.min(1.1, L * 0.5)
    if (k > max) { s.a *= max / k; s.b *= max / k; s.va *= 0.6; s.vb *= 0.6 }
    // The rope: runs freely, brakes with a little bounce, comes back by turns of the crank.
    const but = file ? 1.7 : monte ? -(s.charge > 0.8 ? 1.5 : 2.2) : 0
    s.vc += clamp(but - s.vc, -11 * dt, 11 * dt)
    const c0 = s.corde
    s.corde = clamp(s.corde + s.vc * dt, s.court, Math.min(s.long, pivot - fond))
    if (s.corde === c0) s.vc = 0
    // One click of the ratchet every twelve centimetres.
    const n = Math.floor(s.corde / 0.12)
    s.clic = n !== s.cran
    s.cran = n
    return s
  }
  s.pousse = (x, z, force) => {
    const c = Math.cos(s.phi), n = Math.sin(s.phi)
    s.va += (x * n - z * c) * force
    s.vb += (x * c + z * n) * force
  }
  return s
}
