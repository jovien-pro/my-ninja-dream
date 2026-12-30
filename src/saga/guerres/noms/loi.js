// The six laws of the great bell, written once for the eight phases.
//   1. The wave leaves from under the bell and goes south. Whoever it touches loses
//      their side, then their name. It slows down with the crowd, never with the hero.
//   2. A name holds if somebody is saying it at the moment the wave goes by.
//   3. A name given back spreads: one to four neighbours, a second later.
//   4. A wrong name sticks, politely, until somebody says the right one.
//   5. What is written stays, but it has to be held and read.
//   6. The hero and Nao feel nothing, and hear nothing: the noise dies, that is all.
// Pure logic, in world metres: everything here plays under Node.
export const VITE = 26, PORTEE = 9
const { hypot, min, max, exp, floor } = Math
// Tools that come down at once would look like a drill: a few people each frame.
const PAR_IMAGE = 10

export function loi(t, { x, z }) {
  const { b } = t, ondes = [], file = [], echos = []
  let coups = 0
  const loin = (p, q) => hypot(p.x - q.x, p.z - q.z)

  // Somebody who can lose their name. `nom` is shown, `vrai` is the right one.
  function inscrit(f, vrai = '') {
    Object.assign(f, { vrai, porte: vrai || true, cendre: 0, gris: 0, dit: 0, vu: 0, tient: false })
    return f
  }
  const nomme = (f) => !!f.porte
  const juste = (f) => !!f.porte && (f.porte === true || f.porte === f.vrai)

  // The bell. `vite` metres a second, `echo` when a cliff sends it back.
  function sonne({ vite = VITE, de = { x, z }, echo = false, loin: portee = 170, passe = null, fini = null } = {}) {
    if (!echo) coups++
    const o = { n: coups, r: 0, avant: 0, vite, de, echo, portee, passe, fini, tenus: 0, pris: 0, vus: new Set() }
    ondes.push(o)
    return o
  }
  // Somebody says that name, now, for `s` seconds.
  const appelle = (f, s = 1.2) => (f.dit = max(f.dit, s))

  function prend(f, o) {
    o.pris++
    f.porte = f.rival = null
    f.gris = 1
    f.dit = 0
    file.push(f)
  }
  // What the body does, a little later than the colour.
  function lache(f) {
    if (f.porte || f.etat === 'terre' || f.etat === 'scene') return
    b.libre(f)
    f.etat = 'libre'
    f.but = f.regard = f.elan = null
    f.assaut = f.alerte = false
    f.tenue = null
    if (f.grain < 0.3) f.tenue = 'oublie'
  }
  // A name comes back, or a wrong one. Returns true when it was the right one.
  function rends(f, nom = f.vrai || true, { propage = true, reste = 22 } = {}) {
    f.porte = nom
    f.gris = 0
    f.tenue = null
    f.dit = max(f.dit, 0.5)
    const bon = juste(f)
    if (bon && propage && reste > 0) echos.push({ f, dans: 1.2 * (0.8 + 0.4 * f.grain), compte: { reste } })
    return bon
  }
  // They call whoever they know: the nearest people who have forgotten.
  function crie({ f, compte }) {
    if (!nomme(f)) return
    const n = 1 + floor(f.grain * 3.99), connus = []
    for (const g of b.tous) if (g !== f && !g.porte && !g.sourd && !g.ferme && g.gris !== undefined && loin(g.p, f.p) < PORTEE) connus.push(g)
    connus.sort((p, q) => loin(p.p, f.p) - loin(q.p, f.p))
    for (const g of connus.slice(0, n)) {
      if (compte.reste-- <= 0) return
      rends(g, g.vrai || true, { propage: false })
      api.reveil?.(g, f)
      echos.push({ f: g, dans: 0.45 + 0.5 * g.grain, compte })
    }
  }

  const api = {
    x, z, ondes, inscrit, nomme, juste, sonne, appelle, rends, reveil: null, touche: null,
    get coups() { return coups }, set coups(n) { coups = n },
    // The front nearest to a point, seen from the bell: metres left before it is there.
    devant(p) {
      let d = Infinity
      for (const o of ondes) { const k = loin(p, o.de) - o.r; if (k > 0 && k < d) d = k }
      return d
    },
    gris: () => b.tous.reduce((n, f) => n + (f.gris === 1), 0),
    // How loud the battle is from here: people who know who they are, and fight. The
    // noise stops where the wave has been, without anything else to compute.
    bruit(p, plein = 90) {
      let n = 0
      for (const f of b.tous) if (f.porte && f.etat === 'lutte') n += 1 / (1 + loin(f.p, p) / 24)
      return min(1, n / plein)
    },
    update(dt) {
      const d = dt * b.tempo
      for (const o of [...ondes]) {
        o.avant = o.r
        o.r += o.vite * d
        for (const f of b.tous) {
          if (f.gris === undefined || o.vus.has(f) || loin(f.p, o.de) > o.r) continue
          o.vus.add(f)
          if (f.sourd) continue
          // Named, and being called at this very moment: the line opens around them.
          if (f.porte && f.dit > 0) o.tenus++, (f.tient = true), o.passe?.(f, true)
          else if (f.porte) prend(f, o), o.passe?.(f, false)
          api.touche?.(f, o)
        }
        if (o.r > o.portee) ondes.splice(ondes.indexOf(o), 1), o.fini?.(o)
      }
      for (let i = 0; i < PAR_IMAGE && file.length; i++) lache(file.shift())
      for (const e of [...echos]) if ((e.dans -= d) <= 0) echos.splice(echos.indexOf(e), 1), crie(e)
      for (const f of b.tous) if (f.gris !== undefined) {
        if (f.dit > 0) f.dit -= d
        // Gone in less than half a second; it takes twice as long to come back.
        const k = f.gris - f.cendre
        if (k) f.cendre = Math.abs(k) < 0.004 ? f.gris : f.cendre + k * (1 - exp(-dt * (k > 0 ? 9 : 3.6)))
      }
    },
    clear() { ondes.length = file.length = echos.length = 0 },
  }
  t.props.add(api)
  return api
}
