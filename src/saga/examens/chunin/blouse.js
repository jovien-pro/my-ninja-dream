import { Matrix4 } from 'three'
import { Batch, V, PI, CLOTH, GOLD, array, clamp, group, mix, sin, cos, tint } from '../../../geo.js'
import { etoffe } from '../modeles/etoffe.js'
import { palettes } from '../modeles/manteau.js'

// How three people become one. A coat comes out of a bag, and goes on coming.
// Then, behind the red curtain, the chair, Rinô and Takeru arrive one after the
// other on the same shoulders: the player's.
const doux = (k) => k * k * (3 - 2 * k), abs = Math.abs
const LONG = 3.1, TIRES = 9, gris = palettes.gris

// A canvas bag, two straps, a flap that has seen rain.
function sac(parent, mat) {
  const root = group(parent), b = new Batch(), toile = 0x8d7c54, cuir = 0x6a4630, laiton = 0xc2944a
  const tour = (h, w, d) => array(33, (j) => { const a = (j / 32) * PI * 2, k = 1 + 0.035 * sin(a * 5 + h * 9); return V(sin(a) * w * k, h, cos(a) * d * k) })
  b.skin([[0, 0.02, 0.02], [0, 0.15, 0.1], [0.02, 0.178, 0.122], [0.09, 0.192, 0.14], [0.2, 0.19, 0.138], [0.3, 0.17, 0.118], [0.355, 0.162, 0.108], [0.362, 0.156, 0.1], [0.33, 0.15, 0.094], [0.12, 0.14, 0.09]].map((r) => tour(...r)), (i, j) => tint(j > 7 ? 0x3a3222 : toile, 0.9 + 0.1 * cos(i * 0.98) - (j < 3 ? 0.14 : 0)), CLOTH)
  b.skin([0.335, 0.35].map((h) => tour(h, 0.168, 0.113)), cuir, CLOTH)
  b.box(0, 0.12, 0.146, 0.2, 0.13, 0.012, tint(toile, 0.88), 0.012, CLOTH)
  b.box(0, 0.186, 0.15, 0.205, 0.02, 0.014, cuir, 0.005, CLOTH)
  b.pipe([V(-0.17, 0.3, -0.03), V(-0.29, 0.2, 0.02), V(-0.33, 0.03, 0.12), V(-0.22, 0.012, 0.24), V(-0.05, 0.012, 0.27)], [0.014, 0.015, 0.015, 0.014, 0.012], cuir, CLOTH, 8)
  b.mesh(root, mat)
  const rabat = group(root, 0, 0.36, -0.1), f = new Batch(), ligne = [[0, 0], [0.026, 0.05], [0.034, 0.12], [0.02, 0.2], [-0.03, 0.244], [-0.12, 0.262], [-0.185, 0.262]]
  for (const dos of [0, 1]) f.skin(ligne.map(([y, z], j) => array(13, (i) => V((dos ? 1 : -1) * (i / 12 - 0.5) * -0.35 * (j > 5 ? 0.95 : 1), y - 0.006 * dos - 0.02 * abs(i / 6 - 1) ** 2, z - 0.005 * dos))), (i, j) => (dos ? 0xb09c6c : tint(toile, 1.04 - 0.05 * ((i + j) % 2))), CLOTH, true, false)
  f.pipe(ligne.map(([y, z]) => V(-0.176, y - 0.02, z)), 0.006, cuir, CLOTH, 6)
  f.pipe(ligne.map(([y, z]) => V(0.176, y - 0.02, z)), 0.006, cuir, CLOTH, 6)
  f.mesh(rabat, mat)
  const lanieres = [-1, 1].map((s) => {
    const g = group(rabat, s * 0.09, -0.06, 0.262), l = new Batch()
    l.box(0, -0.085, 0.006, 0.026, 0.2, 0.006, cuir, 0.003, CLOTH)
    for (const [x, y, w, h] of [[0, 0.02, 0.046, 0.007], [0, -0.024, 0.046, 0.007], [-0.02, -0.002, 0.007, 0.05], [0.02, -0.002, 0.007, 0.05]]) l.box(x, y - 0.03, 0.013, w, h, 0.007, laiton, 0.002, GOLD)
    l.mesh(g, mat)
    return g
  })
  return { root, rabat, lanieres }
}

export function habiller({ st, monde, vue, tiens, gauche, droite, oeil, chaise, rino, takeru, c, dis, parle }) {
  const m4 = new Matrix4(), haut = V(0, 1, 0), sol = (x, y, z) => { const p = monde(x, y, z); return V(p.x, p.y, p.z) }
  const b = sac(st.root, st.mat), B = sol(-6, 8.455, -1.3)
  b.root.position.copy(B)
  // The coat, end to end. The last to come out is the collar, red inside.
  const drap = etoffe(st.root, st.mat, {
    n: 84, m: 17, envers: (u, v) => tint(gris.doublure, 0.86 + 0.1 * cos(u * 19)),
    endroit: (u, v) => (v < 0.022 || u < 0.04 || u > 0.96 ? gris.bord : u > 0.62 && u < 0.86 && v > 0.17 && v < 0.27 ? gris.piece : v > 0.52 && v < 0.555 ? tint(gris.ombre, 0.86) : tint(gris.drap, 0.92 + 0.09 * cos(u * 19))),
  }).show(false)
  const boutons = array(12, (i) => { const g = group(st.root), k = new Batch(); k.ball(0, 0, 0, 0.017, 0.017, 0.008, gris.bouton, GOLD, 12); k.mesh(g, st.mat); g.visible = false; return { g, u: i % 2 ? 0.36 : 0.64, v: 0.1 + 0.075 * i } })
  // Two fronts of the same coat, from the inside.
  const pans = [-1, 1].map((s) => ({ s, e: etoffe(vue, st.mat, { n: 30, m: 14, envers: (u) => ((s < 0 ? u > 0.93 : u < 0.07) ? gris.bord : tint(gris.doublure, 0.7 + 0.12 * cos(u * 21))), endroit: gris.drap }).show(false) }))
  const fermes = [-0.17, -0.1, -0.03, 0.05].map((y) => { const g = group(vue), k = new Batch(); k.ball(0, 0, 0, 0.0085, 0.0085, 0.004, gris.bouton, GOLD, 12); k.pipe([V(-0.02, 0, 0), V(0.02, 0, 0)], 0.0018, 0x2b2533, CLOTH, 5); k.mesh(g, st.mat); g.visible = false; return { g, y } })

  let etape = null, t = 0, u = 0, paresse = 0, sorti = 0, vise = 0, tires = 0, boucles = 0, ouvert = 0, leve = 0, etat = [0, 0]
  let pli = 0, charge = 0, poids = 0, chute = 0, clos = 0, ferme = 0, repos = 0
  const passe = (e) => { etape = e; u = paresse = 0; oeil.coupe() }

  // The way of the cloth: up from the bag to the hands, over, down, in a heap.
  const M = V(B.x, B.y + 0.35, B.z), K = sol(-5.98, 9.2, -0.82), F = sol(-6.5, 8.03, -0.62), H1 = M.distanceTo(K), H2 = 1.32
  function trajet(q, out) {
    if (q <= 0) return out.set(M.x, M.y - Math.min(0.24, -q), M.z)
    if (q < H1) { const k = q / H1; return out.lerpVectors(M, K, k).add(V(0, 0, 0.05 * sin(k * PI))) }
    const k = (q - H1) / H2
    if (k < 1) return out.set(mix(K.x, F.x, k ** 0.8), mix(K.y, F.y, k ** 1.5) + 0.07 * sin(k * PI), mix(K.z, F.z, k) + 0.12 * sin(k * PI))
    const f = (q - H1 - H2) / 0.4, i = Math.floor(f), w = f - i, e = i % 2 ? 1 - w : w
    return out.set(F.x + 0.03 * i, F.y + 0.036 * f + 0.02 * sin(w * PI), F.z + 0.34 * (doux(e) - 0.15))
  }
  const large = (q) => (q < 0 ? 0.075 : q < H1 ? mix(0.085, 0.13, q / H1) : mix(0.13, 0.3, clamp((q - H1) / 0.9)))
  function tissu(view) {
    const p = V()
    drap.pose((a, v, out) => {
      const q = sorti - v * LONG, x = (a - 0.5) * 2, w = large(q)
      trajet(q, p)
      out.set(p.x + x * w, p.y - 0.03 * x * x, p.z + 0.02 * cos(a * PI * 7 + v * 4) + 0.22 * w * x)
      // Held up by the shoulders: it hides everything, friends included.
      if (leve > 0) {
        const d = V(view.to.x - view.from.x, view.to.y - view.from.y, view.to.z - view.from.z).normalize(), r = V().crossVectors(d, haut).normalize(), h = V().crossVectors(r, d), e = doux(clamp(leve * 1.35 - 0.35 * v))
        const g = V(view.from.x, view.from.y, view.from.z).addScaledVector(d, 0.52).addScaledVector(r, x * 0.85).addScaledVector(h, mix(-0.5, 0.66, doux(clamp(leve))) - (v - 0.05) * 1.5).addScaledVector(d, 0.025 * cos(a * PI * 9 + v * 5))
        out.lerp(g, e)
      }
    })
    for (const o of boutons) { const q = sorti - o.v * LONG; o.g.visible = drap.root.visible && q > 0.02; if (o.g.visible) { drap.point(o.u, o.v, o.g.position); o.g.position.z += 0.014; o.g.position.y += q > H1 + H2 ? 0.012 : 0 } }
  }
  const prend = (h, s, cible, coude = V(s * 0.34, -0.42, -0.02), dos = haut) => {
    h.root.quaternion.setFromRotationMatrix(m4.lookAt(coude, cible, dos))
    h.root.position.copy(cible).sub(V(0, -0.03, -0.11).applyQuaternion(h.root.quaternion))
  }

  function fouille(dt, input) {
    paresse = input.pressed ? 0 : paresse + dt
    const presse = u > 0.35 && (input.pressed || paresse > 3)
    if (presse && !input.pressed) paresse = 1.8
    if (boucles < 2) {
      st.invite(st.touche(), c.gestes.ouvre)
      if (presse) { boucles++; st.bell(boucles > 1 ? 1175 : 988) }
    } else if (ouvert < 1) { ouvert = Math.min(1, ouvert + dt * 2.6); if (ouvert >= 1) { drap.show(true); sorti = vise = 0.12 } }
    else if (tires < TIRES) {
      if (vise - sorti < 0.1) {
        st.invite(st.touche(), c.gestes.tire)
        if (presse) { tires++; vise = 0.12 + tires * 0.335; st.bell(147 + 14 * tires); st.after(0.05, () => st.bell(98)) }
      }
    } else if (!parle() || u > 40) { leve = Math.min(1, leve + dt * 1.15); if (!repos) { repos = 1; st.bell(262); st.after(0.12, () => st.bell(392)) } if (leve >= 1) { repos = 0; dessous() } }
    for (const i of [0, 1]) etat[i] += ((boucles > i ? 1 : 0) - etat[i]) * (1 - Math.exp(-dt * 10))
    b.lanieres.forEach((g, i) => { g.rotation.x = -0.9 * etat[i] * (1 - 0.4 * ouvert); g.rotation.z = (i ? -1 : 1) * 0.3 * etat[i] })
    b.rabat.rotation.x = -2.5 * doux(ouvert)
    sorti += (vise - sorti) * (1 - Math.exp(-dt * 8))
  }
  function voitFouille(dt) {
    const suit = clamp(tires / TIRES), view = oeil.vers(dt, monde(-5.98, 9.34, -0.2), monde(-5.98 - 0.06 * suit, 8.98, -1.9), 58, 3)
    tiens(view, 58)
    tissu(view)
    const ici = (p) => vue.worldToLocal(p.clone())
    if (ouvert < 1) {
      // Straps first.
      for (const [h, s] of [[gauche, -1], [droite, 1]]) {
        const i = s > 0 ? 1 : 0, p = ici(V(B.x + s * 0.095, B.y + mix(0.2, 0.32, ouvert), B.z + mix(0.2, 0.12, ouvert)))
        h.pose(boucles > i ? 'tate' : 'tient')
        p.lerp(V(s * 0.24, -0.26, -0.5), boucles > i && ouvert < 0.05 ? 0.35 : 0)
        prend(h, s, p)
      }
    } else {
      // Hand over hand: one brings the cloth up while the other goes down for more.
      const k = clamp(1 - (vise - sorti) / 0.335), actif = tires % 2 ? droite : gauche
      for (const [h, s] of [[gauche, -1], [droite, 1]]) {
        const q = h === actif ? mix(0.14, H1 + 0.02, k) : mix(H1 + 0.02, 0.14, doux(k)), p = V()
        trajet(q, p)
        p.x += s * (h === actif ? 0.03 : 0.03 + 0.09 * sin(k * PI))
        p.z += h === actif ? 0.02 : 0.02 + 0.05 * sin(k * PI)
        const v = ici(p).lerp(V(s * 0.3, 0.34, -0.5), doux(clamp(leve * 1.6)))
        h.pose(h === actif || k > 0.9 || leve ? 'prise' : 'tate')
        prend(h, s, v)
      }
    }
    gauche.update(dt, t)
    droite.update(dt, t)
    return view
  }

  // ------------------------------------------------------------- Under the chair
  function dessous() {
    passe('dessous')
    drap.show(false)
    for (const o of boutons) o.g.visible = false
    b.root.visible = false
    pli = 0.1
    charge = poids = 0
    takeru.show(false)
    rino.show(false)
    chaise.visible = true
  }
  const CHARGES = [{ choc: 0.72, force: 0.52 }, { choc: 1, force: 0.36 }]
  function porter(dt, input) {
    if (poids === 0) {
      // Somebody climbs.
      if (u > 0.7) {
        poids = 1
        repos = 0
        chute = 1
        st.bell(82)
        st.after(0.08, () => st.bell(61))
        if (!charge) { rino.show(true); dis(c.rideau) }
      }
    } else if (poids === 1) {
      const { choc, force } = CHARGES[charge]
      if (chute > 0) { chute -= dt * 5; pli += (choc - pli) * (1 - Math.exp(-dt * 16)) } else {
        repos = input.held ? 0 : repos + dt
        const tient = input.held || repos > 5
        st.invite(st.touche(), c.gestes.porte, !!input.held)
        pli = clamp(pli + (tient ? -force : 0.12) * dt * (tient ? 1 : 1 - pli), 0, choc)
        if (pli < 0.03) { charge++; poids = 2; u = 0; st.bell(charge > 1 ? 392 : 330) }
      }
    } else if (charge < 2) { poids = 0; u = 0 } else { etape = 'boutons'; u = paresse = 0; for (const p of pans) p.e.show(true) }
  }
  function boutonne(dt, input) {
    paresse = input.pressed ? 0 : paresse + dt
    ferme += (clos - ferme) * (1 - Math.exp(-dt * 9))
    if (clos < 4) {
      if (u > 0.5 && ferme > clos - 0.12) {
        st.invite(st.touche(), c.gestes.boutonne)
        if (input.pressed || paresse > 2.6) { paresse = 1.4; clos++; st.bell(523 + 66 * clos) }
      }
    } else if (ferme > 3.9 && !parle()) etape = 'fini'
    for (const [i, f] of fermes.entries()) f.g.visible = ferme > i + 0.75
  }
  const BAS = -0.24, HAUT = 0.26
  function voitDessous(dt) {
    const h = 1.36 - 0.46 * pli, tremble = poids === 1 && chute <= 0 ? 0.005 * sin(t * 43) * (0.4 + pli) : 0
    const view = oeil.vers(dt, monde(-6 + tremble, 8 + h, -1.42), monde(-6, 8 + h - 0.03 - 0.06 * pli, -0.4), 62, 14)
    tiens(view, 62)
    chaise.position.set(-6 + 0.6 * tremble, 8 + h - 0.24, -1.36)
    chaise.rotation.set(0.04 * pli, PI, 0.03 * sin(t * 2.1) * (0.4 + pli))
    const y = chaise.position.y + 0.455
    rino.pose_('siege')
    rino.tenu = { ...monde(-6, y - 0.1, -1.36), yaw: PI, speed: 0 }
    // The fronts close from the bottom to the eyes.
    const niveau = ferme <= 0 ? -1 : ferme >= 4 ? 1 : mix(fermes[0].y - 0.07, fermes[3].y, clamp((ferme - 1) / 3)) + 0.02 - (ferme < 1 ? (1 - ferme) * 0.3 : 0), arrive = etape === 'boutons' ? doux(clamp(u / 0.5)) : etape === 'fini' ? 1 : 0
    const jour = (yy) => mix(0.5, mix(0.15, 0.0, clamp((niveau - yy) / 0.09)), arrive)
    for (const { s, e } of pans) if (e.root.visible) e.pose((a, v, out) => {
      const yy = mix(HAUT, BAS, v), bord = jour(yy) - (s > 0 ? 0.012 : 0), k = s < 0 ? 1 - a : a, x = mix(bord, 0.62, k)
      out.set(s * x, yy, -0.3 + 0.24 * k * k + 0.008 * cos(k * 24 + v * 2) - (s > 0 ? 0.004 : 0))
    })
    for (const f of fermes) f.g.position.set(0.006, f.y, -0.288)
    const i = Math.min(3, Math.floor(clos)), act = etape === 'boutons' && clos < 4
    for (const [g, s] of [[gauche, -1], [droite, 1]]) {
      const yy = act ? fermes[i].y : -0.1, p = act ? V(s * (jour(yy) + 0.012), yy, -0.29) : V(s * 0.235, -0.13 + 0.02 * pli, -0.3)
      if (!act && etape !== 'dessous') p.y = -0.4
      // Both hands on the legs of the chair, then on the edges of the coat.
      g.pose(act ? 'tient' : 'prise')
      prend(g, s, p, act ? V(s * 0.3, -0.36, -0.02) : V(s * 0.4, -0.34, 0.06), act ? haut : V(s, 0.35, 0))
      g.update(dt, t)
    }
    return view
  }

  return {
    get etape() { return etape },
    get dedans() { return etape === 'fouille' || etape === 'dessous' || etape === 'boutons' },
    get fini() { return etape === 'fini' },
    commence() {
      passe('fouille')
      chaise.visible = true
      chaise.position.set(-6, 8, -1.35)
      chaise.rotation.set(0, PI, 0)
      takeru.tenu = { ...monde(-6.62, 8, -2.15), yaw: PI - 0.25, speed: 0 }
      rino.tenu = { ...monde(-5.3, 8, -2.1), yaw: PI + 0.3, speed: 0 }
      takeru.pose_('hanches').mood('joie')
      rino.pose_('bras')
    },
    range() { chaise.visible = false; chaise.rotation.set(0, 0, 0); rino.show(false).pose_(null); takeru.pose_(null); for (const { e } of pans) e.show(false); for (const f of fermes) f.g.visible = false },
    pas(dt, input) {
      t += dt
      u += dt
      if (etape === 'fouille') fouille(dt, input)
      else if (etape === 'dessous') porter(dt, input)
      else if (etape === 'boutons') boutonne(dt, input)
    },
    cadre: (dt) => (etape === 'fouille' ? voitFouille(dt) : voitDessous(dt)),
    // Where the hidden one stands, so that nothing far away goes soft.
    ici: () => (etape === 'fouille' ? { x: -5.98, y: 8, z: -0.2 } : { x: -6, y: 8 - 0.4 * pli, z: -1.42 }),
    aide: (pique) => (etape === 'dessous' ? { hold: true, act: poids === 1 } : { act: pique }),
    dispose() { b.root.traverse((o) => o.isMesh && o.geometry.dispose()) },
  }
}
