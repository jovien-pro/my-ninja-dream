import './ici.js'
import { Batch, WOOD, PI, clamp, group } from '../../../geo.js'
import { hazardView } from '../../combat/hazardView.js'
import { duelEnVue } from '../outils/ecran.js'
import { de } from '../outils/scene.js'
import { billet } from '../modeles/billet.js'
import { lampions } from '../modeles/lampions.js'
import { cris, foes } from '../textes/hokage.js'
import { monte, C, Y, P, PLACES, CHAINE } from './salle.js'
import { regle, buts, BORD, COIN } from './regles.js'
import { service, boisson, hissage } from './service.js'

// « Dix thés. » Five captains cannot agree on who counts most. Each of them asks to
// be met at home: one pulls a chain, the room becomes his city, and he is beaten in
// the one way that means something to him. A cup beside each stool gets cold while
// the fight lasts, a lantern lights up for each thing he has asked for.
const c = cris.thes, { sin, cos, min, hypot, floor } = Math
const ORDRE = [['gonza', 'gonza', 'suna'], ['hachiro', 'hachiro', 'iwa'], ['kinji', 'kumo.kinji', 'kumo'], ['gennai', 'kiri.gennai', 'kiri'], ['daigen', 'ame.daigen', 'ame']]
const id = Object.fromEntries(ORDRE.map(([n, i]) => [n, i])), YO = 'yorie', BETE = 'examens.caporal'
const FROID = 75, NOTES = [392, 440, 494, 587, 659]
const LUI = { ...P(0, -2.6), yaw: PI }, MOI = { ...P(0, 2.2), yaw: 0 }, CHAISE = P(0, -0.7)
// The first name each of them has folded in four.
const NOMS = { gonza: 'Sumire', hachiro: 'Juzo', kinji: 'Ren', gennai: 'Tami', daigen: '' }
const un = (l, n) => l[n % l.length]

export default {
  id: 'thes',
  name: 'Dix thés',
  goal: c.but,
  start(ctx) {
    const debut = min(5, ctx.run?.cercle || 0), st = monte(ctx, 'thes', { ville: debut ? ORDRE[debut - 1][2] : null }), { run, gens, mets, plan, recit, voile, salle, tables, tire, air } = st
    let n = debut, etape = 'noir', u = 0, t = 0, film = null, der = null, but = '', effort = 0, resultat = null, r = null, feux = null, silence = 0, dits = {}, fini = false, essais = 0, attente = 0, secousse = 0, vol = [], boire = null, frappe = false
    const vue = hazardView({ scene: st.root, floor: () => Y })
    st.add({ clear: () => { try { vue.dispose() } catch (error) { console.error('Dix thés, marques au sol', error) } } })
    const papier = st.add(billet(st.vue, st.mat)), gorgee = boisson(st), palan = hissage(st)
    st.add({ clear() { gorgee.clear(); palan.clear() } })
    run.froids ??= 0
    const nom = () => ORDRE[n]?.[0], lui = () => id[nom()], T = () => c[nom()]
    for (const [k, i] of [...ORDRE.map(([k, i]) => [k, i]), ['yorie', YO]]) st.assieds(k, i).mood(k === 'yorie' ? 'épuisé' : 'calme')
    for (let i = 0; i < n; i++) tables[ORDRE[i][0]].vapeur = 0
    salle.prepare(ORDRE[n]?.[2] ?? 'konoha')

    const joue = (plans, fin) => { etape = 'film'; u = 0; recit.tais(); st.masque(true); return st.film(plans, () => { st.masque(false); fin?.() }) }
    // Somebody on a stool, seen from close; somebody standing; the one who plays.
    const assis = (qui, s = 1, plus) => { const q = PLACES[qui], h = qui === 'yorie' ? -0.17 : 0; return { from: de(q, 1.75, 0.42 * s, 1.22 + h), from2: de(q, 1.55, 0.36 * s, 1.2 + h), to: de(q, 0, 0, 1.13 + h), fov: 36, ...plus } }
    const debout = (q, s = 1, plus) => ({ from: de(q, 1.9, 0.5 * s, 1.5), from2: de(q, 1.62, 0.42 * s, 1.5), to: de(q, 0, 0, 1.5), fov: 34, ...plus })
    const moi = (plus) => ({ from: de(MOI, 1.9, -0.5, 1.4), from2: de(MOI, 1.7, -0.42, 1.4), to: de(MOI, 0, 0, 1.34), fov: 36, ...plus })
    const cadre = (l, k) => {
      if (l[0] === 'hero') return moi({ start: () => { st.masque(false) } })
      if (l[0] === YO) return assis('yorie', k % 2 ? 1 : -1)
      const [q] = ORDRE.find(([, i]) => i === l[0]) ?? []
      return assis(q, k % 2 ? 1 : -1)
    }

    // ------------------------------------------------------------------ The opening
    function ouverture() {
      voile.vers(0, 1.1)
      st.place(MOI.x, MOI.z, 0, Y)
      joue([
        plan(null, { from: P(-4.4, 6.0, 3.9), from2: P(-2.6, 5.6, 2.9), to: P(0.4, -2.4, 0.5), fov: 58, seconds: 4.2, start: () => { st.masque(false); st.bell(98) } }),
        plan(c.ouvre[0], assis('yorie', 1)),
      ], sert)
    }
    // The pot goes around the table before anybody goes anywhere.
    let the = null
    function sert() {
      etape = 'sert'
      u = 0
      but = ''
      st.masque(true)
      the = service(st, { ids: id, textes: c, fin: () => { the = null; suite() } })
      st.add({ clear: the.clear })
    }
    function suite() {
      joue([
        ...c.ouvre.slice(1).map((l, k) => plan(l, k === 2 ? { from: P(1.5, 3.6, 1.2), from2: P(1.1, 4.0, 1.5), to: { ...CHAINE, y: Y + 1.5 }, to2: { ...CHAINE, y: Y + 4.4 }, fov: 46, plus: 1 } : cadre(l, k))),
      ], chaine)
    }
    // -------------------------------------------------------------------- The chain
    function chaine() {
      etape = 'chaine'
      u = effort = 0
      but = c.but
      if (n && c.suite[nom()]) recit.dis(c.suite[nom()])
    }
    function change() {
      tire.lache()
      const [, qui, ville] = ORDRE[n]
      let k = 0
      const claque = (f) => { if (k++ % 2 === 0) st.bell(120 + 70 * f) }
      st.ville(ville, { bruit: claque })
      st.bell(65)
      st.place(MOI.x, MOI.z, 0, Y)
      joue([plan(null, { from: P(2.4, 5.6, 2.6), from2: P(-1.9, 5.0, 1.9), to: P(-1.4, -6, 1.1), to2: P(0.6, -6, 1.9), fov: 64, seconds: 4, start: () => { st.masque(false); leve(qui) } })], chez)
      if (ORDRE[n + 1]) st.after(2.6, () => salle.prepare(ORDRE[n + 1][2]))
      else st.after(2.6, () => salle.prepare('konoha'))
    }
    const leve = (qui) => { const q = PLACES[nom()]; mets(qui, P((q.x - C.x) * 0.9, (q.z - C.z) * 0.9), q.yaw); gens[qui].pose.snap = false; st.marche(qui, { x: LUI.x, z: LUI.z, yaw: PI }, 2.3) }
    const enPlace = () => { mets(lui(), LUI, PI).mood('calme'); if (nom() === 'daigen') { st.chaise.visible = true; st.chaise.position.set(CHAISE.x - C.x, 0, CHAISE.z - C.z); st.chaise.rotation.y = 0 } }
    const large = { from: P(2.3, 4.7, 1.6), from2: P(1.9, 4.2, 1.6), to: P(-0.5, -2.6, 1.4), fov: 50 }
    // The two of them from the side, with the city between them.
    const deux = { from: P(-4.9, -0.5, 1.5), from2: P(-4.5, -0.3, 1.45), to: P(0, -0.2, 1.2), fov: 42 }
    function chez() {
      enPlace()
      const l = T().chez
      if (nom() === 'hachiro') bete({ x: C.x + BORD * sin(COIN), z: C.z - BORD * cos(COIN), yaw: PI / 2 + 0.3, speed: 0 })
      joue([plan(l[0], { ...large, plus: 0.8, start: () => st.masque(false) })], () => (nom() === 'daigen' ? tente() : approche(l.slice(1))))
    }
    // The rest is said while the two of them turn around the floor. Whoever plays
    // chooses the moment.
    let cercle = null
    function approche(l) {
      const chevre = nom() === 'hachiro' ? l.pop() : null
      etape = 'approche'
      u = 0
      but = T().titre
      cercle = { a: PI, x: LUI.x, z: LUI.z, t: 0, chevre }
      st.masque(false)
      st.place(P(0, 4.3).x, P(0, 4.3).z, 0, Y)
      gens[lui()].pose_(null)
      recit.dis(l)
    }
    function tourne(dt) {
      const a = gens[lui()], h = st.hero(), dx = h.x - C.x, dz = h.z - C.z, q = cercle, v = hypot(dx, dz) < 0.7 ? q.a : Math.atan2(-dx, -dz), e = Math.atan2(sin(v - q.a), Math.cos(v - q.a)), pas = clamp(e, -0.62 * dt, 0.62 * dt)
      q.a += pas
      const x = C.x + 2.7 * sin(q.a), z = C.z + 2.7 * Math.cos(q.a), vit = hypot(x - q.x, z - q.z) / Math.max(dt, 0.001)
      q.x += (x - q.x) * min(1, dt * 6)
      q.z += (z - q.z) * min(1, dt * 6)
      a.tenu = { x: q.x, y: Y, z: q.z, yaw: Math.atan2(q.x - h.x, q.z - h.z), speed: min(1.8, vit) }
      return hypot(h.x - q.x, h.z - q.z)
    }
    function engage() {
      const { chevre } = cercle
      recit.tais()
      st.bell(262)
      if (chevre) return joue([plan(chevre, { from: P(2.6, 1.3, 1.0), from2: P(2.9, 1.1, 0.95), to: P(5.7, -0.6, 0.95), fov: 40, plus: 0.4 })], () => duel(true))
      duel(true)
    }

    // ---------------------------------------------------------------------- The duel
    const bete = (q) => {
      if (!gens[BETE]) st.acteur(BETE, { x: q.x, y: Y, z: q.z, yaw: q.yaw })
      gens[BETE] ??= st.acteurs.find?.((a) => a.id === BETE)
      const a = gens[BETE]
      if (!a) return
      a.libre = false
      a.tenu = { x: q.x, y: Y, z: q.z, yaw: q.yaw, speed: q.speed }
    }
    const monde = (q) => { const o = ctx.game?.env?.leaf ? null : ctx.game?.env?.origin; return q && { x: q.x + (o?.x || 0), z: q.z + (o?.z || 0) } }
    function duel(la = false) {
      const k = nom(), deuxieme = k === 'gennai' && run.bain, cle = 'examens.' + k + (deuxieme ? '2' : ''), but_ = buts[k]
      etape = 'duel'
      u = 0
      resultat = null
      silence = 3
      dits = {}
      r = null
      feux?.clear()
      feux = but_.total ? st.add(lampions(st.lieu, st.mat, but_.total)) : null
      st.masque(false)
      // From where they stand, if they have come that far by themselves.
      if (!la) { st.place(MOI.x, MOI.z, 0, Y); mets(lui(), LUI, PI) }
      if (k === 'gennai') air.brume(deuxieme ? 0.75 : 0.4)
      if (!ctx.fight) { resultat = { won: true, d: {} }; return }
      duelEnVue(true)
      // Each defeat makes the next try a little kinder.
      const f = foes[cle], doux = 0.8 ** essais
      ctx.fight([{ id: cle, ...f, fury: f.fury * doux, bulk: f.bulk > 4 ? f.bulk : f.bulk * doux }], (won, d = {}) => { duelEnVue(false); resultat = { won, d } }, {
        hp: 100, terms: { ring: { x: C.x, z: C.z, radius: but_.rayon, out: but_.out }, title: deuxieme ? c.gennai.titre2 : T().titre, verdict: (tally) => r?.verdict(tally) },
      })
    }
    const dis = (text, pause = 3.2, force = false) => { if (!text || (silence > 0 && !force)) return false; st.say(lui(), text, { urgent: force }); silence = pause; return true }
    const rang = (cle) => (dits[cle] = (dits[cle] ?? -1) + 1)
    function nouvelle(quoi, d = {}) {
      const l = T(), g = quoi === 'annonce' && (l.annonce?.[d.genre] ?? (d.genre?.startsWith?.('art') ? l.annonce?.art : null))
      if (quoi === 'annonce') {
        if (nom() === 'daigen') { dis(un(l.excuses, rang('excuses')), 3.4); return }
        if (g && dis(un(g, rang('annonce' + d.genre)), 1.7)) { const q = monde(ctx.game.duel.fighters[0].pos); st.anneaux.ring({ x: q.x, y: Y + 0.06, z: q.z }, 1.7, 0xffc268, 0.45); st.bell(330) }
      }
      if (quoi === 'compte' || quoi === 'planche') {
        feux?.feux(d.n)
        const q = feux && feux.ou(d.n - 1)
        if (q) st.poussiere.spray({ x: C.x + q.x, y: Y + q.y, z: C.z + q.z }, { count: 26, color: 0xffd58c, speed: 2.4, up: 1.6, size: 0.06, life: 0.9, fall: 3 })
        st.bell(NOTES[min(4, d.n - 1)])
        dis((quoi === 'planche' ? l.planche : l.compte)?.[d.n - 1], 3, true)
        for (const [k, i] of ORDRE) if (k !== nom()) gens[i].mood(d.n % 2 ? 'joie' : 'doute')
      }
      if (quoi === 'planche') casse(d)
      if (quoi === 'gratte') { dis(un(l.gratte, rang('gratte')), 2.6); st.bell(147); for (const s of [0, 0.35, 0.7]) st.after(s, () => st.poussiere.spray({ x: d.x + sin(d.yaw) * 0.3, y: Y + 0.05, z: d.z + cos(d.yaw) * 0.3 }, { count: 10, color: 0xb9a68a, speed: 2.4, up: 1.4, size: 0.09, life: 0.6, fall: 6 })) }
      if (quoi === 'charge') st.bell(98)
      if (quoi === 'corne') { dis(un(l.corne, rang('corne')), 2.4, true); st.bell(196); st.anneaux.ring({ x: d.x, y: Y + 0.06, z: d.z }, 2.6, 0xe6d3ae, 0.5) }
      if (quoi === 'touche' && l.touche) { dis(un(l.touche, rang('touche')), 3); secousse = 1 }
      if (quoi === 'gronde' && l.gronde) { if (!rang('gronde')) dis(l.gronde[0], 2.6, true); st.bell(73) }
      if (quoi === 'foudre') {
        air.foudre(d.x - C.x, d.z - C.z)
        secousse = 0.7
        st.bell(d.touche ? 1175 : 131)
        st.anneaux.ring({ x: d.x, y: Y + 0.06, z: d.z }, 2.4, 0xcfd4ff, 0.4)
        st.poussiere.spray({ x: d.x, y: Y + 0.1, z: d.z }, { count: 30, color: 0xfff1b0, speed: 6, up: 3.4, size: 0.05, life: 0.5, fall: 9 })
        if (d.touche) dis(un(l.foudre, rang('foudre')), 2.6, true)
      }
    }
    // A plank comes off in his hand, and goes where planks go.
    function casse({ x, z, yaw }) {
      const b = new Batch(), g = group(st.root, x, Y + 0.5, z)
      b.box(0, 0, 0, 0.24, 0.05, 1.5, 0x7d6a55, 0.008, WOOD)
      b.box(0, 0.03, 0.6, 0.05, 0.02, 0.05, 0x4c4038, 0.004, WOOD)
      b.mesh(g, st.mat)
      g.rotation.y = yaw
      vol.push({ g, t: 0, vx: sin(yaw) * 3.4, vz: cos(yaw) * 3.4, vy: 4.2 })
      st.poussiere.spray({ x, y: Y + 0.2, z }, { count: 22, color: 0x9d876c, speed: 3.4, up: 2.6, size: 0.08, life: 0.8, fall: 8 })
    }
    function pendant(dt) {
      silence -= dt
      const d = ctx.game?.duel, sim = ctx.game?.sim, k = nom()
      if (!r && d?.active && d.fighters?.length && !resultat) {
        r = regle(k, { duel: d, centre: C, hasard: Math.random, dit: nouvelle, lui: () => monde(d.fighters?.[0]?.standing ? d.fighters[0].pos : null),
          hero: () => { const h = st.hero(); return { x: h.x, y: h.y, z: h.z, floor: sim?.grounded === false ? Y : h.y, evading: !!sim?.evading } } })
      }
      r?.update(dt)
      if (r?.bete) bete({ x: r.bete.x, z: r.bete.z, yaw: r.bete.yaw, speed: r.bete.etat === 'charge' ? 7 : 0 })
      if (r && !resultat) vue.update(dt, r.champ.list, Y)
      const s = d?.tally?.time ?? u
      tables[k].vapeur = clamp(1 - s / FROID)
      if (k === 'gennai' && run.bain && u > 5 && silence < -4 && rang('brume') < 9) dis(un(c.gennai.brume, dits.brume))
      if (k === 'kinji' && r && silence < -5 && d.tally?.launched > (dits.vu || 0)) { dits.vu = d.tally.launched; dis(un(c.kinji.leve, rang('leve'))) }
    }

    // ---------------------------------------------------------------- What it comes to
    function verdict() {
      const k = nom(), { won, d } = resultat, s = d.time ?? ctx.game?.duel?.tally?.time ?? u
      vue.clear()
      r = null
      if (d.refused) return duel()
      if (gens[lui()]) gens[lui()].tenu = null
      if (!won) {
        essais++
        run.failures = (run.failures || 0) + 1
        enPlace()
        if (essais >= 3) return joue(T().cede.map((l) => plan(l, debout(LUI))), rend)
        return joue(T().perd.map((l) => plan(l, debout(LUI, -1, { plus: 0.5 }))), duel)
      }
      if (k === 'gennai' && !run.bain) {
        run.bain = 1
        run.tiede = s
        enPlace()
        const e = c.gennai.eau, bord = { ...P(0, -5.9), yaw: PI }
        st.poussiere.spray({ x: bord.x, y: Y, z: bord.z - 1 }, { count: 60, color: 0xd9ece8, speed: 3.6, up: 6.5, size: 0.09, life: 1.1, fall: 11 })
        st.bell(82)
        mets(lui(), bord, PI, 'accroupi')
        return joue([plan(e[0], { ...debout(bord, 1), from: de(bord, 2.3, 0.6, 1.0), from2: de(bord, 2.0, 0.5, 1.1), to: de(bord, 0, 0, 0.95), plus: 0.4 }), plan(e[1], moi({ start: () => st.masque(false) })), plan(e[2], debout(bord, -1, { start: () => { gens[lui()].pose.snap = false; gens[lui()].pose_(null).mood('colère') } }))], duel)
      }
      run.chrono = s + (k === 'gennai' ? run.tiede || 0 : 0)
      if (k === 'daigen' && frappe) { enPlace(); return joue(c.daigen.apres.map((l) => plan(l, debout(LUI))), rend) }
      rend()
    }
    // He gives the name he came with, then he drinks.
    function rend() {
      const k = nom(), l = T().rend, froid = (run.chrono || 0) > FROID, dernier = froid ? T().froid : T().chaud
      st.masque(false)
      feux?.clear()
      feux = null
      st.place(MOI.x, MOI.z, 0, Y)
      enPlace()
      if (gens[BETE]) bete({ x: PLACES.hachiro.x + 0.9, z: PLACES.hachiro.z + 1, yaw: PLACES.hachiro.yaw, speed: 0 })
      const assisLui = k === 'daigen'
      joue([
        ...l.map((x, i) => plan(x, x[0] === 'hero' ? moi({ start: () => { if (!assisLui) st.masque(false) } }) : { ...(i === 1 && !assisLui ? deux : debout(LUI, i % 2 ? 1 : -1)), plus: i === l.length - 1 ? 1 : 0.45, start: () => { if (i === 1 && !assisLui) st.masque(false); if (i === l.length - 1) { gens[lui()].gesture('donne'); st.bell(494) } } })),
      ], () => { etape = 'tend'; u = 0; but = ''; pris = 0; st.masque(true); gens[lui()].pose_('offre'); recu = () => joue([
        plan(dernier, { ...assis(k, 1), plus: 0.7, start: () => { papier.cache(); papier.root.visible = false; st.chaise.visible = false; st.assieds(k, lui()); trinque(k) } }),
      ], () => {
        if (froid) run.froids++
        delete run.chrono
        delete run.bain
        delete run.tiede
        tables[k].vapeur = 0
        run.cercle = ++n
        essais = 0
        frappe = false
        n >= 5 ? fin() : chaine()
      }) })
    }
    let recu = null, pris = 0
    // One hand, one cup.
    function trinque(k, duree = 2.2) {
      const a = gens[id[k]], tasse = tables[k].chaud
      a.pose_('boit', { k: 0 })
      a.pose.carry = { object: tasse, where: 'hand', at: [0, -0.075, -0.03] }
      ;(boire ??= []).push({ a, k, t: 0, duree, tasse })
    }
    const pose_ = (b) => { b.a.pose.carry = null; tables[b.k].root.add(b.tasse); b.tasse.position.set(0.09, 0.44, -0.02); b.tasse.rotation.set(0, 0, 0); b.a.pose_('siege') }

    // ------------------------------------------------------------- The one who will not
    function tente() {
      etape = 'attend'
      u = attente = 0
      but = c.daigen.titre
      st.masque(false)
      st.place(MOI.x, MOI.z, 0, Y)
      recit.dis([c.daigen.chez[1], c.daigen.attend[0]])
    }
    function assoit() {
      run.chrono = 0
      const oeil = { x: CHAISE.x, y: Y + 1.16, z: CHAISE.z + 0.05 }
      gens[lui()].mood('joie')
      joue([plan(null, { from: { ...oeil, z: oeil.z + 1.1, y: oeil.y + 0.3 }, from2: oeil, to: P(0, -2.6, 1.35), fov: 52, seconds: 1.9, start: () => st.bell(392) })], rend)
    }

    // -------------------------------------------------------------------------- The end
    function fin() {
      const l = c.fin
      but = ''
      st.place(MOI.x, MOI.z, 0, Y)
      for (const [k, i] of ORDRE) st.assieds(k, i).mood('calme')
      joue([
        plan(null, { from: P(0, 5.4, 4.2), from2: P(0, 4.4, 3.4), to: P(0, -1.6, 0.4), fov: 60, seconds: 2.8, start: () => { st.ville(null); st.bell(98) } }),
        ...l.slice(0, 4).map((x, i) => plan(x, cadre(x, i))),
      ], boit)
    }
    // Somebody has to be first.
    function boit() {
      etape = 'boit'
      u = 0
      but = ''
      st.masque(true)
      gorgee.montre()
      for (const [, i] of ORDRE) gens[i].mood('doute')
    }
    function bu() {
      const l = c.fin
      gorgee.cache()
      joue([
        // Nobody first: all of them.
        plan(null, { from: P(0, -7.3, 3.7), from2: P(0, -6.7, 3.2), to: P(0, 1.6, 0.5), fov: 74, seconds: 1.1, start: () => { for (const [k] of ORDRE) { tables[k].vapeur = 0; trinque(k, 3.2) } } }),
        ...ORDRE.map(([k], i) => plan(null, { ...assis(k, i % 2 ? 1 : -1), seconds: 0.46, start: () => st.bell([262, 330, 392, 494, 587][i]) })),
        plan(l[4], { ...assis('kinji', -1), start: () => gens[id.kinji].mood('colère') }),
        plan(l[5], assis('yorie', 1)), plan(l[6], assis('gennai', 1)),
      ], () => { chaine(); but = c.derniere })
    }
    // The last city is the one outside. It is heavier than the others: the roof
    // comes with it, as long as one pulls.
    function hisse() {
      const l = c.fin.slice(7)
      etape = 'toit'
      u = 0
      but = ''
      fini_ = false
      st.masque(true)
      st.ville('konoha', { bruit: (f) => st.bell(120 + 60 * f) })
      st.clair(0.75)
      palan.montre(true)
      recit.dis(l, () => { fini_ = true })
    }
    let fini_ = false, effort_ = 0
    // How long ago the last words began: whoever hurries still hears them.
    let ouvre = 0, fin_ = 9, ferme = false, gorge = 0
    const k_ = () => nom() === 'daigen'

    st.aide = () => {
      const h = st.hero()
      if (etape === 'chaine') { const d = hypot(h.x - CHAINE.x, h.z - CHAINE.z); return { go: { x: CHAINE.x, z: CHAINE.z - 0.9 }, stop: 0.5, act: d < 1.7 && u > 0.5, hold: true } }
      if (etape === 'sert') return the?.aide() ?? {}
      if (etape === 'approche') { const q = cercle, d = hypot(h.x - q.x, h.z - q.z); return { go: { x: q.x, z: q.z }, stop: 2.4, act: d < 4 && u > 6 && Math.random() < 0.3 } }
      if (etape === 'tend') return { act: u > 0.8 && Math.random() < 0.3 }
      if (etape === 'boit' || etape === 'toit') return { hold: true, act: etape === 'boit' || ouvre < 1 || fini_ }
      if (etape === 'attend') return { go: { x: CHAISE.x, z: CHAISE.z + 0.75 }, stop: 0.4, act: hypot(h.x - CHAISE.x, h.z - CHAISE.z) < 1.2 && u > 1 }
      return {}
    }
    if (debut >= 5) { voile.vers(0, 1); fin() } else if (debut) { voile.vers(0, 1); st.place(MOI.x, MOI.z, 0, Y); chaine() } else ouverture()

    const commun = (dt, time) => {
      t += dt
      u += dt
      fin_ += dt
      recit.update(dt)
      feux?.update(dt, time)
      secousse *= Math.exp(-dt * 6)
      for (const v of vol) { v.t += dt; v.vy -= 14 * dt; v.g.position.x += v.vx * dt; v.g.position.y += v.vy * dt; v.g.position.z += v.vz * dt; v.g.rotation.x += 5 * dt; if (v.t > 1.6) { v.g.removeFromParent(); v.g.traverse((o) => o.geometry?.dispose()) } }
      vol = vol.filter((v) => v.t <= 1.6)
      if (boire) {
        for (const b of boire) { b.t += dt; const k = clamp(b.t / 0.9) * (1 - clamp((b.t - b.duree) / 0.7)); b.a.pose.k = k * k * (3 - 2 * k); if (b.t > b.duree + 0.75) { pose_(b); b.fini = true } }
        boire = boire.filter((b) => !b.fini)
        if (!boire.length) boire = null
      }
      voile.suit(der?.from ?? st.game.camera?.position ?? st.hero())
    }
    return {
      update(dt, time, input = {}) {
        film = st.update(dt, time, input)
        commun(dt, time)
        if (film) { der = film.view; if (papier.root.visible && der) st.tiens(der); return st.cine(film) }
        if (papier.root.visible) papier.cache()
        if (fini) return { done: true }
        const h = st.hero()
        if (etape === 'chaine') {
          const d = hypot(h.x - CHAINE.x, h.z - CHAINE.z), pres = d < 1.9
          if (pres) st.invite(st.touche(), c.chaine, true)
          effort = clamp(effort + (pres && input.held && u > 0.4 ? dt / 0.85 : -dt * 1.6))
          tire.tire(effort)
          if (effort > 0 && floor(effort * 5) !== floor((effort - dt / 0.85) * 5)) st.bell(110 + 90 * effort)
          if (effort >= 1) { if (n >= 5) { tire.lache(); hisse() } else change(); return { hold: true, view: der ?? undefined, text: '', goal: '' } }
          return { target: { ...CHAINE, y: Y + 1.3 }, goal: but, text: n && n < 5 ? n + ' / 5' : '', hold: false }
        }
        if (etape === 'sert') {
          const s = the?.update(dt, time, input)
          if (!s) return { hold: true, view: der ?? undefined, text: '', goal: '' }
          der = s.view
          if (s.verse) st.invite(st.touche(), c.versez, true)
          return { hold: true, view: der, goal: '', meter: s.meter, text: the?.rang === 0 ? c.stop : '' }
        }
        if (etape === 'approche') {
          const d = tourne(dt), pret = u > 2.2 && d < 4.4
          if (pret) st.invite(st.touche(), c.engage)
          // He waited long enough.
          if ((pret && input.pressed) || (!recit.parle && u > 14)) { engage(); return { hold: true, view: der ?? undefined, text: '', goal: '' } }
          return { goal: but, text: '', target: d > 4.4 ? { x: cercle.x, y: Y + 1.6, z: cercle.z } : undefined, hold: false }
        }
        if (etape === 'tend') {
          der = { from: P(0, k_() ? 0.35 : 0.2, 1.5), to: P(0, -2.6, k_() ? 0.95 : 1.05), fov: 44 }
          if (papier.root.visible) st.tiens(der)
          if (!pris) st.invite(st.touche(), c.prends)
          if (!pris && ((input.pressed && u > 0.3) || u > 9)) { pris = 1; u = 0; papier.montre(NOMS[nom()]); st.tiens(der); st.bell(330) }
          else if (pris && (u > (nom() === 'daigen' ? 3 : 2.3) || (u > 0.9 && input.pressed))) recu()
          return { hold: true, view: der, text: '', goal: '' }
        }
        if (etape === 'boit') {
          der = { from: P(0, 2.2, 1.46), to: P(0, -2.2, 1.0 + 1.1 * gorge), fov: 58 }
          st.tiens(der)
          gorge = gorgee.update(dt, time, input.held && u > 0.4)
          st.invite(st.touche(), c.boire, true)
          if (gorgee.reste <= 0 && gorge > 0.5) { gorge = 0; bu() }
          return { hold: true, view: der, text: '', goal: '', meter: 1 - gorgee.reste }
        }
        if (etape === 'toit') {
          const avant = ouvre, tient = input.held && u > 0.3
          effort_ += ((tient ? 1 : 0) - effort_) * min(1, dt * 7)
          ouvre = clamp(ouvre + dt * (tient ? 0.082 : -0.02))
          if (ouvre !== avant) salle.toit(ouvre)
          if (floor(ouvre * 26) > floor(avant * 26)) st.bell(98 + 90 * ouvre)
          const e = ouvre * ouvre * (3 - 2 * ouvre), mi = (a, b) => a + (b - a) * e
          der = { from: P(0, mi(4.6, 1.8), mi(1.55, 2.4)), to: P(0, -6, mi(1.7, 8.4)), fov: 60 }
          st.tiens(der)
          palan.montre(ouvre < 1)
          palan.update(dt, time, effort_)
          if (ouvre < 1) st.invite(st.touche(), c.toit, true)
          if (ouvre >= 1 && (fini_ || (input.pressed && recit.parle))) { fin_ = fini_ ? 2.4 : 0; if (!fini_) recit.tais(); etape = 'sort'; u = 0 }
          return { hold: true, view: der, text: '', goal: '', meter: ouvre < 1 ? ouvre : undefined }
        }
        if (etape === 'attend') {
          const aLa = hypot(h.x - CHAISE.x, h.z - CHAISE.z), aLui = hypot(h.x - LUI.x, h.z - LUI.z)
          attente += dt
          if (aLa < 1.35) { st.invite(st.touche(), c.asseoir); if (input.pressed) { assoit(); return { hold: true, view: der ?? undefined, text: '', goal: '' } } }
          else if (aLui < 5.4) { st.invite(st.touche(), c.frapper); if (input.pressed && u > 0.6) { frappe = true; run.frappe = 1; st.say(lui(), c.daigen.frappe[1], { urgent: true }); gens[lui()].mood('peine'); st.chaise.visible = false; duel(); return { hold: true, text: '' } } }
          if (attente > 8 && !dits.a) { dits.a = 1; recit.dis([c.daigen.attend[1]]) }
          if (attente > 13 && !dits.b) { dits.b = 1; recit.dis([c.daigen.attend[2]]) }
          // Whoever does nothing has answered too.
          if (attente > 18) { assoit(); return { hold: true, view: der ?? undefined, text: '', goal: '' } }
          return { goal: but, text: '', hold: false }
        }
        if (etape === 'duel') { if (resultat) verdict(); return { hold: true, view: der ?? undefined, text: '', goal: '' } }
        if (etape === 'sort') { if (fin_ > 4 && !ferme) { ferme = true; u = 0; voile.vers(1, 1.6) } if (ferme && u > 1.7) fini = true; return { hold: true, view: der ?? undefined, text: '', goal: '' } }
        return { hold: true, view: der ?? undefined, text: '', goal: '' }
      },
      watch(dt, time) { st.update(dt, time, {}); commun(dt, time); pendant(dt) },
      clear() { duelEnVue(false); for (const [, i] of ORDRE) if (gens[i]) gens[i].pose.carry = null; st.clear() },
    }
  },
}
