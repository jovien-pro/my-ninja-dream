import { Matrix4, Quaternion } from 'three'
import { V, PI, clamp, group, mix, sin } from '../../../geo.js'
import { monte, P, Y, de, vers, doux, PLACES, T, Q, W, YZ, I, M, R, H, G, K, L } from './arene.js'
import { surBanc, surEstrade } from '../modeles/stade.js'
import { main } from '../modeles/main.js'
import { regle, fil, lettres } from '../modeles/cheveu.js'
import { bulle } from '../modeles/bulle.js'
import { tabouret } from '../modeles/tabouret.js'
import { chale } from '../modeles/larcins.js'
import { prets } from '../outils/gradins.js'
import { vivants } from '../modeles/tenue.js'
import { cris } from '../textes/chunin.js'
import { DORT } from './dort.js'
import { duree, objectif } from './salle.js'

// « À un cheveu ». The oldest round there is: strike, and stop. The nearest wins,
// whoever touches has lost the blow. A school ruler measures it, a red thread
// hangs in between. Then it is Tomoe's turn, who once did not stop. The key that
// has always saved the player shows up; trust is to leave it alone.
const c = cris.cheveu, mots_ = c.gestes, BUTS = c.buts

// The three blows of the player. vite: metres a second over the last 17 cm.
// elan: how far the fist still goes once the key is let go.
export const COUPS = [{ loin: 0.62, vite: 0.2, elan: 0.035 }, { loin: 0.8, vite: 0.27, elan: 0.046 }, { loin: 1, vite: 0.34, elan: 0.06 }]
const DEPART = 0.52, FREIN = 0.17
// Where hers stop, in front of a face that has not moved.
export const SIENS = [0.41, 0.28]
// What a gap is called. Metres.
export const nom = (d) => (d <= 0.001 ? 'touche' : d < 0.022 ? 'pres' : d < 0.055 ? 'bien' : d < 0.13 ? 'moyen' : 'loin')

export default {
  id: 'cheveu',
  name: 'À un cheveu',
  goal: 'Arrête ton poing le plus près possible, sans toucher.',
  start(ctx) {
    const st = monte(ctx, 'cheveu', { lampions: 1, au_centre: { x: DORT.x, z: DORT.z, w: 0.52, d: 0.46 } }), { run, foule, voile, gens, mets, range, marche, tourne, recit, plan, vue, tiens, dire, roles } = st, oeil = objectif()
    const camp = st.fait('chunin.camp') ?? run.camp ?? 'brique', moi = camp === 'indigo' ? L : K, autre = moi === K ? L : K
    Object.assign(roles, { K: moi, A: autre })
    let etape = 'noir', u = 0, t = 0, film = null, texte = '', fini = false

    // --------------------------------------------------------- Where people stand
    // Both face each other west to east, the judge behind her.
    const X = -1.5, Z = 1.5, HE = P(X, Z), TO = P(X - 1.13, Z), OE = P(X, Z, 1.56), OUEST = PI / 2, EST = -PI / 2
    // She is small: somebody has lent her a stool.
    const YU = P(X - 0.88, Z - 0.6, 0.405), SOL = P(X - 0.88, Z - 0.6), juge = PLACES[W][0], isa = PLACES[I][0], tk = PLACES[T][0], ri = PLACES[Q][0]
    range(T, Q, W, I, R, G, autre)
    { const q = surBanc('nous', 0.15), p = P(q.x, q.z, q.y); mets(moi, { ...p, yaw: q.yaw }, q.yaw, 'siege').mood('calme') }
    mets(YZ, YU, PI, null).mood('calme')
    mets(M, TO, EST, null).mood('calme')
    st.place(HE.x, HE.z, OUEST, Y)
    foule.murmure(0.12)
    foule.regarde(TO)

    // ------------------------------------------------------- He still sleeps there
    const nez = bulle(st.root), laine = chale(st.root, st.mat)
    let eveille = 0, veutEveil = 0, remonte = 0
    mets(H, DORT, PI, 'noeud', { k: 0 })
    gens[H].pose.dos = laine
    function sommeil(dt) {
      eveille += (veutEveil - eveille) * (1 - Math.exp(-dt * 2.4))
      gens[H].pose.k = clamp(eveille)
      // Slipped further, for whoever comes near enough to pull it up again.
      const g = etape === 'laine' ? 1 - doux(tire) : 0
      laine.position.y = mix(-0.045, 0.012, doux(remonte)) - 0.1 * g
      laine.rotation.z = -0.24 * g
      const rig = vivants.get(H)?.rig
      if (rig && nez.root.parent !== rig.skull) { rig.skull.add(nez.root); nez.root.position.set(0.012, 0.022, -0.124) }
      nez.update(dt, t, 0, eveille < 0.25)
    }

    // ------------------------------------------------ What is held, and measured
    const mien = main(st.root, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.72 }), sien = main(st.root, st.mat, { peau: 0xdba27c, manche: 0x6a4a35, bord: 0xf0e6d0, bande: 0xf4ecda, bras: 0.24, ample: 0.7 })
    const banc = tabouret(st.root, st.mat, { x: YU.x, y: Y, z: YU.z, yaw: PI })
    const mesure = regle(st.root, st.mat), rouge = fil(st.root, st.mat)
    for (const m of [mien, sien]) m.pose('poing')
    mien.root.visible = sien.root.visible = mesure.visible = false
    const FRONT = 0.112, q = V(), w = V(), haut = V(0, 1, 0), m4 = new Matrix4(), quat = new Quaternion(), qv = new Quaternion()
    // Everything here is written in metres of the world, bodies are elsewhere.
    const chez = (v) => st.root.worldToLocal(v), dehors = (p) => st.root.localToWorld(V(p.x, p.y, p.z))
    // The tip of her nose, this very moment.
    const bout = { x: TO.x + 0.12, y: Y + 1.46, z: TO.z }
    function leNez() {
      const rig = vivants.get(M)?.rig
      if (!rig) return bout
      rig.skull.updateWorldMatrix(true, false)
      chez(q.set(0, 0.0281, -0.1168).applyMatrix4(rig.skull.matrixWorld))
      return Object.assign(bout, { x: q.x, y: q.y, z: q.z })
    }
    // An object of the world shown at `p`, turned by `r`. What comes nearer than
    // the lens can see is shown twice as far and twice as big: the same picture.
    function loge(o, p, r, pres = 1) {
      if (pres <= 1.001) {
        if (o.parent !== st.root) st.root.add(o)
        o.position.set(p.x, p.y, p.z)
        o.quaternion.copy(r)
        o.scale.setScalar(1)
        return
      }
      if (o.parent !== vue) vue.add(o)
      o.position.set(p.x, p.y, p.z).sub(vue.position).applyQuaternion(qv.copy(vue.quaternion).invert()).multiplyScalar(pres)
      o.quaternion.copy(qv).multiply(r)
      o.scale.setScalar(pres)
    }
    // A fist whose knuckles are at p, at the end of an arm that comes from s.
    function poing(m, p, s, roule = 0, pres = 1) {
      quat.setFromRotationMatrix(m4.lookAt(w.set(s.x, s.y, s.z), q.set(p.x, p.y, p.z), haut))
      const d = q.sub(w).normalize()
      const poignet = { x: p.x - d.x * FRONT, y: p.y - d.y * FRONT + 0.008, z: p.z - d.z * FRONT }
      if (roule) quat.multiply(qv.setFromAxisAngle(V(0, 0, 1), roule))
      loge(m.root, poignet, quat, pres)
    }

    // ------------------------------------------------------------ Yuzu, who measures
    // sort: the ruler, 0 at her side, 1 in the gap. Its broken end on somebody's nose.
    let sort = 0, veutSort = 0, chez_moi = 0, ecarte = 0, pousse = 0, vent = 0, cherche = 0
    const droit = new Quaternion(), tourneR = new Quaternion().setFromAxisAngle(V(0, 1, 0), PI).multiply(new Quaternion().setFromAxisAngle(V(1, 0, 0), -PI / 2)), biais = new Quaternion(), pointes = { g: V(), d: V() }
    function yuzu(dt, view) {
      sort += (veutSort - sort) * (1 - Math.exp(-dt * 7))
      const n = leNez(), moiN = { x: face.x - 0.1, y: face.y - 0.02, z: face.z }
      // The thread hangs three centimetres and a half before the nose to be missed.
      const f = chez_moi > 0.5 ? { x: moiN.x - 0.05, y: moiN.y + 0.1, z: moiN.z } : { x: n.x + 0.035, y: n.y + 0.155, z: n.z }
      const loinF = ecarte * 0.34, pf = { x: f.x, y: f.y + 0.1 * ecarte, z: f.z - loinF }
      const pres = chez_moi > 0.5 && view ? 1.9 : 1
      // In front of our own eyes the bead moves the other way: towards us.
      loge(rouge.root, pf, droit, pres)
      rouge.fin(pres > 1 ? 0.45 : 1)
      rouge.update(dt, t, { pousse, vent })
      const r = chez_moi > 0.5
        ? { x: moiN.x - 0.004, y: moiN.y - 0.04 + 0.01 * cherche * sin(t * 7), z: moiN.z - 0.012 - 0.03 * cherche * (0.5 + 0.5 * sin(t * 4.3)) }
        : { x: n.x + 0.001, y: n.y + 0.056, z: n.z - 0.03 }
      const cote = { x: YU.x + 0.1, y: Y + 1.3, z: YU.z + 0.24 }, k = doux(sort)
      // Shown to us, flat before her chest, both ends to be seen.
      const pr = montre ? { x: YU.x - 0.13, y: Y + 1.3 + 0.004 * sin(t * 2), z: YU.z + 0.29 } : { x: mix(cote.x, r.x, k), y: mix(cote.y, r.y, k) + 0.1 * sin(PI * k), z: mix(cote.z, r.z, k) }, penche_ = montre ? 0.1 : 0.9 * (1 - k)
      biais.setFromAxisAngle(V(0, 0, 1), -penche_).premultiply(quat.copy(chez_moi > 0.5 ? tourneR : droit))
      mesure.visible = sort > 0.02
      loge(mesure, pr, biais, chez_moi > 0.5 && view && k > 0.6 ? 1.9 : 1)
      const a = gens[YZ]
      if (a.attitude !== 'mesure') return
      const s = chez_moi > 0.5 ? -1 : 1
      a.pose.k = Math.max(k, 0.35)
      a.tenu = { ...YU, z: YU.z + 0.08 * k, yaw: PI, speed: 0 }
      pointes.g.copy(dehors({ x: pf.x, y: pf.y + 0.035, z: pf.z - 0.43 }))
      pointes.d.copy(dehors({ x: pr.x + s * 0.2 * Math.cos(penche_), y: pr.y - 0.2 * Math.sin(penche_), z: pr.z - 0.03 }))
      a.pose.reach = [{ hand: 0, point: pointes.g }, { hand: 1, point: pointes.d, w: montre ? 1 : Math.max(0.3, k) }]
    }
    const place_yuzu = () => { mets(YZ, YU, PI, 'mesure', { k: 0.35 }).mood('calme') }

    // ------------------------------------------------------------- The two lenses
    // face: our own eyes. avance: how far the player leans in, or away.
    const face = { ...OE }
    let avance = 0, penche = 0, esq = 0, secousse = 0
    const yeux = (fov = 44) => {
      const n = leNez()
      return [{ x: face.x + 0.03 * penche, y: face.y, z: face.z }, { x: n.x, y: n.y + 0.02, z: n.z - 0.02 }, fov]
    }
    // From the side: the fist, the thread, the nose, and her behind who measures.
    const cote = (d, serre = 1) => {
      const n = leNez(), x = n.x + mix(0.06, 0.15, clamp(d / 0.35)), f = mix(17, 31, clamp((d - 0.03) / 0.4)) * serre
      return [{ x: x + 0.1, y: n.y + 0.05, z: n.z + 1.3 }, { x, y: n.y + 0.005, z: n.z }, f]
    }

    // ------------------------------------------------------------------ The shots
    const yf = { ...YU, yaw: PI }, tf = { ...TO, yaw: EST }
    const B = {
      yorie: { from: de(juge, 2.7, 0.75, 1.5), from2: de(juge, 2.5, 0.7, 1.46), to: de(juge, 0, 0.05, 0.9), fov: 28 },
      pres: { from: de(juge, 1.6, -0.5, 1.32), to: de(juge, 0, 0, 0.98), fov: 29 },
      large: { from: P(-1.0, 7.3, 1.75), from2: P(-1.15, 6.7, 1.65), to: P(-1.25, 0.9, 1.1), fov: 38 },
      tomoe: { from: de(tf, 1.5, 0.75, 1.5), from2: de(tf, 1.4, 0.7, 1.5), to: de(tf, 0, 0, 1.44), fov: 27 },
      yuzu: { from: P(X - 0.42, Z + 0.95, 1.66), from2: P(X - 0.48, Z + 0.85, 1.64), to: P(X - 0.86, Z - 0.6, 1.5), fov: 30 },
      takeru: { from: de(tk, 2.0, 0.15, 1.3), from2: de(tk, 1.9, 0.1, 1.28), to: de(tk, 0, -0.12, 1.1), fov: 32 },
      rino: { from: de(ri, 1.9, -0.1, 1.28), to: de(ri, 0, 0.18, 1.1), fov: 34 },
      isao: { from: de(isa, 2.1, -0.4, 1.25), from2: de(isa, 1.9, -0.36, 1.25), to: de(isa, 0, 0, 1.12), fov: 30 },
    }
    const joue = (plans, fin) => { etape = 'film'; return st.film(plans, fin) }
    const debout = (oui) => { if (oui) { st.place(HE.x, HE.z, OUEST, Y); st.after(0.01, () => st.masque(false)) } else st.masque(true) }

    function ouverture() {
      voile.vers(0, 1.2)
      foule.murmure(0.1)
      // The rule, the ruler, and « strike ». The rest is said with the fist up.
      debout(true)
      joue([
        plan(c.regle[0], { ...B.yorie, plus: 0.5, start: () => { st.tricote(false); mets(M, TO, EST, 'offre', { k: 0.4 }); st.after(2.6, () => st.tricote(true)) } }),
      ], essai)
    }
    // Before the first blow, the arm goes out by itself, as slowly as one likes: how
    // far the red thread hangs is learnt with the knuckles, not with a sentence.
    let frole = 0
    function essai() {
      prepare(0)
      etape = 'mesure'
      frole = 0
      montre = 1
      gens[M].pose.k = 0.55
      recit.dis([c.regle[3], c.tremble[3], c.regle[4]], null, { 1: () => { montre = 0 } })
    }
    function tend(dt, input) {
      const y = clamp(input.y || 0, -1, 1), fini_ = !recit.parle && (frole > 0.8 || u > 17)
      if (fini_) { d += dt * 0.9; if (d >= DEPART) prepare(0); return }
      // The closer, the slower: nobody has ever poked a nose while measuring.
      if (Math.abs(y) > 0.15) d = clamp(d - y * dt * mix(0.05, 0.34, clamp((d - 0.02) / 0.25)), 0.014, DEPART)
      const pres = d < 0.04
      if (pres && !frole) { st.bell(784); st.after(0.12, () => st.bell(1047)); gens[YZ].mood('joie'); foule.bruit.soupir?.() }
      if (pres || frole) frole += dt
      pousse = Math.max(0, 0.042 - d)
      vent = d < 0.1 && Math.abs(y) > 0.15 ? 0.05 : 0
      foule.penche(clamp((0.5 - d) / 0.42) * 0.6)
      if (!frole) st.invite('▲', mots_.tendre, y > 0.15)
    }
    // What is said while the player already holds the fist back, blow by blow.
    const ENTRE = [null, [c.regle[1], c.regle[2]], c.tremble.slice(0, 3)]
    let montre = 0

    // ------------------------------------------------------------------ Our blows
    let coup = 0, essais = 0, touches = 0, d = DEPART, vit = 0, lache = false, part = false, seul = false, glisse = 0, recul = 0, vRecul = 0, encourage = false, resultats = [], nets = [], heurte = false, lignes = new Map(), n0 = 0
    const tour = (liste) => { const i = lignes.get(liste) ?? 0; lignes.set(liste, (i + 1) % liste.length); return liste[i] }
    const aide = () => clamp(touches / 3)
    function prepare(i, dit = null) {
      etape = 'garde'
      u = 0
      if (i !== coup) heurte = false
      coup = i
      if (dit) recit.dis(dit)
      d = DEPART
      vit = glisse = 0
      part = lache = seul = encourage = false
      pousse = vent = 0
      veutSort = 0
      ecarte = 0
      debout(false)
      oeil.coupe()
      mets(M, TO, EST, 'offre', { k: 0.5 }).mood('calme')
      place_yuzu()
      montre = 0
      foule.penche(0)
    }
    function frappe(dt, input) {
      const C = COUPS[coup]
      if (!part) {
        // Nobody waits for ever: a friend shouts, and the arm goes by itself.
        if (!encourage && u > 11 && !recit.parle) { encourage = true; recit.dis([c.pars]); gens[T].gesture('salut'); st.after(1.5, () => { if (etape === 'garde' && !part) { part = seul = true; u = 0 } }) }
        // Held, not tapped: a key that only taps would stop the arm at once.
        if (input.held && u > 0.25) { part = true; seul = false; u = 0; foule.bruit.sable?.(0.2); st.bell(220); foule.bruit.retient?.() }
        if (!part) { d = DEPART; return }
      }
      if (seul && input.held) seul = false
      const veut = seul ? d > 0.3 : !!input.held
      if (!lache && !veut && u > 0.06) {
        lache = true
        glisse = C.elan * (1 - 0.5 * aide())
        // What is left of the blow dies in a third of a second.
        n0 = Math.min(vit, 0.9)
        st.bell(294)
      }
      if (!lache) {
        const plein = C.loin * clamp(u / 0.16), lent = C.vite * (1 - 0.35 * aide())
        vit = mix(lent, plein, doux((d - FREIN) / 0.16))
        d -= vit * dt
      } else if (glisse > 0) {
        const pas = Math.min(glisse, Math.max(0.012, n0 * glisse / (C.elan * 1.0)) * dt * 1.6)
        glisse -= pas
        d -= pas
        if (glisse < 0.0004) glisse = 0
      }
      vent = d < 0.14 && !lache ? 0.16 * Math.exp(-(d - 0.035) / 0.035) + 0.03 * sin(t * 31) : 0
      pousse = Math.max(0, 0.042 - d)
      foule.penche(clamp((0.5 - d) / 0.42))
      if (d <= 0) { d = 0; return touche() }
      if (lache && !glisse) { etape = 'arret'; u = 0; vent = 0; juge_() }
    }
    function touche() {
      etape = 'arret'
      u = 0
      touches++
      essais++
      heurte = true
      vRecul = 3.4
      gens[M].pose_('aie').mood('doute')
      st.bell(147)
      foule.bruit.sable?.(0.35)
      foule.penche(0)
      st.say(M, c.mesure.touche.aie, { urgent: true })
      const [y, m] = [tour(c.mesure.touche.yuzu), tour(c.mesure.touche.tomoe)]
      st.after(0.75, () => recit.dis([[YZ, y, 'peur'], [M, m, 'joie']], () => suite('touche')))
    }
    function juge_() {
      const quoi = nom(d), n = Math.max(1, Math.round(d * 100)), mot = lettres(n), lu = c.mesure[quoi].yuzu, dit = (Array.isArray(lu) ? tour(lu) : quoi === 'loin' && n > 20 ? c.mesure.loin.hors : lu).replace('{n}', mot[0].toUpperCase() + mot.slice(1)).replaceAll('{n}', mot)
      st.after(0.35, () => { veutSort = 1; st.bell(660) })
      st.after(1.15, () => {
        if (quoi === 'bien' || quoi === 'pres') { st.bell(784); st.after(0.12, () => st.bell(1047)); foule.bruit.soupir?.() } else foule.murmure(0.16)
        recit.dis([[YZ, dit, quoi === 'pres' ? 'joie' : 'calme'], [M, tour(c.mesure[quoi].tomoe), quoi === 'loin' ? 'ruse' : quoi === 'moyen' ? 'joie' : 'calme']], () => { foule.murmure(0.06); suite(quoi) })
      })
      if ((quoi === 'loin' || quoi === 'moyen') && !seul) essais++
    }
    function suite(quoi) {
      // A blow that landed, or that aimed at the next village, is done again. Not
      // for ever: the third time counts, whatever it was.
      // The first blow is where one learns: halfway is not a result yet.
      const encore = (quoi === 'touche' && essais < 4) || (quoi === 'loin' && !seul && essais < 2) || (quoi === 'moyen' && !coup && !seul && essais < 2)
      if (encore) return prepare(coup)
      resultats.push(quoi === 'touche' ? -1 : d)
      // Whoever touched first has read the distance on her nose: it does not count.
      nets.push(quoi !== 'touche' && !heurte && d < 0.055)
      if (quoi !== 'touche') touches = Math.max(0, touches - 1)
      essais = 0
      if (coup < 2) return prepare(coup + 1, ENTRE[coup + 1])
      run.cheveu = Math.min(...resultats.map((r) => (r < 0 ? 1 : r)))
      run.precis = nets.filter(Boolean).length > 1
      atoi()
    }

    // --------------------------------------------------------------------- Hers
    // k: her arm. -1 at the hip, 1 where it stops. cible: the point it is meant for.
    let bras = -1, veutBras = -1, tremble = 1, gele = 0, stop = null, elan = 0, pousses = 0, parti = 0, fuite = false
    const S = V(), hanche = () => ({ x: TO.x + 0.02 + elan, y: Y + 1.02, z: TO.z + 0.24 })
    const visage = () => ({ x: face.x - 0.1, y: face.y - 0.012, z: face.z })
    // Yorie calls her, she warns us: the face is already ours to bring, or to take away.
    function atoi() {
      foule.penche(0)
      avance = 0
      fuite = false
      face.x = OE.x
      arme(0)
      recit.dis(c.aToi, null, { 1: () => gens[M].gesture?.('non') })
    }
    function arme(i) {
      etape = 'elle'
      u = 0
      coup = i
      bras = veutBras = -1
      elan = pousses = parti = pret = 0
      stop = null
      corps = null
      debout(false)
      oeil.coupe()
      chez_moi = 1
      ecarte = 0
      veutSort = 0
      pousse = vent = 0
      place_yuzu()
      montre = 0
      gros = true
      mets(M, TO, EST, 'cogne', { k: -1 }).mood(i ? 'colère' : 'peur')
      foule.murmure(0.04)
    }
    // Her arm this frame. The fist comes near enough to be cut by the lens: from
    // the elbow on, another one takes its place.
    let gros = false, corps = null, fort = 1, pret = 0
    function son_bras(dt, view) {
      const a = gens[M], rig = vivants.get(M)?.rig, k = clamp(bras), h = hanche(), b = stop ?? h
      const j = fort * tremble * (1 - 0.6 * k) * (gele ? 0 : 1), jx = 0.006 * j * sin(t * 47), jy = 0.007 * j * sin(t * 39 + 1), jz = 0.006 * j * sin(t * 53 + 2)
      const courbe = 0.05 * sin(PI * k)
      const K_ = { x: mix(h.x, b.x, k) + jx, y: mix(h.y, b.y, k) + courbe + jy, z: mix(h.z, b.z, k) + jz }
      a.pose.k = corps ?? (bras < 0 ? bras : k)
      a.pose.poing = 1
      // Eye to eye at the end of it, however long the step.
      a.pose.lift = etape === 'dernier' || etape === 'verdict' || etape === 'baisse' ? 0.115 * doux(s / 0.8) * (1 - doux(bas)) : 0
      a.tenu = { ...TO, x: TO.x + elan, yaw: EST, speed: 0 }
      S.copy(dehors({ x: K_.x - 0.06, y: K_.y, z: K_.z }))
      a.pose.reach = [{ hand: 1, point: S, w: 1, pole: [0.5, -0.9, 0.3] }]
      const montre_ = gros && !!rig && !!view
      sien.root.visible = montre_
      if (rig) rig.limbs[1].hand.scale.setScalar(montre_ ? 0.001 : 1)
      if (!montre_) return
      const coude = chez(rig.limbs[1].hand.getWorldPosition(V())), pres = Math.hypot(K_.x - view.from.x, K_.y - view.from.y, K_.z - view.from.z)
      poing(sien, K_, coude, 0, Math.max(1, 0.2 / Math.max(0.05, pres)))
      sien.update(dt, t)
    }
    // Forward or back, always: the face is moved by whoever wears it.
    function bouge(dt, input) {
      const y = clamp(input.y || 0, -1, 1)
      if (Math.abs(y) > 0.12) avance = clamp(avance + y * dt * 0.22, -0.1, 0.17)
      return y
    }
    function elle(dt, input) {
      // The player offers a face, or takes it away.
      const veut = bouge(dt, input)
      tremble = 1 - 0.55 * clamp(avance / 0.17)
      if (!recit.parle) pret += dt
      if (Math.abs(veut) > 0.3) pousses += dt
      if (input.cancel && !esq) { esq = 0.001; fuite = true; foule.bruit.sable?.(0.3) }
      // She waits for an answer: a push, one way or the other, or time enough to
      // have understood that there was a question.
      if (!stop && ((pousses > 0.55 && pret > 0.7) || pret > (coup ? 5 : 6))) {
        // She stops where she has decided, before the face that was there.
        const v = visage(), D = SIENS[coup] - 0.04 * clamp(avance / 0.17)
        stop = { x: OE.x - 0.1 - D, y: v.y - 0.02, z: v.z }
        parti = u
        st.bell(196)
        foule.bruit.retient?.()
      }
      if (stop) {
        const s = u - parti
        bras = s < 0.12 ? mix(-1, 0, s / 0.12) : 1 - Math.pow(1 - clamp((s - 0.12) / 0.3), 3)
        elan = (coup ? 0.07 : -0.03) * doux(s / 0.35)
        if (s > 0.55) {
          etape = 'elle_dit'
          u = 0
          vent = 0
          const n = Math.max(1, Math.round((visage().x - stop.x) * 100)), mot = lettres(n), li = coup ? c.elle[1].slice(0, 2) : c.elle[0]
          veutSort = 1
          st.after(0.7, () => recit.dis(li.map(([who, text, hu]) => [who, text.replace('{n}', mot[0].toUpperCase() + mot.slice(1)), hu]), () => (coup ? demande() : arme(1)), { 1: () => { if (!coup) { gens[T].mood('doute') } } }))
        }
      }
    }
    // « Step back, I tell you. » It is answered with the feet.
    let penche_ = 0
    function demande() { etape = 'repond'; u = 0; penche_ = 0 }
    function repond(dt, input) {
      const y = bouge(dt, input)
      penche_ = Math.abs(y) > 0.3 ? penche_ + dt * Math.sign(y) : penche_
      st.invite('▲', mots_.reste, y > 0.3)
      const non = penche_ > 0.3 || u > 6, oui = penche_ < -0.3
      if (!non && !oui) return
      fuite = oui
      etape = 'elle_dit'
      u = 0
      recit.dis(oui ? c.recule.slice(1) : [c.elle[1][2]], aveu)
    }
    // Her fist comes down between the two, and shakes. What she says of the pass she
    // says while somebody holds it: let go, and it starts again.
    let chaud = 0, serre = 0, dite = false, bas = 0
    const ENTRE_DEUX = { x: OE.x - 0.5, y: Y + 1.38, z: OE.z + 0.02 }
    function aveu() {
      etape = 'tenir'
      u = 0
      chaud = serre = bas = 0
      dite = false
      stop0 = { ...stop }
      ecarte = 1
      veutSort = 0
      fort = 3.4
      corps = 0.3
      mien.pose('prise')
      mets(YZ, P(X - 0.88, Z - 1.6), PI, null)
      gens[YZ].pose.reach = null
      gens[M].mood('peine')
      foule.murmure(0)
    }
    let stop0 = null
    function tenir(dt, input) {
      const k = doux(u / 0.7), pris = !!input.held && u > 0.5
      stop = { x: mix(stop0.x, ENTRE_DEUX.x, k), y: mix(stop0.y, ENTRE_DEUX.y, k), z: mix(stop0.z, ENTRE_DEUX.z, k) }
      elan = mix(0.07, 0, k)
      serre = clamp(serre + (pris ? dt * 3.2 : -dt * 2.6))
      chaud = clamp(chaud + (serre > 0.9 ? dt / 2.6 : -dt / 0.8))
      tremble = 1 - 0.94 * doux(chaud)
      if (!dite && (serre > 0.95 || u > 5)) {
        dite = true
        st.bell(262)
        recit.dis(c.aveu.slice(0, 2), () => st.after(0.7, () => { if (etape === 'tenir') jure() }), { 1: () => gens[M].mood('peine') })
      }
      st.invite(st.touche(), mots_.tenir, pris)
    }
    function jure() {
      const [, , v2, v3] = c.aveu
      debout(true)
      ecarte = 1
      veutSort = 0
      chez_moi = 0
      fort = 1
      corps = null
      mien.pose('poing')
      sien.root.visible = false
      foule.murmure(0)
      range_bras()
      mets(M, TO, EST, 'offre', { k: 0.8 }).mood('peine')
      joue([
        plan(v2, { ...B.large, from: P(0.9, 4.9, 1.6), from2: P(0.7, 4.7, 1.58), to: P(-2.1, 1.3, 1.2), fov: 34, plus: 0.6 }),
        plan(v3, { from: de(tf, 1.0, 0.36, 1.48), to: de(tf, 0, 0, 1.45), fov: 25, plus: 0.5 }),
      ], dernier)
    }
    const range_bras = () => { gele = 0; const rig = vivants.get(M)?.rig; if (rig) rig.limbs[1].hand.scale.setScalar(1); const p = gens[M].pose; p.reach = null; p.poing = undefined; p.lift = 0; sien.root.visible = false; elan = 0; gros = false }

    // The last one. It goes as fast as it can. Then time itself holds its breath.
    let s = 0, tenu = null, reste = 0, offert = false
    function dernier() {
      arme(2)
      etape = 'dernier'
      s = 0
      tenu = null
      offert = avance > 0.04
      tremble = 1
      esq = 0
      // The face is where the player has left it.
      face.x = OE.x - avance
      gens[M].mood('colère')
      reste = 2.4 + 0.8 * Math.random()
    }
    function pleine(dt, input) {
      // Until it goes, the face is still the player's to bring, or to take away.
      if (!stop) {
        const y = clamp(input.y || 0, -1, 1)
        if (Math.abs(y) > 0.2) { avance = clamp(avance + y * dt * 0.2, -0.1, 0.17); offert = avance > 0.04 && y > 0 || (offert && avance > 0.04) }
        face.x += (OE.x - avance - face.x) * (1 - Math.exp(-dt * 8))
      }
      if ((reste -= dt) > 0) return
      if (!stop) {
        const v = visage()
        // Low enough for two eyes to show above it.
        stop = { x: v.x - 0.004, y: v.y - 0.03, z: v.z - 0.015 }
        gele = 1
        st.bell(131)
        foule.murmure(0)
        u = 0
      }
      // Real time as far as the elbow, then a seventh of it.
      const ralenti = s < 0.34 ? 1 : s < 0.9 ? 0.15 : 0.5
      if (s < 0.34 && s + dt * ralenti / 0.32 >= 0.34) { foule.bruit.retient?.(); st.bell(55); st.after(0.5, () => st.bell(55)); st.after(1.0, () => st.bell(52)) }
      s = clamp(s + (dt * ralenti) / 0.32)
      bras = s < 0.1 ? mix(-1, 0, s / 0.1) : doux((s - 0.1) / 0.9) * 0.35 + 0.65 * ((s - 0.1) / 0.9)
      elan = 0.36 * doux(s / 0.8)
      const ecart = Math.max(0, (visage().x - stop.x) + (1 - clamp(bras)) * 0.8)
      if (!esq && ecart < 0.09) { pousse = Math.max(0, 0.05 - ecart); vent = 0.3 }
      // Once the fist hangs there, nobody can be said to have run from it.
      if (tenu === null && s > 0.94) tenu = true
      if (tenu === null && (input.cancel || (input.y < -0.6 && s > 0.34))) {
        // The oldest reflex there is.
        tenu = false
        esq = 0.001
        foule.bruit.sable?.(0.5)
        st.poussiere.spray({ x: face.x, y: Y + 0.05, z: face.z + 0.2 }, { count: 14, color: 0xd8c8a0, speed: 1.4, up: 0.8, size: 0.05, life: 0.6, fall: 4 })
      }
      if (s >= 1 && (!tenu || u > 2.75)) return verdict()
    }
    function verdict() {
      etape = 'verdict'
      u = 0
      vent = 0
      run.tenu = tenu
      run.offert = tenu && offert
      run.faits = { ...run.faits, 'chunin.tomoe': tenu ? 'tenu' : 'esquive' }
      if (tenu) {
        st.after(0.9, () => { veutSort = 1; cherche = 1 })
        st.after(1.5, () => recit.dis([c.chiffre[0]], () => { cherche = 0; baisse() }))
      } else st.after(0.7, () => recit.dis(c.esquive.slice(0, 3), baisse))
    }
    // The same gesture as before, on a hand that has stopped shaking. There is no
    // number: one hears it with that hand under one's own.
    function baisse() {
      etape = 'baisse'
      u = 0
      bas = serre = 0
      dernier_ = false
      stop0 = { ...stop }
      veutSort = cherche = 0
      ecarte = 1
      mien.pose('prise')
      gens[M].mood('doute')
      { const q = P(X - 1.5, Z - 0.78); mets(YZ, q, vers(q, HE), null).mood(tenu ? 'joie' : 'calme'); gens[YZ].pose.reach = null }
      const fin_ = tenu && offert ? c.offert : c.main
      recit.dis([...(tenu ? c.chiffre.slice(1) : [c.esquive[3]]), ...fin_], null, { [tenu ? 1 : 0]: () => { foule.bruit.soupir?.(); st.bell(523); st.after(0.16, () => st.bell(659)); st.after(0.32, () => st.bell(784)) }, [tenu ? 3 : 2]: () => { gens[M].mood('joie'); dernier_ = true; u = 0 } })
    }
    let dernier_ = false
    function baisser(dt, input) {
      const pris = (!!input.held && u > 0.4) || u > 7 || dernier_
      serre = clamp(serre + (pris || bas > 0.98 ? dt * 3.2 : -dt * 2.6))
      if (serre > 0.9 && bas < 1) { bas = Math.min(1, bas + dt / 1.5); if (bas >= 1) st.bell(330) }
      const k = doux(bas)
      stop = { x: mix(stop0.x, ENTRE_DEUX.x, k), y: mix(stop0.y, ENTRE_DEUX.y, k) - 0.06 * sin(PI * k), z: mix(stop0.z, ENTRE_DEUX.z, k) }
      elan = mix(0.36, 0, k)
      corps = mix(1, 0.3, k)
      if (bas < 1) st.invite(st.touche(), mots_.baisser, pris)
      // Her last word is said on the way: she has already turned to the sleeper.
      if (bas >= 1 && dernier_ && u > 1.9) avec()
    }
    // Our hand upon hers, for as long as it is wanted there.
    function dessus(dt, view) {
      const b = stop, k = doux(serre)
      mien.root.visible = serre > 0.01
      if (!mien.root.visible) return
      // So near the eyes it takes her by the wrist, from the side: her face is not hidden.
      const g = etape === 'baisse' ? 1 - doux(bas) : 0
      const p = { x: mix(OE.x - 0.12, b.x - 0.012 - 0.05 * g, k), y: mix(Y + 0.98, b.y + 0.052 - 0.1 * g, k), z: mix(OE.z - 0.24, b.z - 0.012 - 0.075 * g, k) }, l = Math.hypot(p.x - view.from.x, p.y - view.from.y, p.z - view.from.z)
      poing(mien, p, { x: OE.x + 0.02, y: Y + 1.16, z: OE.z - 0.27 }, 0.25, Math.max(1, 0.2 / Math.max(0.05, l)))
      mien.update(dt, t)
    }
    // ----------------------------------------------------------- Beside the sleeper
    // She goes and sits by him; whoever has kept her hand goes along. The wool has
    // slipped from his shoulder: that, too, is done without waking anybody.
    const PRES = P(0.62, 1.12), ASSISE = P(1.06, 0.1), OEIL_S = P(0.6, 1.2, 1.12)
    let tire = 0, dort_ = 0, regarde_ = 0
    function avec() {
      const A = P(1.12, 0.62)
      etape = 'avec'
      u = 0
      chez_moi = 0
      mien.root.visible = false
      range_bras()
      rouge.root.visible = mesure.visible = false
      mets(YZ, YU, PI, null).mood(tenu ? 'joie' : 'calme')
      gens[YZ].pose.reach = null
      mets(M, TO, EST, null).mood('joie')
      foule.regarde(DORT)
      debout(true)
      marche(M, A, 1.9, () => { tourne(M, vers(A, ASSISE) + PI, 8); st.after(0.35, () => { mets(M, ASSISE, PI, 'assis').mood('calme'); gens[M].pose.snap = false }) })
    }
    function accroupi() {
      etape = 'laine'
      u = 0
      tire = dort_ = regarde_ = serre = 0
      debout(false)
      // Out of the way of the lens: far enough not to blur what is looked at.
      st.place(P(0.62, 5.2).x, P(0.62, 5.2).z, 0, Y)
      oeil.coupe()
      mien.pose('tient')
      if (gens[M].attitude !== 'assis') mets(M, ASSISE, PI, 'assis').mood('calme')
      foule.murmure(0.05)
    }
    function couvre(dt, input) {
      const pris = !!input.held && u > 0.4 || u > 8
      serre = clamp(serre + (pris && !dort_ ? dt * 2.6 : -dt * 1.6))
      if (serre > 0.9 && tire < 1) tire = Math.min(1, tire + dt / 1.6)
      remonte = Math.max(remonte, tire)
      if (tire < 1) return st.invite(st.touche(), mots_.laine, pris)
      if (dort_) return
      // One eye opens. Nobody has the heart to tell him.
      dort_ = 1
      const [f0, f1] = c.fin
      st.after(0.5, () => {
        veutEveil = 0.55
        nez.eclate()
        st.bell(1180)
        recit.dis([f0, f1], () => st.after(0.9, () => joue(finale(), sortie)), { 1: () => { regarde_ = 1; gens[M].mood('joie'); gens[M].face?.(DORT); st.after(1.0, () => (veutEveil = 0)) } })
      })
    }
    function mainLaine(dt, view) {
      const e = vivants.get(H)?.rig?.chest, k = doux(serre)
      mien.root.visible = !!e && serre > 0.01
      if (!mien.root.visible) return
      e.updateWorldMatrix(true, false)
      const b = chez(S.set(-0.19, 0.47, 0.06).applyMatrix4(e.matrixWorld)), bx = b.x, by = b.y + 0.03 - 0.06 * (1 - doux(tire)), bz = b.z
      const p = { x: mix(OEIL_S.x + 0.3, bx, k), y: mix(Y + 0.5, by, k), z: mix(OEIL_S.z - 0.1, bz + 0.02, k) }, l = Math.hypot(p.x - view.from.x, p.y - view.from.y, p.z - view.from.z)
      poing(mien, p, { x: OEIL_S.x + 0.26, y: Y + 0.72, z: OEIL_S.z + 0.02 }, 0, Math.max(1, 0.2 / Math.max(0.05, l)))
      mien.update(dt, t)
    }
    function finale() {
      const [, , f2] = c.fin, table = surEstrade(0.18, 12.95)
      return [
        plan(f2, { ...B.yorie, from: de(juge, 2.5, 0.6, 1.62), from2: de(juge, 2.35, 0.55, 1.6), to: de(juge, 0.2, 0.05, 0.86), plus: 1.4, start: () => {
          st.tricote(false)
          // She has not put it down since this morning.
          st.after(1.5, () => { const o = gens[W].pose.carry?.object; if (!o) return; gens[W].pose.carry = null; gens[W].pose_('siege'); st.after(0.03, () => { st.lieu.add(o); o.position.set(table.x, 1.98, table.z); o.rotation.set(-1.45, versTable, 0.2) }); st.bell(262) })
        } }),
        // The place of whoever comes next. Nobody has called yet.
        plan(null, { from: P(4.9, 5.4, 2.5), from2: P(5.6, 6.0, 3.3), to: P(-1.6, -0.4, 0.8), fov: 44, seconds: 3.6, start: () => {
          foule.regarde({ x: P(0, 0).x - 3, z: P(0, 0).z })
          foule.murmure(0.3)
          st.after(0.4, () => st.frappe(0)); st.after(1.1, () => st.frappe(1)); st.after(1.8, () => { st.frappe(0); st.frappe(1) })
          st.after(2.4, () => voile.vers(1, 0.9))
        } }),
      ]
    }
    const versTable = PI / 2
    function sortie() { etape = 'sort'; u = 0; voile.vers(1, 2.5) }

    st.etat = () => ({ etape, coup, d: +d.toFixed(3), touches, resultats: resultats.map((r) => +r.toFixed(3)), avance: +avance.toFixed(2), bras: +bras.toFixed(2), s: +s.toFixed(2), tenu })
    st.aide = () => {
      if (film) return {}
      if (etape === 'garde') {
        const C = COUPS[coup]
        if (!part) return { act: u > 1.2, hold: true }
        return { act: d > C.elan * (1 - 0.5 * aide()) + 0.026, hold: true }
      }
      if (etape === 'mesure') return { y: recit.parle || !frole ? 1 : 0 }
      if (etape === 'elle' || etape === 'elle_dit' || etape === 'repond') return { y: 1 }
      if (etape === 'dernier') return { cancel: !!run.reflexe && s > 0.6, y: stop ? 0 : 1 }
      if (etape === 'tenir' || etape === 'baisse' && bas < 1 || etape === 'laine' && tire < 1) return { act: u > 0.8, hold: true }
      if (etape === 'avec') { const h = st.hero(), l = Math.hypot(h.x - PRES.x, h.z - PRES.z); return { go: PRES, stop: 0.5, sprint: false, act: l < 1.1 && u % 0.5 < 0.05 } }
      return {}
    }
    let vifs = 6, der = null
    return {
      update(dt, time, input) {
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        sommeil(dt)
        if (etape === 'noir') {
          mien.root.visible = false
          if ((prets() && u > 0.2) || u > 8) ouverture()
          voile.suit(B.yorie.from)
          return { hold: true, view: { from: B.yorie.from, to: B.yorie.to, fov: 28 }, text: '' }
        }
        if (fini) return { done: true }
        if (film) {
          mien.root.visible = false
          if (gens[YZ].attitude === 'mesure') { veutSort = montre ? 0.3 : 0; yuzu(dt, null); rouge.root.visible = true } else { rouge.root.visible = mesure.visible = false; gens[YZ].pose.reach = null }
          voile.suit(film.view.from)
          der = film.view
          return st.cine(film)
        }
        // The picture between a scene and the next one is the last that was seen.
        if (etape === 'film' && der) { mien.root.visible = false; return { hold: true, view: der, text: '' } }
        texte = ''
        if (etape === 'avec') {
          const h = st.hero(), l = Math.hypot(h.x - PRES.x, h.z - PRES.z), prete = l < 1.3 && gens[M].attitude === 'assis'
          voile.suit(st.game.camera?.position ?? h)
          if (prete) st.invite(st.touche(), mots_.accroupi)
          if ((prete && input.pressed) || u > 24) accroupi()
          else return { hold: false, target: { x: DORT.x, y: Y + 1.1, z: DORT.z }, text: '', goal: BUTS.avec }
        }
        rouge.root.visible = etape !== 'tenir' && etape !== 'baisse' && etape !== 'laine'
        if (!rouge.root.visible) mesure.visible = false
        let view = null
        if (etape === 'laine') {
          couvre(dt, input)
          if (etape === 'film') return { hold: true, view: der, text: '', goal: '' }
          // From his shoulder to his face, then to hers.
          const q = regarde_ ? P(0.78, 0.08, 0.93) : P(0.56, 0.05, dort_ ? 0.92 : 0.84), o = st.calme ? 0 : 0.004 * sin(t * 1.5)
          view = oeil.vers(dt, { x: OEIL_S.x, y: OEIL_S.y + o, z: OEIL_S.z }, q, 44, 3.5)
          tiens(view, 44)
          vue.visible = true
          mainLaine(dt, view)
        } else if (etape === 'garde' || etape === 'arret' || etape === 'mesure') {
          if (etape === 'garde') frappe(dt, input)
          else if (etape === 'mesure') tend(dt, input)
          vRecul += (-recul * 90 - vRecul * 11) * dt
          recul = Math.max(0, recul + vRecul * dt)
          if (gens[M].attitude === 'aie') gens[M].pose.k = clamp(recul * 4)
          penche += ((part || etape === 'mesure' ? 1 : 0) - penche) * (1 - Math.exp(-dt * 9))
          face.x = OE.x
          const deCote = (part && !(etape === 'garde' && u < 0.02)) || etape === 'mesure'
          // Back to our own eyes only for the next blow: a cut, not a journey.
          vifs = mix(vifs, deCote ? 9 : 6, 0.2)
          view = oeil.vers(dt, ...(deCote ? cote(d) : yeux()), vifs)
          const n = leNez(), k = doux((d - 0.14) / 0.36), g = etape === 'arret' && nom(d) === 'touche' ? 0.03 + 0.12 * doux(u / 0.5) : d
          mien.root.visible = true
          const K_ = { x: n.x + g + 0.004 * k * sin(t * 1.9), y: n.y - 0.004 - 0.1 * k + 0.004 * k * sin(t * 2.3), z: n.z - 0.115 * k }
          poing(mien, K_, { x: OE.x + 0.12, y: Y + mix(1.33, 1.12, k), z: OE.z - 0.19 }, 0.5 * k)
          mien.update(dt, t)
          if (etape === 'garde') texte = !part ? st.touche() + (coup || essais ? ' maintenu, puis relâche au plus près' : ' maintenu : ton poing part. Relâche : il s’arrête.') : !lache && !coup && d < 0.4 ? 'Relâche ' + st.touche() : ''
          yuzu(dt, view)
        } else {
          mien.root.visible = false
          if (etape === 'elle') { elle(dt, input); texte = !stop && etape === 'elle' ? c.avance : '' } else if (etape === 'elle_dit') { bouge(dt, input); texte = gros ? c.avance : '' } else if (etape === 'repond') repond(dt, input); else if (etape === 'tenir') tenir(dt, input); else if (etape === 'baisse') baisser(dt, input); else if (etape === 'dernier') { pleine(dt, input); if (stop && tenu === null) st.tactile() ? st.invite('Recule', 'esquiver') : st.invite(st.autre(), 'esquiver'); else if (!stop) texte = c.avance }
          // Out of the way: the head goes to the left, and looks at what it left.
          if (esq) esq = Math.min(1, esq + dt * (etape === 'elle' || etape === 'elle_dit' ? 3.2 : 4.6))
          if (etape === 'film' || etape === 'avec') return etape === 'avec' ? { hold: false, text: '', goal: BUTS.avec } : { hold: true, view: der, text: '', goal: '' }
          if (esq && etape === 'elle' && esq >= 1) esq = 0
          if (/^(elle|elle_dit|repond|tenir|baisse)$/.test(etape)) face.x += (OE.x - avance - face.x) * (1 - Math.exp(-dt * 8))
          const e = (etape === 'elle' ? sin(PI * clamp(esq)) : doux(esq)) * (1 - doux(bas)), n = leNez(), souffle = st.calme ? 0 : 0.004 * sin(t * 1.7)
          const vf = { x: face.x + 0.06 * e, y: face.y + souffle - 0.05 * e, z: face.z + 0.36 * e }
          // As she comes nearer the eyes stay on the fist, straight ahead.
          const droit_ = etape === 'dernier' || etape === 'verdict' ? clamp(s * 1.4) : etape === 'baisse' ? 1 - doux(bas) : 0, creux = etape === 'tenir' ? 0.15 * doux(u / 0.9) : etape === 'baisse' ? 0.15 * doux(bas) : 0
          const regarde = { x: n.x + 0.25 * e, y: mix(n.y + 0.02 - creux, face.y - 0.075, droit_ * (1 - e)), z: mix(n.z - 0.02 * (1 - e), face.z, droit_ * (1 - e)) }
          view = oeil.vers(dt, vf, regarde, etape === 'dernier' || etape === 'verdict' ? (st.calme ? 44 : mix(44, 39, clamp(s))) : 46, 14)
          if (secousse) secousse = 0
          tiens(view, view.fov)
          vue.visible = true
          son_bras(dt, view)
          if (etape === 'tenir' || etape === 'baisse') dessus(dt, view)
          else yuzu(dt, view)
        }
        if (etape === 'sort' && u > 0.7) fini = true
        voile.suit(view.from)
        der = view
        return { hold: true, view, text: texte, goal: etape === 'mesure' && frole ? BUTS.touche : BUTS[etape] ?? '' }
      },
      clear() {
        const rig = vivants.get(M)?.rig
        if (rig) rig.limbs[1].hand.scale.setScalar(1)
        for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.dos = null; a.pose.reach = null; a.pose.poing = undefined }
        banc.root?.removeFromParent()
        banc.root?.traverse((o) => o.isMesh && !o.userData.double && o.geometry.dispose())
        laine.removeFromParent()
        laine.traverse((o) => o.geometry?.dispose())
        mesure.removeFromParent()
        mesure.traverse((o) => o.isMesh && !o.userData.double && o.geometry.dispose())
        rouge.clear()
        nez.clear()
        mien.dispose()
        sien.dispose()
        st.clear()
      },
    }
  },
}
