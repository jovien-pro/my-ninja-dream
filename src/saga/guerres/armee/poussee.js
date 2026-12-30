// A crowd too tight to choose where it goes. Everybody is a soft disc with a
// hard heart; a swell comes from the back, runs towards the wall, and people
// lean, squeeze, make one step and give it back. Nobody is wicked in there: it
// is only weight. The same crowd opens around an umbrella, links arms, and
// lends its hands to a door.
//   const p = poussee(t, { mur, vers: { x: 0, z: -1 } })
//   p.ajoute(f)            a fighter joins; `retire(g)` gives them back
//   p.houle({ force })     one swell. `.s` is how far it has run
//   p.rond(x, z)           a hole in the crowd: `.but` its radius, `.prend()`, `.ferme()`
//   p.serre(x, z)          0 loose … 1 no air left
// `mur(x, z, r)` returns null, or where a body of that radius has to stand.
// With `foyer: { x, z, large }` they all want the same spot, and the swells close
// around it: `long` is then minus the distance left, x counting `large` times.
import { FOULEE } from './gestes.js'
const { abs, min, max, hypot, sin, cos, exp, sqrt, atan2, PI, floor: int, round } = Math, TAU = PI * 2
const COEUR = 0.235, AISE = 0.4, MAILLE = 0.84, COTE = 64
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), cap = (x, z) => atan2(-x, -z)
const LEVE = new Set(['eclaire', 'ombrelle'])

export function poussee(t, { mur = null, vers = { x: 0, z: -1 }, foyer = null, centre = { x: 0, z: 147 }, envie = 0.5, max: N = 380 } = {}) {
  const { b, army } = t, gens = [], houles = [], ronds = [], X = new Float32Array(N), Z = new Float32Array(N), OX = new Float32Array(N), OZ = new Float32Array(N), W = new Float32Array(N), R = new Float32Array(N), P = new Float32Array(N), NX = new Float32Array(N), NZ = new Float32Array(N)
  const tete = new Int32Array(COTE * COTE), suite = new Int32Array(N), ix = new Int32Array(N), iz = new Int32Array(N)
  let time = 0, calme = 1, souffle = 0
  const K = foyer?.large ?? 1, long = (x, z) => (foyer ? -hypot((x - foyer.x) * K, z - foyer.z) : x * vers.x + z * vers.z)
  // Which way somebody standing there wants to go. Close to the spot, less and less.
  const D = { x: 0, z: -1, k: 1 }
  const route = (x, z) => {
    if (!foyer) return (D.x = vers.x), (D.z = vers.z), D
    const dx = (foyer.x - x) * K, dz = foyer.z - z, d = hypot(dx, dz) || 1
    D.x = dx / d, D.z = dz / d, D.k = clamp(d / 1.2)
    return D
  }
  const box = (v, c) => clamp(int((v - c) / MAILLE) + COTE / 2, 0, COTE - 1)

  function ajoute(f, o = {}) {
    if (gens.length >= N) return null
    const g = { f, vx: 0, vz: 0, r: 0.375 + 0.05 * f.grain, serre: 0, but: null, ancre: null, rond: null, lourd: 1, regard: null, yaw: null, geste: null, impose: false, lx: 0, lz: 0, wx: 0, wz: 0, pas: 0, v: 0, vu: t.hasard() * 0.3, px: 0, pz: 0, envie: 0.7 + 0.6 * f.grain, dedans: false, ...o }
    f.etat = 'scene'
    f.solide = false
    f.but = f.regard = f.rival = null
    f.fige = 1e9
    f.suite = f.puis = null
    f.foule = g
    g.px = f.p.x, g.pz = f.p.z
    gens.push(g)
    return g
  }
  function retire(g, etat = 'libre') {
    const i = gens.indexOf(g)
    if (i < 0) return
    gens.splice(i, 1)
    if (g.rond) g.rond.gens = g.rond.gens.filter((o) => o !== g)
    g.f.foule = null
    g.f.px = g.f.pz = 0
    b.libre(g.f)
    g.f.etat = etat
    g.f.solide = true
  }
  // A gesture that the crowd will not change by itself; null gives it back.
  function geste(g, nom, o = {}) {
    g.impose = !!nom
    g.geste = nom
    if (nom) army.play(g.f, nom, { fade: 0.25, again: true, ...o })
    else g.vu = 0
  }

  // ---- one step of everybody
  function pas(h) {
    const arrives = [], n = gens.length, mou = 1 - exp(-h * 7)
    for (let i = 0; i < n; i++) {
      const g = gens[i], p = g.f.p
      OX[i] = p.x, OZ[i] = p.z, R[i] = g.r, W[i] = g.lourd, P[i] = NX[i] = NZ[i] = 0
      let ux = 0, uz = 0
      g.pousse = 0
      const go = route(p.x, p.z)
      g.dx = go.x, g.dz = go.z
      if (g.ancre) {
        const dx = g.ancre.x - p.x, dz = g.ancre.z - p.z, d = hypot(dx, dz) || 1, v = min(g.ancre.pace ?? 2.2, d * 5)
        ux = (dx / d) * v, uz = (dz / d) * v
      } else if (g.but) {
        const dx = g.but.x - p.x, dz = g.but.z - p.z, d = hypot(dx, dz) || 1, v = min(g.but.pace ?? 1.4, d * 3)
        ux = (dx / d) * v, uz = (dz / d) * v
        if (d < (g.but.stop ?? 0.35)) arrives.push([g, g.but.arrive]), (g.but = null)
      } else {
        const e = envie * g.envie * calme * go.k
        ux = go.x * e + 0.06 * sin(time * 0.9 + g.f.grain * 40), uz = go.z * e + 0.06 * sin(time * 0.7 + g.f.grain * 70)
      }
      for (const w of houles) {
        // The front passes, holds for a moment, and lets go.
        const q = (w.s - long(p.x, p.z)) / w.large
        if (q <= 0 || q >= 1) continue
        const k = sin(PI * q ** 0.7) * w.force * (w.poids?.(p) ?? 1)
        if (k > g.pousse) g.pousse = k
        const m = g.ancre ? 0.35 : 1
        ux += go.x * 1.55 * k * m, uz += go.z * 1.55 * k * m
      }
      g.vx += (ux - g.vx) * mou, g.vz += (uz - g.vz) * mou
      X[i] = p.x + g.vx * h, Z[i] = p.z + g.vz * h
    }
    const H = api.heros, hx = H?.x, hz = H?.z, hr = H?.r ?? 0.42
    for (let tour = 0; tour < 2; tour++) {
      tete.fill(-1)
      for (let i = 0; i < n; i++) {
        ix[i] = box(X[i], centre.x), iz[i] = box(Z[i], centre.z)
        const k = iz[i] * COTE + ix[i]
        suite[i] = tete[k], tete[k] = i
      }
      for (let i = 0; i < n; i++) {
        for (let v = max(0, iz[i] - 1); v <= min(COTE - 1, iz[i] + 1); v++) for (let u = max(0, ix[i] - 1); u <= min(COTE - 1, ix[i] + 1); u++) for (let j = tete[v * COTE + u]; j >= 0; j = suite[j]) {
          if (j >= i) continue
          const dx = X[i] - X[j], dz = Z[i] - Z[j], d2 = dx * dx + dz * dz, ai = R[i] + R[j]
          if (d2 >= ai * ai) continue
          const d = sqrt(d2) || 1e-3, a = dx / d, c = dz / d, dur = COEUR * 2 - d, mol = (ai - d) / (ai - COEUR * 2)
          // Soft at first, then somebody's ribs.
          const q = max(dur, 0) * 0.85 + min(mol, 1) * min(1, h * 6) * 0.075, s = W[i] + W[j]
          X[i] += a * q * (W[i] / s), Z[i] += c * q * (W[i] / s)
          X[j] -= a * q * (W[j] / s), Z[j] -= c * q * (W[j] / s)
          if (tour) {
            P[i] += mol, P[j] += mol
            NX[i] += a * mol, NZ[i] += c * mol, NX[j] -= a * mol, NZ[j] -= c * mol
          }
        }
      }
      for (let i = 0; i < n; i++) {
        const g = gens[i]
        if (H) {
          const dx = X[i] - hx, dz = Z[i] - hz, d = hypot(dx, dz), a = hr + 0.24
          if (d < a && d > 1e-3) X[i] += (dx / d) * (a - d) * 0.6, Z[i] += (dz / d) * (a - d) * 0.6
        }
        for (const o of ronds) {
          if (o.r < 0.05 || o === g.rond || o === g.dedans) continue
          const dx = X[i] - o.x, dz = Z[i] - o.z, d = hypot(dx, dz), a = o.r + 0.24
          if (d < a) {
            const q = min(a - d, h * 3.2), k = d > 0.02 ? 1 / d : 0
            X[i] += (k ? dx * k : 1) * q, Z[i] += dz * k * q
            P[i] += 0.6
          }
        }
        const m = mur?.(X[i], Z[i], 0.26)
        if (m) {
          P[i] += min(2, 9 * hypot(m.x - X[i], m.z - Z[i]) / max(h, 1e-3) * 0.05)
          X[i] = m.x, Z[i] = m.z
        }
      }
    }
    for (let i = 0; i < n; i++) {
      const g = gens[i], p = g.f.p, vx = (X[i] - OX[i]) / h, vz = (Z[i] - OZ[i]) / h
      // Whoever is blocked stops wanting to run.
      g.vx += (vx - g.vx) * 0.55, g.vz += (vz - g.vz) * 0.55
      p.x = X[i], p.z = Z[i]
      g.serre += (clamp(P[i] / 5.2) - g.serre) * (1 - exp(-h * 5))
      // Lean: pushed by the swell, by the shoulders behind, and late.
      const f = g.pousse
      let tx = g.dx * 0.3 * f + clamp(NX[i] * 0.05, -0.12, 0.12) + 0.07 * g.vx, tz = g.dz * 0.3 * f + clamp(NZ[i] * 0.05, -0.12, 0.12) + 0.07 * g.vz
      if (g.rond?.pris) { const dx = p.x - g.rond.x, dz = p.z - g.rond.z, d = hypot(dx, dz) || 1, k = 0.13 + 0.12 * f; tx = tx * 0.35 + (dx / d) * k, tz = tz * 0.35 + (dz / d) * k }
      if (g.droit) tx = tz = 0
      g.wx += (58 * (tx - g.lx) - 4.8 * g.wx) * h, g.wz += (58 * (tz - g.lz) - 4.8 * g.wz) * h
      g.lx = clamp(g.lx + g.wx * h, -0.42, 0.42), g.lz = clamp(g.lz + g.wz * h, -0.42, 0.42)
      // A head does not go through the wood.
      const m = mur?.(p.x + g.lx * 1.6, p.z + g.lz * 1.6, 0.2)
      if (m) g.lx = (m.x - p.x) / 1.6, g.lz = (m.z - p.z) / 1.6, g.wx *= 0.3, g.wz *= 0.3
    }
    // Said once everybody has moved: some of them leave the crowd there.
    for (const [g, suite] of arrives) suite?.(g)
  }

  // ---- what their bodies show of it
  function montre(g, dt) {
    const { f } = g, dx = f.p.x - g.px, dz = f.p.z - g.pz, d = hypot(dx, dz)
    g.px = f.p.x, g.pz = f.p.z
    g.v += (d / max(dt, 1e-3) - g.v) * (1 - exp(-dt * 6))
    f.v = g.v
    f.px = g.lx, f.pz = g.lz
    if ((g.pas += d) > 0.4) g.pas = 0, b.pose(f)
    let but = g.yaw ?? cap(g.dx, g.dz) + (f.grain - 0.5) * 1.1
    if (g.regard) but = cap(g.regard.x - f.p.x, g.regard.z - f.p.z)
    else if (g.but && g.v > 0.5 && !g.recule) but = cap(dx, dz)
    f.yaw += wrap(but - f.yaw) * (1 - exp(-dt * (g.regard || g.but ? 6 : 2.2)))
    if (!g.impose && (g.vu -= dt) < 0) {
      g.vu = 0.28 + 0.22 * f.grain
      const pres = !g.rond && ronds.some((o) => !o.pris && o.r > 0.3 && hypot(f.p.x - o.x, f.p.z - o.z) < o.r + 0.75)
      const haut = f.kit === 'parapluie' ? 'ombrelle' : f.style === 'eclaire' ? 'eclaire' : null
      const nom = haut && !g.rond?.pris ? (g.v > 0.55 ? haut + 'Marche' : haut)
        : g.rond?.pris && !g.enroute ? 'cordon'
          : pres && g.v > 0.25 ? 'ecarte'
            : g.v > 2.3 ? 'courseLibre' : g.v > 0.95 || (g.v > 0.3 && g.serre < 0.16) ? 'marcheLibre'
              : g.v > 0.24 ? 'serrePas'
                : g.serre > 0.22 ? (f.grain > 0.62 ? 'serreDos' : 'serre') : 'regarde'
      if (nom !== g.geste) army.play(f, (g.geste = nom), { fade: LEVE.has(nom) ? 0.3 : 0.24, at: 0, speed: 0.8 + 0.45 * f.grain })
    }
    if (g.geste && FOULEE[g.geste] && d > 0) army.advance(f, 0, d)
  }

  // ---- a hole
  function rond(x, z, o = {}) {
    const a = {
      x, z, r: 0, but: 0.6, vite: 1.35, pris: false, gens: [], ...o,
      // The people around take each other's arm: the hole stays.
      prend(rayon = a.r) {
        a.pris = true
        a.r = a.but = rayon
        const n = round((TAU * (rayon + 0.2)) / 0.74), pris = new Set(), slots = []
        for (let i = 0; i < n; i++) {
          const w = ((i + 0.5) * TAU) / n, u = x + (rayon + 0.2) * sin(w), v = z + (rayon + 0.2) * cos(w)
          if (mur?.(u, v, 0.24) || ronds.some((q) => q !== a && q.pris && hypot(u - q.x, v - q.z) < q.r + 0.1)) continue
          slots.push({ x: u, z: v })
        }
        // Nearest first, and never somebody who already holds another hole.
        const libres = gens.filter((g) => !g.rond && !g.ancre && !g.but && !g.dedans && !g.impose && !LEVE.has(g.f.style) && g.f.kit !== 'parapluie' && hypot(g.f.p.x - x, g.f.p.z - z) < rayon + 3.4)
        // `vides`: the places nobody was near enough to take.
        a.vides = []
        for (const s of slots) {
          let best = null, far = 2.6
          for (const g of libres) { const d = hypot(g.f.p.x - s.x, g.f.p.z - s.z); if (d < far && !pris.has(g)) far = d, best = g }
          if (!best) { a.vides.push(s); continue }
          pris.add(best)
          Object.assign(best, { rond: a, ancre: s, regard: { x, z }, lourd: 0.22, enroute: true, vu: 0.35 + 0.2 * best.f.grain })
          a.gens.push(best)
        }
        return a
      },
      ferme() {
        a.but = 0
        a.pris = false
        a.fini = true
        for (const g of a.gens) Object.assign(g, { rond: null, ancre: null, regard: null, lourd: 1, vu: 0.2 * g.f.grain })
        a.gens = []
      },
    }
    ronds.push(a)
    return a
  }

  const api = {
    gens, houles, ronds, ajoute, retire, geste, rond, heros: null,
    get envie() { return envie },
    set envie(v) { envie = v },
    // 1: everybody wants the wall. 0: they wait, and the pressure goes down.
    get calme() { return calme },
    set calme(v) { calme = v },
    houle({ force = 1, vite = 4, large = 2.9, de = null, fin = null, poids = null, passe = null } = {}) {
      const s = de ?? Math.min(...gens.map((g) => long(g.f.p.x, g.f.p.z))) - 0.4
      const w = { s, vite, large, force, fin: fin ?? Math.max(...gens.map((g) => long(g.f.p.x, g.f.p.z))) + 1, poids, passe }
      houles.push(w)
      return w
    },
    long,
    serre(x, z, r = 1.3) {
      let s = 0, n = 0
      for (const g of gens) if (abs(g.f.p.x - x) < r && abs(g.f.p.z - z) < r) s += g.serre, n++
      return n ? (s / n) * min(1, n / 4) : 0
    },
    // Who stands closest to a point, among those who are nobody's yet.
    pres(x, z, far = 3, test = () => true) {
      let best = null
      for (const g of gens) { const d = hypot(g.f.p.x - x, g.f.p.z - z); if (d < far && !g.rond && !g.but && !g.impose && test(g)) far = d, best = g }
      return best
    },
    get souffle() { return souffle },
    update(dt) {
      dt *= b.tempo
      if (!(dt > 0)) return
      time += dt
      for (const w of [...houles]) {
        w.s += w.vite * dt
        w.passe?.(w, dt)
        if (w.s - w.large > w.fin) houles.splice(houles.indexOf(w), 1)
      }
      for (const o of [...ronds]) {
        o.r += clamp(o.but - o.r, -dt * 2.4, dt * o.vite)
        if (o.fini && o.r < 0.05) ronds.splice(ronds.indexOf(o), 1)
        for (const g of o.gens) if (g.enroute && hypot(g.f.p.x - g.ancre.x, g.f.p.z - g.ancre.z) < 0.16) g.enroute = false, (g.vu = 0)
      }
      const k = max(1, Math.ceil(dt / 0.02))
      for (let i = 0; i < k; i++) pas(dt / k)
      let s = 0
      for (const g of gens) montre(g, dt), (s += g.serre)
      souffle = gens.length ? s / gens.length : 0
    },
    // Lets everybody settle before the picture opens.
    tasse(seconds = 3) { for (let i = 0; i < seconds * 30; i++) time += 1 / 30, pas(1 / 30); for (const g of gens) g.px = g.f.p.x, g.pz = g.f.p.z, (g.lx = g.lz = g.wx = g.wz = 0), b.pose(g.f) },
    clear() { gens.length = houles.length = ronds.length = 0 },
  }
  t.props?.add(api)
  return api
}
