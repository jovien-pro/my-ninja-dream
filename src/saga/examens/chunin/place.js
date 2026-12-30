import { Quaternion } from 'three'
import { V, PI, clamp, group, mix, sin } from '../../../geo.js'
import { monte, P, C, Y, de, vers, doux, siege, PLACES, ECHARPE, T, Q, W, YZ, I, M, R, H, G, K, L } from './arene.js'
import { surBanc, surEstrade } from '../modeles/stade.js'
import { main } from '../modeles/main.js'
import { sandale, beignet } from '../modeles/caporal.js'
import { porteNord } from './porte.js'
import { chale } from '../modeles/larcins.js'
import { prets } from '../outils/gradins.js'
import { vivants } from '../modeles/tenue.js'
import { cris, selon } from '../textes/chunin.js'
import { duree, objectif } from './salle.js'
import { bandes } from './poings.js'

// « La place vide ». The second round has nobody to fight: Ryôta does not raise
// his hands any more. The third has nobody at all: Sadao could not come. The
// player answers the judge by looking somewhere. Meanwhile a goose does what
// nobody in this stadium dares to do. Then somebody speaks, from behind.
// One winds a strip of cloth around one's fist, and undoes it in front of him.
const c = cris.place, mots_ = c.gestes
const doucement = (a, b, k) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * k
const sur = (nom, x) => { const q = surBanc(nom, x); return { ...P(q.x, q.z, q.y), yaw: q.yaw } }

export default {
  id: 'place',
  name: 'La place vide',
  goal: c.buts.face,
  start(ctx) {
    const st = monte(ctx, 'place', { lampions: 1, noms: ['Tomoe', 'Ryôta', 'Sadao'], libres: [ECHARPE + 3] }), { run, foule, voile, gens, mets, range, marche, recit, plan, vue, tiens, roles, lieu, lum } = st, oeil = objectif()
    const camp = st.fait('chunin.camp') ?? run.camp ?? 'brique', moi = camp === 'indigo' ? L : K, autre = moi === K ? L : K
    Object.assign(roles, { K: moi, A: autre })
    // What is said depends on the evening. The lines are found by who speaks, not by rank.
    const sait = (k) => run.faits?.[k] ?? st.fait(k), dit = selon(c.a, sait), r1 = dit.findIndex(([q]) => q === R), tk1 = dit.findIndex(([q]) => q === T), entree = dit.slice(0, r1), eux = dit.slice(r1, tk1), appel = dit.slice(tk1 + 1)
    let etape = 'noir', u = 0, t = 0, film = null, fini = false, texte = '', der = null

    // --------------------------------------------------------- Where people stand
    // HE and RY: the player and Ryôta, face to face. LA: where one answers from.
    const HE = P(1.6, 1.8), RY = P(1.6, 0.62), LA = P(2.2, -2.2), IS = P(3.1, 0.9), VIDE = sur('eux', -0.4), OIE = { ...de(VIDE, 0.8), yaw: VIDE.yaw + PI }
    const juge = PLACES[W][0], tk = PLACES[T][0], ri = PLACES[Q][0], bout = siege(ECHARPE + 3), sh = sur('eux', -1.1), to = sur('eux', -1.7), is = sur('nous', -0.9)
    range(T, Q, YZ, I)
    mets(W, juge, juge.yaw, 'siege').mood('joie')
    mets(M, to, to.yaw, 'siege').mood('calme')
    mets(H, sh, sh.yaw, 'somnole').mood('calme')
    mets(R, sur('eux', 0.35), VIDE.yaw, 'siege').mood('peur')
    mets(G, sur('eux', 1.0), VIDE.yaw, 'siege').mood('calme')
    mets(autre, sur('eux', 1.65), VIDE.yaw, 'siege').mood('calme')
    mets(moi, sur('nous', 0.15), is.yaw, 'siege').mood('calme')
    const laine = (gens[H].pose.dos = chale(st.root, st.mat))
    laine.position.y = 0.012
    st.place(HE.x, HE.z, 0, Y)
    foule.murmure(0.3)
    foule.regarde(null)

    // What waits for him: one sandal, in the middle of a bench where they all moved.
    const seule = sandale(st.root, st.mat)
    seule.position.set(VIDE.x, Y + 0.452, VIDE.z)
    seule.rotation.y = VIDE.yaw + 0.35
    // The knitting, put down since the last blow of the round before.
    const table = surEstrade(0.18, 12.95), { ouvrage } = st
    ouvrage.root.position.set(table.x, 1.992, table.z)
    ouvrage.root.rotation.set(-PI / 2, table.yaw, 0, 'YXZ')
    lieu.add(ouvrage.root)
    st.tricote(false)
    const reprend = () => {
      if (gens[W].attitude === 'tricote') return
      ouvrage.root.removeFromParent()
      ouvrage.root.rotation.set(0, 0, 0)
      gens[W].pose_('tricote')
      gens[W].pose.carry = { object: ouvrage.root, where: 'chest', at: [0, 0.19, -0.285] }
      st.tricote(true)
    }

    // ------------------------------------------------------------- The north gate
    const porte_ = porteNord(st), { o } = porte_, douceur = beignet(st.root, st.mat)
    st.root.remove(douceur)
    const route = [P(0.3, -12.1), P(1.4, -11.2), { ...OIE, salue: true }]

    // -------------------------------------------------------------- One fist, ours
    const toile = bandes(st), PRET = P(-10.1, 0.95)
    const poing = main(vue, st.mat, { manche: 0x3b4f78, bord: 0xd9a441, bras: 0.72 }), S = V(), F = V(), sens = V(), quat = new Quaternion(), avant = V(0, 0, -1)
    poing.pose('poing')
    poing.root.visible = false
    let coup = 0, part = false, frappe_ = false, arrive = false
    // The tip of his nose, from the lens: he is tall, and he does not blink.
    const nez = V()
    function leNez() {
      const rig = vivants.get(R)?.rig
      if (rig) { rig.skull.updateWorldMatrix(true, false); st.root.worldToLocal(nez.set(0, 0.0281, -0.1168).applyMatrix4(rig.skull.matrixWorld)) } else nez.set(gens[R].tenu.x, Y + 1.56, gens[R].tenu.z + 0.12)
      return nez
    }
    function bras(dt, view) {
      tiens(view, view.fov)
      const garde = etape === 'face' && arrive ? 1 : 0, k = coup
      poing.root.visible = etape === 'face' || etape === 'poing'
      if (!poing.root.visible) return
      S.set(0.23, -0.3, 0.06)
      F.copy(leNez()).sub(vue.position).applyQuaternion(quat.copy(vue.quaternion).invert())
      F.z += 0.055
      const g = V(0.2, -0.24 - 0.2 * (1 - garde) * (1 - k), -0.46)
      F.lerpVectors(g, F, k)
      sens.subVectors(F, S).normalize()
      poing.root.quaternion.setFromUnitVectors(avant, sens)
      poing.root.position.copy(F).addScaledVector(sens, -0.112)
      poing.root.position.y += st.calme ? 0 : 0.004 * sin(t * 1.9) * (1 - k)
      poing.update(dt, t)
    }

    // ------------------------------------------------------------------ The shots
    const rf = { ...RY, yaw: PI }, yi = { ...IS, yaw: vers(IS, LA) }, yu = PLACES[YZ][0]
    const B = {
      yorie: { from: de(juge, 2.7, 0.75, 1.5), from2: de(juge, 2.5, 0.7, 1.46), to: de(juge, 0, 0.05, 0.9), fov: 28 },
      pres: { from: de(juge, 1.6, -0.5, 1.32), to: de(juge, 0, 0, 0.98), fov: 29 },
      banc: { from: P(3.0, -4.7, 0.95), from2: P(2.8, -4.4, 1.0), to: { ...sur('eux', 0.2), y: Y + 1.0 }, to2: P(4.0, -4.4, 1.25), fov: 40 },
      ryota: { from: de(rf, 1.35, -0.5, 1.5), from2: de(rf, 1.22, -0.45, 1.5), to: de(rf, 0, 0, 1.55), fov: 30 },
      soupe: { from: de(rf, 1.5, 1.15, 1.32), from2: de(rf, 1.35, 1.2, 1.32), to: de(rf, 0, -0.05, 1.48), fov: 32 },
      deux: { from: de(tk, 2.5, -0.35, 1.32), from2: de(tk, 2.35, -0.4, 1.3), to: de(tk, 0, -0.5, 1.02), fov: 38 },
      trois: { from: de(ri, 2.9, 0.35, 1.35), from2: de(ri, 2.7, 0.3, 1.3), to: de(ri, 0, 0, 1.02), fov: 42 },
      vide: { from: P(-3.6, 1.6, 4.6), from2: P(-2.4, 0.4, 4.0), to: P(3.6, -7.2, 0.4), fov: 46 },
      sandale: { from: de(VIDE, 1.15, 0.12, 0.98), from2: de(VIDE, 1.0, 0.1, 0.9), to: de(VIDE, -0.02, 0, 0.5), fov: 34 },
      rino: { from: de(bout, 1.7, 0.55, 1.3), to: de(bout, 0, -0.06, 1.0), fov: 31 },
      takeru: { from: de(tk, 2.0, 0.15, 1.3), from2: de(tk, 1.9, 0.1, 1.28), to: de(tk, 0, -0.12, 1.12), fov: 32 },
      tomoe: { from: de(to, 1.75, -0.5, 1.28), from2: de(to, 1.65, -0.45, 1.26), to: de(to, 0, 0.12, 1.1), fov: 32 },
      isao: { from: de(yi, 1.75, 0.6, 1.42), from2: de(yi, 1.6, 0.55, 1.4), to: de(yi, 0, 0, 1.3), fov: 35 },
    }
    const joue = (plans, fin) => { etape = 'film'; u = 0; texte = ''; return st.film(plans, fin) }
    const debout = (oui) => { if (oui) st.after(0.01, () => st.masque(false)); else st.masque(true) }

    function ouverture() {
      voile.vers(0, 1.1)
      debout(false)
      etape = 'bande'
      u = 0
      st.place(PRET.x, PRET.z, vers(PRET, juge), Y)
      oeil.coupe()
      toile.commence()
      const mots = entree.slice(0, -1)
      // She takes her needles up again once she has said it, not before.
      if (mots.length) st.after(0.5, () => { recit.dis(mots, null, { 1: reprend }); st.after(duree(mots[0][1]) - 0.2, reprend) })
    }
    function panse(dt, input) {
      if (!toile.fini) { if (u > 0.6) { toile.invite(mots_.bande); toile.tourne(input, dt) } return }
      if (!toile.serre) { st.invite(st.touche(), mots_.noue); attendu += dt; if (input.pressed || attendu > 3) { toile.noue(); attendu = 0 } return }
      if ((attendu += dt) > 0.8 && !recit.parle) appelle()
    }
    // He gets up at the other end of the sand. Everybody was moved already.
    function appelle() {
      attendu = 0
      toile.cache()
      st.place(HE.x, HE.z, 0, Y)
      debout(true)
      joue([
        plan(entree.at(-1), { ...B.banc, plus: 2.0, start: () => {
          foule.murmure(0.15)
          st.after(1.0, () => { if (etape === 'film') { gens[R].pose_(null); marche(R, P(3.6, -3.4), 1.9) } })
          foule.regarde(P(3, -4))
        } }),
      ], face)
    }

    // ------------------------------------------------------------ The second round
    function face() {
      reprend()
      etape = 'face'
      u = 0
      arrive = part = false
      debout(false)
      oeil.coupe()
      foule.regarde(RY)
      foule.murmure(0.06)
      mets(R, P(2.7, -2.4), vers(P(2.7, -2.4), RY), null).mood('peur')
      marche(R, RY, 1.7, () => { mets(R, RY, PI, 'offre', { k: 0.35 }).pose.snap = false; gens[R].mood('peur'); arrive = true; u = 0; foule.bruit.retient?.() })
    }
    function devant(dt, input) {
      if (etape === 'face') {
        if (!arrive) return
        if (u > 0.35) st.invite(st.touche(), 'frapper')
        if (input.pressed && u > 0.35) { etape = 'poing'; u = 0; part = frappe_ = true; foule.penche(1) } else if (u > 9) apres()
        return
      }
      // It goes, and it stops by itself. He looks at the person behind it.
      const avance = 1 - (1 - clamp(u / 0.2)) ** 3
      if (part && u > 0.17) { part = false; st.bell(196); foule.bruit.retient?.(); gens[R].pose.k = 0.1 }
      coup = u < 1.7 ? avance : 1 - doux((u - 1.7) / 0.7)
      if (u > 1.7) foule.penche(0)
      if (u > 2.5) apres()
    }
    function apres() {
      run.faits = { ...run.faits, 'chunin.ryota': frappe_ ? 'poing' : 'mains' }
      coup = 0
      st.place(HE.x, HE.z, 0, Y)
      debout(true)
      joue([
        plan(eux[0], { ...B.ryota, plus: 0.5, start: () => { foule.penche(0); gens[R].pose_('offre', { k: 0.5 }) } }),
      ], defait)
    }
    // Nobody will fight: what was wound comes undone, and he watches it fall. His own
    // hands shake less with every turn. Then one of them is taken.
    let invite_ = null, main_ = 0
    function defait() {
      etape = 'defait'
      u = 0
      debout(false)
      oeil.coupe()
      toile.commence(true)
      mets(R, RY, PI, 'offre', { k: 0.5 }).mood('doute')
      recit.dis([frappe_ ? c.poing : c.mains, eux[1], eux[2]], null, { 1: () => st.tricote(false), 2: () => st.after(6, () => foule.bruit.soupir?.()) })
    }
    const MAIN = P(1.545, 1.2, 1.3)
    function deroule(dt, input) {
      if (etape === 'defait') {
        gens[R].pose.k = 0.06 + 0.44 * (toile.n / toile.DEMIS)
        if (!toile.fini) { if (u > 0.5) { toile.invite(mots_.defait); toile.tourne(input, dt) } return }
        etape = 'tend'
        u = 0
        main_ = 0
        return
      }
      if (!main_) {
        st.invite(st.touche(), mots_.tend)
        if ((input.pressed && u > 0.25) || u > 6) { main_ = 1; u = 0; toile.tend(MAIN); gens[R].pose_(null).mood('joie') }
        return
      }
      gens[R].pose.reach = [{ hand: 0, point: st.root.localToWorld(V(MAIN.x + 0.03, MAIN.y, MAIN.z - 0.06)), w: doux((u - 0.2) / 0.6), pole: [-0.5, -0.8, 0.2] }]
      if (main_ === 1 && toile.tendue >= 1) { main_ = 2; st.bell(330); st.after(0.12, () => st.bell(494)); foule.bruit.soupir?.() }
      if (u > 1.7) { gens[R].pose.reach = null; toile.cache(); traverse() }
    }
    // Ten metres of sand, and two hundred people. He does not dare to cross it by
    // himself: he walks when somebody walks with him.
    const AU_BORD = P(9.1, 4.9), suit = { v: 0, halte: 0 }
    let linges = false
    function traverse() {
      etape = 'traverse'
      u = 0
      suit.v = suit.halte = 0
      linges = false
      // Takeru calls him from the stands, and Rinô moves along, twice.
      const demi = { ...ri, x: mix(ri.x, bout.x, 0.5), z: mix(ri.z, bout.z, 0.5) }
      invite_ = () => {
        invite_ = null
        gens[T].gesture('appelle')
        gens[T].mood('joie')
        st.tricote(true)
        foule.murmure(0.2)
        recit.dis([dit[tk1]])
        st.after(2.2, () => glisse(Q, ri, demi))
        st.after(3.4, () => glisse(Q, demi, bout))
      }
      mets(R, RY, vers(RY, AU_BORD), null).mood('doute')
      st.place(HE.x + 0.5, HE.z, vers(HE, AU_BORD), Y)
      debout(true)
      foule.murmure(0)
    }
    function escorte(dt) {
      const h = st.hero(), a = gens[R], p = a.tenu, reste = Math.hypot(h.x - AU_BORD.x, h.z - AU_BORD.z), d = Math.hypot(h.x - p.x, h.z - p.z), devant = Math.hypot(p.x - AU_BORD.x, p.z - AU_BORD.z)
      // Beside them rather than behind: he keeps a metre between the two.
      const cible = reste < 1.6 || devant < 2.2 ? P(8.7, 4.2) : { x: h.x + 0.9 * Math.sin(vers(h, AU_BORD) + PI / 2), z: h.z + 0.9 * Math.cos(vers(h, AU_BORD) + PI / 2) }
      // Half way, white squares come out in the stands. He stops to look at them.
      if (linges && suit.halte < 2.6) suit.halte += dt
      const la = linges && suit.halte < 2.6, e = Math.hypot(cible.x - p.x, cible.z - p.z), veut = la || e < 0.25 || (d < 1.5 && u < 1.2) || d > 3.6 ? 0 : clamp(e * 1.6, 0.4, reste < 2.5 && devant > 4 ? 1.5 : 0.95)
      suit.v += (veut - suit.v) * (1 - Math.exp(-dt * 6))
      const pas = Math.min(e, suit.v * dt)
      if (pas > 1e-4) a.tenu = { ...p, x: p.x + ((cible.x - p.x) / e) * pas, z: p.z + ((cible.z - p.z) / e) * pas, yaw: doucement(p.yaw, e > 0.3 && !la ? vers(p, cible) : vers(p, tk), 1 - Math.exp(-dt * 6)), speed: suit.v }
      else a.tenu = { ...p, yaw: doucement(p.yaw, vers(p, tk), 1 - Math.exp(-dt * 3)), speed: 0 }
      foule.regarde(p)
      if (invite_ && !recit.parle) invite_()
      // One handkerchief, then all of them. Nobody claps for somebody who has not fought.
      if (!linges && devant < 5.4) { linges = true; foule.mouchoirs(7, 1); foule.bruit.soupir?.(); a.mood('joie'); st.bell(330); st.after(0.2, () => st.bell(392)) }
      texte = d > 3.2 && u > 2 ? c.buts.loin : ''
      // At the edge of the sand he waits until somebody has said that there is room.
      if ((reste < 2.4 && devant < 2.6 && !recit.parle && !invite_) || u > 45) assis_()
    }
    function assis_() {
      debout(true)
      st.place(LA.x, LA.z, vers(LA, tk), Y)
      joue([
        plan(null, { ...B.trois, seconds: 2.6, start: () => { assied(); gens[T].gesture('donne'); foule.mouchoirs(2.6, 0.8) } }),
      ], () => { assied(); regard() })
    }
    const glissades = new Map()
    const glisse = (id, a, b) => { if (etape === 'traverse') glissades.set(id, { a, b, t: 0 }) }
    function assied() {
      glissades.delete(Q)
      if (gens[R].attitude === 'siege') return
      mets(R, ri, ri.yaw, 'siege').mood('joie')
      gens[R].pose.carry = { object: douceur, where: 'hand', at: [0.01, -0.085, -0.045] }
      mets(Q, bout, bout.yaw, 'siege').mood('joie')
      mets(T, tk, tk.yaw, 'siege').mood('joie')
    }

    // ------------------------------------------------- The third round: one's own eyes
    // cap: where the head is turned, clockwise from north. auto: nobody touches it.
    const E = { ...LA, y: Y + 1.56 }, azimut = (q) => Math.atan2(q.x - E.x, -(q.z - E.z)), ecart = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b))
    const hauteur = (q) => Math.atan2(q.y - E.y, Math.hypot(q.x - E.x, q.z - E.z))
    const VUES = [
      { id: 'non', q: de(juge, 0, 0, 1.0) },
      { id: 'attendre', q: P(0.15, -13.2, 1.3) },
      { id: 'place', q: { ...VIDE, y: Y + 0.62 } },
    ]
    let zoom = 0, cap = azimut(VUES[0].q), site = 0, sans = 9, vitesse = 0, dits = 0, quoi = null, tourne_ = false, attendu = 0, cherche = 0
    function regard() {
      etape = 'regard'
      u = 0
      dits = 0
      sans = 9
      cap = azimut(VUES[0].q)
      st.place(LA.x, LA.z, -cap, Y)
      debout(false)
      oeil.coupe()
      foule.regarde(null)
      foule.murmure(0)
      gens[W].mood('doute')
      gens[M].mood('peine')
      cherche = 0
      invite_ = null
      recit.dis([appel[0]], () => st.after(0.7, () => recit.dis([appel[1]], () => {
        cherche = 1
        u = 0
        foule.murmure(0.12)
      }, { 0: () => { if (!o.but && o.etat !== 'salue') porte_.va(route) } })))
    }
    // The whole stadium looks for him with the player. One sandal: he is not coming.
    function trouve() {
      cherche = 2
      foule.murmure(0)
      foule.regarde({ x: VIDE.x, z: VIDE.z })
      foule.bruit.retient?.()
      st.bell(196)
      dits = 1
      recit.dis([appel[2], appel[3]], () => { dits = 3; u = 0 }, { 1: () => { dits = 2 } })
    }
    const guide = (q, mot, assez = 0.3) => { const e = ecart(azimut(q), cap); if (Math.abs(e) > assez) st.invite(e > 0 ? '▶' : '◀', mot) }
    // What the head turns to when the player leaves it alone.
    function curieux() {
      if (etape === 'voix') return !parle_ ? de(juge, 0, 0, 1) : u > 2.6 ? { ...is, y: Y + 1.4 } : null
      if (etape === 'descend') return { ...gens[I].tenu, y: Y + 1.35 }
      if (dits === 0) return cherche ? { ...VIDE, y: Y + 0.6 } : VUES[0].q
      if (dits === 1) return recit.parle && u < 8.2 ? de(to, 0, 0, 1.0) : { x: o.x, z: o.z, y: Y + 0.5 }
      if (o.but || dits === 2) return { x: o.x, z: o.z, y: Y + 0.5 }
      return VUES[2].q
    }
    function tete(dt, input) {
      const x = clamp(input.x || 0, -1, 1)
      if (Math.abs(x) > 0.12) { sans = 0; tourne_ = true } else sans += dt
      const but = sans > (cherche === 1 && etape === 'regard' ? 5.5 : etape === 'descend' ? 2.5 : tourne_ ? 5 : 0.4) ? curieux() : null, e = but ? ecart(azimut(but), cap) : 0
      const veut = but ? clamp(e * 2.4, -1.35, 1.35) : x * 2.1
      vitesse += (veut - vitesse) * (1 - Math.exp(-dt * (but ? 4 : 10)))
      cap += vitesse * dt
      // The eyes go down to a sandal, up to a face, by themselves.
      const pres = [...VUES.map((v) => v.q), de(to, 0, 0, 1.1), { ...(etape === 'descend' ? gens[I].tenu : is), y: Y + 1.35 }, { x: o.x, z: o.z, y: Y + 0.45 }].map((q) => [Math.abs(ecart(azimut(q), cap)), hauteur(q)]).filter(([a]) => a < 0.5)
      let p = 0, n = 0.06
      for (const [a, h] of pres) { const k = (1 - a / 0.5) ** 2; p += h * k; n += k }
      site += (p / n - site) * (1 - Math.exp(-dt * 3.5))
      // What one keeps looking at comes nearer.
      zoom += ((etape === 'regard' && dits && (but ? Math.abs(e) < 0.1 : vise()[0] < 0.2 && Math.abs(x) < 0.12) ? 1 : 0) - zoom) * (1 - Math.exp(-dt * 0.9))
      const d = 6, y = E.y + (st.calme ? 0 : 0.005 * sin(t * 1.6))
      return { from: { x: E.x, y, z: E.z }, to: { x: E.x + d * Math.sin(cap) * Math.cos(site), y: y + d * Math.sin(site), z: E.z - d * Math.cos(cap) * Math.cos(site) }, fov: 44 - 13 * zoom }
    }
    const vise = () => VUES.map((v) => [Math.abs(ecart(azimut(v.q), cap)), v.id]).sort((a, b) => a[0] - b[0])[0]
    function repond(input) {
      const [a, id] = vise()
      quoi = a < 0.36 ? id : null
      if (cherche === 1) { guide(VIDE, mots_.cherche); if (Math.abs(ecart(azimut(VIDE), cap)) < 0.3 || u > 12) trouve() }
      if (dits < 3) return
      // It is said when she has bowed: nobody talks over that.
      if (o.etat !== 'salue' && u < 4) return
      attendu += 1 / 60
      texte = c.aide
      if (!quoi) return
      st.invite(st.touche(), c.choix[quoi].replace(/^\[|\]$/g, ''))
      if (input.pressed || (u > 26 && quoi === 'place')) reponse(quoi)
    }
    let reste_ = null
    function reponse(id) {
      run.faits = { ...run.faits, 'isao.stade': id }
      arriveOie()
      debout(true)
      const mots = selon(c[id], sait), mot = c.choix[id], cadre = (l) => (l[0] === 'hero' ? { from: P(3.3, -4.0, 1.55), from2: P(3.2, -3.85, 1.55), to: P(2.2, -2.2, 1.45), fov: 34 } : l[0] === Q ? { ...B.rino, plus: 0.5 } : { ...B.pres, plus: 0.5 })
      const phrases = [...(mot.startsWith('[') ? [] : [['hero', mot]]), ...mots]
      st.place(LA.x, LA.z, id === 'non' ? -azimut(VUES[0].q) : -azimut(VUES[2].q), Y)
      // From behind her: a goose, a sandal, and two hundred people who keep quiet.
      const elle = plan(null, { from: de({ ...OIE }, -1.7, 0.55, 0.62), from2: de({ ...OIE }, -1.5, 0.5, 0.56), to: de({ ...OIE }, 0.6, 0, 0.42), fov: 36, seconds: 3.4 })
      // What Yorie says about the empty seat is heard with one's own eyes back on it.
      reste_ = id === 'place' && phrases.length > 1 && phrases.at(-1)[0] === W ? phrases.pop() : null
      joue([
        ...(id === 'place' ? [elle] : []),
        ...phrases.map((l) => plan(l, { ...cadre(l), start: () => l[0] === W && st.tricote(false) })),
        ...(id === 'place' ? [] : [elle]),
      ], voix)
    }
    const arriveOie = () => { if (o.but || o.etat !== 'salue') porte_.la(OIE, 'salue', 1.5) }

    // ------------------------------------------------------------ Somebody speaks
    function voix() {
      arriveOie()
      etape = 'voix'
      parle_ = false
      u = 0
      sans = 0
      tourne_ = false
      vitesse = 0
      debout(false)
      oeil.coupe()
      if (reste_) st.after(0.3, () => recit.dis([reste_]))
      st.after(0.7 + (reste_ ? duree(reste_[1]) + 0.5 : 0), () => {
        recit.dis([c.fin[0]])
        parle_ = true
        u = 1
        st.bell(131)
        gens[I].pose_(null).mood('calme')
        gens[I].tenu = { ...is, ...P(is.x - C.x - 0.25, is.z - C.z - 0.35), yaw: vers(is, LA), speed: 0 }
        foule.regarde(is)
        foule.bruit.retient?.()
        o.etat = 'guette'
        o.lent = 1
      })
    }
    let parle_ = false
    function derriere() {
      if (!parle_) return
      const a = Math.abs(ecart(azimut(is), cap))
      if (u > 1.2) { texte = c.buts.voix; guide(is, mots_.cherche, 0.3) }
      attendu = a < 0.3 ? attendu + 1 / 60 : 0
      if (u > 1.4 && attendu > 0.8) descend()
    }
    // He comes down on the sand, and the eyes go with him. Nobody stops him.
    const f = c.fin
    let descendu = false
    function descend() {
      etape = 'descend'
      u = 0
      sans = 0
      attendu = 0
      descendu = false
      texte = ''
      foule.murmure(0.1)
      st.tricote(false)
      marche(I, IS, 0.95, () => { descendu = true; mets(I, IS, yi.yaw, null).pose.snap = false; st.bell(147) })
      recit.dis([f[1], f[2]])
    }
    const venu = () => { if (gens[I].tenu.x !== IS.x || gens[I].tenu.speed) mets(I, IS, yi.yaw, null).pose.snap = false }
    function manches() {
      debout(true)
      st.place(LA.x, LA.z, vers(LA, P(0, 0)), Y)
      joue([
        plan(f[3], { ...B.isao, plus: 0.4, start: () => { venu(); gens[I].pose_('retrousse'); foule.regarde(IS); auPoteau() } }),
      ], () => {
        venu()
        auPoteau()
        etape = 'vers'
        u = 0
        gens[M].mood('doute')
        st.after(0.3, () => { if (etape === 'vers') recit.dis([c.manches]) })
      })
    }

    // The post has to go: three of them pull, and one of them is the player. From
    // there one sees Isao's back, and Takeru who gets up behind him.
    const OEIL_ = P(-0.68, -0.8, 1.52), BUT_ = P(5.4, 2.55, 1.3), TEMPS = 2.5, FOIS = 5
    const mains_ = [true, false].map((gauche) => { const m = main(vue, st.mat, { gauche, manche: 0x3b4f78, bord: 0xd9a441, bras: 0.8, bande: gauche ? 0xe9dcc0 : 0 }); m.pose('tate'); m.root.visible = false; return m })
    let bt = 0, sorti = 0, voulu = 0, fait_ = 0, effort = 0, mesure = -1, eu = false, dit_ = 0
    function prend() {
      etape = 'poteau'
      u = 0
      bt = -0.4
      sorti = voulu = fait_ = effort = 0
      mesure = -1
      eu = false
      dit_ = 0
      debout(false)
      st.place(OEIL_.x, OEIL_.z, vers(OEIL_, BUT_), Y)
      oeil.coupe()
      const { tas } = st.post.userData
      if (tas && tas.parent === st.post) lieu.attach(tas)
      foule.regarde(P(0, 0))
    }
    const seRassied = () => mets(T, tk, tk.yaw, 'siege').mood('peur')
    function ensemble(dt, input) {
      if (!dit_ && !recit.parle && u > 0.3) { dit_ = -1; recit.dis([c.poteau[0], c.poteau[1]], () => { dit_ = 1; bt = 0 }) }
      if (dit_ === 1) {
        dit_ = 2
        recit.dis([f[4], f[5], f[6], f[7]], () => { dit_ = 3 }, {
          0: () => { mets(T, { ...tk, ...de(tk, 0.3), y: tk.y }, tk.yaw, null).mood('peur'); gens[T].gesture('montre') },
          // He does not even turn round.
          1: () => st.after(1.15, seRassied),
        })
      }
      if (dit_ < 1) return
      // One, two: the bell. Three: everybody at once.
      bt += dt
      const q = bt % TEMPS, n = q < 0.55 ? 0 : q < 1.1 ? 1 : 2, la = n === 2 && q < 2.15, tire = la && (input.held || input.pressed)
      if (n !== mesure) { mesure = n; if (n < 2) { st.bell([165, 196][n]); eu = false } else st.bell(262) }
      const reste = fait_ < FOIS
      if (reste) { texte = c.buts.tire; st.invite(st.touche(), mots_.tire, la) }
      effort += ((la && reste ? (tire ? 1 : 0.45) : 0) - effort) * (1 - Math.exp(-dt * 9))
      if (reste && la && !eu && (tire || (q > 2.05 && bt > TEMPS * (fait_ + 3)))) {
        eu = true
        fait_++
        voulu = fait_ / FOIS
        st.bell(98 + 12 * fait_)
        st.poussiere.spray({ x: C.x, y: Y + 0.08, z: C.z }, { count: 12, color: 0xd8c08c, speed: 1.1, up: 1.3, size: 0.05, life: 0.6, fall: 4 })
        if (fait_ === FOIS) { st.frappe(0); foule.bruit.retient?.() }
      }
      sorti += (voulu - sorti) * (1 - Math.exp(-dt * 5))
      if (fait_ === FOIS && !recit.parle && dit_ === 3 && voulu - sorti < 0.02) sortie()
    }
    function empoigne(dt, view) {
      tiens(view, 44)
      const h = 0.62 * sorti, vib = st.calme ? 0 : 0.012 * effort
      st.post.position.set(vib * sin(t * 37), h, vib * sin(t * 29))
      st.post.rotation.set(0.02 * sin(bt * 5) * effort, 0, 0.02 * sin(bt * 4) * effort)
      const vers_ = vers(OEIL_, P(0, 0))
      mains_.forEach((m, i) => {
        const k = i ? 1 : -1, w = vers_ + k * 0.62, o = V(C.x + 0.187 * sin(w), Y + (i ? 1.2 : 1.38) + h * 0.26 + 0.06 * effort, C.z + 0.187 * Math.cos(w)), e = V()
        m.root.visible = true
        vue.worldToLocal(st.root.localToWorld(o))
        // Upright along the trunk, palms against it: that is how one lifts.
        e.set(o.x + 0.16 * k, o.y - 0.5, o.z + 0.2)
        sens.subVectors(o, e).normalize()
        m.root.quaternion.setFromUnitVectors(avant, sens).multiply(quat.setFromAxisAngle(V(0, 0, 1), -k * 0.45))
        m.root.position.copy(o).addScaledVector(sens, 0.03)
        m.update(dt, t)
      })
      for (const [i, id] of [moi, autre].entries()) gens[id].pose.reach = [0, 1].map((n) => ({ hand: n, point: st.root.localToWorld(V(C.x + 0.13 * sin(i + 1.6 * n), Y + (i ? 0.92 : 1.12) + 0.14 * n + h * 0.8, C.z + 0.13 * Math.cos(i + 1.6 * n))) }))
    }
    function sortie() {
      for (const m of mains_) m.root.visible = false
      for (const id of [moi, autre]) gens[id].pose.reach = null
      debout(true)
      st.place(P(-1.7, 1.5).x, P(-1.7, 1.5).z, vers(P(-1.7, 1.5), P(1.6, -0.6)), Y)
      seRassied()
      joue([
        plan(f[8], { ...B.pres, plus: 0.4, start: () => { gens[W].mood('ruse'); st.tricote(true); venu() } }),
        plan(null, { from: P(-4.6, 5.6, 2.3), from2: P(-4.2, 5.0, 2.1), to: P(1.6, -0.6, 0.9), fov: 42, seconds: 4.2, start: () => {
          venu()
          gens[I].pose_(null)
          emporte()
          st.after(0.5, () => st.frappe(0)); st.after(1.2, () => st.frappe(1)); st.after(1.9, () => { st.frappe(0); st.frappe(1) })
          foule.regarde(P(2.6, -0.6))
          st.after(3.2, () => voile.vers(1, 1.1))
        } }),
      ], () => { etape = 'sort'; u = 0; voile.vers(1, 2.5) })
    }

    // -------------------------------------------------- Two Kentas and one post
    // D: which way they go. One is a head taller: the post goes uphill.
    const D = V(-0.93, 0, 0.36).normalize(), droite = V(-D.z, 0, D.x), haut = [moi, autre].map((id) => (id === K ? 1.5 : 1.29)), axe = V(), pose_ = new Quaternion(), prises = [V(), V()]
    let porte = -1
    function auPoteau() {
      if (porte >= 0) return
      const a = P(0.1, 0.52), b = P(-0.5, 0.3)
      mets(moi, a, vers(a, P(0, 0)), 'tient').mood('calme')
      mets(autre, b, vers(b, P(0, 0)), 'tient').mood('joie')
    }
    function emporte() {
      porte = 0
      const { tas } = st.post.userData
      if (tas && tas.parent === st.post) lieu.attach(tas)
      for (const id of [moi, autre]) mets(id, P(0, 0), Math.atan2(-D.x, -D.z), null)
    }
    function portent(dt) {
      if (porte < 0) return
      porte += dt
      const a = 0.75 * porte
      ;[moi, autre].forEach((id, i) => {
        const s = a + (i ? -0.78 : 0.78), p = { x: D.x * s - droite.x * 0.17, z: D.z * s - droite.z * 0.17 }
        gens[id].tenu = { ...P(p.x, p.z), yaw: Math.atan2(-D.x, -D.z), speed: 0.75 }
        prises[i].set(C.x + D.x * (s + 0.24) + droite.x * 0.02, Y + haut[i] + 0.07, C.z + D.z * (s + 0.24) + droite.z * 0.02)
        gens[id].pose.reach = [{ hand: 1, point: st.root.localToWorld(prises[i]) }]
      })
      // The foot of the post behind, its head in front.
      const pente = (haut[0] - haut[1]) / 1.56
      axe.set(D.x, pente, D.z).normalize()
      st.post.quaternion.copy(pose_.setFromUnitVectors(V(0, 1, 0), axe))
      st.post.position.set(D.x * a, (haut[0] + haut[1]) / 2 + 0.12, D.z * a).addScaledVector(axe, -1.07)
    }

    st.lampes = () => lum.liste?.() ?? []
    st.etat = () => ({ etape, u: +u.toFixed(1), cap: +(cap * 57.3).toFixed(0), quoi, dits, oie: o.etat + (o.but ? '>' : ''), frappe: frappe_ })
    st.aide = () => {
      if (film) return {}
      if (etape === 'bande' || etape === 'defait') return toile.fini ? { act: etape === 'bande' && u % 0.8 < 0.05 } : { x: u % 0.42 < 0.3 ? toile.cote : 0 }
      if (etape === 'tend') return { act: !main_ && u > 0.8 }
      if (etape === 'descend') return { x: clamp(ecart(azimut(gens[I].tenu), cap) * 3, -1, 1) }
      if (etape === 'vers') return { go: P(-0.68, -0.8), stop: 0.5, act: Math.hypot(st.hero().x - C.x, st.hero().z - C.z) < 1.4 && u % 0.5 < 0.05 }
      if (etape === 'poteau') return dit_ > 0 && mesure === 2 && fait_ < FOIS ? { act: true, hold: true } : dit_ > 0 && fait_ < FOIS ? { x: 0.01 } : {}
      if (etape === 'face') return { act: arrive && u > 0.9 }
      if (etape === 'traverse') { const h = st.hero(), p = gens[R].tenu; return Math.hypot(h.x - p.x, h.z - p.z) > 2.4 ? { go: p, stop: 1.4, sprint: false } : { go: AU_BORD, stop: 0.6, sprint: false } }
      if (etape === 'regard') {
        const cible = VUES.find((v) => v.id === (run.veut ?? 'place')), e = ecart(azimut(cible.q), cap)
        if (cherche === 1) return { x: clamp(ecart(azimut(VIDE), cap) * 3, -1, 1) }
        if (dits < 3) return {}
        return Math.abs(e) > 0.12 ? { x: clamp(e * 3, -1, 1) } : { act: true }
      }
      if (etape === 'voix') return parle_ && u > 1.5 ? { x: clamp(ecart(azimut(is), cap) * 3, -1, 1) } : {}
      return {}
    }
    return {
      update(dt, time, input) {
        film = st.update(dt, time, input)
        t += dt
        u += dt
        recit.update(dt)
        porte_.update(dt, t)
        portent(dt)
        for (const [id, g] of glissades) { g.t += dt; const k = doux(g.t / 0.55); gens[id].tenu = { ...gens[id].tenu, x: mix(g.a.x, g.b.x, k), z: mix(g.a.z, g.b.z, k), yaw: g.b.yaw ?? g.a.yaw, speed: 0 }; if (g.t > 0.6) glissades.delete(id) }
        if (etape === 'noir') {
          if ((prets() && u > 0.2) || u > 8) ouverture()
          voile.suit(B.yorie.from)
          return { hold: true, view: { from: B.yorie.from, to: B.yorie.to, fov: 28 }, text: '', goal: '' }
        }
        if (fini) return { done: true }
        if (film) {
          poing.root.visible = false
          voile.suit(film.view.from)
          der = film.view
          return st.cine(film)
        }
        if (etape === 'traverse') {
          poing.root.visible = false
          escorte(dt)
          if (etape === 'traverse') return { hold: false, target: { name: 'Sa place', x: AU_BORD.x, z: AU_BORD.z }, text: texte, goal: c.buts.marche }
        }
        if (etape === 'vers') {
          const h = st.hero(), d = Math.hypot(h.x - C.x, h.z - C.z)
          voile.suit(st.game.camera?.position ?? h)
          if (d < 1.7) st.invite(st.touche(), mots_.prend)
          if ((d < 1.7 && input.pressed) || u > 22) prend()
          else return { hold: false, target: { x: C.x, y: Y + 1.3, z: C.z }, text: '', goal: c.buts.poteau }
        }
        if (etape === 'film' && der) return { hold: true, view: der, text: '', goal: '' }
        texte = ''
        let view = der
        if (etape === 'bande') {
          const y = Y + 1.56 + (st.calme ? 0 : 0.004 * sin(t * 1.6))
          view = oeil.vers(dt, { x: PRET.x, y, z: PRET.z }, { x: juge.x, y: juge.y + 0.72, z: juge.z - 0.62 }, 40, 6)
          tiens(view, 44)
          toile.mains(dt, t)
          panse(dt, input)
          if (etape === 'film') return { hold: true, view, text: '', goal: '' }
        }
        if (etape === 'defait' || etape === 'tend') {
          const n = leNez(), bas = etape === 'tend' ? 0.33 : 0.13
          view = oeil.vers(dt, { x: HE.x, y: Y + 1.56, z: HE.z }, { x: n.x, y: n.y - bas, z: n.z }, etape === 'tend' ? 54 : 42, 4)
          tiens(view, 44)
          deroule(dt, input)
          toile.mains(dt, t)
          if (etape === 'traverse') return { hold: false, text: '', goal: c.buts.marche }
        }
        if (etape === 'poteau') {
          view = oeil.vers(dt, { x: OEIL_.x, y: OEIL_.y + 0.05 * effort, z: OEIL_.z }, { x: BUT_.x, y: BUT_.y, z: BUT_.z }, 42, 7)
          empoigne(dt, view)
          ensemble(dt, input)
          if (etape === 'film') return { hold: true, view, text: '', goal: '' }
        }
        if (etape === 'face' || etape === 'poing') {
          devant(dt, input)
          if (etape === 'face' || etape === 'poing') {
            const n = leNez(), y = Y + 1.56 + (st.calme ? 0 : 0.004 * sin(t * 1.7))
            view = oeil.vers(dt, { x: HE.x, y, z: HE.z - 0.05 * coup }, { x: n.x, y: n.y - 0.02, z: n.z }, 42, 7)
            bras(dt, view)
          }
        } else if (etape === 'regard' || etape === 'voix' || etape === 'descend') {
          view = tete(dt, input)
          if (etape === 'regard') repond(input)
          else if (etape === 'voix') derriere()
          else { guide(gens[I].tenu, mots_.suis, 0.35); if ((descendu && !recit.parle) || u > 24) manches() }
        }
        if (etape === 'sort' && u > 0.6) fini = true
        if (view) voile.suit(view.from)
        der = view
        const but = { bande: c.buts.bande, defait: c.buts.defait, tend: c.buts.defait, descend: c.buts.suis, poteau: c.buts.poteau, voix: '', sort: '', regard: dits >= 3 ? c.buts.choix : cherche === 1 ? c.buts.cherche : c.buts.regard }[etape] ?? c.buts.face
        return { hold: true, view, text: texte, goal: but }
      },
      clear() {
        for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.dos = null; a.pose.reach = null }
        for (const x of [laine, seule, douceur]) { x.removeFromParent(); x.traverse((m) => m.geometry?.dispose()) }
        porte_.clear()
        poing.dispose()
        for (const m of mains_) m.dispose()
        st.clear()
      },
    }
  },
}
