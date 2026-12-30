import { plateau, couleur, ecart, nomDe, temps, V } from '../outils/plateau.js'
import { coureur } from '../outils/foule.js'
import { phare, trainee } from '../outils/effets.js'
import { plaque, gong, maillet } from '../modeles/decor.js'
import { poule } from '../modeles/poule.js'
import { tenue } from '../modeles/tenue.js'
import { E, noms, allure, depart, paires } from './troupe.js'
import { cris } from '../textes/genin.js'

// Round one. Isao throws the names from the porch, in three volleys. Take one,
// keep it, and be at the gong at the third stroke. Nobody keeps their own.
const c = cris.envol
const perron = { x: 0, y: 5.05, z: -32.7 }
export const lieuGong = { x: 0, z: 14.5 }
const volee = 31, portee = 1.45, main = 2.6, coup = 8

// Each volley presses harder: how many may pounce together, and how long between.
const presse = [{ max: 1, repit: 2 }, { max: 2, repit: 1.5 }, { max: 2, repit: 1.1 }]
// In the last one, some of them pretend first. No ring on the ground: a lie.
const feintes = ['takeru', 'yuzu', 'nene']

// Where the names come down. y is found on the real roofs.
const volees = [
  [ // They fall like leaves.
    { x: 1.8, z: -12.5 },
    { x: 7.2, z: -8.4, toit: true },
  ],
  [ // They glide, tire, and land.
    { centre: { x: -0.6, z: -11 }, r: 8.5, y: 5.2, sens: 1, x: -2.2, z: -4 },
    { centre: { x: -1, z: 2 }, r: 11, y: 7.4, sens: -1, x: 2.2, z: 9.5 },
    { centre: { x: 1, z: -18 }, r: 13, y: 9.4, sens: 1, x: -10.1, z: -7.6, toit: true },
  ],
  [ // Half of them lie.
    { x: -10.1, z: 8.1, toit: true }, { x: 17.5, z: -15 },
    { x: -17.5, z: -14, faux: true }, { x: 10.1, z: 9.2, toit: true, faux: true }, { x: -2.4, z: 11, faux: true }, { x: 2.6, z: -19, faux: true },
  ],
]
export const caniveau = { x: -4.15, z: 2.6 }
// The street is closed for the exam. Those who live there stay to watch.
const badauds = [
  { x: -7.4, z: -0.6, kind: 3, seed: 4 }, { x: -6.6, z: 0.9, kind: 1, seed: 7 }, { x: 7.2, z: -1.2, kind: 5, seed: 2 }, { x: 7.9, z: 0.5, kind: 0, seed: 11 },
  { x: -5.9, z: 14.2, kind: 7, seed: 5 }, { x: -7.1, z: 15, kind: 2, seed: 9 }, { x: -6.4, z: -14.6, kind: 4, seed: 3 },
]
const frappeur = { x: 1, y: 0, z: 13.5 }

export default {
  id: 'envol',
  name: 'L’envol',
  goal: 'Attrape un nom et garde-le jusqu’au troisième coup de gong.',
  start(ctx) {
    const st = plateau(ctx, 'envol', { passants: false }), { run } = st
    const objets = [], coureurs = [], pret = { x: 0, z: -29.6, y: 0 }
    let etape = 'accueil', v = -1, reste = 0, tien = null, protege = 0, coups = 0, prochainCoup = 0, mot = '', vuFilm = 0, fini = false, menaces = 0, repit = 0, appel = 9, donne = false

    // He speaks at their height, then throws from his.
    const isao = st.acteur(E('isao'), run.regles ? { ...perron, yaw: Math.PI } : { x: 0.6, y: 0, z: -31.2, yaw: Math.PI })
    isao.libre = false
    const perche = () => { isao.yaw = Math.PI; isao.tenu = { ...perron, yaw: Math.PI, speed: 0 } }
    if (run.regles) perche()
    const bronze = gong(st.root, st.mat, { ...lieuGong, y: st.floor(lieuGong.x, lieuGong.z, 0), yaw: 0 })
    st.add(bronze)
    ctx.solids?.([-1.5, 1.5].map((x) => ({ x: lieuGong.x + x, z: lieuGong.z, w: 0.28, d: 0.6, h: 3.2, a: 0 })))
    const marteau = maillet(st.root, st.mat)
    marteau.root.visible = false
    const public_ = badauds.map((b, i) => {
      const a = st.acteur('badaud' + i, { x: b.x, z: b.z, yaw: b.x < 0 ? -1.4 : 1.4 }, { corps: { kind: b.kind, seed: b.seed } })
      a.libre = false
      return { a, attend: 2 + i * 1.3 }
    })
    // They follow whoever holds the hero's eye, and they have an opinion.
    const reagit = (geste, p, r = 16) => public_.forEach((b, i) => { if (ecart(b.a.p, p) < r) st.after(0.12 + i * 0.09, () => b.a.gesture(geste)) })
    const hen = poule(st.root, st.mat), poulette = { x: 4.8, y: 0, z: -29, yaw: Math.PI, s: 'picore' }

    noms.forEach((nom, i) => {
      const a = st.acteur(E(nom), { ...depart[i], yaw: 0, attitude: allure[nom].repos })
      a.mood(allure[nom].humeur)
      a.face(perron)
      coureurs.push({ nom, a, va: coureur(st, a, { bond: allure[nom].bond }), tient: null, but: null, attend: 0, menace: null, souffle: 0, pense: 0, cede: 0 })
    })
    const de = (nom) => coureurs.find((q) => q.nom === nom)
    // The second Nene. She only watches, behind the corner, and she is terrible at it.
    const cachette = { x: -17.2, z: -3.2 }
    const nono = st.acteur(E('nono'), { ...cachette, yaw: -1.2, attitude: 'accroupi' })
    nono.mood('peur')

    // ------------------------------------------------------------ The names
    function objet(nom, o) {
      const color = couleur(nom === 'hero' ? 'hero' : nom === 'nao' ? 'nao' : E(nom))
      const m = plaque(st.root, st.mat, { name: nom === 'hero' ? ctx.save?.name || 'Toi' : nom, color, ailes: !!o.centre, fendue: !!o.faux })
      m.root.scale.setScalar(1.45)
      const q = {
        nom, ...o, m, color, p: { x: perron.x, y: perron.y + 1.5, z: perron.z }, etat: 'vol', t: 0, age: 0, de: null, interdit: null, delai: 0,
        lumiere: phare(st.root, o.faux ? 0xb9b2a0 : color, { h: o.toit ? 9 : 6 }), fil: trainee(st.root, color),
      }
      q.sol = { x: o.x, z: o.z, y: st.floor(o.x, o.z, o.toit ? 60 : 0.4) }
      q.duree = 1.5 + ecart(perron, q.sol) / 26
      q.lumiere.set(q.p, 0)
      st.add(q.lumiere)
      st.add(q.fil)
      st.add({ update: (dt, t) => bouge(q, dt, t), clear: () => m.dispose() })
      objets.push(q)
      return q
    }
    const libre = (q) => ['sol', 'plane', 'saute'].includes(q.etat)
    function lance(q, from, to, duree, haut) {
      Object.assign(q, { etat: 'saute', t: 0, a: { ...from }, b: { ...to }, duree, haut })
      q.fil.hide()
    }
    function bouge(q, dt, time) {
      q.age += dt
      q.delai = Math.max(0, q.delai - dt)
      const { p, m } = q
      if (q.etat === 'vol' || q.etat === 'saute') {
        q.t = Math.min(1, q.t + dt / q.duree)
        const a = q.etat === 'vol' ? { ...perron, y: perron.y + 1.5 } : q.a, b = q.etat === 'vol' ? (q.centre ? orbite(q, 0) : q.sol) : q.b, k = q.t
        const h = q.etat === 'vol' ? 7 : q.haut
        p.x = a.x + (b.x - a.x) * k
        p.z = a.z + (b.z - a.z) * k
        p.y = a.y + (b.y - a.y) * k + 4 * h * k * (1 - k)
        // Like a leaf: it hesitates on the way down.
        if (q.etat === 'vol' && !q.centre) p.x += Math.sin(k * 19) * 0.5 * k * (1 - k) * 4
        q.fil.push(p)
        m.root.rotation.set(time * 9, time * 7, 0)
        if (k >= 1) {
          q.etat = q.etat === 'vol' && q.centre ? 'plane' : 'sol'
          q.t = 0
          q.fil.hide()
          if (q.etat === 'sol') {
            q.sol = { x: p.x, y: p.y, z: p.z }
            st.poussiere.spray(p, { count: 14, color: q.color, power: 1.3, speed: 2.4, up: 2, size: 0.06, life: 0.7 })
            st.anneaux.ring(p, 1.8, q.color, 0.6)
            st.bell(q.faux ? 210 : 520)
          }
        }
      } else if (q.etat === 'plane') {
        q.t += dt
        const n = orbite(q, q.t), fatigue = Math.max(0, (q.t - 17) / 8)
        const b = { x: n.x + (q.sol.x - n.x) * fatigue, y: n.y + (q.sol.y + 1 - n.y) * fatigue, z: n.z + (q.sol.z - n.z) * fatigue }
        m.root.rotation.set(0.25, Math.atan2(p.x - b.x, p.z - b.z), 0.22 * Math.sin(q.t * 2.2))
        Object.assign(p, b)
        q.fil.push(p)
        if (fatigue >= 1) { q.etat = 'sol'; q.fil.hide(); Object.assign(p, { ...q.sol }) }
      } else if (q.etat === 'sol') {
        p.y = q.sol.y + 1 + 0.12 * Math.sin(time * 2.4 + q.age)
        m.root.rotation.set(0, time * 1.7, 0)
      } else if (q.etat === 'hero') {
        const h = st.hero(), s = Math.sin(h.yaw), k = Math.cos(h.yaw)
        Object.assign(p, { x: h.x + s * 0.4, y: h.y + 1.2, z: h.z + k * 0.4 })
        m.root.rotation.set(-0.1, h.yaw, 0.32, 'YXZ')
      }
      if (q.etat !== 'porte') m.root.position.set(p.x, p.y, p.z)
      m.beat(time, q.etat === 'plane' ? 1 : 0.15)
      if (q.etat === 'porte') { const a = de(q.de).a.p; q.lumiere.set({ x: a.x, y: a.y + 2.1, z: a.z }, 0.34) }
      else q.lumiere.set({ x: p.x, y: p.y - 1, z: p.z }, libre(q) && q.etat !== 'saute' ? 0.55 : 0)
    }
    const orbite = (q, t) => {
      const a = q.sens * t * (4.6 / q.r) + (q.sens > 0 ? 3.6 : -0.5)
      return { x: q.centre.x + q.r * Math.sin(a), y: q.y + 1.1 * Math.sin(t * 0.9 + q.r), z: q.centre.z + q.r * Math.cos(a) }
    }

    // ------------------------------------------------------ Taking, losing
    function prend(q, qui) {
      if (q.faux) {
        q.etat = 'fini'
        q.m.root.visible = false
        st.poussiere.spray(q.p, { count: 60, color: 0x232030, power: 1, speed: 6, up: 4, size: 0.13, life: 1.1, fall: 5 })
        st.burst(q.p)
        st.bell(140)
        if (qui === 'hero') {
          run.faux = (run.faux || 0) + 1
          st.dire(E('isao'), c.faux, { every: 1, urgent: true })
        } else de(qui).a.choc(0.3, 1, 2, 1.5)
        return false
      }
      q.fil.hide()
      q.de = qui
      st.poussiere.spray(q.p, { count: 22, color: q.color, power: 1.6, speed: 3.4, up: 3, size: 0.06, life: 0.6 })
      if (qui === 'hero') {
        q.etat = 'hero'
        q.m.root.scale.setScalar(1.15)
        tien = q
        protege = 1.6
        run.prises = (run.prises || 0) + 1
        st.bell(784)
        reagit('salut', q.p, 13)
        st.after(0.1, () => st.bell(1047))
        st.anneaux.ring(st.hero(), 3.2, q.color, 0.7)
        st.dire(E('isao'), c.prise.hero, { every: 14 })
      } else {
        const r = de(qui)
        q.etat = 'porte'
        r.tient = q
        r.but = null
        r.souffle = 2.2
        q.m.root.scale.setScalar(1)
        q.m.root.position.set(0, 0, 0)
        r.a.pose.carry = { object: q.m.root, where: qui === 'gonta' ? 'chest' : 'hand', at: qui === 'gonta' ? [0, 0.05, -0.3] : [0, -0.22, -0.05], turn: [0, 0, 0] }
        r.a.mood('joie')
        r.a.gesture('salut')
        st.bell(440)
      }
      return true
    }
    // The name jumps out of the hands, up, and comes down a few steps away.
    function lache(q, dx, dz, loin = 4.5) {
      const from = q.etat === 'porte' ? { ...de(q.de).a.p, y: de(q.de).a.p.y + 1.2 } : { ...st.hero(), y: st.hero().y + 1.4 }
      const d = Math.hypot(dx, dz) || 1
      let to = null
      for (const k of [1, 0.6, 0.3, 0]) {
        const x = from.x + (dx / d) * loin * k, z = from.z + (dz / d) * loin * k, y = st.floor(x, z, from.y + 0.6)
        if (st.floor(x, z, from.y + 3) - y < 0.5) { to = { x, y, z }; break }
      }
      to ??= { x: from.x, y: st.floor(from.x, from.z, from.y), z: from.z }
      if (q.etat === 'porte') {
        const r = de(q.de)
        r.tient = null
        delete r.a.pose.carry
        r.a.mood('colère')
        st.root.add(q.m.root)
      } else tien = null
      q.interdit = q.de
      q.delai = 1.3
      q.de = null
      q.m.root.scale.setScalar(1.45)
      lance(q, from, to, 0.95, 2.6)
    }

    // ------------------------------------------------------- The rivals
    function pense(r, dt) {
      const { a, nom } = r, h = st.hero(), k = allure[nom]
      r.pense -= dt
      r.souffle = Math.max(0, r.souffle - dt)
      r.cede = Math.max(0, r.cede - dt)
      if (r.attend > 0) { r.attend -= dt; return }
      if (r.menace) return menace(r, dt)
      if (a.etourdi) return
      // At the end, all to the gong.
      if (etape === 'gong' && (r.tient || nom === 'setsu')) {
        const i = noms.indexOf(nom), but = { x: lieuGong.x + 4.6 * Math.sin(i * 0.72 - 2.2), z: lieuGong.z - 3.4 + 2.4 * Math.cos(i * 0.72 - 2.2) }
        if (r.va.vers(but, k.pied, dt, 0.5) < 0.7) a.face(lieuGong)
        return
      }
      if (nom === 'setsu') {
        // She walks. She is the only one who walks.
        const etapes = [{ x: 3.4, z: -20 }, { x: -3.6, z: -12 }, { x: 3.2, z: -2 }, { x: -2.6, z: 7 }]
        r.i ??= 0
        if (r.va.vers(etapes[r.i % 4], 2.2, dt, 0.8) < 1) { r.i++; r.attend = 3.5; a.gesture('non') }
        return
      }
      if (r.tient) {
        // Keep away from empty hands.
        const loups = coureurs.filter((q) => q !== r && !q.tient && q.nom !== 'setsu' && !q.a.etourdi).map((q) => q.a.p)
        if (!tien) loups.push(h)
        const pres = loups.reduce((m, p) => Math.min(m, ecart(p, a.p) + Math.abs(p.y - a.p.y)), 99)
        if (nom === 'gonta' && pres > 3) { a.halte(); a.attitude = 'tient'; return }
        if (pres < 9 && r.pense <= 0) {
          r.pense = 1.1
          let best = null
          for (let i = 0; i < 9; i++) {
            const t = (i / 9) * Math.PI * 2 + st.clock, d = 9 + 4 * (i % 3), x = Math.max(-21, Math.min(21, a.p.x + d * Math.sin(t))), z = Math.max(-28, Math.min(13, a.p.z + d * Math.cos(t))), y = st.floor(x, z, 60)
            const note = Math.min(...loups.map((p) => ecart(p, { x, z }))) - Math.abs(y - a.p.y) * 0.3 - (y > 11 ? 9 : 0)
            if (!best || note > best.note) best = { note, x, y, z }
          }
          r.fuite = best
        }
        if (r.fuite && r.va.vers(r.fuite, k.pied * 0.94, dt, 0.8) < 1) r.fuite = null
        if (!r.fuite) { a.halte(); a.attitude = k.repos; a.face(h) }
        return
      }
      if (r.pense <= 0 || !r.but || (r.but.objet && !libre(r.but.objet))) {
        r.pense = 0.8 + Math.random() * 0.5
        r.but = choisit(r)
      }
      const b = r.but
      if (!b) { a.halte(); a.attitude = k.repos; a.face(perron); return }
      if (b.objet) {
        const q = b.objet, but = q.etat === 'plane' ? { x: q.p.x, z: q.p.z, y: st.floor(q.p.x, q.p.z, a.p.y) } : q.etat === 'saute' ? q.b : q.sol
        const d = r.va.vers(but, k.pied, dt, 0.4), haut = q.p.y - a.p.y
        if (q.delai && q.interdit === nom) return
        if (ecart(a.p, q.p) < 1.1 && haut < 2.4 && haut > -1) prend(q, nom)
        // A leap for a winged name, not always well judged.
        else if (q.etat === 'plane' && ecart(a.p, q.p) < 3.4 && haut < 6.5 && haut > 1.5 && !a.enAir && !r.souffle) {
          r.souffle = 3.2
          const n = orbite(q, q.t + 0.55)
          a.saute({ x: n.x, z: n.z, y: st.floor(n.x, n.z, a.p.y) }, { haut: haut + 0.4, secondes: 1.05 })
          r.vise = q
        }
        if (d < 0.5 && q.etat === 'sol' && Math.abs(q.sol.y - a.p.y) > 2) r.but = null
      } else if (b.hero) {
        const d = r.va.vers({ x: h.x, y: h.y, z: h.z }, k.pied * 1.04, dt, 1.2)
        if (!tien) r.but = null
        else if (d < 3.4 && Math.abs(h.y - a.p.y) < 1.5 && menaces < presse[v].max && appel > 0.55 && repit <= 0 && !protege && !a.enAir) {
          r.menace = { t: 0, phase: 'arme', feinte: v === 2 && feintes.includes(nom) && Math.random() < 0.6 }
          appel = 0
          menaces++
          a.halte()
          if (!r.menace.feinte) { r.menace.vrai = true; st.anneaux.ring(a.p, 2.6, 0xff5a30, 0.55) }
          st.bell(330)
          a.pose_('guette', { k: 1, snap: false })
        }
      } else {
        const autre = b.rival
        if (!autre.tient) { r.but = null; return }
        const d = r.va.vers(autre.a.p, k.pied * 1.05, dt, 1)
        if (d < 1.5 && Math.abs(autre.a.p.y - a.p.y) < 1.4 && !r.souffle && !autre.cede) {
          autre.cede = 6
          r.souffle = 3
          const dx = autre.a.p.x - a.p.x, dz = autre.a.p.z - a.p.z, q = autre.tient
          autre.a.choc(dx, dz, 4, 0.9)
          lache(q, dx + (Math.random() - 0.5) * 2, dz + (Math.random() - 0.5) * 2, 3.4)
          st.poussiere.spray(autre.a.p, { count: 14, color: 0xffd08a, power: 1.4, speed: 4, up: 2 })
        }
      }
    }
    function choisit(r) {
      const list = []
      for (const q of objets) {
        if (!libre(q) || q.nom === r.nom || q.nom === 'nao' || q.nom === 'hero' || (q.delai && q.interdit === r.nom)) continue
        const deja = coureurs.filter((x) => x !== r && x.but?.objet === q).length
        // Jubei never falls for a false one. Twenty-six times, that teaches you.
        if (q.faux && ['jubei', 'yuzu'].includes(r.nom)) continue
        list.push({ objet: q, note: ecart(r.a.p, q.p) + Math.abs(q.p.y - r.a.p.y) * 0.6 + deja * 9 })
      }
      if (tien && tien.nom !== r.nom) list.push({ hero: true, note: ecart(r.a.p, st.hero()) + 7 + coureurs.filter((x) => x !== r && x.but?.hero).length * (v > 0 ? 8 : 14) })
      for (const o of coureurs) if (o.tient && o !== r && o.tient.nom !== r.nom) list.push({ rival: o, note: ecart(r.a.p, o.a.p) + 13 + coureurs.filter((x) => x !== r && x.but?.rival === o).length * 12 })
      return list.sort((x, y) => x.note - y.note)[0] || null
    }
    // The lunge: a warning, a straight line, and a stumble when it misses.
    function menace(r, dt) {
      const { a } = r, m = r.menace, h = st.hero()
      m.t += dt
      const fin = (etourdi) => { menaces--; r.menace = null; a.pose_(etourdi > 1 ? 'accroupi' : null, { snap: false }); a.tenu = null; a.etourdi = etourdi; repit = presse[v].repit; r.but = null }
      if (m.phase === 'arme') {
        a.face(h)
        if (!tien) return fin(0.2)
        if (m.feinte && m.t > 0.46) {
          // A shoulder, a stamp, nothing. The real one follows.
          Object.assign(m, { feinte: false, t: -0.12 })
          st.poussiere.spray(a.p, { count: 8, color: 0xc9b78f, speed: 2.2, up: 1, size: 0.07, life: 0.4 })
          a.gesture('non')
          a.pose.k = 0.55
          return
        }
        if (m.t > 0 && !m.vrai) { m.vrai = true; a.pose.k = 1; st.anneaux.ring(a.p, 2.6, 0xff5a30, 0.55) }
        if (m.t > 0.58) {
          a.pose_('plonge', { snap: true })
          const d = ecart(h, a.p) || 1, l = Math.min(5.6, d + 1.6)
          Object.assign(m, { phase: 'file', t: 0, a: { ...a.p }, b: { x: a.p.x + ((h.x - a.p.x) / d) * l, z: a.p.z + ((h.z - a.p.z) / d) * l } })
          st.bell(620)
        }
        return
      }
      const k = Math.min(1, m.t / 0.3), x = m.a.x + (m.b.x - m.a.x) * k, z = m.a.z + (m.b.z - m.a.z) * k, y = st.floor(x, z, a.p.y)
      if (y > a.p.y + 0.8) return fin(1.2)
      a.tenu = { x, y: y + 0.5 * Math.sin(Math.min(1, k * 1.15) * Math.PI), z, yaw: Math.atan2(m.a.x - m.b.x, m.a.z - m.b.z), speed: 0 }
      st.poussiere.spray(a.p, { count: 2, color: 0xffe2b0, speed: 1, up: 0.8, size: 0.06, life: 0.35 })
      if (tien && Math.hypot(h.x - x, h.z - z) < 1.15 && Math.abs(h.y - y) < 1.25) {
        run.pertes = (run.pertes || 0) + 1
        const dx = m.b.x - m.a.x, dz = m.b.z - m.a.z, q = tien
        lache(q, dx + dz * 0.4, dz - dx * 0.4, 5)
        st.game.sim?.recoil?.(V(dx, 0, dz).normalize(), 6)
        st.burst({ x: h.x, y: h.y + 1.1, z: h.z })
        st.bell(180)
        st.dire(E(r.nom), c.vole[E(r.nom)] || [], { every: 1, urgent: true })
        return fin(0.5)
      }
      if (k >= 1) {
        run.esquives = (run.esquives || 0) + 1
        a.gesture('non')
        fin(1.35)
      }
    }

    // ------------------------------------------------------- The volleys
    const tirage = st.luck.shuffle(noms.filter((n) => n !== 'setsu'))
    // Setsu's own name flies in the second volley, with everybody looking.
    const ordre = [tirage.slice(0, 2), ['setsu', ...tirage.slice(2, 4)], tirage.slice(4, 6)]
    // The camera leaves with one of the names, and discovers the street with it.
    const suivi = { from: { x: 0, y: 8, z: -34 }, to: { x: 0, y: 6, z: -28 }, q: null }
    st.add({
      update(dt) {
        const { q } = suivi
        if (!q || !st.filming) return
        const cap = Math.atan2(q.sol.x - perron.x, q.sol.z - perron.z), k = 1 - Math.exp(-dt * 9), recul = 2.5
        const from = { x: q.p.x - Math.sin(cap) * recul + 0.5, y: q.p.y + 0.62, z: q.p.z - Math.cos(cap) * recul }, to = { x: q.p.x + Math.sin(cap) * 3, y: q.p.y - 0.9, z: q.p.z + Math.cos(cap) * 3 }
        for (const n of ['x', 'y', 'z']) {
          suivi.from[n] = suivi.neuf ? from[n] : suivi.from[n] + (from[n] - suivi.from[n]) * k
          suivi.to[n] = suivi.neuf ? to[n] : suivi.to[n] + (to[n] - suivi.to[n]) * k
        }
        suivi.neuf = false
      },
    })
    const tourne = (q) => { const h = st.hero(); if (ecart(h, q) > 1) st.place(h.x, h.z, Math.atan2(h.x - q.x, h.z - q.z), h.y) }
    function suivante() {
      v++
      etape = 'film'
      vuFilm = 0
      suivi.q = null
      const doux = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)').matches
      const plans = [
        { from: { x: 1.5, y: 6.1, z: -28.6 }, from2: { x: 1.2, y: 6, z: -29.3 }, to: { x: 0, y: 6.2, z: -32.7 }, fov: 40, seconds: 1.7, exact: true, who: E('isao'), text: c.volees[v][st.clock % 2 > 1 && !v ? 1 : 0], start: () => isao.pose_('lance', { k: 0 }) },
        { from: { x: -1.7, y: 1.7, z: -24.6 }, from2: { x: -1.5, y: 1.9, z: -23.8 }, to: { x: 0.2, y: 5.6, z: -32 }, to2: { x: 0.4, y: 8.4, z: -29 }, fov: 58, seconds: 0.85, exact: true, start: jette },
        doux
          ? { from: { x: 0, y: 8.5, z: -30 }, to: { x: 0, y: 2, z: -8 }, fov: 58, seconds: 1.5, exact: true }
          : { from: suivi.from, to: suivi.to, suit: true, fov: 60, seconds: v === 2 ? 2.1 : 1.55, exact: true, start() { suivi.q = objets.filter((o) => !o.cachee && !o.perdue && !o.faux && o.etat === 'vol').at(v ? 0 : -1) ?? null; suivi.neuf = true } },
      ]
      st.film(plans, () => {
        // The player gets the lens back on the name the picture was following.
        tourne(suivi.q?.p ?? { x: 0, z: 0 })
        suivi.q = null
        etape = 'jeu'
        reste = volee
        for (const r of coureurs) r.attend = allure[r.nom].retard * (0.7 + Math.random() * 0.6)
      })
    }
    function jette() {
      isao.pose.k = 1
      isao.gesture('montre')
      st.bell(392)
      let i = 0
      for (const o of volees[v]) {
        const q = objet(o.faux ? tirage[(i * 2 + 1) % tirage.length] : ordre[v][i], o)
        q.duree += i * 0.12
        i++
      }
      if (v === 0) {
        // One of them never comes down. Watch the sleeve.
        const q = objet('hero', { x: 4.4, z: -23 })
        q.duree = 1.15
        q.cachee = true
      }
      if (v === 2) {
        // The ninth goes its own way, and nobody runs.
        const q = objet('nao', { ...caniveau })
        q.duree = 2.6
        q.perdue = true
      }
    }
    // Things that happen by themselves.
    function secrets(dt) {
      const q = objets.find((o) => o.cachee && o.etat !== 'fini')
      const setsu = de('setsu')
      if (q && q.t > 0.55 && !setsu.a.enAir && !setsu.saut) {
        setsu.saut = true
        setsu.a.saute({ x: 4.4, z: -22.6, y: 0 }, { haut: 2.6, secondes: 0.7 })
      }
      if (q && (q.etat === 'sol' || q.t > 0.93)) {
        q.etat = 'fini'
        q.m.root.visible = false
        q.fil.hide()
        setsu.a.pose.reach = null
      }
      const n = objets.find((o) => o.perdue && o.etat === 'sol')
      if (n) {
        n.etat = 'fini'
        n.fil.hide()
        n.m.root.position.set(caniveau.x, 0.12, caniveau.z)
        n.m.root.rotation.set(Math.PI / 2 - 0.2, 0, 0.7)
        st.bell(262)
      }
    }
    // Arm back, then through: the bronze answers when the mallet arrives.
    let elan = null
    function sonne(fin) {
      elan = { t: 0, fin: typeof fin === 'function' ? fin : null }
      prochainCoup = 99
      isao.pose_('lance', { k: 0 })
    }
    function frappe() {
      coups++
      reagit('salut', lieuGong, 12)
      bronze.frappe(1.2)
      st.anneaux.ring({ ...lieuGong, y: 0.1 }, 16, 0xffd27a, 1.3)
      for (const f of [98, 147, 196]) st.bell(f)
      st.say(E('isao'), c.gong[coups - 1], { urgent: true })
      prochainCoup = coup
    }
    function appelle() {
      isao.tenu = null
      isao.attitude = null
      const h = st.hero(), vol = { x: 0, y: 6, z: -30 }
      isao.saute(frappeur, { haut: 9, secondes: 2.1, done() {
        isao.tenu = { ...frappeur, yaw: Math.atan2(frappeur.x - lieuGong.x, frappeur.z - lieuGong.z), speed: 0 }
        isao.pose.carry = { object: marteau.root, where: 'hand', at: [0, 0, 0], turn: [-0.5, 0, 0] }
        marteau.root.visible = true
      } })
      st.add({ update() { if (isao.enAir) Object.assign(vol, { x: isao.p.x * 0.7, y: isao.p.y + 1.1, z: isao.p.z }) } })
      etape = 'film'
      st.film([
        { from: { x: 2.9, y: 1.5, z: 3.6 }, to: vol, suit: true, fov: 54, seconds: 2.15, exact: true },
        { from: { x: -2.7, y: 1.25, z: 10.2 }, from2: { x: -2.1, y: 1.35, z: 10.7 }, to: { x: 0.35, y: 1.6, z: 14.2 }, fov: 46, seconds: 1.9, exact: true, net: true, start: sonne },
      ], () => {
        tourne(lieuGong)
        etape = 'gong'
        prochainCoup = coup
        if (Math.hypot(h.x - lieuGong.x, h.z - lieuGong.z) > 26) prochainCoup += 5
      })
      for (const r of coureurs) { if (r.menace) { r.menace = null; r.a.tenu = null; r.a.pose_(null, { snap: false }); menaces = 0 } r.pense = 0; r.but = null }
      // What was left behind is picked up by those who have nothing.
      const vides = coureurs.filter((r) => !r.tient && r.nom !== 'setsu')
      for (const q of objets.filter((o) => libre(o) && !o.faux && !['hero', 'nao'].includes(o.nom))) {
        const r = vides.filter((x) => x.nom !== q.nom && !x.promis).sort((x, y) => ecart(x.a.p, q.p) - ecart(y.a.p, q.p))[0]
        if (r) r.promis = true
      }
    }
    // Everyone carries a name that is not theirs, whatever happened before.
    function verdict() {
      const nom = tien.nom, autres = noms.filter((n) => n !== 'setsu'), libres = noms.filter((n) => n !== nom)
      const garde = Object.fromEntries(coureurs.filter((r) => r.tient).map((r) => [r.nom, r.tient.nom]))
      let best = null
      const essaie = (i, pris, note) => {
        if (i === autres.length) { if (!best || note > best.note) best = { note, pris: { ...pris } }; return }
        for (const n of libres) {
          if (n === autres[i] || Object.values(pris).includes(n)) continue
          pris[autres[i]] = n
          essaie(i + 1, pris, note + (garde[autres[i]] === n ? 1 : 0))
          delete pris[autres[i]]
        }
      }
      essaie(0, {}, 0)
      run.nom = nom
      run.porte = { setsu: 'hero', ...best?.pris }
      run.paires = paires(nom)
    }

    st.etat = () => objets.map((q) => [q.nom, q.etat, q.de, [q.p.x, q.p.y, q.p.z].map((n) => +n.toFixed(1)), q.m.root.visible, !!q.m.root.parent])
    st.aide = () => {
      const h = st.hero()
      if (st.enScene || st.filming) return {}
      const danger = coureurs.find((r) => r.menace?.phase === 'file' || (r.menace?.phase === 'arme' && !r.menace.feinte && r.menace.t > 0.42))
      if (etape === 'gong') return { go: { x: lieuGong.x - 1, y: 0, z: lieuGong.z - 3.5 }, jump: !!danger, act: false, sprint: st.gap(lieuGong) > 6, stop: 1 }
      if (tien) return { go: ecart(h, { x: 0, z: 6 }) > 4 ? { x: 0, z: 6 } : null, jump: !!danger }
      const proche = coureurs.filter((r) => r.tient && !r.tient.interdit?.includes('hero')).sort((x, y) => st.gap(x.a.p) - st.gap(y.a.p))[0]
      const q = objets.filter((o) => libre(o) && !o.faux && !['hero', 'nao'].includes(o.nom)).sort((x, y) => st.gap(x.p) - st.gap(y.p))[0]
      if (q && (!proche || st.gap(q.p) < st.gap(proche.a.p) + 6)) return { go: q.etat === 'sol' ? q.sol : q.p, jump: st.gap(q.p) < 2.6 && q.p.y > h.y + 1.6 }
      return proche ? { go: proche.a.p, act: st.gap(proche.a.p) < main && Math.abs(proche.a.p.y - h.y) < 1.6 } : {}
    }

    return {
      update(dt, time, input) {
        const film = st.update(dt, time, input), h = st.hero()
        // The hen runs ahead of her man, because she decides.
        const r7 = de('ritsu'), but = { x: r7.a.p.x - Math.sin(r7.a.yaw) * 1.1 + 0.5, z: r7.a.p.z - Math.cos(r7.a.yaw) * 1.1 }
        const dh = Math.hypot(but.x - poulette.x, but.z - poulette.z), vh = dh > 0.4 ? Math.min(11, dh * 3.2) : 0
        if (vh) {
          poulette.x += ((but.x - poulette.x) / dh) * vh * dt
          poulette.z += ((but.z - poulette.z) / dh) * vh * dt
          poulette.yaw = Math.atan2(poulette.x - but.x, poulette.z - but.z)
        }
        const yh = st.floor(poulette.x, poulette.z, r7.a.p.y)
        poulette.y += ((r7.a.enAir ? r7.a.p.y : yh) - poulette.y) * (1 - Math.exp(-dt * 9))
        if (elan) {
          elan.t += dt
          isao.pose.k = Math.min(1, elan.t / 0.62)
          if (!elan.fait && elan.t > 0.5) { elan.fait = true; frappe() }
          if (elan.t > 1.1) { elan = null; isao.pose_(null) }
        }
        // The disc is a metre from the player's back: never between them and the lens.
        const oeil = st.game.camera?.position, o0 = st.game.env?.origin
        if (oeil) {
          const cx = oeil.x + (o0?.x || 0), cz = oeil.z + (o0?.z || 0)
          bronze.root.visible = !!film || !(cz > lieuGong.z - 0.4 && h.z < lieuGong.z && Math.hypot(cx - lieuGong.x, cz - lieuGong.z) < 4.2)
        }
        for (const b of public_) if ((b.attend -= dt) < 0) {
          b.attend = 3 + Math.random() * 5
          const q = [h, ...coureurs.map((x) => x.a.p)].sort((x, y) => ecart(x, b.a.p) - ecart(y, b.a.p))[0]
          b.a.face(ecart(q, b.a.p) < 18 ? q : lieuGong)
          if (Math.random() < 0.3) b.a.gesture(['montre', 'rire', 'salut'][Math.floor(Math.random() * 3)])
        }
        hen.root.position.set(poulette.x, poulette.y, poulette.z)
        hen.root.rotation.y = poulette.yaw
        hen.pose(time, dt, vh, r7.a.enAir || Math.abs(poulette.y - yh) > 0.5 ? 'vole' : vh > 0.3 ? 'marche' : 'picore')
        secrets(dt)

        if (etape === 'accueil') {
          etape = 'parole'
          if (run.regles) suivante()
          else st.parler('examens.genin.regles', () => {
            run.regles = true
            etape = 'monte'
            isao.saute(perron, { haut: 3.4, secondes: 1.15, done: () => { perche(); suivante() } })
            st.bell(294)
          })
        }
        if (etape === 'parole') return { hold: true }
        if (etape === 'monte') return { hold: true, view: { from: { x: 2, y: 1.5, z: -20.5 }, to: { x: isao.p.x, y: isao.p.y + 1.2, z: isao.p.z }, fov: 50 } }
        if (film) { vuFilm += dt; return { ...film, text: 'Volée ' + (v + 1) + ' sur 3' } }

        protege = Math.max(0, protege - dt)
        repit = Math.max(0, repit - dt)
        appel += dt
        for (const r of coureurs) pense(r, dt)
        // Nono watches whoever comes, and pretends to be a barrel.
        nono.face(h)

        // The hands of the hero.
        let geste = ''
        if (!tien) {
          const q = objets.find((o) => libre(o) && !(o.delai && o.interdit === 'hero') && Math.hypot(o.p.x - h.x, o.p.z - h.z) < portee && o.p.y - h.y < 2.7 && o.p.y - h.y > -0.9 && !o.perdue && !o.cachee)
          if (q) prend(q, 'hero')
          const r = !tien && coureurs.filter((x) => x.tient && ecart(x.a.p, h) < main && Math.abs(x.a.p.y - h.y) < 1.8).sort((x, y) => ecart(x.a.p, h) - ecart(y.a.p, h))[0]
          if (r) {
            geste = st.touche() + ' : prendre le nom que tient ' + nomDe(E(r.nom))
            if (input.pressed || input.strike) {
              const q2 = r.tient, dx = r.a.p.x - h.x, dz = r.a.p.z - h.z
              st.dire(E(r.nom), c.perd[E(r.nom)] || [], { every: 1, urgent: true })
              r.a.choc(dx, dz, 5, 1.3)
              lache(q2, -dx, -dz, 0.2)
              q2.interdit = r.nom
              prend(q2, 'hero')
              r.cede = 4
              run.vols = (run.vols || 0) + 1
              st.burst({ x: h.x, y: h.y + 1.2, z: h.z })
            }
          }
        } else {
          geste = 'Tu portes le nom de ' + nomDe(E(tien.nom)) + '. ' + st.autre() + ' : le relancer'
          if (input.cancel && etape === 'jeu') {
            const q = tien
            lache(q, -Math.sin(h.yaw), -Math.cos(h.yaw), 8)
            q.interdit = 'hero'
            q.delai = 2.2
            run.rendus = (run.rendus || 0) + 1
            st.bell(294)
          }
        }

        const cible = tien ? null : objets.filter((o) => libre(o) && !o.perdue && !o.cachee && !(o.delai && o.interdit === 'hero')).sort((x, y) => st.gap(x.p) - st.gap(y.p))[0]
        if (etape === 'jeu') {
          reste -= dt
          // Nothing left to win and nobody to fight: Isao does not let it cool down.
          if (reste > 6 && !objets.some((o) => libre(o) && !o.faux && !o.perdue && !o.cachee) && tien && !coureurs.some((r) => r.but?.hero)) reste = Math.min(reste, 14)
          if (reste <= 0) v < 2 ? suivante() : appelle()
          return {
            text: 'Volée ' + (v + 1) + ' sur 3, ' + temps(Math.max(0, reste)) + '. ' + (geste || 'Touche une plaquette pour l’attraper.'),
            meter: Math.max(0, reste / volee), ...(cible && { target: { name: 'Plaquette', x: cible.p.x, z: cible.p.z } }),
          }
        }
        // ------------------------------------------------------------ Gong
        prochainCoup -= dt
        const la = st.gap(lieuGong) < 8.5
        if (coups === 1 && !tien && la && !donne) {
          donne = true
          const j = de('jubei'), q = j.tient || objets.find((o) => !['hero', 'nao', 'jubei'].includes(o.nom) && !o.faux && o.etat !== 'hero')
          run.donne = true
          st.say(E('jubei'), c.don[0], { urgent: true })
          if (q) {
            const t = coureurs.find((x) => x.tient === q)
            if (t) { t.tient = null; delete t.a.pose.carry; st.root.add(q.m.root) }
            j.a.gesture('donne')
            q.m.root.visible = true
            prend(q, 'hero')
          }
          st.after(3.4, () => st.say('hero', c.don[1]))
          st.after(5, () => st.say(E('jubei'), c.don[2], { urgent: true }))
        }
        if (prochainCoup <= 0 && !fini) {
          if (coups < 2) sonne()
          else if (tien && la) {
            fini = true
            verdict()
            const fige = { x: h.x, y: h.y, z: h.z }
            st.film([
              { from: { x: -2.6, y: 0.9, z: 11.4 }, to: { x: 0.3, y: 1.7, z: 14.3 }, fov: 44, seconds: 1.5, exact: true, net: true, start: sonne },
              { from: { x: 6.4, y: 2.6, z: 4.8 }, from2: { x: 4.4, y: 2.2, z: 5.6 }, to: { x: 0, y: 1.3, z: 12.6 }, fov: 50, seconds: 2.6 },
              { from: { x: fige.x - 0.9, y: fige.y + 1.5, z: fige.z - 1.9 }, to: { x: fige.x, y: fige.y + 1.15, z: fige.z }, fov: 38, seconds: 1.8 },
            ], () => (etape = 'fin'))
          } else {
            // Late, or bare-handed: he waits. He will say that he did not.
            run.retards = (run.retards || 0) + 1
            prochainCoup = 5
            st.say(E('isao'), tien ? 'J’ai perdu le compte. Je reprends à deux et demi.' : 'Il manque une main. J’attends. Je n’attends personne, j’attends.', { urgent: true })
          }
        }
        if (etape === 'fin') return { done: true }
        return {
          text: (coups < 2 ? 'Le gong sonne trois fois. ' : 'Dernier coup dans ' + Math.max(0, Math.ceil(prochainCoup)) + ' s. ') + (geste || 'Trouve un nom, vite.'),
          meter: Math.max(0, prochainCoup / coup), target: tien ? { name: 'Gong', ...lieuGong } : cible ? { name: 'Plaquette', x: cible.p.x, z: cible.p.z } : { name: 'Gong', ...lieuGong },
        }
      },
      clear() {
        for (const n of noms) delete tenue(E(n)).carry
        hen.dispose()
        delete isao.pose.carry
        marteau.dispose()
        st.clear()
      },
    }
  },
}
