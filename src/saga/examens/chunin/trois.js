import { Matrix4 } from 'three'
import { Batch, V, PI, CLOTH, array, clamp, group, mix, sin, cos } from '../../../geo.js'
import { monte, P, Y, C, de, vers, doux, PLACES, ECHARPE, T, Q, W, YZ, I, M, R, H, G, K, L } from './arene.js'
import { sieges } from '../modeles/stade.js'
import { main } from '../modeles/main.js'
import { bardane, nuee } from '../modeles/col.js'
import { trompe } from '../outils/cor.js'
import { prets } from '../outils/gradins.js'
import { vivants } from '../modeles/tenue.js'
import { cris } from '../textes/chunin.js'
import { duree, objectif } from './salle.js'

// « Trois ». At the pass they had counted up to two when the horn went. The exam
// starts again exactly there: same two people, same burr, and one word missing.
// The player walks back to the mark, lifts the hand, and lets go on three.
// Nobody wins it. What matters is whether the horn will call again.
// A word is heard before it is obeyed: later than « trois » is still on it.
const c = cris.trois, BAT = 1.02, JUSTE = 0.17, APRES = 0.32, MARQUE = 2.5
// They stand beside the post, on the side of the judges, not behind it.
const X = -2.1, ligne = (z, y = 0, x = 0) => P(X + x, z, y)
export default {
  id: 'trois',
  name: 'Trois',
  goal: c.marche.but,
  start(ctx) {
    const st = monte(ctx, 'trois', { noms: ['Shinta', 'Ryôta', 'Sadao'] }), { run, foule, voile, gens, mets, range, marche, tourne, recit, plan, vue, tiens, frappe, roles } = st, oeil = objectif(), cor = trompe()
    // Whoever was chosen at the pass still has the burr. The other one watches.
    const camp = st.fait('chunin.camp') ?? run.camp ?? 'brique', moi = camp === 'indigo' ? L : K, autre = moi === K ? L : K
    Object.assign(roles, { K: moi, A: autre })
    let etape = 'noir', u = 0, t = 0, film = null, texte = '', fini = false, loin = 0, dit = 0, leve = 0, essais = 0, aide = 0, aideDite = false, bat = -1, tenu = false, geste = 0, lache = null, resultat = null, dits = 0, arrive = true, arme = 0

    range(T, Q, W, YZ, I, M, R, H, G, autre)
    mets(moi, P(0, -12.6), PI)
    st.place(P(0, 11).x, P(0, 11).z, 0, Y)
    foule.murmure(0.75)
    foule.regarde(null)

    // ---------------------------------------------------------------- In the hand
    const droite = main(vue, st.mat, { manche: 0x3b4f78, bord: 0xd9a441 }), prise = bardane(droite.root, st.mat), essaim = nuee(st.mat), vols = [], collees = []
    prise.scale.setScalar(1.15)
    prise.position.set(-0.012, -0.034, -0.128)
    droite.pose('prise')
    const porte = bardane(vue, st.mat)
    vue.remove(porte)
    porte.scale.setScalar(1.25)
    gens[moi].pose.carry = { object: porte, where: 'hand', at: [0, -0.075, -0.03] }
    function mains(dt, view) {
      tiens(view, 40)
      geste += (leve - geste) * (1 - Math.exp(-dt * 9))
      const j = lache ? doux(Math.min(1, lache.t / 0.2)) : 0, g = doux(geste), souffle = st.calme ? 0 : 0.004 * Math.sin(t * 1.8), temps = etape === 'compte' && bat >= 0 && !st.calme ? 0.012 * Math.max(0, 1 - ((u % BAT) / 0.22)) : 0
      droite.root.position.set(mix(0.25, 0.2, g) - 0.1 * j, mix(-0.36, -0.115, g) + souffle - temps - 0.02 * j, mix(-0.5, -0.47, g) - 0.24 * j)
      droite.root.rotation.set(mix(0.35, 1.12, g) - 1.15 * j, mix(0.2, 0.32, g), mix(0.2, 0.42, g) - 0.3 * j)
      droite.pose(lache ? 'paume' : 'prise')
      prise.visible = !lache
      droite.update(dt, t)
    }

    // ------------------------------------------------------------------- The shots
    const ech = { ...sieges[ECHARPE] }, siege = { x: C.x + ech.x, y: Y + ech.y, z: C.z + ech.z, yaw: ech.yaw }, tk = PLACES[T][0], ri = PLACES[Q][0], juge = PLACES[W][0], yu = PLACES[YZ][0], face = () => gens[moi].p
    const deK = (avant, droite_, haut) => de({ ...face(), yaw: PI }, avant, droite_, haut)
    const B = {
      large: (s = 3.6) => ({ from: P(8.4, 7.6, 5.4), from2: P(6.6, 9.4, 4.4), to: P(-2.5, -3.5, 0.6), to2: P(-1.5, -4.5, 0.9), fov: 52, seconds: s }),
      echarpe: { from: de(siege, 2.7, -0.2, 1.3), from2: de(siege, 2.45, -0.25, 1.27), to: de(siege, 0, -0.42, 0.95), fov: 36 },
      deux: { from: de(tk, 2.2, 0.15, 1.3), from2: de(tk, 2.1, 0.1, 1.3), to: de(tk, 0, -0.3, 1.1), fov: 32 },
      rino: { from: de(ri, 1.75, -0.7, 1.3), to: de(ri, 0, -0.02, 1.16), fov: 30 },
      yorie: { from: de(juge, 2.7, 0.75, 1.5), from2: de(juge, 2.5, 0.7, 1.46), to: de(juge, 0, 0.05, 0.9), fov: 28 },
      pres: { from: de(juge, 1.6, -0.5, 1.32), to: de(juge, 0, 0, 0.98), fov: 29 },
      yuzu: { from: de(yu, 1.9, -0.5, 1.45), to: de(yu, 0, 0, 1.28), fov: 30 },
      porte: { from: P(1.6, -4.2, 1.15), from2: P(1.35, -4.6, 1.2), to: P(0, -12.2, 1.25), to2: P(0, -11, 1.2), fov: 36 },
    }
    const kenta = (extra = {}) => ({ from: deK(2.3, -0.55, 1.42), to: deK(0, 0, 1.34), fov: 30, ...extra })
    const cote = (extra = {}) => ({ from: ligne(1.5, 1.35, -4.6), from2: ligne(1.1, 1.35, -4.3), to: ligne(0.1, 1.15), fov: 46, ...extra })
    const joue = (plans, fin) => st.film(plans, fin)
    const debout = (yaw = 0) => { st.place(ligne(MARQUE).x, ligne(MARQUE).z, yaw, Y); st.after(0.01, () => st.masque(false)) }

    function ouverture() {
      etape = 'film'
      voile.vers(0, 1.1)
      st.after(0.4, () => { frappe(0); st.after(0.42, () => frappe(1)) })
      // One picture, and the player walks in. The stands talk meanwhile.
      st.after(1.1, () => recit.dis(c.siege.slice(0, 3), null, { 0: () => (dits = 1), 1: () => (dits = 2), 2: () => (dits = 3) }))
      joue([plan(null, B.large(3.2))], () => {
        etape = 'marche'
        u = 0
        foule.murmure(0.6)
        st.after(0.5, () => etape === 'marche' && gens[T].gesture('montre'))
      })
    }
    // There. What the stands had not said yet is said close, and he comes in.
    function rencontre() {
      const cadres = [{ ...B.echarpe, plus: 0.5 }, B.rino, B.deux, { ...B.rino, plus: 0.6 }, { ...B.echarpe, from: B.echarpe.from2, from2: de(siege, 2.1, -0.3, 1.18), plus: 0.7, start: () => gens[T].gesture('salut') }]
      etape = 'film'
      texte = ''
      recit.tais()
      joue([
        ...c.siege.map((l, i) => plan(l, cadres[i])).slice(dits),
      ], () => {
        const [r0, r1, r2, r3] = c.reprise
        arrive = false
        decroche([6, 6, 5], [r0, r1, r2, ...c.marche.frere, r3], () => enPlace(true), {
          0: () => { foule.murmure(0.3); vers_ = juge },
          1: () => { vers_ = null; foule.regarde(P(0, -8)); mets(moi, P(0, -12.6), PI, null).mood('joie'); marche(moi, ligne(-MARQUE), 1.6, () => { mets(moi, ligne(-MARQUE), PI, 'arme', { k: 0 }); gens[moi].pose.snap = false; arrive = true; arme = 0 }) },
          2: () => (vers_ = juge),
          3: () => (vers_ = null),
        })
      })
    }

    // --------------------------------------------------------- A burr is made to hold on
    // It spent four days in a pocket, and has chosen a sleeve. One pull to the left,
    // one to the right: at each of them a hook lets go. The last one always throws it
    // a little further up the same sleeve.
    const gauche = main(vue, st.mat, { gauche: true, manche: 0x3b4f78, bord: 0xd9a441, bras: 0.66 }), seule = bardane(vue, st.mat), brins = array(8, (i) => {
      const b = new Batch(), g = group(vue)
      b.pipe([V(0, 0, 0), V(0.012, 0.01, -0.5), V(0, 0, -1)], [0.0019, 0.0015, 0.001], [0xd8c07a, 0xbfa35c, 0xe6d29a][i % 3], CLOTH, 5)
      b.mesh(g, st.mat)
      g.visible = false
      return g
    })
    seule.scale.setScalar(1.15)
    const OU = [V(-0.075, -0.004, -0.5), V(-0.2, -0.01, -0.49), V(-0.02, 0, -0.505)], m4 = new Matrix4(), haut_ = V(0, 1, 0), bouge = V(), el = V(), q = V(), PINCE = V(-0.02, -0.036, -0.137)
    let vers_ = null, tours = [], tour = 0, crocs = 0, plein = 0, sens = 1, tension = 0, prend = 0, saut = 0, libre = false, seul = 0, suite_ = null, but_ = ''
    const versP = (o, p) => { const x = p.x - o.x, y = p.y - o.y, z = p.z - o.z, d = 1 / Math.hypot(x, y, z); return { x: o.x + x * d, y: o.y + y * d, z: o.z + z * d } }
    function decroche(combien, lignes, fin, crochets, but = c.buts.decroche) {
      etape = 'decroche'
      u = tour = tension = prend = saut = seul = 0
      tours = combien
      crocs = plein = combien[0]
      sens = 1
      libre = false
      suite_ = fin
      but_ = but
      texte = ''
      vers_ = null
      bouge.set(0, 0, 0)
      st.place(ligne(MARQUE).x, ligne(MARQUE).z, 0, Y)
      st.masque(true)
      oeil.coupe()
      prise.position.copy(PINCE)
      droite.pose('tient')
      gauche.pose('prise')
      recit.dis(lignes, null, crochets)
    }
    function tiraille(dt, input) {
      const x = clamp(input.x || 0, -1, 1)
      if (u > 0.7) prend = Math.min(1, prend + dt * 3.2)
      if (libre) { if (resultat ? !recit.parle && u > 1 : arrive && u_libre > 1.1) { const f = suite_; suite_ = null; f?.() } return }
      if (saut) {
        // In the air, from one place of the sleeve to the next.
        saut += dt / 0.42
        if (saut >= 1) { saut = 0; tour++; crocs = plein = tours[tour]; prend = 0; u = 0.35; st.bell(196); st.poussiere.spray(st.root.worldToLocal(vue.localToWorld(q.copy(OU[tour]))), { count: 5, color: 0xcdb478, speed: 0.35, up: 0.3, size: 0.006, life: 0.4, fall: 1.5 }) }
        return
      }
      if (prend < 1) return
      const va = Math.abs(x) > 0.35 && Math.sign(x) === sens
      seul = Math.abs(x) > 0.2 || input.pressed ? 0 : seul + dt
      const tout_seul = seul > 6
      if (input.pressed) tension = 1
      st.invite(sens > 0 ? '▶' : '◀', c.gestes.decroche, va)
      tension = clamp(tension + (va || tout_seul ? dt / 0.55 : -dt * 2.5))
      const veut = va || tout_seul ? sens : clamp(x, -0.4, 0.4)
      bouge.x += (veut * 0.05 - bouge.x) * (1 - Math.exp(-dt * 13))
      bouge.y += (0.004 + 0.034 * (1 - crocs / plein) + 0.014 * tension - bouge.y) * (1 - Math.exp(-dt * 10))
      if (tension < 1) return
      tension = 0
      crocs--
      sens = -sens
      st.bell(520 + 70 * (plein - crocs))
      foule.bruit.craque?.(0.14)
      if (crocs > 0) return
      if (tour + 1 < tours.length) { saut = 0.001; prise.visible = false } else { libre = true; st.bell(880); foule.bruit.soupir?.() }
    }
    function voitManche(dt) {
      const o = ligne(MARQUE, 1.52), k = face(), loin_ = Math.hypot(k.x - o.x, k.z - o.z), la = vers_ ?? { x: k.x, y: Y, z: k.z }, d = Math.hypot(la.x - o.x, la.z - o.z), fov = clamp(200 / d, 21, 44)
      // Low enough for a face to stay above the hands, whatever the distance.
      const view = oeil.vers(dt, o, versP(o, { x: la.x - (vers_ ? 0 : 0.09 * d), y: (vers_ ? vers_.y + 1.0 : Y + 1.36) - d * 0.42 * Math.tan((fov / 2) * PI / 180), z: la.z + (vers_ ? 0.1 * d : 0) }), fov, 5)
      tiens(view, 44)
      const s = OU[Math.min(tour, OU.length - 1)], e = doux(prend), l = libre ? doux((u_libre += dt) / 0.6) : (u_libre = 0)
      gauche.root.visible = true
      gauche.root.position.set(0.1 + 0.003 * sin(t * 1.4), -0.075 - 0.4 * l, -0.5)
      gauche.root.rotation.set(0, -PI / 2 + 0.12, 0)
      gauche.root.rotation.order = 'YXZ'
      gauche.update(dt, t)
      // Where the burr is, and the hand that holds it by the tips of its fingers.
      const p = q.copy(s)
      if (saut) { p.lerpVectors(s, OU[tour + 1], saut); p.y += 0.07 * sin(PI * saut) } else if (e === 1) p.add(bouge)
      p.x += (0.2 - p.x) * l; p.y += (-0.02 - p.y) * l
      seule.visible = !!saut || e < 1
      seule.position.copy(p)
      seule.rotation.set(saut * 7, 0.4 + saut * 9 + tour, 0.3)
      prise.visible = !saut && e === 1
      const r = V(0.24, -0.16, -0.4).lerp(p, saut ? 0.25 : e)
      el.set(0.36, -0.52, -0.08)
      droite.root.quaternion.setFromRotationMatrix(m4.lookAt(el, r, haut_))
      droite.root.position.copy(r).sub(V().copy(PINCE).applyQuaternion(droite.root.quaternion))
      droite.pose('tient')
      droite.update(dt, t)
      brins.forEach((g, i) => {
        g.visible = !saut && !libre && e === 1 && i < crocs
        if (!g.visible) return
        const a = i * 2.4 + tour
        g.position.set(s.x + 0.03 * cos(a), s.y - 0.034, s.z + 0.03 * sin(a))
        el.set(p.x + 0.02 * cos(a), p.y - 0.016, p.z + 0.02 * sin(a))
        g.lookAt(vue.localToWorld(V().copy(g.position).multiplyScalar(2).sub(el)))
        g.scale.set(1, 1, Math.max(0.01, g.position.distanceTo(el)))
      })
      return view
    }
    let u_libre = 0
    // suit: what is being said goes on, and the hand may go up meanwhile.
    function enPlace(suit = false) {
      etape = 'leve'
      u = arme = 0
      prise.position.set(-0.012, -0.034, -0.128)
      arrive = true
      texte = ''
      if (!suit) recit.tais()
      mets(moi, ligne(-MARQUE), PI, 'arme', { k: 0 })
      st.masque(true)
      oeil.coupe()
      foule.murmure(0.12)
      foule.regarde(P(0, 0))
    }
    // The count. First time it stops at two: the horn takes the place of three.
    let premier = true
    const compte = () => { etape = 'compte'; u = 0; bat = -1; aide = 0; foule.murmure(0.05); foule.bruit.retient?.() }
    function tropTot() {
      etape = 'leve'
      u = -1.2
      bat = -1
      tenu = false
      // Before the horn nobody has counted yet: that one is free.
      if (!premier) essais++
      recit.dis([c.tot])
      foule.murmure(0.4)
    }
    function sonne() {
      etape = 'cor'
      u = 0
      texte = ''
      cor.deux(0.36)
      foule.tous_vers(0, 1.5)
      foule.murmure(0)
      const a = gens[moi]
      a.mood('peur')
      st.after(0.35, () => a.pose_('arme', { k: 0.6 }))
      st.after(0.7, () => { a.pose_(null); tourne(moi, 0.08, 4) })
      ;[[G, 0.4], [R, 0.7], [M, 0.8], [autre, 1.0], [H, 1.3], [I, 0.5]].forEach(([id, dans]) => st.after(dans, () => { gens[id].pose_(null).mood('peur'); tourne(id, 0.1 * (gens[id].p.x - C.x) / 7) }))
      for (const id of [T, Q, YZ]) st.after(0.9, () => gens[id].mood('peur'))
    }
    // Everybody back to what they were doing before the horn.
    function calme() {
      foule.tous_vers(null)
      st.tricote(true)
      range(I, M, R, H, G, autre)
      for (const id of [M, R, G, autre, T, Q, YZ]) gens[id].mood('doute')
    }
    function apresCor() {
      etape = 'film'
      joue([
        plan(null, { from: P(-0.7, -11.6, 1.75), from2: P(-0.7, -11.3, 1.75), to: ligne(1.2, 1.2), fov: 34, seconds: 2.4, start: () => debout() }),
        plan(c.cor, { ...B.pres, plus: 0.5, start: () => { calme(); st.tricote(false); st.after(2.4, () => { st.tricote(true); foule.bruit.soupir?.(); foule.murmure(0.4) }) } }),
      ], () => { premier = false; calme(); enPlace(); gens[moi].mood('peur'); foule.murmure(0.1); recit.dis(c.souffle) })
    }

    // -------------------------------------------------------------------- The throw
    const main_ = (id) => { const o = vivants.get(id)?.rig?.limbs?.[1]?.wrist; if (!o) return ligne(-MARQUE + 0.35, 1.62, 0.25); const w = o.getWorldPosition(V()); st.root.worldToLocal(w); return { x: w.x, y: w.y, z: w.z } }
    function vole(de_, a, dure, { arc = 0.35, fin = null } = {}) { const mesh = essaim.une(st.root); mesh.position.set(de_.x, de_.y, de_.z); const v = { mesh, de: de_, a, dure, arc, t: 0, fin, spin: 4 + 3 * vols.length }; vols.push(v); return v }
    function colle(id, m) {
      const rig = vivants.get(id)?.rig
      collees.push(m)
      if (!rig) return m.removeFromParent()
      rig.chest.add(m)
      m.position.set(-0.07, 0.12, -0.15)
    }
    // ecart: seconds after « trois » when the hand opened. Null: it never did.
    function lancer(ecart) {
      const juste = ecart !== null && ecart >= -JUSTE && ecart <= APRES, tard = ecart === null || ecart > 0.55
      resultat = juste ? 'ensemble' : tard ? 'tard' : 'quittes'
      run.faits = { ...run.faits, 'chunin.trois': resultat }
      if (juste) run.ensemble = true
      etape = 'vol'
      u = 0
      texte = ''
      st.bell(660)
      foule.penche(1)
      debout()
      const a = gens[moi], moi_ = ligne(MARQUE - 0.5, 1.58, 0.22), lui = tard ? ligne(-MARQUE + 0.5, 1.58, -0.2) : main_(moi)
      a.pose.carry = null
      a.pose_('lance', { k: 1 })
      st.after(0.5, () => a.pose_(null))
      if (juste) {
        // They meet: two balls of hooks, thrown at each other, on the same beat.
        const milieu = ligne(0.05, 1.72, 0.02)
        let n = 0
        const choc = () => { if (++n < 2) return; accroche(milieu) }
        vole(moi_, milieu, 1.7, { arc: 0.1, fin: choc })
        vole(lui, milieu, 1.7, { arc: 0.1, fin: choc })
      } else if (!tard) {
        vole(moi_, de({ ...a.p, yaw: PI }, 0.17, 0.05, 1.22), 1.5, { arc: 0.3, fin: (m) => { colle(moi, m); touche(a.p) } })
        vole(lui, ligne(MARQUE - 0.16, 1.24, -0.05), 1.6, { arc: 0.22, fin: () => touche(ligne(MARQUE)) })
      } else {
        vole(lui, ligne(MARQUE - 0.16, 1.24, -0.05), 1.5, { arc: 0.22, fin: () => touche(ligne(MARQUE)) })
        st.after(1.7, () => vole(moi_, de({ ...a.p, yaw: PI }, 0.17, 0.05, 1.22), 0.7, { arc: 0.3, fin: (m) => { colle(moi, m); touche(a.p) } }))
      }
      const suite = () => {
        foule.penche(0)
        foule.murmure(0.5)
        if (resultat === 'ensemble') return tirons()
        // It has landed on a sleeve, of course. What they say, they say pulling.
        const l = c[resultat], n = l.length - 1
        return decroche(n > 3 ? [6, 5] : [5, 3], l.slice(0, n), () => { etape = 'film'; joue([plan(l[n], kenta({ from: deK(1.7, -0.4, 1.38), plus: 1.2, fov: 28 }))], finit) }, {}, c.buts.colle)
      }
      joue([
        plan(null, { ...cote({ from: ligne(0.35, 1.55, -3.7), from2: ligne(0.15, 1.6, -3.2), to: ligne(0, 1.55) }), fov: 50, seconds: tard ? 2.9 : 0.95 }),
        ...(tard ? [] : [plan(null, { from: ligne(0.8, 1.8, -0.8), from2: ligne(0.68, 1.77, -0.68), to: ligne(0.04, 1.73, 0.02), fov: 40, seconds: juste ? 1.75 : 1.15 })]),
        ...(juste ? [plan(null, { from: ligne(0.95, 0.75, -1.2), from2: ligne(0.8, 0.5, -1), to: ligne(0.05, 0.55), to2: ligne(0.05, 0.12), fov: 40, seconds: 1.5 })] : []),
      ], suite)
      etape = 'film'
    }
    const finit = () => { etape = 'sort'; u = 0; voile.vers(1, 1.3) }
    // ------------------------------------------------- Two burrs that nobody will undo
    // On their knees, one on each side. Each pulls on his own. The hooks stretch, hold,
    // and bring the two hands back together.
    const OEIL_T = ligne(1.02, 1.02, 0.1), MILIEU = ligne(0.3, 0.88, 0.02), EUX = ligne(-0.4)
    let ecart = 0, vE = 0, coups = 0, ditT = false, monte_ = 0, tientT = 0
    function tirons() {
      etape = 'tire'
      u = ecart = vE = coups = monte_ = tientT = seul = 0
      ditT = false
      paire = null
      mets(moi, EUX, PI, 'accroupi').mood('doute')
      st.place(ligne(6.5).x, ligne(6.5).z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.regarde(ligne(0))
      droite.pose('tient')
      const l = c.ensemble
      recit.dis(l.slice(0, 4), () => { ditT = true }, { 3: () => st.tricote(false) })
    }
    function tire_(dt, input) {
      monte_ = Math.min(1, monte_ + dt / 0.8)
      const tient = !!input.held && monte_ >= 1 && vE <= 0.01
      seul = input.held ? 0 : seul + dt
      const va = tient || seul > 5
      if (vE > 0) { vE = Math.max(0, vE - dt * 3.4); ecart = 0.35 * vE * Math.abs(cos(vE * 9)) } else ecart = clamp(ecart + (va ? dt / (0.75 + 0.14 * coups) : -dt * 3))
      tientT += ((va ? 1 : 0) - tientT) * (1 - Math.exp(-dt * 10))
      if (monte_ >= 1 && !ditT) st.invite(st.touche(), c.gestes.tire, !!input.held)
      if (ecart >= 1 && vE <= 0) {
        // They hold.
        coups++
        vE = 1
        seul = 2
        st.bell(262 + 40 * Math.min(4, coups))
        foule.bruit.craque?.(0.3)
        foule.bruit.soupir?.()
        foule.penche(0.4)
        st.after(0.4, () => foule.penche(0))
        st.poussiere.spray(MILIEU, { count: 6, color: 0xcdb478, speed: 0.7, up: 0.3, size: 0.008, life: 0.4, fall: 2 })
        if (coups === 2) gens[moi].mood('joie')
      }
      if (ditT && u > 3) {
        etape = 'film'
        gens[moi].pose.reach = null
        joue([plan(c.ensemble[4], { ...B.yuzu, plus: 0.8, start: () => { gens[moi].pose_(null); st.tricote(true); debout() } }), plan(null, { ...B.sol, seconds: 2.2, start: () => { pose2(ligne(0.05, 0.045, 0.02), 0.034) } })], finit)
      }
    }
    // The two of them on the ground again, still holding on to each other.
    function pose2(p, r) { vols.slice(0, 2).forEach((v, i) => { const s = i ? -1 : 1; v.mesh.position.set(p.x + s * 0.01, p.y, p.z + s * r); v.mesh.rotation.set(0.4 * s, 1.1, 0.3) }) }
    function voitTire(dt) {
      const e = ecart + 0.04 * tientT * (st.calme ? 0 : sin(t * 41)), haut = doux(monte_), r = 0.034 + 0.058 * e, y = mix(Y + 0.12, MILIEU.y, haut)
      const view = oeil.vers(dt, { x: OEIL_T.x, y: OEIL_T.y, z: OEIL_T.z + 0.05 * e }, { x: EUX.x + 0.02, y: Y + 0.77, z: EUX.z }, 50, 6)
      tiens(view, 50)
      const A = { x: MILIEU.x, y, z: MILIEU.z + r }, Z = { x: MILIEU.x, y: y + 0.004, z: MILIEU.z - r }
      ;[A, Z].forEach((p, i) => { const m = vols[i]?.mesh; if (m) { m.position.set(p.x, p.y, p.z); m.rotation.set(0.3 * e, i * 1.7, 0.2) } })
      vue.updateWorldMatrix(true, false)
      const dans = (x, y_, z) => vue.worldToLocal(st.root.localToWorld(V(x, y_, z)))
      const a = dans(A.x, A.y, A.z), z = dans(Z.x, Z.y, Z.z)
      gauche.root.visible = seule.visible = prise.visible = false
      el.set(0.34, -0.5, -0.04)
      droite.root.quaternion.setFromRotationMatrix(m4.lookAt(el, a, haut_))
      droite.root.position.copy(a).sub(V().copy(PINCE).applyQuaternion(droite.root.quaternion))
      droite.pose('tient')
      droite.update(dt, t)
      brins.forEach((g, i) => {
        g.visible = ecart > 0.12 && etape === 'tire'
        const w = i * 2.4, o = V(0.017 * cos(w), 0.017 * sin(w), 0)
        g.position.copy(z).add(o)
        el.copy(a).add(o)
        g.lookAt(vue.localToWorld(V().copy(g.position).multiplyScalar(2).sub(el)))
        g.scale.set(1, 1, Math.max(0.01, g.position.distanceTo(el)))
      })
      gens[moi].pose.reach = [{ hand: 1, point: st.root.localToWorld(V(Z.x + 0.01, Z.y + 0.01, Z.z - 0.055)), w: 1, pole: [0.6, -0.6, 0.2] }]
      return view
    }
    B.sol = { from: ligne(0.72, 0.42, -0.62), from2: ligne(0.6, 0.36, -0.5), to: ligne(0.05, 0.06, 0.03), fov: 30 }
    let paire = null
    function touche(p) {
      st.poussiere.spray({ x: p.x, y: Y + 1.25, z: p.z }, { count: 14, color: 0xe9d9a8, speed: 1.6, up: 0.9, size: 0.03, life: 0.5, fall: 3 })
      st.bell(523)
      st.after(0.08, () => st.bell(659))
    }
    function accroche(p) {
      paire = { p: { ...p }, v: 0, t: 0, tour: 7, sol: Y + 0.045 }
      st.poussiere.spray(p, { count: 22, color: 0xf2dfa6, speed: 1.9, up: 0.6, size: 0.028, life: 0.6, fall: 3 })
      for (const [i, f] of [784, 988, 1319].entries()) st.after(i * 0.07, () => st.bell(f))
      foule.mouchoirs?.(2.2, 0.35)
    }
    function vols_(dt) {
      for (const v of [...vols]) {
        if (v.fait) continue
        v.t += dt / v.dure
        const k = Math.min(1, v.t)
        v.mesh.position.set(mix(v.de.x, v.a.x, k), mix(v.de.y, v.a.y, k) + 4 * v.arc * k * (1 - k), mix(v.de.z, v.a.z, k))
        v.mesh.rotation.x += v.spin * dt
        v.mesh.rotation.y += v.spin * 0.7 * dt
        if (k >= 1) { v.fait = true; v.fin?.(v.mesh) }
      }
      if (paire) {
        // Hooked, they turn around each other, hang for a moment, and drop.
        paire.t += dt
        paire.v -= (paire.p.y > paire.sol && paire.t > 0.55 ? 3.6 : 0) * dt
        paire.p.y = Math.max(paire.sol, paire.p.y + paire.v * dt)
        if (paire.p.y === paire.sol && paire.v < -0.4) { paire.v *= -0.26; st.poussiere.spray(paire.p, { count: 8, color: 0xd8c8a0, speed: 0.8, up: 0.5, size: 0.04, life: 0.4, fall: 3 }) }
        paire.tour *= Math.exp(-dt * (paire.p.y > paire.sol ? 0.5 : 4))
        paire.a = (paire.a ?? 0) + paire.tour * dt
        vols.slice(0, 2).forEach((v, i) => { const s = i ? 1 : -1; v.mesh.position.set(paire.p.x + s * 0.034 * Math.sin(paire.a), paire.p.y + s * 0.012, paire.p.z + s * 0.034 * Math.cos(paire.a)); v.mesh.rotation.y = paire.a })
      }
    }

    // -------------------------------------------------------------------- The rules
    function marcheVers(dt) {
      const h = st.hero(), d = Math.hypot(h.x - ligne(MARQUE).x, h.z - ligne(MARQUE).z)
      foule.regarde(h)
      foule.murmure(clamp(0.12 + d * 0.06))
      loin = d > 0.9 ? loin + dt : 0
      texte = ''
      if (u > 7 && loin > 6 && !recit.parle && dit < 3) { loin = 0; dit++; recit.dis([c.marche.loin]) }
      // Nobody has to look for a mark for ever: Kenta comes and shows it.
      if (d < 0.75 || u > 40) rencontre()
      return { goal: c.marche.but, target: { name: 'Ta place', x: ligne(MARQUE).x, z: ligne(MARQUE).z } }
    }
    function lance_(dt, input) {
      const tient = !!input.held
      if (etape === 'leve') {
        // The hand goes up by itself in the end.
        if (!tient && !recit.parle) aide += dt
        const haut = tient || aide > 13
        leve = haut ? 1 : 0
        if (arrive) gens[moi].pose_('arme', { k: doux((arme += dt) / 0.7) })
        texte = haut && geste > 0.8 ? 'Garde la main levée. On lâche à trois.' : st.touche() + ' maintenu : lever la main'
        if (aide > 6 && !aideDite && !recit.parle) { aideDite = true; recit.dis([c.aide]) }
        if (haut && arrive && u > 0.9 && geste > 0.8 && !recit.parle) {
          tenu = tient
          if (premier && dit < 9) { dit = 9; recit.dis([c.leve]) } else compte()
        }
        return
      }
      // --------------------------------------------------------------- One, two…
      leve = 1
      tenu ||= tient
      texte = 'Lâche ' + st.touche() + ' à trois'
      // His arm draws back on the half beat before: three can be seen coming.
      if (!premier) gens[moi].pose_('arme', { k: 1 + 0.4 * doux((u - 1.45 * BAT) / (0.5 * BAT)) })
      const n = Math.floor(u / BAT)
      if (n > bat) {
        bat = n
        if (n === 0) { st.say('hero', c.un, { urgent: true }); frappe(0, 1) }
        if (n === 1) { st.say(moi, c.deux, { urgent: true }); frappe(1, 1) }
        if (n === 2 && premier) return sonne()
        if (n === 2) { st.say(moi, c.trois, { urgent: true }); frappe(0, 1.3); frappe(1, 1.3) }
      }
      const e = u - 2 * BAT
      if (tenu && !tient) {
        if (premier || e < -JUSTE) { if (premier || essais < 2) return tropTot(); return lancer(0.3) }
        return lancer(e)
      }
      if (e > 1.5) lancer(null)
    }
    function regard(dt) {
      const h = ligne(MARQUE, 1.52), k = face()
      if (etape === 'cor') return oeil.vers(dt, h, u < 0.55 ? ligne(-MARQUE, 1.3) : P(-0.9, -13, 3.1), u < 0.55 ? 34 : 46, u < 0.55 ? 5 : 2.4)
      return oeil.vers(dt, h, { x: k.x, y: Y + 1.27, z: k.z }, etape === 'compte' ? mix(35, premier ? 31 : 28, clamp(u / (2 * BAT))) : 37, 5)
    }

    let der = null
    st.etat = () => ({ etape, tour, crocs, libre, arrive, ecart: +ecart.toFixed(2), coups, resultat })
    st.aide = () => {
      if (film || etape === 'noir') return { act: film ? st.filmAct : false }
      if (etape === 'marche') return { go: ligne(MARQUE), stop: 0.4, sprint: false }
      if (etape === 'decroche') return { x: prend < 1 || saut || libre ? 0 : sens }
      if (etape === 'tire') return { act: vE <= 0 && u > 1, hold: true }
      if (etape === 'leve') return { act: true, hold: true }
      if (etape === 'compte') return { act: premier || u < 2 * BAT - 0.02, hold: true }
      return {}
    }
    return {
      update(dt, time, input) {
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        vols_(dt)
        if (lache) lache.t += dt
        if (etape === 'noir') {
          if ((prets() && u > 0.2) || u > 8) ouverture()
          voile.suit(B.large().from)
          return { hold: true, view: { from: B.large().from, to: B.large().to, fov: 52 }, text: '' }
        }
        if (fini) return { done: true }
        if (film) { voile.suit(film.view.from); vue.visible = false; return st.cine(film) }
        vue.visible = false
        if (etape === 'marche') return { text: texte, ...marcheVers(dt) }
        if (etape === 'decroche' || etape === 'tire') {
          if (etape === 'decroche') tiraille(dt, input); else tire_(dt, input)
          if (etape === 'film') { vue.visible = false; return { hold: true, view: der, text: '', goal: '' } }
          if (etape === 'decroche' || etape === 'tire') {
            vue.visible = true
            der = etape === 'decroche' ? voitManche(dt) : voitTire(dt)
            voile.suit(der.from)
            return { hold: true, view: der, text: '', goal: etape === 'tire' ? c.buts.tire : libre ? '' : but_ }
          }
        }
        gauche.root.visible = seule.visible = false
        brins.forEach((g) => (g.visible = false))
        if (etape === 'leve' || etape === 'compte') lance_(dt, input)
        if (etape === 'cor' && u > 3.9) apresCor()
        if (etape === 'sort' && u > 0.9) fini = true
        const view = etape === 'sort' ? { from: ligne(1.5, 1.35, -4.6), to: ligne(0.1, 1.15), fov: 46 } : regard(dt)
        if (etape === 'leve' || etape === 'compte' || etape === 'cor') { vue.visible = true; if (etape === 'cor' && u > 1.2) leve = 0; mains(dt, view) }
        voile.suit(view.from)
        return { hold: true, view, text: texte, goal: etape === 'leve' ? c.buts.leve : etape === 'compte' ? c.buts.compte : '' }
      },
      clear() {
        for (const a of Object.values(gens)) a.pose.carry = a.pose.reach = null
        for (const m of [...collees, ...vols.map((v) => v.mesh)]) m.removeFromParent()
        porte.traverse((o) => o.geometry?.dispose())
        droite.dispose?.()
        gauche.dispose?.()
        for (const g of [seule, ...brins]) g.traverse((o) => o.geometry?.dispose())
        essaim.clear()
        cor.clear()
        st.clear()
      },
    }
  },
}
