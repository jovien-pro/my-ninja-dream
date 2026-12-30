import { clamp, mix } from '../../../geo.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { ecarte, vide } from './cadres.js'
import { denude } from './clairiere.js'
import { cap } from './portes.js'
import { ASSIS_EAU, BOULE, DRAPEAU, EMPORTE, EMPORTE_D, EN_BAS, PERCHEE, TRONC, VEUT_MAIN, VEUT_MAIN_D, tend, tendArriere } from './poses.js'
import { POIRIER, ROLES, SUD } from './lieu.js'

// The wave, seen from a tree. Ten seconds to choose a hand, or none, and one
// thing to do: not to let go. Then everybody sits in thirty centimetres of water
// and laughs, and that is the worst moment to laugh.
const { min, max, hypot, sin, cos, exp, abs, PI } = Math
const d = (a, b) => hypot(a.x - b.x, a.z - b.z)
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
// Around the trunk: `a` to the right of whoever looks at the wave, `c` with it.
const AVAL = { x: 0.6, z: 0.8 }, DROITE = { x: 0.8, z: -0.6 }, AMONT = Math.atan2(0.6, 0.8)
const pres = (a, c) => ({ x: POIRIER.x + DROITE.x * a + AVAL.x * c, z: POIRIER.z + DROITE.z * a + AVAL.z * c })
const ARRIVE = 10, LENT = 6.7 / ARRIVE, TENU = 3.3
// Where everybody ends up, twelve metres further.
const ICI = { x: 68.4, z: 519.6 }
const DITS = {
  chika: [[0.5, 'Mes chaussettes !']],
  sakubei: [[0.5, 'Tirez ! Non, poussez !']],
  magoichi: [[0.4, 'Lâchez. Je suis lourd.'], [2.9, 'On vous dit de lâcher, et vous serrez.']],
}
const TROIS = {
  chika: { a: -1.62, c: 0.55, cote: 'g', repos: VEUT_MAIN, traine: EMPORTE, humeur: 'peur' },
  sakubei: { a: 1.62, c: 0.6, cote: 'd', repos: VEUT_MAIN_D, traine: EMPORTE_D, humeur: 'peur' },
  magoichi: { a: -0.85, c: 1.85, cote: 'g', repos: VEUT_MAIN, traine: EMPORTE, humeur: 'calme' },
}

// `H` is the double of the hero, `K` the one of Kaede, `chaussettes` the socks.
// `update` gives back what the phase answers; `fini` goes true when the south is
// swimming.
export function vague(t, L, { H, K, bas }) {
  const { b, run, son } = t, F = L.foule, N = F.nommes, rnd = t.hasard
  const foule = [...(F.cercle ?? []), ...(F.civils ?? [])], me = { etape: 'attend', fini: false, vise: '', s: -LENT * ARRIVE, T: 0 }
  const moi = { ...pres(0, 0.66), y: L.H, yaw: AMONT, v: 0 }
  let bras = 0, drapeau = 0, lache = 0, passe = false, garde = null, age = 0, rit = 0, roule = null, dits = [], main = null

  // How far the water lifts somebody who sits in it, or rolls in it.
  const porte = (p, h = 0.46) => t.sol(p.x, p.z) + clamp(L.eau.surface(p.x, p.z) - t.sol(p.x, p.z) - h, 0, 1.5)

  // ---- who is where
  for (const f of [...foule, ...Object.values(N)]) f.sec = true, (f.but = null)
  for (const f of foule) f.regard = { x: f.p.x - 30, z: f.p.z - 40 }
  H.d.porte = () => moi
  H.prend(TRONC, true), (H.d.marche = false), (H.d.humeur = 'peur')
  t.pose(moi.x, moi.z, moi.yaw)
  const eux = Object.fromEntries(Object.entries(TROIS).map(([qui, o]) => {
    const p = pres(o.a, o.c), D = double(t, ROLES[qui], p.x, p.z, cap(p, moi)), q = { ...o, qui, D, x: p.x, z: p.z, y: 0, yaw: cap(p, moi), va: 0, etat: 'veut' }
    N[qui].shown = false
    D.porte = () => ({ x: q.x, y: max(q.y, t.sol(q.x, q.z)), z: q.z, yaw: q.yaw, v: 0 })
    D.tient(o.repos, { sec: true }), (D.humeur = o.humeur), D.regarde({ x: moi.x, z: moi.z })
    return [qui, q]
  }))
  // Room between the lens, the tree and the wave: this is a view, not a crowd.
  const OEIL = { ...pres(1.75, 5.3) }, FOND = pres(-1, -9)
  vide(t, pres(0, 0.8), 3.1, []), ecarte(t, OEIL, pres(0, 0), 2, []), vide(t, OEIL, 1.7)
  ecarte(t, pres(0, 0), FOND, 1.5)

  // ---- the crowd: it goes over like barley
  function fauche(dt) {
    const e = L.eau
    for (const f of [...foule, ...Object.values(N)]) {
      if (f.glisse) {
        // Sitting, and light: the sheet carries them until it is too thin to.
        f.glisse.t += dt
        const v = f.glisse.v * exp(-f.glisse.t * 1.5)
        if (v > 0.12) f.p.x += (AVAL.x * v + 0.4 * f.glisse.w * v) * dt, (f.p.z += (AVAL.z * v - 0.3 * f.glisse.w * v) * dt)
        flotte(f)
        continue
      }
      const reste = f.shown === false ? 99 : e.reste(f.p.x, f.p.z)
      if (reste < 7 && !f.brave) f.brave = 1 + rnd(), f.brave < 1.72 && b.joue(f, f.brave < 1.45 ? 'couvert' : 'genou', { fade: 0.35, tenir: true })
      if (me.s < -7 || reste > -3.4) continue
      f.regard = null, (f.yaw = AMONT + 0.9 * (rnd() - 0.5))
      b.assied(f), b.depose(f)
      f.glisse = { t: 0, v: 5.6 + 2.4 * rnd(), w: 2 * (rnd() - 0.5) }
      if (d(f.p, moi) < 22) t.dust.souffle?.(f.p.x, f.p.y + 0.9, f.p.z, { n: 3, r: 0.6, size: 0.7, colour: 0xd8cbb0, force: 2.4, life: 0.9, alpha: 0.5 })
    }
  }
  function flotte(f) {
    const y = t.sol(f.p.x, f.p.z), h = min(0.75, porte(f.p) - y)
    f.gy = f.p.y = y + h + (h > 0.02 ? 0.05 * sin(me.T * 3 + f.p.x) : 0), (f.hx = f.p.x), (f.hz = f.p.z)
  }
  function ecume(dt) {
    if (me.s < -1 || me.s > 4 || (rit -= dt) > 0) return
    rit = 0.05
    const k = 1 - doux(1.5, 4, me.s), p = pres(3.4 * (rnd() - 0.5), 1.6 * (rnd() - 0.5) - 0.4)
    t.dust.souffle?.(p.x, moi.y + 0.7 + 0.8 * rnd(), p.z, { n: Math.ceil(5 * k), r: 0.7, size: 0.85, colour: 0xe9dfca, force: 3.4, life: 0.7, alpha: 0.6 })
    t.dust.copeaux?.(p.x, moi.y + 1, p.z, { n: 2, force: 3, colour: [0.86, 0.8, 0.68], size: 0.05 })
  }

  // ---- the hand
  const choisit = (i) => (i.x < -0.4 && abs(i.x) >= abs(i.y) ? 'chika' : i.x > 0.4 && abs(i.x) >= abs(i.y) ? 'sakubei' : i.y < -0.4 ? 'magoichi' : null)
  const epaule = () => pres(me.vise === 'sakubei' ? 0.34 : me.vise === 'magoichi' ? -0.3 : -0.34, 0.8)
  function tendre(dt, input) {
    const k = choisit(input)
    if (k && k !== me.vise) {
      if (main) main.D.prend(main.cote === 'g' ? 'g' : 'd', null), (main.etat = 'veut'), main.D.tient(main.repos)
      H.d.prend('g', null), H.d.prend('d', null)
      me.vise = k, (bras = 0), (main = eux[k])
      son.toc(0)
    }
    bras = min(1, bras + dt * (main ? 2.6 : 0))
    const e = doux(0, 1, bras)
    H.d.tient(!main ? TRONC : me.vise === 'magoichi' ? tendArriere(e) : tend(me.vise === 'chika' ? -e : e), { vite: 14 })
    for (const q of Object.values(eux)) {
      // Whoever is called takes the last step, the others stay where they are.
      q.va += ((q === main ? doux(0.35, 1, bras) : 0) - q.va) * (1 - exp(-dt * 6))
      const p = pres(q.a * (1 - 0.2 * q.va), q.c - (q.qui === 'magoichi' ? 0.5 * q.va : 0))
      Object.assign(q, { x: p.x, z: p.z, yaw: cap(p, moi) })
    }
    if (main && bras > 0.7 && main.etat === 'veut') {
      main.etat = 'tient'
      const q = main, P = () => { const a = epaule(); return { x: mix(a.x, q.x, 0.62), y: moi.y + 1.32, z: mix(a.z, q.z, 0.62) } }
      H.d.prend(q.cote, P), q.D.prend('g', P)
      son.ploc?.(1), (q.D.humeur = 'doute')
    }
    H.d.regarde(main && bras < 0.9 ? { x: main.x, z: main.z, y: moi.y + 1.4 } : pres(-3, -20))
  }

  // ---- ten seconds, then the water
  function attend(dt, input) {
    tendre(dt, input)
    if (me.s < -0.45) return
    passe = true
    me.etape = 'dessous', (age = 0)
    b.tempo = 1
    run.main = me.vise
    t.secoue(1), son.impact?.(1), son.plouf(0, 1.4), son.crue?.(5, 1.6), son.craque?.(0.7, 0)
    L.arbre.fremit?.()
    t.apres(0.12, () => son.plouf(1, 1))
    K.tient(pose_(PERCHEE, { hanches: [0, 0.22, 0, -0.2, 0.05, 0.05], torse: [-0.4, 0, 0], tete: [0.2, 0, 0], yeux: 0.9 }), { vite: 20 })
    for (const q of Object.values(eux)) if (q !== main) emporte(q)
    if (main) for (const [s, texte] of DITS[me.vise]) dits.push([s, texte])
  }
  // The ones nobody holds roll away, and are found again sitting.
  function emporte(q) {
    q.etat = 'roule', (q.r = { t: -0.12 * rnd(), a: q.a, c: q.c, v: 6 + rnd(), w: q.a * 0.35 })
    q.D.prend('g', null), q.D.prend('d', null), q.D.regarde(null)
  }
  function roulent(dt) {
    for (const q of Object.values(eux)) {
      if (q.etat !== 'roule') continue
      const r = q.r
      r.t += dt
      const u = clamp(r.t / 2.1), l = 12.2 * (1 - (1 - u) ** 2.2), p = pres(r.a * (1 + 0.5 * u) + r.w * l * 0.12, r.c + l)
      q.x = p.x, (q.z = p.z)
      if (u < 0.86) culbute(q.D, r.t * 6.4), (q.y = porte(p, 0.5))
      else if (!r.assis) r.assis = true, (q.yaw = AMONT + q.a * 0.3), q.D.tient(ASSIS_EAU, { vite: 9 }), (q.D.humeur = 'joie'), son.ploc?.(d(q, moi))
      if (r.assis) q.y = porte(q)
    }
  }
  // The knees go round the hips: a pose, turned over and over.
  function culbute(D, a) {
    const p = Float32Array.from(BOULE), c = cos(a), s = sin(a), hy = 0.42, hz = 0.05
    p[3] = -0.5 - a
    for (const i of [30, 35]) { const y = BOULE[i + 1] - hy, z = BOULE[i + 2] - hz; p[i + 1] = max(0, hy + y * c - z * -s), (p[i + 2] = hz + z * c - y * s) }
    D.tient(p, { sec: true })
  }

  function dessous(dt, input) {
    age += dt
    const e = L.eau
    lache = input.held && !roule ? 0 : lache + dt
    if (!roule) {
      drapeau = min(1, drapeau + dt * 3.4)
      const fin = doux(TENU - 0.7, TENU + 0.4, age), k = doux(0, 1, drapeau) * (1 - fin), p = pres(0, mix(0.66, 0.36, k))
      moi.x = p.x, (moi.z = p.z)
      moi.y = L.H + k * clamp(e.surface(moi.x, moi.z) - L.H - 0.72, 0.06, 0.62)
      const bat = 0.05 * sin(age * 13) * k
      H.d.tient(k > 0.4 ? pose_(DRAPEAU, { hanches: [0.05 * sin(age * 7), -0.02 + bat, 0.74, -1.4, 0.05 * sin(age * 5), 0.09 * sin(age * 9)] }) : TRONC, { vite: k > 0.4 ? 20 : 9 })
      H.d.prend('g', main && main.cote === 'g' && k > 0.05 ? prise : k > 0.4 ? tronc(-1) : null)
      H.d.prend('d', main && main.cote === 'd' && k > 0.05 ? prise : k > 0.4 ? tronc(1) : null)
      if (main) {
        const c = main.cote === 'g' ? -1 : 1, q = pres(c * 0.78, mix(1.3, 1.5, k))
        main.x = q.x, (main.z = q.z), (main.yaw = AMONT), (main.y = mix(porte(q), t.sol(q.x, q.z) + clamp(e.surface(q.x, q.z) - t.sol(q.x, q.z) - 0.78, 0, 0.6), k))
        main.D.prend(c < 0 ? 'd' : 'g', k > 0.05 ? prise : null)
        main.D.tient(k > 0.4 ? pose_(main.traine, { torse: [0.22, 0.1, 0.1 + 0.1 * sin(age * 8)] }) : ASSIS_EAU, { vite: k > 0.4 ? 20 : 8 })
        if (k > 0.8 && main.qui === 'chika' && !main.jete) main.jete = true, bas?.jette(q.x, moi.y + 0.9, q.z, 3, 1.2)
      }
      while (dits[0] && age > dits[0][0]) { const [, texte] = dits.shift(); main.D.entend(ROLES[main.qui].name, texte), t.crie(ROLES[main.qui], texte) }
      if (lache > 0.25 && age < TENU - 0.7) {
        roule = { t: 0 }
        dits = []
        if (main) emporte(main), (main = null)
        run.main = ''
        H.d.prend('g', null), H.d.prend('d', null), H.d.regarde(null)
      }
    } else {
      // Head over heels, twelve metres, and sitting with everybody.
      roule.t += dt
      const u = clamp(roule.t / 1.9), l = 11.4 * (1 - (1 - u) ** 2.2), p = pres(0.4 * u, 0.7 + l)
      moi.x = p.x, (moi.z = p.z), (moi.y = porte(p, 0.5))
      if (u < 0.88) culbute(H.d, roule.t * 6.8)
      else if (!roule.assis) roule.assis = true, (moi.yaw = AMONT + PI * 0.9), H.d.tient(ASSIS_EAU, { vite: 9 }), (H.d.humeur = 'doute'), son.ploc?.(0)
      if (roule.assis) moi.y = porte(moi)
    }
    if ((roule ? roule.t : age) > (roule ? 3.4 : main?.qui === 'magoichi' ? 5.2 : TENU + 0.9)) film()
  }
  const prise = () => { const c = main.cote === 'g' ? -1 : 1, p = pres(c * 0.56, 1.02); return { x: p.x, y: moi.y + 0.98 + 0.04 * sin(age * 9), z: p.z } }
  const tronc = (c) => () => { const p = pres(c * 0.13, 0.2); return { x: p.x, y: moi.y + 1.0, z: p.z } }

  // ---- « C'est tout ? »
  // They laugh, sitting in it, one ankle deep. One after the other they stop.
  function rient(depuis, jusque) {
    for (const f of foule) {
      if (f.shown === false) continue
      f.fin = mix(depuis, jusque, rnd()), (f.glisse ??= { t: 9, v: 0, w: 0 })
      if (f.etat !== 'terre') b.assied(f)
      if (rnd() < 0.62) b.joue(f, 'rit', { fade: 0.4, vite: 0.85 + 0.35 * rnd(), tenir: true })
      else f.fin = 0
    }
  }
  function cessent(dt) {
    me.rires = 0
    for (const f of foule) if (f.glisse && f.etat === 'terre') flotte(f)
    for (const f of foule) if (f.fin) {
      if (me.T > f.fin) f.fin = 0, b.joue(f, 'assis', { fade: 0.6, tenir: true })
      else me.rires++
    }
    if (me.rires && (rit -= dt) < 0) { const f = foule[Math.floor(foule.length * rnd())]; if (f.fin) son.rire?.(d(f.p, t.hero()), 0.9, rnd()); rit = 0.05 + 2.2 / me.rires }
  }
  function assis_(f, x, z, yaw) { f.p.set(x, 0, z), b.pose(f), (f.p.y = f.gy), (f.yaw = yaw), (f.regard = null), (f.shown = true), (f.fin = 0), b.assied(f), b.joue(f, 'rit', { fade: 0, tenir: true }) }
  function film() {
    me.etape = 'film', (me.T = 25), (me.s = 15), (roule = null)
    b.tempo = 1
    denude(t)
    H.d.prend('g', null), H.d.prend('d', null)
    t.foule(0.5), son.crue?.(6, 0.35)
    for (const q of Object.values(eux)) t.props.delete(q.D), q.D.clear()
    main = null
    // Three faces that will not leave the picture, and the hero beside them.
    const A = foule.find((f) => f.camp === 0 && f.style !== 'eclaire'), B = foule.find((f) => f.camp === 1 && f !== A), pa = { x: ICI.x - 1.1, z: ICI.z + 0.2 }, pb = { x: ICI.x + 0.5, z: ICI.z + 0.9 }, c1 = [ICI.x - 1.55, 0.9, ICI.z - 1.75], c2 = [ICI.x - 0.35, 0.88, ICI.z - 1.35]
    for (const [qui, x, z, y] of [['chika', ICI.x + 2.3, ICI.z - 0.6, 0.6], ['sakubei', ICI.x + 3.1, ICI.z + 0.5, 1.2], ['magoichi', ICI.x - 2.7, ICI.z - 1.4, -0.4]]) assis_(N[qui], x, z, AMONT + y), b.joue(N[qui], qui === 'magoichi' ? 'assis' : 'rit', { fade: 0, tenir: true })
    rient(29, 44)
    vide(t, ICI, 2.4, [A, B, ...Object.values(N)])
    assis_(A, pa.x, pa.z, cap(pa, { x: ICI.x - 1.4, z: ICI.z - 4 })), assis_(B, pb.x, pb.z, cap(pb, { x: c2[0], z: c2[2] }) + 0.45)
    A.fin = B.fin = 0
    const h = { x: ICI.x - 0.5, z: ICI.z - 2 }
    Object.assign(moi, { ...h, y: t.sol(h.x, h.z), yaw: cap(h, pa) + 0.4 }), H.d.tient(ASSIS_EAU, { sec: true }), (H.d.humeur = 'doute'), H.d.regarde({ x: pb.x, z: pb.z, y: L.H })
    // Clearing one picture fills the other one: each does it as it begins.
    const place = (c, p) => { vide(t, { x: c[0], z: c[2] }, 1.9, [A, B]), ecarte(t, { x: c[0], z: c[2] }, p, 1.2, [A, B]) }
    t.plan([
      { de: c1, vers: [pa.x + 0.1, 0.72, pa.z], de2: [c1[0] + 0.15, 0.92, c1[2] + 0.25], fov: 42, s: 3.2, quand: [[0, () => { place(c1, pa), (A.nom = 'Un soldat'), H.d.montre(false) }], [0.5, () => b.joue(A, 'assis', { fade: 0.4, tenir: true })]], dit: [[0.6, 'Un soldat', 'C’est tout ?']] },
      { de: c2, vers: [pb.x, 0.74, pb.z], de2: [c2[0] + 0.08, 0.86, c2[2] + 0.2], fov: 40, s: 6.2, quand: [[0, () => { place(c2, pb), (A.nom = null), (B.nom = 'Un autre') }], [5.9, () => { B.nom = null, H.d.montre(true) }]], dit: [[0.3, 'Un autre', 'On a fait la guerre pour ça ? Il n’y a même pas de quoi cuire des nouilles.']] },
      { de: [ICI.x - 4.6, 2.3, ICI.z - 7.2], vers: [ICI.x, 0.5, ICI.z + 1], de2: [ICI.x - 6, 3.4, ICI.z - 9], fov: 50, s: 3.4, quand: [[0.2, () => { t.pose(moi.x, moi.z, moi.yaw), H.d.joue([[0, ASSIS_EAU, 9], [1.5, BOULE_DEBOUT, 9]], { fin: 2.9 }), H.d.tient(DEBOUT, { vite: 8 }) }]] },
    ], () => { me.etape = 'marche', (age = 0), H.lache(), t.pose(moi.x, moi.z, moi.yaw) })
  }
  // The south, where the ones in brick stand up to their knees with their backs to
  // the deep. The water does not come from where they are looking.
  function filmBas() {
    me.etape = 'film', (me.s = 39.6), (age = 0)
    t.foule(0.08)
    const eux_ = foule.filter((f) => f.camp === SUD && f.style !== 'eclaire' && f.shown !== false).slice(0, 13)
    eux_.forEach((f, i) => {
      const x = 55.4 + 1.18 * i + 0.4 * rnd(), z = 529.6 + 1.5 * (i % 3) + 0.4 * rnd()
      b.releve(f), b.libre(f), (f.etat = 'garde'), (f.fin = 0), (f.sec = false), (f.solide = true)
      f.p.set(x, 0, z), b.pose(f), (f.p.y = f.gy), (f.yaw = 0.3 * (rnd() - 0.5)), (f.regard = { x: x + 0.5, z: z - 12 }), (f.but = null)
    })
    ecarte(t, { x: 58.4, z: 522.4 }, { x: 61.8, z: 533 }, 4.6, eux_)
    K.vise = { x: 62, z: 532 }
    t.plan([
      { de: [63.3, 1.85, 513.8], vers: [62, 2, 510], de2: [63.22, 1.78, 513.45], fov: 36, s: 4.8, quand: [
        [0, () => { ecarte(t, { x: 63.3, z: 513.7 }, POIRIER, 1), K.tient(PERCHEE, { sec: true }), (K.humeur = 'peine') }],
        [0.4, () => { K.tient(EN_BAS, { vite: 9 }), K.entend('Kaede', 'En bas. Regardez en bas. Pas là-haut.') }],
      ], dit: [[0.4, 'kaede', 'En bas. Regardez en bas. Pas là-haut.']] },
      { de: [58.4, 2.1, 522.4], vers: [61.6, 0.6, 531.2], de2: [58.8, 2.4, 523.2], vers2: [62.4, 1.4, 536], fov: 46, s: 6.4, dur: true, quand: [
        [0, () => { me.descend = true }],
        [1.4, () => eux_.forEach((f, i) => t.apres(0.12 * (i % 5) + 0.3 * rnd(), () => { f.but = { x: f.p.x + 0.8 * (rnd() - 0.5), z: f.p.z + 5, pace: 1.5, stop: 0.2 } }))],
        [2.6, () => { t.son.plouf(6, 0.5), t.foule(0) }], [4, () => t.son.plouf(9, 0.6)],
      ] },
    ], () => { me.fini = true })
  }

  // ---- every picture
  // It backs off with whoever lets go: he comes towards the lens, and the tree does not.
  const vue = () => {
    const k = passe ? doux(-0.5, 0.6, me.s) : 0, l = roule ? max(0, (moi.x - POIRIER.x) * AVAL.x + (moi.z - POIRIER.z) * AVAL.z - 0.7) : 0, u = roule ? doux(0, 0.8, roule.t) : 0
    const o = pres(1.75 - 0.9 * u, 5.3 + 1.1 * k + l), a = me.T * 0.4, w = mix(0.42 + 0.25 * k, 0.93, u)
    return { from: { x: o.x + 0.05 * sin(a), y: L.H + 2.25 + 0.4 * k - 0.5 * u + 0.02 * sin(a * 2.3), z: o.z }, to: { x: mix(FOND.x, moi.x, w), y: L.H + 1.05 - 0.5 * u, z: mix(FOND.z, moi.z, w) }, fov: 50 }
  }
  me.update = (dt, time, input) => {
    const e = L.eau
    if (me.etape === 'attend' || me.etape === 'dessous') {
      me.T += dt
      me.s += dt * (me.etape === 'attend' ? LENT : 1)
      b.tempo = me.etape === 'attend' ? 0.55 : 1
      e.vague(me.s)
      fauche(dt * (me.etape === 'attend' ? LENT : 1)), ecume(dt)
      roulent(dt)
      if (me.etape === 'attend') {
        attend(dt, input)
        const reste = max(0, ARRIVE - me.T)
        t.ui.etat.touche = { text: 'Tenir l’arbre', garde: true }
        son.nappe(0.2 + 0.7 * (1 - reste / ARRIVE), 1)
        return { hold: true, view: (garde = vue()), meter: clamp(1 - reste / ARRIVE), text: me.vise ? 'Garde le doigt appuyé : ne lâche plus l’arbre.' : 'Tends la main à quelqu’un, puis garde le doigt appuyé.' }
      }
      dessous(dt, input)
      t.ui.etat.touche = roule || age > TENU - 0.7 ? null : { text: 'Tenir l’arbre', garde: true }
      son.nappe(1 - 0.5 * clamp(age / 4), 1)
      if (me.etape === 'dessous') return { hold: true, view: (garde = vue()), meter: roule ? 0 : clamp(1 - age / TENU), text: roule ? '' : 'Ne lâche pas.' }
      t.ui.etat.touche = null
      return { hold: true, view: garde }
    }
    // From here on the water is what is left of the wave, then what comes back.
    if (me.etape === 'film' && !me.descend) me.s += dt * 0.35, (me.T += dt * 0.4)
    if (me.descend) me.s = min(46, me.s + dt * 1.05), (me.T = 45)
    me.s < 24 ? e.vague(me.s) : e.retour(me.s)
    cessent(dt)
    son.nappe(0.12, 0.3)
    if (me.etape === 'marche') {
      age += dt, (me.T += dt), (me.s += dt * 0.8)
      if (age > 8) filmBas()
      return { text: 'Tout le monde rit. Fais quelques pas.' }
    }
    return null
  }
  return me
}
// Between sitting and standing, with wet trousers.
const BOULE_DEBOUT = pose_(DEBOUT, { hanches: [0, 0.4, 0.04, -0.4, 0, 0], torse: [-0.5, 0, 0], tete: [0.3, 0, 0], g: [-0.2, 0, -0.3, -1, 0.1, 0.3, 0, 0.4, 0.3], d: [0.2, 0, -0.3, 1, 0.1, 0.3, 0, 0.4, 0.3], pg: [-0.17, 0, -0.16, 0.2, 0], pd: [0.17, 0, 0.12, -0.3, 0] })
