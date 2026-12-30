import { Quaternion } from 'three'
import { V, PI, clamp, mix, sin } from '../../../geo.js'
import { monte, P, C, Y, de, vers, doux, siege, PLACES, ECHARPE, T, Q, W, YZ, I, M, R, H, G, K, L } from './arene.js'
import { surBanc, surEstrade } from '../modeles/stade.js'
import { main } from '../modeles/main.js'
import { chale } from '../modeles/larcins.js'
import { prets } from '../outils/gradins.js'
import { duelEnVue } from '../outils/ecran.js'
import { vivants } from '../modeles/tenue.js'
import { cris, foes, selon } from '../textes/chunin.js'
import { objectif } from './salle.js'
import { porteNord } from './porte.js'

// « La question posée ». The third round: the examiner against the candidate, in
// front of two hundred and sixty people. What the player answers with their hands
// before the duel comes back in the middle of it. The duel has three questions.
// It ends with a hand that goes up, and with all the others.
const c = cris.isao, mots_ = c.gestes
const sur = (nom, x) => { const q = surBanc(nom, x); return { ...P(q.x, q.z, q.y), yaw: q.yaw } }
export const cercle = { x: C.x, z: C.z, radius: 10.2, out: 'wall' }

// What the stands hear of a duel, read from its tally at every picture.
export function tribune({ touche, encaisse, seuil } = {}) {
  let av = null
  const etat = { lui: 100, moi: 100 }
  etat.regle = (r) => {
    if (!r?.foes?.length) return undefined
    const lui = r.foes[0].hp ?? 100, moi = r.hp ?? 100
    if (av) {
      if (av.lui - lui > 0.3) touche?.(av.lui - lui)
      if (av.moi - moi > 0.3) encaisse?.(av.moi - moi)
      for (const k of [66.6, 33.3, 14]) if (av.lui > k && lui <= k) seuil?.(k)
      if (av.moi > 32 && moi <= 32) seuil?.('moi')
    }
    av = { lui, moi }
    Object.assign(etat, av)
    return undefined
  }
  return etat
}

export default {
  id: 'isao',
  name: 'La question posée',
  goal: c.but,
  start(ctx) {
    const st = monte(ctx, 'isao', { lampions: 1, noms: ['Tomoe', 'Ryôta', 'Isao'], mat: false, libres: [ECHARPE + 3] }), { run, foule, voile, gens, mets, range, recit, plan, vue, tiens, roles } = st, oeil = objectif()
    const camp = st.fait('chunin.camp') ?? run.camp ?? 'brique', moi = camp === 'indigo' ? L : K, autre = moi === K ? L : K, sait = (k) => run.faits?.[k] ?? st.fait(k)
    Object.assign(roles, { K: moi, A: autre })
    let etape = 'noir', u = 0, t = 0, film = null, fini = false, texte = '', der = null, resultat = null, refus = 0
    run.pertes ||= 0

    // --------------------------------------------------------- Where people stand
    const HE = P(0, 2.6), IS = P(0, -1.6), he = { ...HE, yaw: 0 }
    // While they talk they are within reach of each other. For the duel, each steps back.
    const PRES = P(0, 0.76), IP = P(0, -0.44), is = { ...IP, yaw: PI }
    const juge = PLACES[W][0], tk = PLACES[T][0], ri = PLACES[Q][0], bout = siege(ECHARPE + 3), garde = siege(ECHARPE), sh = sur('eux', -1.1), to = sur('eux', -1.7)
    const banc = () => {
      range(T, YZ, W)
      mets(R, ri, ri.yaw, 'siege').mood('calme')
      mets(Q, bout, bout.yaw, 'siege').mood('calme')
      mets(M, to, to.yaw, 'siege').mood('calme')
      mets(H, sh, sh.yaw, 'somnole').mood('calme')
      mets(G, sur('eux', 1.0), to.yaw, 'siege').mood('calme')
      mets(autre, sur('eux', 1.65), to.yaw, 'siege').mood('calme')
      mets(moi, sur('nous', 0.15), sur('nous', 0).yaw, 'siege').mood('calme')
    }
    banc()
    const laine = (gens[H].pose.dos = chale(st.root, st.mat))
    laine.position.y = 0.012
    mets(I, IP, PI, null).mood('calme')
    st.place(PRES.x, PRES.z, 0, Y)
    foule.murmure(0.35)
    foule.regarde(IS)
    const porte_ = porteNord(st)
    const hero = (p, yaw) => { st.place(p.x, p.z, yaw, Y); st.after(0.01, () => { if (etape === 'film' || etape === 'duel') st.masque(false) }) }

    // ------------------------------------------------------------------ The shots
    const B = {
      yorie: { from: de(juge, 2.7, 0.75, 1.5), from2: de(juge, 2.5, 0.7, 1.46), to: de(juge, 0, 0.05, 0.9), fov: 28 },
      large: { from: P(-7.4, 6.6, 3.4), from2: P(-6.2, 5.6, 2.9), to: P(0, 0, 1.0), fov: 40 },
      epaule: { from: de(he, -1.7, 0.62, 1.72), from2: de(he, -1.5, 0.6, 1.7), to: de(is, 0, 0, 1.3), fov: 36 },
      isao: { from: de(is, 1.7, 0.5, 1.5), from2: de(is, 1.55, 0.46, 1.49), to: de(is, 0, 0, 1.42), fov: 31 },
      pres: { from: de(is, 1.15, -0.34, 1.54), from2: de(is, 1.02, -0.3, 1.54), to: de(is, 0, 0, 1.52), fov: 29 },
      hero: { from: de(he, 1.7, -0.62, 1.5), from2: de(he, 1.6, -0.58, 1.5), to: de(he, 0, 0, 1.38), fov: 34 },
      amis: { from: de(ri, 3.4, 0.5, 1.75), from2: de(ri, 3.1, 0.45, 1.7), to: de(ri, 0, 0.1, 1.3), fov: 44 },
      takeru: { from: de(tk, 2.2, 0.3, 1.6), from2: de(tk, 2.0, 0.26, 1.6), to: de(tk, 0, 0, 1.44), fov: 33 },
      rien: { from: de(garde, 2.5, -0.3, 1.15), from2: de(garde, 1.9, -0.22, 1.0), to: de(garde, 0, 0, 0.56), fov: 34 },
    }
    const joue = (plans, fin) => { etape = 'film'; u = 0; texte = ''; return st.film(plans, fin) }

    function ouverture() {
      voile.vers(0, 1.1)
      st.tricote(true)
      // Taken up again: the talk has been had, the duel has not.
      if (run.faits?.['isao.duel']) {
        st.masque(false)
        joue([plan(null, { ...B.large, seconds: 2.2, start: () => st.after(0.6, () => st.frappe(0)) })], combat)
        return
      }
      st.masque(false)
      joue([plan(null, { ...B.large, seconds: 2.6 })], mains)
    }

    // -------------------------------------------------------- His hand against ours
    // He asks for the hands: he takes them at their word. Wrist against wrist, his
    // goes where it likes, ours stays with it. Lost, he waits. Nobody is hit yet.
    const centre = { x: 0, y: 1.37, z: PRES.z - 0.6 - C.z }, lui_ = { x: 0, y: 0, k: 0 }, nous_ = { x: 0.2, y: -0.22 }, colle = V(), sienneP = V()
    let phase = 0, contact = 0, ensemble = 0, perdu_ = 0
    function mains() {
      etape = 'mains'
      u = 0
      phase = contact = ensemble = perdu_ = 0
      lui_.k = 0
      nous_.x = 0.2
      nous_.y = -0.22
      st.place(PRES.x, PRES.z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.murmure(0.05)
      st.after(0.4, () => recit.dis(c.a, null, { 2: () => foule.bruit.soupir?.() }))
    }
    function suit(dt, view, input) {
      const x = clamp(input.x || 0, -1, 1), y = clamp(input.y || 0, -1, 1), pousse = Math.hypot(x, y) > 0.15
      lui_.k = doux(u / 0.9)
      // His path: a slow figure of eight, that waits for whoever has lost it.
      phase += dt * (contact ? 1.05 : 0.12)
      const bx = 0.17 * sin(phase), by = 0.085 * sin(phase * 1.9 + 0.4)
      lui_.x += (bx - lui_.x) * (1 - Math.exp(-dt * 8))
      lui_.y += (by - lui_.y) * (1 - Math.exp(-dt * 8))
      if (pousse) { nous_.x = clamp(nous_.x + x * dt * 0.42, -0.3, 0.32); nous_.y = clamp(nous_.y + y * dt * 0.42, -0.26, 0.2) }
      const ex = lui_.x - nous_.x, ey = lui_.y - nous_.y, d = Math.hypot(ex, ey), aide = d < 0.1 ? (pousse ? 5 : 1.1) : u > 6 && !ensemble ? 2 : 0
      nous_.x += ex * (1 - Math.exp(-dt * aide))
      nous_.y += ey * (1 - Math.exp(-dt * aide))
      const avant_ = contact
      contact = d < (avant_ ? 0.085 : 0.05) ? 1 : 0
      if (contact) { ensemble += dt; perdu_ = 0 } else perdu_ += dt
      if (contact && !avant_) { st.bell(ensemble > 0.2 ? 392 : 330); foule.bruit.sable?.(0.12); gens[I].mood(ensemble > 5 ? 'joie' : 'calme') }
      // Which way it went: the arrow says it, for whoever does not see it.
      if (u > 0.9 && d > 0.035) st.invite(Math.abs(ex) > Math.abs(ey) ? (ex > 0 ? '▶' : '◀') : ey > 0 ? '▲' : '▼', mots_.suis, pousse)
      sienneP.set(C.x + centre.x + lui_.x, Y + centre.y + lui_.y, PRES.z - 0.6)
      // His forearm crosses ours: the hand goes a little beyond the meeting point.
      const q = V(sienneP.x + 0.035, sienneP.y + 0.02, sienneP.z + 0.05)
      gens[I].pose.reach = [{ hand: 1, point: st.root.localToWorld(q), w: lui_.k, pole: [-0.6, -0.8, 0.1] }]
      colle.set(C.x + centre.x + nous_.x + 0.02, Y + centre.y + nous_.y - 0.012, PRES.z - 0.545)
      tiens(view, view.fov)
      vue.updateWorldMatrix(true, false)
      const p = vue.worldToLocal(st.root.localToWorld(S.copy(colle)))
      droite.root.visible = true
      gauche.root.visible = false
      droite.root.position.copy(p)
      droite.root.quaternion.setFromUnitVectors(V(0, 0, -1), S.copy(p).sub(V(0.34, -0.34, 0.02)).normalize()).multiply(new Quaternion().setFromAxisAngle(V(0, 0, 1), 1.0))
      droite.pose('tate')
      droite.update(dt, t)
      pris.copy(p)
      if (!recit.parle && u > 3 && (ensemble > 5 || u > 32)) {
        run.mains = Math.round(100 * ensemble / Math.max(1, u))
        gens[I].pose.reach = null
        gens[I].mood('ruse')
        reponse()
      }
    }

    // ------------------------------------------- An answer given with the two hands
    // Open, closed, or down: what they show is what is said.
    const droite = main(vue, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.8 }), gauche = main(vue, st.mat, { gauche: true, manche: 0x3b4f78, bord: 0xd9a441, bras: 0.8 })
    const MOTS = [{ id: 'mal', pose: 'paume', at: [0.2, -0.17, -0.5], rot: [0.95, 0.12, -0.1] }, { id: 'franc', pose: 'poing', at: [0.15, -0.15, -0.44], rot: [0.62, 0.3, 0.25] }, { id: 'perds', pose: 'tate', at: [0.17, -0.165, -0.47], rot: [-0.3, 0.12, 0.3] }]
    let mot = 1, change = 0, cran = false, pris = V(...MOTS[1].at).setY(-0.6), tour = V(...MOTS[1].rot)
    const deux = (dt, view, m) => {
      tiens(view, view.fov)
      const e = 1 - Math.exp(-dt * 9)
      pris.lerp(S.set(...m.at), e)
      tour.lerp(S.set(...m.rot), e)
      for (const [o, s] of [[droite, 1], [gauche, -1]]) {
        o.root.visible = true
        o.root.position.set(pris.x * s, pris.y + (st.calme ? 0 : 0.004 * sin(t * 1.8 + s)), pris.z + (m.id === 'franc' && s < 0 ? -0.05 : 0))
        o.root.rotation.set(tour.x, tour.y * s, tour.z * s)
        o.pose(m.pose)
        o.update(dt, t)
      }
    }
    const S = V()
    function reponse() {
      etape = 'reponse'
      u = 0
      st.place(PRES.x, PRES.z, 0, Y)
      st.masque(true)
    }
    function choisit(input) {
      const x = input.x || 0
      if (Math.abs(x) < 0.3) cran = false
      else if (!cran) { cran = true; mot = (mot + (x > 0 ? 1 : 2)) % 3; change++; st.bell(440 + 60 * mot) }
      const m = MOTS[mot]
      texte = c.aide
      if (u > 0.5) st.invite(st.touche(), c.choix[m.id])
      if (u > 0.5 && (input.pressed || u > 24)) dit(m.id)
    }
    function dit(id) {
      run.faits = { ...run.faits, 'isao.duel': id }
      const phrases = [['hero', c.choix[id]], ...c[id]]
      etape = 'dos'
      u = 0
      cap = site = vitesse = zoom = regards = 0
      sans = 9
      recit.dis(phrases, () => st.after(0.5, appelle))
    }

    // ------------------------------------------------------------ « On est là ! »
    // Somebody calls from behind. The head turns, or it does not: Isao sees it.
    const OE = { x: PRES.x, y: Y + 1.56, z: PRES.z }, azimut = (q) => Math.atan2(q.x - OE.x, -(q.z - OE.z)), ecart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b)), hauteur = (q) => Math.atan2(q.y - OE.y, Math.hypot(q.x - OE.x, q.z - OE.z))
    const AMIS = { x: (tk.x + bout.x) / 2, z: (tk.z + bout.z) / 2, y: tk.y + 1.3 }, VIDE = { x: garde.x, z: garde.z, y: garde.y + 0.5 }, LUI = de(is, 0, 0, 1.5)
    // regards: 0 facing him, 1 called, 2 they have been seen, 3 the empty place, 4 back.
    let cap = 0, site = 0, vitesse = 0, sans = 9, zoom = 0, regards = 0
    const leves = (oui) => { for (const [k, q] of [[T, tk], [Q, bout]]) mets(k, oui ? { ...q, ...de(q, 0.3), y: q.y } : q, q.yaw, oui ? null : 'siege').mood('joie') }
    function appelle() {
      regards = 1
      u = 0
      sans = 0
      leves(true)
      gens[Q].gesture('salut')
      foule.regarde(ri)
      st.after(0.9, () => foule.chut(ri, 0.7))
      recit.dis([c.fin[0]])
    }
    function tourne_(dt, input) {
      const x = clamp(input.x || 0, -1, 1), f = c.fin
      if (Math.abs(x) > 0.12) sans = 0; else sans += dt
      const but = regards === 1 ? AMIS : regards === 2 ? (recit.parle ? AMIS : VIDE) : regards === 3 ? VIDE : LUI
      // Left alone the head turns by itself, later. On the scarf it stops by itself.
      const seul = regards === 3 || regards === 2 || sans > (regards ? 3.6 : 0.6), e = ecart(azimut(but), cap), veut = seul && Math.abs(x) < 0.12 ? clamp(e * 2.6, -1.7, 1.7) : x * 2.4
      vitesse += (veut - vitesse) * (1 - Math.exp(-dt * (seul ? 5 : 10)))
      cap += vitesse * dt
      let h = 0, n = 0.05
      for (const q of [LUI, AMIS, VIDE]) { const a = Math.abs(ecart(azimut(q), cap)); if (a < 0.6) { const k = (1 - a / 0.6) ** 2; h += hauteur(q) * k; n += k } }
      const vers_ = regards === 3 ? hauteur(VIDE) : h / n
      site += (vers_ - site) * (1 - Math.exp(-dt * 3.5))
      zoom += (((regards === 2 || regards === 3) && Math.abs(e) < 0.4 ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 1.6))
      if (regards === 1) {
        if (Math.abs(e) > 0.3) st.invite(e > 0 ? '▶' : '◀', mots_.dos, Math.abs(x) > 0.3)
        else if (!recit.parle) { regards = 2; u = 0; gens[T].gesture('appelle'); foule.bruit.soupir?.(); recit.dis([f[1]], () => { regards = 3; u = 0; leves(false); st.bell(196) }) }
      } else if (regards === 3 && u > 1.9) { regards = 4; u = 0; sans = 0; foule.regarde(IP); foule.murmure(0) }
      else if (regards === 4) {
        if (Math.abs(e) > 0.3) st.invite(e > 0 ? '▶' : '◀', mots_.revient, Math.abs(x) > 0.3)
        else { regards = 5; recit.dis([f[2]], () => { regards = 6; u = 0 }) }
      } else if (regards === 6) {
        st.invite(st.touche(), f[3][1])
        if ((input.pressed && u > 0.2) || u > 7) { regards = 7; recit.dis([f[3], f[4]], () => st.after(0.5, recule), { 1: () => gens[I].mood('doute') }) }
      }
      const d = 6, y = OE.y + (st.calme ? 0 : 0.004 * sin(t * 1.7))
      const view = { from: { x: OE.x, y, z: OE.z }, to: { x: OE.x + d * Math.sin(cap) * Math.cos(site), y: y + d * Math.sin(site), z: OE.z - d * Math.cos(cap) * Math.cos(site) }, fov: 40 - 25 * zoom }
      tiens(view, 40)
      // Our hands come down while one talks.
      vue.visible = u < 1.2 && !regards
      if (vue.visible) deux(dt, view, { ...MOTS[mot], at: [MOTS[mot].at[0], MOTS[mot].at[1] - 0.6 * doux(u / 1.1), MOTS[mot].at[2]] })
      return view
    }
    // Each goes back to his side. Three strokes, and nobody speaks any more.
    function recule() {
      hero(HE, 0)
      mets(I, IS, PI, null).mood('calme')
      joue([
        plan(null, { ...B.large, from2: P(-6.6, 5.9, 3.0), seconds: 2.4, start: () => { leves(false); st.after(0.3, () => st.frappe(0)); st.after(1.0, () => st.frappe(1)); st.after(1.6, () => { st.frappe(0); st.frappe(1) }) } }),
      ], combat)
    }

    // ------------------------------------------------------------------- The duel
    const libre = () => globalThis.document?.getElementById?.('fightLesson')?.hidden !== false, deja = new Set()
    let silence = 0, penche = 0, attente = null
    // One voice at a time, never over the advice of the fight, never twice.
    function voix(cle) { if (!deja.has(cle) && !attente) attente = cle }
    const oreille = tribune({
      touche(n) {
        if (n < 3.5) return
        penche = 1
        foule.bruit.retient?.()
        voix(deja.has('touche') ? 'encore' : 'touche')
      },
      encaisse(n) {
        if (n < 5) return
        penche = 0.7
        foule.bruit.soupir?.()
        voix('fort')
      },
      seuil(k) {
        recit.tais()
        if (k === 'moi') return voix('bas')
        // Linen in the air: a page is turned.
        foule.mouchoirs(k === 33.3 ? 6 : 3.5, k === 33.3 ? 1 : 0.7)
        if (k === 66.6) voix('souffle')
        // She has stopped counting her stitches, then they have stopped sitting.
        if (k === 33.3) { st.tricote(false); foule.debout(true, 0.45); silence = 5 }
        if (k === 14) { foule.debout(true, 0.85); voix('presque') }
      },
    })
    function combat() {
      etape = 'duel'
      resultat = null
      u = 0
      silence = 3.5
      attente = null
      vue.visible = false
      banc()
      gens[H].pose.dos = laine
      st.tricote(true)
      mets(I, IS, PI, null).mood('calme')
      hero(HE, 0)
      foule.penche(0)
      foule.murmure(0.12)
      foule.debout(false, 1, 0.6)
      voix('mains')
      if (!ctx.fight) { resultat = { won: true }; return }
      duelEnVue(true)
      const base = foes['examens.isao']
      ctx.fight({ id: 'examens.isao', ...base, level: Math.max(2, base.level - run.pertes), half: 'examens.isao.' + (sait('isao.duel') ?? 'franc') }, (won, d = {}) => { duelEnVue(false); recit.tais(); resultat = { won, d } }, {
        // Not the first round of the day, and he has rested. Every breath taken on
        // one's back gives some of it back. An average player wins one time in three,
        // then two, then nine out of ten.
        hp: [80, 90][run.pertes] ?? 100, terms: { ring: { ...cercle }, title: c.titre, verdict: oreille.regle },
      })
    }
    function regarde(dt) {
      silence -= dt
      penche = Math.max(0, penche - dt * 1.3)
      foule.regarde(st.hero())
      foule.penche(penche)
      if (attente && silence <= 0 && !recit.parle && libre()) {
        const l = c[attente]
        deja.add(attente)
        attente = null
        silence = 6
        recit.dis(Array.isArray(l[0]) ? l : [l])
      }
    }

    // ------------------------------------------------------------- On one's back
    const BAS = P(0.1, 1.5), RQ = P(-0.72, 0.42), RI = P(0.5, 0.35), prise = V(), quat = new Quaternion(), avant = V(0, 0, -1)
    let monteK = 0, tend = 0
    function perdu() {
      run.pertes++
      const [g0, g1] = c.gagne
      etape = 'sol'
      u = 0
      monteK = tend = 0
      st.place(BAS.x, BAS.z, 0, Y)
      st.masque(true)
      oeil.coupe()
      foule.debout(false)
      foule.regarde(BAS)
      foule.murmure(0)
      mets(Q, RQ, vers(RQ, BAS), 'accroupi').mood('peur')
      mets(I, RI, vers(RI, BAS), null).mood('peine')
      st.after(0.7, () => recit.dis([g0, g1], () => { if (etape === 'sol') { tend = 1; u = 0; etape = 'main' } }, { 1: () => { tend = 1 } }))
    }
    function auSol(dt, input) {
      const deQui = recit.parle && !tend ? { ...RQ, y: Y + 0.98 } : { ...RI, y: Y + 1.42 }
      if (etape === 'main') {
        st.invite(st.touche(), c.relever)
        if (run.pertes > 2) texte = 'X : ' + c.rester
        if (run.pertes > 2 && (input.cancel || u > 14)) return arrete()
        if ((input.pressed && u > 0.2) || (run.pertes < 3 && u > 14)) { etape = 'debout'; u = 0; st.bell(330); foule.bruit.soupir?.() }
      }
      if (etape === 'debout') { monteK = doux(u / 0.95); if (u > 1.5) { gens[I].pose.reach = null; combat(); return null } }
      const view = oeil.vers(dt, { x: BAS.x, y: Y + mix(0.42, 1.56, monteK) + (st.calme ? 0 : 0.006 * sin(t * 3)), z: BAS.z - 0.1 * monteK }, deQui, 50, 4)
      tiens(view, 50)
      // His hand comes down to ours. Ours goes up to it.
      prise.set(BAS.x + 0.13, Y + mix(0.62, 1.1, monteK), BAS.z - 0.52)
      gens[I].pose.reach = tend ? [{ hand: 1, point: st.root.localToWorld(S.copy(prise)).clone(), w: 1 }] : null
      vue.visible = droite.root.visible = etape !== 'sol'
      gauche.root.visible = false
      if (vue.visible) {
        vue.updateWorldMatrix(true, false)
        const q = st.root.localToWorld(S.copy(prise)), k = etape === 'debout' ? 1 : 0.25 + 0.05 * sin(t * 2)
        vue.worldToLocal(q)
        pris.set(mix(0.26, q.x + 0.015, k), mix(-0.42, q.y - 0.03, k), mix(-0.3, q.z + 0.1, k))
        droite.root.position.copy(pris)
        droite.root.quaternion.copy(quat.setFromUnitVectors(avant, S.copy(pris).sub(V(0.3, -0.62, 0.1)).normalize()))
        droite.pose(etape === 'debout' ? 'prise' : 'tate')
        droite.update(dt, t)
      }
      return view
    }
    // He was winning, and he sits down.
    function arrete() {
      gens[I].pose.reach = null
      recit.tais()
      tombe(false)
    }

    // --------------------------------------------------------- A hand that goes up
    // He faces the player, and behind him are those who came for both of them.
    const IB = P(0.5, 0.2), HB = P(-1.2, -0.72), ib = { ...IB, yaw: vers(IB, HB) }
    let levee = 0, haut = 0, tenueK = 0, vague = false, partie = 0
    const leSien = V()
    function sienne() {
      if (!levee) return
      const h = gens[I].attitude === 'parterre' ? 1.34 : 1.72
      leSien.copy(V(...Object.values(de(ib, 0.16, 0.26, h)).slice(0, 3)))
      const q = de(ib, 0.16, 0.26, h)
      leSien.set(q.x, q.y + (st.calme ? 0 : 0.008 * sin(t * 2.3)), q.z)
      gens[I].pose.reach = [{ hand: 1, point: st.root.localToWorld(leSien) }, ...(etape === 'assoit' && serre > 0.02 ? [{ hand: 0, point: st.root.localToWorld(S.copy(appui)).clone(), w: doux(serre) }] : [])]
    }
    function tombe(won = true) {
      const x = c.tombe
      run.isao = won && !run.pertes
      run.faits = { ...run.faits, 'chunin.isao': won ? 'gagne' : 'leve' }
      const pose = (nom) => { if (gens[I].attitude !== nom) mets(I, IB, ib.yaw, nom).pose.snap = false }
      const place = () => {
        banc()
        gens[H].pose.dos = laine
        st.tricote(false)
        hero(HB, vers(HB, IB))
        foule.regarde(IB)
        foule.debout(false)
      }
      joue([
        ...(won ? [] : [
          plan(c.seul[0], { ...B.takeru, to: de(tk, 0, 0, 1.12), from: de(tk, 2.2, 0.3, 1.3), from2: de(tk, 2.0, 0.26, 1.3), plus: 0.3, start: () => { place(); mets(I, IB, ib.yaw, 'essouffle').mood('épuisé') } }),
          plan(c.seul[1], { from: de(ib, 2.3, -0.9, 1.0), from2: de(ib, 2.1, -0.8, 0.95), to: de(ib, 0, 0, 0.85), fov: 36, plus: 0.5 }),
        ]),
        plan(x[0], { from: de(ib, 3.0, -1.15, 1.5), from2: de(ib, 2.7, -1.05, 1.42), to: de(ib, 0, 0.1, 1.12), fov: 36, plus: 0.7, start: () => { place(); mets(I, IB, ib.yaw, 'genou').mood('épuisé'); foule.murmure(0); st.after(0.35, () => { levee = 1; foule.bruit.retient?.() }) } }),
        plan(x[1], { from: de(ib, 1.6, 0.45, 1.25), from2: de(ib, 1.45, 0.42, 1.25), to: de(ib, 0, 0.1, 1.22), fov: 36, plus: 0.6, start: () => { levee = 1 } }),
      ], () => { place(); levee = 1; soutient() })
    }
    // Down on one knee, and the knee gives. Somebody takes his other arm: « a pupil
    // on his feet, a master sitting ». It is Yorie who says it, and it is we who do it.
    const PB = { ...de(ib, 1.02, -0.12), y: Y }, appui = V()
    let serre = 0, assis = 0
    function soutient() {
      etape = 'assoit'
      u = 0
      serre = assis = 0
      if (gens[I].attitude !== 'genou') mets(I, IB, ib.yaw, 'genou').mood('épuisé')
      st.place(PB.x, PB.z, vers(PB, IB), Y)
      st.masque(true)
      oeil.coupe()
    }
    function assoit(dt, input) {
      const pris = (!!input.held && u > 0.4) || u > 7 || assis > 0
      serre = clamp(serre + (pris ? dt * 2.8 : -dt * 2.4))
      if (serre >= 1 && !assis) {
        assis = 0.001
        u = 0
        mets(I, IB, ib.yaw, 'parterre').pose.snap = false
        gens[I].mood('joie')
        foule.bruit.sable?.(0.4)
        foule.bruit.soupir?.()
        st.bell(262)
        gens[W].mood('ruse')
        st.after(0.5, () => recit.dis([c.tombe[2]], () => st.after(0.3, caporal)))
      }
      if (assis) assis = Math.min(1, assis + dt / 0.9)
      else st.invite(st.touche(), mots_.assoit, pris)
      // Under his left arm, which comes down with him.
      const k = doux(assis), garde_ = assis && u > 3.6 ? 1 - doux((u - 3.6) / 0.8) : 1, q = de(ib, 0.42, -0.17, mix(1.06, 0.82, k))
      appui.set(q.x, q.y, q.z)
      const n = de(ib, 0.02, -0.02, mix(1.0, 0.76, k)), view = oeil.vers(dt, { x: PB.x, y: Y + mix(1.5, 1.3, k) + (st.calme ? 0 : 0.004 * sin(t * 1.7)), z: PB.z }, n, 48, 5)
      tiens(view, 48)
      vue.updateWorldMatrix(true, false)
      const p = vue.worldToLocal(st.root.localToWorld(S.copy(appui))), e = doux(serre) * garde_
      gauche.root.visible = false
      vue.visible = droite.root.visible = e > 0.01
      pris_.set(mix(0.34, p.x + 0.03, e), mix(-0.5, p.y - 0.045, e), mix(-0.3, p.z + 0.09, e))
      droite.root.position.copy(pris_)
      droite.root.quaternion.setFromUnitVectors(avant, S.copy(pris_).sub(V(0.36, -0.52, 0.12)).normalize()).multiply(quat.setFromAxisAngle(V(0, 0, 1), 2.5))
      droite.pose(serre > 0.8 ? 'prise' : 'tate')
      droite.update(dt, t)
      return view
    }
    const pris_ = V()
    function caporal() {
      if (etape !== 'assoit') return
      const zn = P(0.12, -13.5)
      joue([plan(c.tombe[3], { from: P(-0.9, -10.2, 0.72), from2: P(-0.7, -10.5, 0.7), to: { ...zn, y: Y + 1.0 }, fov: 36, plus: 0.6, start: () => { serre = 0; hero(HB, vers(HB, IB)) } })], mainlevee)
    }
    // Everybody has seen him do it. Somebody has to answer.
    function mainlevee() {
      etape = 'levee'
      u = 0
      haut = tenueK = partie = 0
      vague = false
      st.place(HB.x, HB.z, vers(HB, IB), Y)
      st.masque(true)
      oeil.coupe()
      foule.murmure(0)
      foule.regarde(HB)
      sur_ = 0
      gens[I].mood('ruse')
      // His last words are heard with the hand already up, if one likes.
      recit.dis(c.tombe.slice(4), null, { 1: () => { sur_ = 1 }, 2: () => { sur_ = 0; gens[I].mood('joie') } })
    }
    let sur_ = 0, suisT = 0
    function monMain(dt, input) {
      const tient = vague || !!input.held
      tenueK = clamp(tenueK + (tient ? dt / 1.1 : -dt / 0.7))
      haut += (doux(tenueK) - haut) * (1 - Math.exp(-dt * 10))
      texte = ''
      if (!vague) {
        if (u > 0.8) st.invite(st.touche(), mots_.leve, tient)
        // Left alone, he is not left alone for long: Takeru has never waited for a sign.
        if (!recit.parle && ((tenueK >= 1 && u > 2) || u > 22)) {
          vague = true
          partie = 0
          run.leve = tenueK >= 1
          st.bell(262)
          foule.mains(tk, 5)
          st.after(0.5, () => { mets(T, { ...tk, ...de(tk, 0.3), y: tk.y }, tk.yaw, 'leve').mood('joie') })
          st.after(1.3, () => { mets(Q, { ...bout, ...de(bout, 0.3), y: bout.y }, bout.yaw, 'leve').mood('joie') })
        }
      } else {
        partie += dt
        if (partie > 3.6) return silenceux()
      }
      // From his face up to those who stand behind him.
      suisT += (sur_ - suisT) * (1 - Math.exp(-dt * 3))
      const k = Math.max(doux(partie / 1.8), 0.85 * suisT), n = de(ib, 0, 0, 0.98), v = { x: mix(n.x, tk.x, 0.6 * k), y: mix(n.y - 0.12, tk.y + 0.9, 0.42 * k), z: mix(n.z, tk.z, 0.6 * k) }
      const view = oeil.vers(dt, { x: HB.x, y: Y + 1.56 + (st.calme ? 0 : 0.004 * sin(t * 1.7)), z: HB.z }, v, 46, 5)
      tiens(view, 46)
      vue.visible = droite.root.visible = haut > 0.01
      gauche.root.visible = false
      droite.root.position.set(mix(0.3, 0.215, haut), mix(-0.56, -0.02, haut), mix(-0.36, -0.52, haut))
      droite.root.rotation.set(mix(0.6, 1.42, haut), 0, mix(0.2, -0.06, haut))
      droite.pose('paume')
      droite.update(dt, t)
      return view
    }
    const poignet = V(), pB = V()
    let endormi = false
    function silenceux() {
      const rr = { ...ri, ...de(ri, 0.3), y: ri.y }
      const debout_ = () => { for (const [k, q] of [[T, tk], [Q, bout]]) mets(k, { ...q, ...de(q, 0.3), y: q.y }, q.yaw, 'leve').mood('joie') }
      joue([
        // The one who does not raise his hand on anybody any more looks at it first.
        plan(null, { from: de(ri, 2.15, 0.35, 1.62), from2: de(ri, 1.95, 0.3, 1.62), to: de(ri, 0.3, 0, 1.52), fov: 36, seconds: 3.5, start: () => {
          debout_()
          mets(R, rr, rr.yaw, 'paume').mood('doute')
          st.after(1.4, () => { gens[R].pose_('leve').mood('joie'); st.bell(330) })
        } }),
        // And the one who sleeps has a friend for that.
        plan(null, { from: de(sh, 2.3, 0.75, 1.15), from2: de(sh, 2.1, 0.7, 1.12), to: de(sh, 0, 0.2, 1.02), fov: 38, seconds: 2.8, start: () => { endormi = true; gens[M].mood('joie'); st.bell(392) } }),
        // Our own eyes again, which leave the ground.
        plan(null, { from: { ...HB, y: Y + 1.7 }, from2: P(-5.6, -3.1, 5.4), to: { ...IB, y: Y + 1.6 }, to2: P(3.4, 1.8, 1.5), fov: 50, seconds: 4.4, start: () => { endormi = true; st.masque(true); st.bell(523) } }),
        // Two hundred and sixty people have kept quiet. Then there is her.
        plan(null, { from: P(-0.95, -10.6, 0.62), from2: P(-0.9, -10.8, 0.6), to: P(-0.1, -13.4, 0.98), fov: 42, seconds: 2.7, start: () => {
          st.masque(true)
          gens['zenroku'].pose_('leve').mood('joie')
          st.after(0.9, () => { porte_.o.etat = 'crie'; foule.bruit.oie?.(2) })
          st.after(1.9, () => voile.vers(1, 1.4))
        } }),
      ], () => { etape = 'sort'; u = 0; voile.vers(1, 2.5) })
    }
    function lui_aussi() {
      if (!endormi) return
      // Her left hand holds his wrist up, her right one is her own.
      const q = de(sh, 0.14, 0.24, 1.5)
      st.root.localToWorld(poignet.set(q.x, q.y + (st.calme ? 0 : 0.012 * sin(t * 1.6)), q.z))
      const m = de(to, 0.14, -0.26, 1.62)
      st.root.localToWorld(pB.set(m.x, m.y, m.z))
      const cote = de(sh, 0, 1, 0), loin = Math.hypot(cote.x - to.x, cote.z - to.z) < Math.hypot(sh.x - to.x, sh.z - to.z) ? 1 : 0
      gens[H].pose.reach = [{ hand: loin, point: poignet }]
      gens[M].pose.reach = [{ hand: loin ? 0 : 1, point: poignet }, { hand: loin ? 1 : 0, point: pB }]
    }

    st.etat = () => ({ etape, u: +u.toFixed(1), mot: MOTS[mot].id, pertes: run.pertes, resultat, haut: +haut.toFixed(2), lui: oreille.lui })
    st.aide = () => {
      if (film) return {}
      if (etape === 'mains') return { x: clamp((lui_.x - nous_.x) * 14, -1, 1), y: clamp((lui_.y - nous_.y) * 14, -1, 1) }
      if (etape === 'dos') return regards === 1 ? { x: clamp(ecart(azimut(AMIS), cap) * 3, -1, 1) } : regards === 4 ? { x: clamp(ecart(azimut(LUI), cap) * 3, -1, 1) } : regards === 6 ? { act: u > 1 } : {}
      if (etape === 'assoit') return assis ? {} : { act: u > 0.8, hold: true }
      if (etape === 'reponse') return MOTS[mot].id === (run.veut ?? 'perds') ? { act: u > 2 } : { x: u % 0.6 > 0.3 ? 1 : 0 }
      if (etape === 'main') return run.pertes > 2 ? { cancel: u > 0.6 } : { act: u > 0.5 }
      if (etape === 'levee') return { act: u > 1.2, hold: true }
      return {}
    }
    const calme = () => { vue.visible = false }
    return {
      update(dt, time, input) {
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        porte_.update(dt, t)
        sienne()
        lui_aussi()
        if (etape === 'noir') {
          calme()
          // Closed once the duel is over: it is not fought twice.
          const issue = run.faits?.['chunin.isao']
          if ((prets() && u > 0.2) || u > 8) { if (issue) { voile.vers(0, 1.1); tombe(issue === 'gagne') } else ouverture() }
          voile.suit(B.large.from)
          return { hold: true, view: { from: B.large.from, to: B.large.to, fov: B.large.fov }, text: '', goal: '' }
        }
        if (fini) return { done: true }
        if (film) { calme(); voile.suit(film.view.from); der = film.view; return st.cine(film) }
        if (etape === 'film' && der) { calme(); return { hold: true, view: der, text: '', goal: '' } }
        if (etape === 'duel') {
          if (!resultat) return { hold: true, text: '' }
          if (resultat.d?.refused) {
            // No room was found: ask once more, then let the story go on.
            if (++refus < 2) { combat(); return { hold: true, view: { from: B.large.from, to: B.large.to, fov: B.large.fov }, text: '' } }
            resultat = { won: true }
          }
          if (resultat.won) { tombe(); return { hold: true, view: der ?? { from: B.large.from, to: B.large.to, fov: 40 }, text: '', goal: '' } }
          perdu()
        }
        texte = ''
        let view = der, goal = ''
        if (etape === 'mains') {
          const n = de(is, 0, 0, 1.5)
          view = oeil.vers(dt, { x: PRES.x, y: Y + 1.56 + (st.calme ? 0 : 0.004 * sin(t * 1.7)), z: PRES.z }, { x: n.x + 0.25 * lui_.x, y: n.y - 0.17, z: n.z }, 42, 6)
          vue.visible = true
          suit(dt, view, input)
          goal = c.buts.mains
        } else if (etape === 'dos') {
          view = tourne_(dt, input)
          if (etape === 'film') { calme(); return { hold: true, view, text: '', goal: '' } }
          goal = { 1: c.buts.dos, 4: c.buts.revient, 5: c.buts.revient, 6: c.buts.revient }[regards] ?? ''
        } else if (etape === 'assoit') {
          view = assoit(dt, input)
          goal = assis ? '' : c.buts.assoit
        } else if (etape === 'reponse') {
          choisit(input)
          if (etape === 'reponse') {
            view = oeil.vers(dt, { x: PRES.x, y: Y + 1.56, z: PRES.z }, de(is, 0, 0, 1.33), 42, 7)
            vue.visible = true
            deux(dt, view, MOTS[mot])
          } else calme()
          goal = c.but
        } else if (etape === 'sol' || etape === 'main' || etape === 'debout') {
          view = auSol(dt, input) ?? view
          if (etape === 'duel' || etape === 'film') calme()
        } else if (etape === 'levee') {
          view = monMain(dt, input) ?? view
          if (etape === 'film') calme()
          goal = vague ? '' : c.main
        } else calme()
        if (etape === 'sort' && u > 0.6) fini = true
        if (view) voile.suit(view.from)
        der = view
        return { hold: true, view, text: texte, goal }
      },
      // The world waits during a duel. The stands do not.
      watch(dt, time) {
        st.update(dt, time, {})
        t += dt
        u += dt
        recit.update(dt)
        porte_.update(dt, t)
        calme()
        regarde(dt)
      },
      clear() {
        duelEnVue(false)
        for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.dos = null; a.pose.reach = null }
        laine.removeFromParent()
        laine.traverse((o) => o.geometry?.dispose())
        porte_.clear()
        droite.dispose()
        gauche.dispose()
        st.clear()
      },
    }
  },
}
