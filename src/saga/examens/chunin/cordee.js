import { Matrix4 } from 'three'
import { Batch, V, PI, CLOTH, array, clamp, group, mix, sin, cos } from '../../../geo.js'
import { corde } from '../modeles/decor.js'
import { polaire, PERCHOIR } from '../modeles/conseil.js'
import { H } from '../modeles/treuil.js'
import { duree } from './salle.js'

// Everything in this round that is done with one's own two hands: up the rope
// outside, along the beam on all fours, then the rope that leaves Takeru and,
// one turn after the other, ends up around the player.
const doux = (k) => k * k * (3 - 2 * k), deg = PI / 180, straw = 0xc9ad74
// Where the ropes hang, on the side of the tower.
export const FACE = 100 * deg
const HISSES = 10, PAS = 0.4, TOURS = 4, SERRE = 3

// Along the tie beam, a twelve-sided ring. At each corner a post stands on it:
// one goes round by the side of the void, there is no other.
export function poutre(phi) {
  const k = Math.round(phi / (30 * deg)) * 30 * deg, r = PERCHOIR.r / cos(phi - k), coin = (Math.floor(phi / (30 * deg)) + 0.5) * 30 * deg
  return polaire(phi, r - 0.36 * Math.exp(-(((phi - coin) / (3.4 * deg)) ** 2)))
}

export function cordee({ st, monde, pol, vue, tiens, gauche, droite, oeil, gens, rino, takeru, chaise, s, montee, principale, tend, c }) {
  const m4 = new Matrix4(), haut = V(0, 1, 0), v3 = (p) => V(p.x, p.y, p.z)
  let etape = null, t = 0, u = 0, seul = 0, fini = null, parle = false, fil = null
  const passe = (e) => { etape = e; u = seul = 0; oeil.coupe() }

  // ---------------------------------------------------------------- The voices
  function dis(liste, fin, crochets = {}) { fil = { liste, fin, crochets, i: 0, reste: 0 }; parle = true; ligne() }
  function ligne() {
    const f = fil
    if (f.i >= f.liste.length) { fil = null; parle = false; return f.fin?.() }
    const [who, texte, o] = f.liste[f.i++]
    st.say(who, texte, { urgent: true })
    if (o?.mood) (who === 'rino' ? rino : gens[who.split('.')[1]])?.mood(o.mood)
    f.crochets[f.i - 1]?.()
    f.reste = f.dure = duree(texte)
  }

  // ----------------------------------------------------------------- The hands
  const ici = (p) => vue.worldToLocal(p.clone())
  const prend = (h, cible, coude, dos = haut) => {
    h.root.quaternion.setFromRotationMatrix(m4.lookAt(coude, cible, dos))
    h.root.position.copy(cible).sub(V(0, -0.03, -0.11).applyQuaternion(h.root.quaternion))
  }
  // Pressed again and again, or simply held: one gesture every so often. Whoever
  // does nothing at all goes on by themself, more slowly.
  function geste(input, dt, rythme = 0.4, patience = 2.4) {
    seul += dt
    if (seul < rythme * 0.75) return false
    if (!(input.pressed || (input.held && seul > rythme) || seul > patience)) return false
    seul = 0
    return true
  }

  // ------------------------------------------------------------- Up the outside
  const O = polaire(FACE, 1), D = { x: O.z, z: -O.x }, R0 = 13
  const dehors = (r, d, y) => { const p = monde({ x: O.x * r + D.x * d, z: O.z * r + D.z * d }, 0); return V(p.x, y, p.z) }
  const brin = corde(st.root, st.mat, { n: 150, r: 0.024, turns: 84 })
  brin.set([dehors(R0, 0, 20.9), dehors(R0, 0, 28.8)])
  brin.show(false)
  let n = 0, hisse = 0
  function monter(dt, input) {
    if (hisse > n - 0.35 && n < HISSES) {
      st.invite(st.touche(), c.gestes.hisse)
      if (geste(input, dt)) { n++; st.bell(n % 2 ? 196 : 220) }
    } else seul += dt
    hisse = Math.min(n, hisse + dt * (n - hisse > 0.7 ? 3.6 : 2.6))
    montee().h = 0.9 + hisse * PAS
    if (n >= HISSES && hisse >= n && !parle) finir()
  }
  function voitMonter(dt) {
    const e = 22.9 + hisse * PAS + 0.04 * Math.abs(sin(hisse * PI)), k = hisse - Math.floor(hisse), bal = 0.05 * sin(hisse * PI)
    const view = oeil.vers(dt, dehors(R0 + 0.5, -0.12 + bal, e), dehors(R0 - 0.85, 1.4, e + 0.7), 66, 12)
    tiens(view, 66)
    const inv = vue.quaternion.clone().invert(), actif = Math.floor(hisse) % 2 ? 1 : 0
    for (const [i, h, sg] of [[0, gauche, -1], [1, droite, 1]]) {
      // One hand goes up while the other carries.
      const libre = i === actif, y = libre ? mix(-0.13, 0.27, doux(k)) : mix(0.27, -0.13, doux(k)), loin = libre ? 0.09 * sin(k * PI) : 0
      h.pose(libre && k > 0.12 && k < 0.85 ? 'tate' : 'prise')
      prend(h, ici(dehors(R0 + 0.015 + loin, sg * loin * 0.7, e + y)), ici(dehors(R0 + 0.3, sg * 0.22 - 0.05, e + y - 0.3)), V(D.x * sg + O.x * 0.5, 0.25, D.z * sg + O.z * 0.5).applyQuaternion(inv))
      h.update(dt, t)
    }
    return view
  }

  // -------------------------------------------------- On all fours, on the beam
  const DE = 80 * deg, A = 42.5 * deg, HAUTEUR = 0.6
  let phi = DE, but = DE, m = 0, penche = 0, vp = 0, lourd = 0, retenu = 0, ecartS = 1.75
  const appuis = [0, 0]
  function ramper(dt, input) {
    if (lourd) {
      // It leans to the left. To the left there are six metres of nothing.
      const pousse = (input.x || 0) > 0.3
      vp += ((pousse ? -5.2 : 1.5 + 1.2 * penche) - 2.2 * vp) * dt
      penche = clamp(penche + vp * dt, -0.25, 1)
      if (penche >= 1) { vp = -0.6; retenu += 0.12 }
      if (penche <= -0.25) vp = Math.max(0, vp)
      retenu += dt * (pousse || penche < 0.2 ? 1 : 0.22)
      if (retenu > 2.6) lourd = 0
    } else { penche *= Math.exp(-dt * 3); vp = 0 }
    const pas = 0.42 / PERCHOIR.r
    if (lourd && penche > 0.18) { st.invite('▶', c.gestes.redresse, (input.x || 0) > 0.3); seul += dt }
    else if (phi > A) {
      st.invite(st.touche(), c.gestes.avance)
      if (phi - but < 0.35 * pas && geste(input, dt)) { m++; appuis[m % 2] = 1; but = Math.max(A - 0.001, but - pas); st.bell(m % 2 ? 131 : 147) }
    } else if (!lourd) passe('regarde')
    phi += (but - phi) * (1 - Math.exp(-dt * 6))
    if (phi - A < 0.004) phi = Math.min(phi, A)
    for (const i of [0, 1]) appuis[i] = Math.max(0, appuis[i] - dt * 2.6)
  }
  const cap = (a) => { const p = poutre(a + 0.012), q = poutre(a - 0.012), l = Math.hypot(q.x - p.x, q.z - p.z); return { x: (q.x - p.x) / l, z: (q.z - p.z) / l } }
  function voitRamper(dt) {
    const p = poutre(phi), d = cap(phi), g = { x: d.z, z: -d.x }, bas = PERCHOIR.y, saut = 0.03 * Math.max(...appuis)
    // Setsu, in front: what one mostly sees is the soles.
    ecartS += ((m > 1 && fil?.i === 1 ? 1.12 : 1.6) - ecartS) * (1 - Math.exp(-dt * 3))
    const ps = Math.max(31 * deg, phi - ecartS / PERCHOIR.r), w = poutre(ps), ds = cap(ps), S = gens.setsu
    S.tenu = { ...monde(w, bas), yaw: Math.atan2(-ds.x, -ds.z), speed: 0 }
    S.pose.k = clamp((phi - but) * 14)
    if (etape === 'regarde') {
      const view = oeil.vers(dt, monde(p, bas + HAUTEUR + 0.12), pol(s.phi, s.r + 0.1, H - 0.9), 56, 3.4)
      tiens(view, 56)
      for (const [h, sg] of [[gauche, -1], [droite, 1]]) { prend(h, V(sg * 0.3, -0.5, -0.4), V(sg * 0.34, -0.8, -0.1)); h.update(dt, t) }
      return view
    }
    const e = { x: p.x + g.x * 0.34 * penche, z: p.z + g.z * 0.34 * penche }, y = bas + HAUTEUR - 0.12 * Math.max(0, penche) - saut
    const loin = { x: p.x + d.x * 2.6 + g.x * (0.55 + 0.7 * penche), z: p.z + d.z * 2.6 + g.z * (0.55 + 0.7 * penche) }
    const view = oeil.vers(dt, monde(e, y), monde(loin, bas - 0.12 - 0.5 * Math.max(0, penche)), 66, 14)
    tiens(view, 66)
    const inv = vue.quaternion.clone().invert()
    for (const [i, h, sg] of [[0, gauche, -1], [1, droite, 1]]) {
      // Flat on the wood; the one that goes forward comes off it.
      const k = appuis[i], av = (m % 2 === i ? 0.62 : 0.46) - 0.2 * doux(k) - 0.02, x = -sg * 0.085
      const a = { x: p.x + d.x * av + g.x * x, z: p.z + d.z * av + g.z * x }
      const q = { x: p.x + d.x * (av - 0.3) - g.x * sg * 0.35, z: p.z + d.z * (av - 0.3) - g.z * sg * 0.35 }
      h.pose(lourd && penche > 0.3 ? 'griffe' : 'paume')
      prend(h, ici(v3(monde(a, bas + 0.035 + 0.1 * sin(k * PI)))), ici(v3(monde(q, bas + 0.14))), haut.clone().applyQuaternion(inv))
      h.update(dt, t)
    }
    return view
  }

  // ------------------------------------------------ From one waist to the other
  const tour = array(5, () => corde(st.root, st.mat, { n: 44, r: 0.018, turns: 26 })), lien = corde(vue, st.mat, { n: 84, r: 0.0098, turns: 50 }), bouts = array(2, () => corde(vue, st.mat, { n: 26, r: 0.0098, turns: 15 }))
  const boucle = array(TOURS, () => corde(vue, st.mat, { n: 60, r: 0.0098, turns: 36 }))
  for (const q of [...tour, lien, ...bouts, ...boucle]) q.show(false)
  let tire = 0, devide = 0, passes = 0, passee = 0, serre = 0, serree = 0, baisse = 0, choix = null, qui = 1, donne = null
  const TIRE = 6, oeilN = () => pol(s.phi + 0.12, 4.3, H + 1.28)
  // Each gesture waits for its line; pressed while there is nothing to do, the
  // button goes on to the next line.
  const dit = (i) => !parle || fil.i >= i
  function nouer(dt, input) {
    let libre = true
    const fait = (n, max, k, i, mot, cadence, sons) => {
      if (n >= max || k < n - 0.12 || u < 0.6 || !dit(i)) { seul = Math.min(seul + dt, 0.6); return n }
      libre = false
      st.invite(st.touche(), mot, false, true)
      if (!geste(input, dt, cadence, 3)) return n
      sons()
      return n + 1
    }
    if (tire < TIRE || devide < TIRE) tire = fait(tire, TIRE, devide, 1 + Math.floor(tire / 2), c.gestes.devide, 0.9, () => { st.bell(294 + 24 * tire); takeru.mood(tire % 2 ? 'joie' : 'peur') })
    else if (passes < TOURS || passee < TOURS) passes = fait(passes, TOURS, passee, passes ? 4 : 3, c.gestes.passe, 0.9, () => st.bell(262 + 33 * passes))
    else if (serre < SERRE || serree < SERRE) serre = fait(serre, SERRE, serree, 5, c.gestes.serre, 0.9, () => { st.bell(196); st.after(0.09, () => st.bell(147)) })
    else if (dit(6)) return passe('choix')
    if (libre && input.pressed && fil && fil.dure - fil.reste > 0.6) ligne()
    devide = Math.min(tire, devide + dt * 1.15)
    passee = Math.min(passes, passee + dt * 1.25)
    serree += (serre - serree) * (1 - Math.exp(-dt * 7))
    if (serre - serree < 0.03) serree = serre
  }
  function choisir(dt, input) {
    const x = input.x || 0
    if (Math.abs(x) > 0.4) { const i = x < 0 ? 1 : 0; if (i !== qui) { qui = i; st.bell(i ? 660 : 784) } }
    st.invite(st.touche(), (qui ? '' : '◀ ') + c.gestes[qui ? 'rino' : 'takeru'] + (qui ? ' ▶' : ''))
    rino.mood(qui ? 'ruse' : 'doute')
    takeru.mood(qui ? 'doute' : 'joie')
    if ((u > 1.7 && input.pressed) || u > 14) { const o = choix.pick[qui ? 0 : 1]; st.bell(880); choix = fil = null; parle = false; donne(o) }
  }
  function anneau(q, centre, r, y, ecrase = 0.72, ouvre = 0, phase = 0) {
    q.set(array(19, (i) => { const a = phase + (i / 18) * PI * (2 - ouvre); return V(centre.x + sin(a) * r, y + 0.012 * sin(a * 2 + phase), centre.z - cos(a) * r * ecrase) }))
  }
  function voitNouer(dt) {
    const enTour = etape === 'noeud' && tire >= TIRE && devide >= TIRE
    baisse += ((enTour && passes < TOURS ? 1 : enTour && serre < SERRE ? 0.75 : 0) - baisse) * (1 - Math.exp(-dt * 3.4))
    const e = oeilN(), T0 = takeru.p, R0 = rino.p, k = etape === 'choix' ? (qui ? 0.62 : 0.4) : 0.5, mi = { x: mix(T0.x, R0.x, k), z: mix(T0.z, R0.z, k) }
    const view = oeil.vers(dt, e, { x: mi.x, y: e.y - 0.2 - 0.34 * baisse, z: mi.z }, 60, 5)
    tiens(view, 60)
    // Takeru turns like a bobbin, chair included, and does not let go of it.
    const a = pol(s.phi - 0.03, 3.1, H + 0.1), tourne = Math.atan2(a.x - e.x, a.z - e.z) - 0.25 - doux(devide % 1) * 2 * PI, re = pol(s.phi + 0.2, 2.2, H - 0.12)
    rino.tenu = { ...re, yaw: Math.atan2(re.x - e.x, re.z - e.z), speed: 0 }
    takeru.tenu = { ...a, yaw: tourne, speed: 0 }
    chaise.position.set(a.x, a.y, a.z)
    chaise.rotation.set(0, tourne, 0)
    const reste = TIRE + 1 - devide, taille = V(a.x, 0, a.z)
    tour.forEach((q, i) => { const on = etape === 'noeud' && i < reste - 0.5; q.show(on); if (on) anneau(q, taille, 0.185 + 0.004 * (i % 2), a.y + 0.6 + 0.034 * i, 0.86, 0, i) })
    // The rope that comes from the wheel, through the hands.
    const poulie = v3(pol(s.phi, s.r, H - 0.07)), nd = V(0, -0.075, -0.4)
    lien.show(true)
    if (etape === 'noeud' && !enTour) {
      const k = clamp(tire - devide), pd = V(0.15 + 0.1 * (1 - k), -0.12 - 0.02 * k, mix(-0.36, -0.52, k)), pg = V(-0.12, -0.115, mix(-0.5, -0.38, k))
      const depart = ici(V(a.x, a.y + 0.62, a.z)), m1 = depart.clone().lerp(pg, 0.55).add(V(0, -0.05 - 0.05 * (1 - k), 0))
      lien.set(devide > TIRE - 0.4 ? [pg.clone().add(V(-0.3, -0.3, 0.1)), pg, pd, V(0.3, -0.42, -0.3)] : [depart, m1, pg, V(0, -0.14, -0.42), pd, V(0.34, -0.42, -0.3)])
      for (const [h, p, sg] of [[gauche, pg, -1], [droite, pd, 1]]) { h.pose('prise'); prend(h, p, p.clone().add(V(sg * 0.17, -0.22, 0.24)), V(sg * 0.5, 1, 0)) }
      tend(principale, poulie, vue.localToWorld(V(0.3, -0.42, -0.3)), 0.1)
    } else {
      // Around oneself: a turn is a hand that goes past, from right to left, and
      // comes back by the other side.
      const f = passee - Math.floor(passee), va = passee < passes, w = va ? -PI * 0.55 + f * PI * 2 : 0, r = 0.36
      const bouge = (q) => V(sin(-q) * r * 1.1, -0.1 - 0.03 * cos(q), -0.06 - cos(q) * r)
      const large = 1 - 0.58 * serree / SERRE
      boucle.forEach((q, i) => {
        const on = passee > i + 0.2
        q.show(on)
        if (on) anneau(q, V(0, 0, 0.02), 0.34 - 0.025 * (serree / SERRE), -0.15 - 0.026 * i, 1.02, (passee - i < 1 ? 1 - clamp((passee - i - 0.2) / 0.8) : 0) * 1.7, 0)
      })
      for (const q of bouts) q.show(passee >= TOURS)
      if (passee < TOURS) {
        const pd = va ? bouge(w) : V(0.15, -0.1, -0.4), visible = cos(w) > -0.1
        const pg = V(-0.14, -0.09, -0.4)
        lien.set([pg.clone().add(V(-0.05, -0.12, 0.06)), pg, va ? V(0, -0.15, -0.38) : V(0, -0.13, -0.4), pd, va && visible ? pd.clone().add(V(0.16, 0.02, 0.12)) : V(0.32, -0.36, -0.2)])
        prend(gauche, pg, pg.clone().add(V(-0.17, -0.22, 0.24)), V(-0.5, 1, 0))
        prend(droite, pd, pd.clone().add(V(0.14, -0.24, 0.22)), V(0.5, 1, 0))
        gauche.pose('prise')
        droite.pose('prise')
      } else {
        // The knot: a loop, another one through it, and both hands pull.
        const b = 0.062 * large, dg = V(-0.1 - 0.07 * clamp(serree - (SERRE - 1) + 0.6), -0.06, -0.4), dd = V(-dg.x, -0.07, -0.4)
        // A round loop, and the end that comes out through it.
        const offre = etape === 'choix' ? doux(clamp(u / 0.5)) : 0
        nd.y -= 0.05 * offre
        for (const q of [dg, dd]) q.y -= 0.03 * offre
        const rond = array(15, (i) => { const w = -0.62 * PI + (i / 14) * 1.94 * PI; return nd.clone().add(V(-b * sin(w), b * 0.72 - b * cos(w), 0.012 - 0.024 * (i / 14))) })
        lien.set([V(-0.08, -0.17, -0.34), V(-0.035, -0.115 - 0.05 * offre, -0.385), nd.clone().add(V(0.004, -0.012, 0.012)), ...rond, nd.clone().add(V(-0.012, b * 0.55, 0.018)), nd.clone().add(V(0.02, b * 0.2, 0.02)), nd.clone().add(V(0.006, -0.02, 0.008)), V(0.035, -0.115 - 0.05 * offre, -0.385), V(0.08, -0.17, -0.34)])
        if (offre) {
          const but = ici(v3(qui ? R0 : T0).setY(e.y - 0.25)).setLength(0.6), q = qui ? dg : dd
          but.y = -0.08
          q.lerp(but, offre)
        }
        bouts[0].set([nd.clone().add(V(-b * 0.5, 0, 0)), nd.clone().lerp(dg, 0.5).add(V(0, -0.012 - 0.06 * offre * qui, 0)), dg, dg.clone().add(V(-0.03, -0.12, 0.05))])
        bouts[1].set([nd.clone().add(V(b * 0.5, 0, 0)), nd.clone().lerp(dd, 0.5).add(V(0, -0.012 - 0.06 * offre * (1 - qui), 0)), dd, dd.clone().add(V(0.03, -0.14, 0.03))])
        gauche.pose(offre && qui ? 'prise' : 'tient')
        droite.pose(offre && !qui ? 'prise' : 'tient')
        prend(gauche, dg, dg.clone().add(V(-0.17, -0.24, 0.2)), V(-0.4, 1, 0))
        prend(droite, dd, dd.clone().add(V(0.13, -0.22, 0.26)), V(0.5, 1, 0))
      }
      tend(principale, poulie, vue.localToWorld(V(0.32, -0.36, -0.2)), 0.12)
    }
    gauche.update(dt, t)
    droite.update(dt, t)
    return view
  }

  function finir() {
    const f = fini
    etape = null
    vue.visible = false
    brin.show(false)
    for (const q of [...tour, lien, ...bouts, ...boucle]) q.show(false)
    st.masque(false)
    f?.()
  }
  const commence = (e, suite) => { fini = suite; vue.visible = true; st.masque(true); passe(e) }
  const vues = { monte: voitMonter, poutre: voitRamper, regarde: voitRamper, noeud: voitNouer, choix: voitNouer }

  return {
    get etape() { return etape },
    get but() { return { monte: c.buts.monte, poutre: c.buts.poutre, regarde: c.buts.poutre, noeud: tire < TIRE ? c.buts.devide : c.buts.noeud, choix: c.buts.choix }[etape] },
    monte(suite) { n = hisse = 0; commence('monte', suite); brin.show(true); dis([c.lampes]) },
    poutre(suite) {
      phi = but = DE
      m = penche = lourd = retenu = 0
      commence('poutre', suite)
      gens.setsu.pose_('rampe')
      for (const [nom, a] of [['jubei', 27], ['gonta', 20]]) gens[nom].tenu = { ...pol(a * deg, PERCHOIR.r / cos((a - 30) * deg), PERCHOIR.y - 0.47), yaw: PI - a * deg, speed: 0 }
      dis(c.poutres, null, { 1: () => st.after(1.9, () => { if (etape === 'poutre') { lourd = 1; st.bell(98); st.after(0.2, () => st.bell(87)) } }) })
    },
    // talk: the lines and the two answers. suite(o) gets the answer chosen.
    noeud(talk, suite) {
      tire = devide = passes = passee = serre = serree = baisse = 0
      qui = 1
      choix = { pick: talk.nodes.a.pick }
      donne = (o) => { finir(); suite(o) }
      commence('noeud', null)
      takeru.pose_('siege').mood('joie')
      rino.pose_('siege')
      dis(talk.nodes.a.say)
    },
    pas(dt, input) {
      t += dt
      u += dt
      if (fil && (fil.reste -= dt) <= 0) ligne()
      if (etape === 'monte') monter(dt, input)
      else if (etape === 'poutre') ramper(dt, input)
      else if (etape === 'regarde') { if (u > 1.5 && !parle) finir() }
      else if (etape === 'noeud') nouer(dt, input)
      else if (etape === 'choix') choisir(dt, input)
    },
    cadre: (dt) => vues[etape]?.(dt),
    aide: () => (etape === 'poutre' && lourd && penche > 0.1 ? { x: 1 } : etape === 'choix' ? { act: u % 0.9 > 0.5 } : { act: true, hold: true }),
    etat: () => ({ cordee: etape, u: +u.toFixed(1), n, tire, passes, serre, penche: +penche.toFixed(2), phi: Math.round(phi / deg) }),
  }
}
