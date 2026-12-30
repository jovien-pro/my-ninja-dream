// An army on the road, three abreast. Only the first row knows about orders: each
// of the others watches the back in front of it and reacts a little late. Stop
// the head and the whole column folds up like an accordion; let it go and the
// gap runs down to the last row. Nobody is told what the wave looks like.
//   const w = chemin([[x, z], …])               a road, measured in metres
//   const c = colonne(t, { chemin: w, … })      c.ordre = 'halte' | 'va'
const { min, max, hypot, atan2, exp, floor, sin, cos } = Math
const clamp = (x, a = 0, b = 1) => min(b, max(a, x)), wrap = (a) => atan2(sin(a), cos(a)), pas = (k, dt) => 1 - exp(-k * dt)

export function chemin(points, grain = 0.25) {
  const P = [], n = points.length, at = (i) => points[clamp(i, 0, n - 1)]
  // Catmull-Rom through the points, then walked at a constant pace.
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < 40; k++) {
    const u = k / 40, [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)]
    P.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * u + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * u * u + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * u * u * u)))
  }
  P.push(points[n - 1])
  const X = [P[0][0]], Z = [P[0][1]]
  let reste = grain
  for (let i = 1; i < P.length; i++) {
    let [x, z] = P[i - 1]
    let l = hypot(P[i][0] - x, P[i][1] - z)
    while (l >= reste) {
      const q = reste / l
      x += (P[i][0] - x) * q, z += (P[i][1] - z) * q
      X.push(x), Z.push(z)
      l -= reste
      reste = grain
    }
    reste -= l
  }
  const m = X.length, long = (m - 1) * grain
  return {
    long,
    // Before the first point and after the last one, the road goes straight on.
    at(s, out = {}) {
      const u = s / grain, i = clamp(floor(u), 0, m - 2), f = u - i, dx = X[i + 1] - X[i], dz = Z[i + 1] - Z[i], l = hypot(dx, dz) || 1
      out.x = X[i] + dx * f, out.z = Z[i] + dz * f
      // The heading turns between two samples, or a whole row would turn at once.
      const j = clamp(i + (f > 0.5 ? 1 : -1), 0, m - 2), g = f > 0.5 ? f - 0.5 : 0.5 - f, ex = X[j + 1] - X[j], ez = Z[j + 1] - Z[j]
      const tx = dx * (1 - g) + ex * g, tz = dz * (1 - g) + ez * g, tl = hypot(tx, tz) || l
      out.dx = tx / tl, out.dz = tz / tl
      return out
    },
    // Metres along the road of the point nearest to (x, z).
    pres(x, z) {
      let best = 0, d = 1e9
      for (let i = 0; i < m; i++) { const q = hypot(X[i] - x, Z[i] - z); if (q < d) d = q, best = i }
      return best * grain
    },
  }
}

// Where two roads are too close for two columns: a list of [metres on a, metres on b].
export function croise(a, b, large = 2.35, grain = 0.75) {
  const out = [], p = {}, q = {}
  for (let i = 0; i <= a.long; i += grain) {
    a.at(i, p)
    for (let j = 0; j <= b.long; j += grain) if (hypot(b.at(j, q).x - p.x, q.z - p.z) < large) out.push([i, j])
  }
  return out
}
// Seconds before two bodies of men stand on the same metre; Infinity if never.
// A body is { tete, queue, v, glisse }: metres, metres, pace asked for, and how
// far it still goes once it is told to stop.
export function rencontre(a, b, zones) {
  let best = Infinity, ou = null
  const quand = (c, s) => {
    if (s < c.queue - 0.6) return null
    if (s <= c.tete + 0.4) return [0, c.v > 0 ? (s - c.queue) / c.v : Infinity]
    if (c.v > 0) return [(s - c.tete) / c.v, (s - c.queue) / c.v]
    return s <= c.tete + c.glisse ? [0.8, Infinity] : null
  }
  for (const z of zones) {
    const p = quand(a, z[0]), q = p && quand(b, z[1])
    if (!q) continue
    const from = max(p[0], q[0])
    if (from < min(p[1], q[1]) && from < best) best = from, ou = z
  }
  return { dans: best, ou }
}

// `recrute(l, r)` makes the person of lane l (0 left … 2 right) in row r.
//   pace    metres per second       freine  metres it takes to stop
//   suit    seconds a row leaves to the one ahead       raide  moves as one block
//   derive  metres per second sideways while it is held: they look for the road
export function colonne(t, { chemin: route, recrute, rangs = 16, tete = 0, pace = 1.4, freine = 1, suit = 0.45, serre = 0.84, raide = false, derive = 0, dehors = () => true, sort = () => {} }) {
  const { b, army } = t, h = t.hasard, V = pace * suit + serre, rows = [], gens = [], P = {}
  for (let r = 0; r < rangs; r++) rows.push({ r, s: tete - r * V, v: 0, x: 0, z: 0, dx: 0, dz: -1, sorti: false })
  for (const w of rows) for (let l = 0; l < 3; l++) {
    const f = recrute(l, w.r)
    f.etat = 'scene', f.solide = false, f.fige = 1e9
    gens.push({ f, w, l, c: (l - 1) * 0.95 + 0.2 * (h() - 0.5), a: 0.36 * (h() - 0.5), ex: 0, ez: 0, ox: 0, oz: 0, mode: null, libre: false, neuf: true, rit: 0.92 + 0.16 * h() })
  }
  const me = {
    chemin: route, rows, gens, ordre: 'halte', pace, freine, tient: 0, lateral: 0, v: 0, recule: 0, alerte: 0, fige: false,
    get tete() { return rows.find((w) => !w.sorti)?.s ?? route.long },
    get queue() { return rows[rangs - 1].s },
    get fini() { return rows[rangs - 1].sorti },
    // What the forecast of a meeting needs.
    get corps() { return { tete: rows[0].sorti ? route.long : rows[0].s, queue: me.queue, v: me.ordre === 'va' ? me.pace : 0, glisse: (me.v * me.v) / (2 * frein()) } },
    front(out = {}) { const w = rows.find((w) => !w.sorti) ?? rows[rangs - 1]; out.x = w.x, out.z = w.z, out.dx = w.dx, out.dz = w.dz; return out },
    // Everybody walks here, from anything the phase wants to move them by.
    update(dt, heros = null) {
      const va = me.ordre === 'va', a = va ? 1.9 : frein(), but = va ? me.pace : 0
      me.tient = va ? max(0, me.tient - dt * 2) : me.tient + dt
      if (!va && derive) me.lateral += derive * dt * clamp(1 - Math.abs(me.lateral) / 2.4)
      else me.lateral += -me.lateral * pas(0.35, dt)
      if (me.recule > 0) me.recule -= dt
      for (const w of rows) {
        if (w.sorti) continue
        const o = rows[w.r - 1], avant = w.v
        if (me.recule > 0) w.v += (-1.15 - w.v) * pas(5, dt)
        else if (!o || o.sorti || raide) {
          if (raide && o && !o.sorti) w.v = clamp((o.s - w.s - V) * 9 + o.v, 0, me.pace * 1.4)
          else w.v += clamp((o?.sorti && !va ? 0 : but) - w.v, -a * dt, a * dt)
        } else {
          // Late by about a third of a second, and a little keener than needed.
          const veut = clamp((o.s - w.s - serre) / suit, 0, me.pace * 1.3)
          w.v += clamp(veut - w.v, -7 * dt, 2.8 * dt)
          if (o.s - w.s < serre * 0.86) w.v = min(w.v, max(0, o.v))
        }
        w.s += w.v * dt
        w.a = (w.v - avant) / max(dt, 1e-3)
        route.at(w.s, P)
        w.dx = P.dx, w.dz = P.dz
        // The column looks for its way like one long animal, not like a plank.
        const e = me.lateral * exp(-w.r * 0.12) + (derive ? 0.32 * sin(w.s * 0.33) : 0)
        w.x = P.x - P.dz * e, w.z = P.z + P.dx * e
        if (w.s > route.long && dehors(w)) w.sorti = true, sort(w, gens.filter((g) => g.w === w))
      }
      me.v = (rows.find((w) => !w.sorti) ?? rows[0]).v
      for (const g of gens) if (!g.libre) marche(g, dt, heros)
    },
    // A person leaves the ranks: the phase, or the battle, takes them over.
    rend(g) { g.libre = true, (g.f.pas = undefined), (g.f.px = g.f.pz = 0), (g.f.etat = 'libre'), (g.f.solide = true), b.libre(g.f) },
  }
  const frein = () => max(0.4, (me.pace * me.pace) / (2 * max(0.02, me.freine)))
  function marche(g, dt, heros) {
    const { f, w } = g
    if (w.sorti) return
    route.at(w.s + g.a, P)
    const e = me.lateral * exp(-w.r * 0.12) + (derive ? 0.32 * sin(w.s * 0.33) : 0) + g.c
    let x = P.x - P.dz * e, z = P.z + P.dx * e
    // They part around whoever stands on the road with a hand up.
    let ax = 0, az = 0
    if (heros) {
      const dx = x - heros.x, dz = z - heros.z, d = hypot(dx, dz)
      if (d < 1.5) { const cote = (dx * -P.dz + dz * P.dx) >= 0 ? 1 : -1, q = 1.25 * (1 - d / 1.5) ** 0.7; ax = -P.dz * cote * q, az = P.dx * cote * q }
    }
    g.ex += (ax - g.ex) * pas(6, dt), g.ez += (az - g.ez) * pas(6, dt)
    x += g.ex, z += g.ez
    let vite = 3.1
    if (g.mode) {
      // Out of the ranks, and very busy: `mode` gives a place and a gesture.
      const o = g.mode.ou(), dx = o.x - (x + g.ox), dz = o.z - (z + g.oz), d = hypot(dx, dz), q = min(1, (vite * dt) / (d || 1))
      g.ox += dx * q, g.oz += dz * q
    } else if (g.ox || g.oz) {
      const d = hypot(g.ox, g.oz), q = max(0, 1 - (2.3 * dt) / (d || 1))
      g.ox *= q, g.oz *= q
      if (d < 0.02) g.ox = g.oz = 0
    }
    x += g.ox, z += g.oz
    if (g.neuf) g.neuf = false, f.p.x = x, f.p.z = z, f.yaw = atan2(-P.dx, -P.dz)
    const dx = x - f.p.x, dz = z - f.p.z, d = hypot(dx, dz), v = d / max(dt, 1e-3)
    f.p.x = x, f.p.z = z
    f.pas = v
    const recule = me.recule > 0 && !g.mode, cap = g.mode?.regard && v < 1.2 ? atan2(f.p.x - g.mode.regard().x, f.p.z - g.mode.regard().z) : v > 0.5 && !recule ? atan2(-dx, -dz) : atan2(-P.dx, -P.dz)
    f.yaw += wrap(cap - f.yaw) * pas(v > 2.4 ? 11 : 7, dt)
    // A stop is seen in the backs: they lean into it, then forward again.
    const lean = clamp(-0.018 * (w.a ?? 0), -0.1, 0.12) + (me.alerte > 0 && w.r < 2 ? 0.07 * me.alerte : 0)
    f.px = (f.px ?? 0) + (P.dx * lean - (f.px ?? 0)) * pas(8, dt), f.pz = (f.pz ?? 0) + (P.dz * lean - (f.pz ?? 0)) * pas(8, dt)
    const geste = g.mode && v < 0.7 ? g.mode.geste() : null
    if (geste) army.play(f, geste, { fade: 0.18, speed: g.rit })
    else if (v > 2.25) army.play(f, b.geste.course(f), { fade: 0.2 })
    else if (v > 0.2) army.play(f, b.geste.marche(f), { fade: 0.2 })
    // Those who freeze keep the foot they had in the air.
    else if (!me.fige) army.play(f, f.tenue ?? b.geste.repos(f), { fade: 0.3, speed: g.rit })
    if (!geste && v > 0.2) army.advance(f, 0, recule ? -d : d)
    b.pose(f)
  }
  return me
}
