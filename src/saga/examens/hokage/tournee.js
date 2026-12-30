import './ici.js'
import { PI, clamp, group } from '../../../geo.js'
import { plateau } from '../outils/plateau.js'
import { lumieres } from '../outils/lumieres.js'
import { scene, de, vers } from '../outils/scene.js'
import { heure } from '../outils/heure.js'
import { trainee } from '../outils/effets.js'
import { noir } from '../chunin/pince.js'
import { avenue, ADRESSES, devant, pli, sacoche, offrande } from '../modeles/avenue.js'
import { barriere, camp, guerite } from '../modeles/porte.js'
import { billet } from '../modeles/billet.js'
import { poule } from '../modeles/poule.js'
import { air as AIR, neuvieme } from '../modeles/enfants.js'
import { cris } from '../textes/hokage.js'
import { paquets } from './gestes.js'

// « La tournée du soir. » The first job this hero ever had: the post. Sixty
// letters, one question, and nobody who speaks. A door that says yes gives its
// lamp and one note of a tune that always stops a step before the house. Halfway
// down the street nothing opens any more, and one throws all the same.
const c = cris.tournee, { sin, cos, min, max, exp, abs, hypot } = Math
const KA = 'kaede', BETE = 'examens.caporal', HI = 'examens.hisao', TOTAL = ADRESSES.length + 1
const K = { x: -1.15, y: 0, z: -29.3 }, D = { x: 0.75, y: 0, z: -28.7 }
const plat = (a, b) => hypot(a.x - b.x, a.z - b.z)
const NOMS = { porte: 'Porte', fenetre: 'Fenêtre', panier: 'Panier', bras: 'Une main', serrure: 'Dernière porte' }
const NORD = { x: 0, z: 59.6 }, SUD = { x: 0, z: 81 }

export default {
  id: 'tournee',
  name: 'La tournée du soir',
  goal: c.but,
  start(ctx) {
    ctx.hour?.(2)
    const connus = [...new Set(ADRESSES.map((a) => a.qui).filter((q) => q && q !== 'trois'))]
    const st = plateau(ctx, 'tournee', { rayon: 110, passants: false, cacher: ['genjiro'], garde: [KA, ...connus], vide: { x: [-14, 14], z: [-40, 130] } })
    scene(st)
    const { run, gens, mets, marche, tourne, plan, recit } = st, voile = noir(st), lum = st.add(lumieres(st.game.light, st.root)), rue = avenue(st.root, st.mat), papier = st.add(billet(st.vue, st.mat))
    st.add({ clear: () => rue.clear() })
    // Out there, behind the gate, they have been answered already.
    const tentes = camp(st.root, st.mat)
    tentes.allume(1)
    // The gate as the last round left it.
    { const reste = st.add(barriere(st.root, st.mat)); reste.debris(); for (const i of [0, 1, 2, 3]) reste.morceau(i) }
    st.add(guerite(st.root, st.mat))
    heure(st, 2)
    voile.a(1)
    const lots = rue.lots, serrure = lots.find((l) => l.a.g === 'serrure'), tour = lots.find((l) => l.a.z > 60 && l.a.z < 66 && l.a.x === 0)
    const servis = new Set(run.plis || []), partis = new Set(servis), vols = [], perdus = []
    let etape = 'noir', u = 0, der = null, sac = TOTAL - servis.size, froid = 0, vise = null, accords = 0, masque = false, silence = 0, ferme = false, fini = false, but = '', essais = 0, aSaute = 0, conseil = 0, vaste = 0, arrivee = null
    const va = (e) => { etape = e; u = 0 }, cache = (on) => { masque = on; st.masque(on) }
    const joue = (plans, fin) => { va('film'); recit.tais(); viser(null); return st.film(plans, fin) }

    // ------------------------------------------------------------------ The bag
    const besace = sacoche(st.root, st.mat), modele = pli(st.root, st.mat, { s: 1.25 })
    let aKaede = true
    modele.visible = false
    function porte(time) {
      if (aKaede) return
      const h = st.hero(), v = min(1, (h.speed || 0) / 6), bal = st.calme ? 0 : 0.05 * v * sin(time * 11)
      besace.root.visible = !masque
      besace.root.position.set(h.x + 0.25 * cos(h.yaw) + 0.03 * sin(h.yaw), h.y + 0.74 + 0.4 * abs(bal), h.z - 0.25 * sin(h.yaw) + 0.03 * cos(h.yaw))
      besace.root.rotation.set(bal, h.yaw - PI / 2, 0.12 * v)
      besace.reste(sac / TOTAL)
    }

    // -------------------------------------------------------- Who opens, and how
    const eclaire = (a, h = 0.5) => lum.ajoute(devant(a, a.haut ? 0.5 : 0.9, 0, a.haut ? 0.3 : h), { power: 5, soft: 1.7, souffle: 0.05 })
    const note = (l, f = AIR[accords++ % 8]) => {
      st.bell(f)
      // Whoever plays fast hears the second voice.
      if (serie > 5) st.after(0.09, () => st.bell(f * 1.5))
      const p = devant(l.a, 1.1)
      if (!l.a.haut) st.anneaux.ring({ x: p.x, y: st.floor(p.x, p.z, 0.8) + 0.05, z: p.z }, 1.7, 0xffc878, 0.8)
      eclaire(l.a)
    }
    const presents = []
    const poser = (l) => { const p = devant(l.a, 1.36, l.a.g === 'serrure' ? -0.3 : l.a.cote || 0), o = offrande(st.root, st.mat, l.a.qui); o.position.set(p.x, st.floor(p.x, p.z, 0.8), p.z); o.rotation.y = l.a.yaw; l.claire = true; if (l.a.qui === 'examen.ritsu') poulette(l); return o }
    let capitaine = null
    function poulette(l) { const q = devant(l.a, 1.2, 0.75), p = poule(st.root, st.mat); p.root.position.set(q.x, st.floor(q.x, q.z, 0.8), q.z); p.root.rotation.y = l.a.yaw + 0.5; capitaine = p; st.add({ clear: () => p.root.removeFromParent() }) }
    // Somebody one knows comes out, with their lamp in the thing one knows them by.
    function sort(l, fin = () => note(l)) {
      const { a } = l, id = a.qui, dedans = devant(a, 0.02), dehors = devant(a, 0.86, a.cote || 0)
      mets(id, { x: dedans.x, z: dedans.z }, a.yaw).mood('joie')
      const o = offrande(st.root, st.mat, id)
      gens[id].pose.carry = { object: o, where: 'chest', at: [0, -0.06, -0.36] }
      marche(id, { x: dehors.x, z: dehors.z, yaw: a.yaw }, 1.35, () => {
        gens[id].pose_('accroupi')
        st.after(0.5, () => { gens[id].pose.carry = null; st.after(0.08, () => { o.removeFromParent(); poser(l); fin() }) })
        st.after(1.15, () => { gens[id].pose_(null); st.after(0.3, () => { tourne(id, vers(gens[id].p, st.hero())); gens[id].gesture('salut') }) })
      })
      presents.push(id)
    }
    function ouvre(l) {
      const { a } = l, connu = a.qui && a.qui !== 'trois'
      if (a.g === 'bras') { l.pose(); return note(l) }
      l.surLampe = () => note(l)
      l.ouvre({ seul: !!connu, vite: a.grince ? 0.34 : 1 })
      // The one that creaks. The whole street knows.
      if (a.grince) for (const [s, f] of [[0.1, 131], [0.5, 139], [0.95, 156]]) st.after(s, () => st.bell(f))
      else st.bell(165)
      if (connu) st.after(0.3, () => sort(l))
    }
    // The letter is there. The door thinks it over, and the player is already further.
    function arrive(l) {
      const { a } = l
      servis.add(a.i)
      run.plis = [...servis]
      l.recu()
      st.bell(a.nuit ? 87 : 147)
      const p = l.fente()
      st.poussiere.spray(p, { count: 5, color: 0xf0e4c6, speed: 1.1, up: 0.8, size: 0.03, life: 0.5, fall: 3 })
      if (a.g === 'serrure') return st.after(0.7, finale)
      if (a.hesite) return st.after(0.9, () => { l.tait = false; l.baille(0.17); st.bell(196); st.after(1.7, () => { l.baille(0); st.after(0.4, () => { l.refuse(); st.bell(87) }) }) })
      if (a.nuit) return st.after(0.3, () => l.refuse())
      // Nobody is in: she is at the other end of the street. Her answer was there first.
      if (a.relais) return st.after(0.35, () => { l.refuse(); note(l) })
      if (a.ferme) return st.after(1.2, () => { l.refuse(); st.bell(98) })
      if (a.g === 'bras') { rue.geste.ferme = 1; rue.geste.tate = 0; st.after(0.4, () => { rue.geste.but = 0 }); return st.after(1.3, () => ouvre(l)) }
      if (a.fenetre) l.surLampe = null
      st.after(0.3 + 0.6 * ((a.i * 0.618) % 1), () => ouvre(l))
    }

    // ---------------------------------------------------------------- The letters
    let serie = 0, depuis = 9
    const rubans = Array.from({ length: 4 }, () => st.add(trainee(st.root, 0xffd9a0, 16, 0.035)))
    let ruban = 0
    const lettre = () => { const m = modele.clone(); m.visible = true; st.root.add(m); return m }
    function lance(l, h, enAir) {
      const { a } = l, haut = a.haut
      // Third time at the same window: the arm has learnt.
      const ok = haut ? enAir || h.y > 2.2 || (l.rate || 0) > 1 : a.g === 'panier' ? rue.panier.bas() || (l.rate || 0) > 1 : true
      const f = ok ? l.fente() : haut ? devant(a, 0.12, 0.3, -0.75) : devant(a, 0.3, 0.1, -1.6), depart = { x: h.x + 0.3 * sin(h.yaw + PI) + 0.2 * cos(h.yaw), y: h.y + 1.25, z: h.z + 0.3 * cos(h.yaw + PI) - 0.2 * sin(h.yaw) }
      sac--
      froid = 0.2
      serie = depuis < 1.5 ? serie + 1 : 1
      depuis = 0
      partis.add(a.i)
      const r = rubans[ruban++ % 4]
      r.hide()
      vols.push({ m: lettre(), r, a: depart, b: f, l, ok, t: 0, dur: 0.2 + plat(depart, f) * 0.026, c: (vols.length % 2 ? 1 : -1) * 0.5 })
      if (haut && ok) aSaute++
      st.bell(523 + 40 * min(6, serie))
    }
    function vole(dt, time) {
      for (const v of [...vols]) {
        v.t += dt / v.dur
        const k = min(1, v.t), b = v.ok && v.l.a.g === 'panier' ? v.l.fente() : v.b, s = sin(PI * k), dx = b.x - v.a.x, dz = b.z - v.a.z, d = hypot(dx, dz) || 1
        v.m.position.set(v.a.x + dx * k + (dz / d) * v.c * s, v.a.y + (b.y - v.a.y) * k + 0.35 * s, v.a.z + dz * k - (dx / d) * v.c * s)
        v.m.rotation.set(0.25 * s, time * 26, 0.2)
        v.r.push(v.m.position)
        if (v.t < 1) continue
        vols.splice(vols.indexOf(v), 1)
        st.after(0.12, () => v.r.hide())
        if (v.ok) { v.m.removeFromParent(); arrive(v.l); continue }
        // Against the wall, and down.
        partis.delete(v.l.a.i)
        v.l.rate = (v.l.rate || 0) + 1
        run.tombes = (run.tombes || 0) + 1
        st.bell(110)
        const q = devant(v.l.a, 1.7, 0.4 + 0.7 * (Math.random() - 0.5))
        tombe(v.m, { ...v.b }, { x: q.x, z: q.z })
      }
      for (const p of [...perdus]) {
        if (p.t < 1) {
          p.t = min(1, p.t + dt / p.dur)
          const k = p.t
          p.m.position.set(p.a.x + (p.p.x - p.a.x) * k, p.a.y + (p.p.y - p.a.y) * k * k + p.saut * sin(PI * k), p.a.z + (p.p.z - p.a.z) * k)
          p.m.rotation.set(sin(time * 7) * (1 - k), p.m.rotation.y + dt * 6 * (1 - k), sin(time * 9) * 0.5 * (1 - k))
          continue
        }
        if ((p.bat -= dt) <= 0) { p.bat = 1.3; st.anneaux.ring({ ...p.p, y: p.p.y + 0.03 }, 0.8, 0xffd9a0, 0.9) }
      }
    }
    function tombe(m, a, b, saut = 0) {
      const y = st.floor(b.x, b.z, 1.2) + 0.03
      perdus.push({ m, a, p: { x: b.x, y, z: b.z }, t: 0, dur: max(0.35, (a.y - y) * 0.26), saut, bat: 0.2 })
    }
    function ramasse(h) {
      for (const p of [...perdus]) if (p.t >= 1 && plat(p.p, h) < 1.3 && abs(h.y - p.p.y) < 1.6) {
        perdus.splice(perdus.indexOf(p), 1)
        p.m.removeFromParent()
        sac++
        st.bell(659)
        st.poussiere.spray(p.p, { count: 6, color: 0xf0e4c6, speed: 1, up: 1.2, size: 0.03, life: 0.5, fall: 3 })
      }
    }
    function viser(l) { if (vise === l) return; vise?.vise(false); vise = l; l?.vise(true) }
    // Counted once they have arrived: the one before last may still miss its window.
    const seule = () => servis.size >= ADRESSES.length - 1
    // What the arm would reach now: near, ahead, and on the right side of its wall.
    function cherche(h, enAir) {
      const cap = st.game.yaw?.() ?? h.yaw
      let mieux = null, valeur = 1e9
      for (const l of lots) {
        const { a } = l
        if (partis.has(a.i) || (a.g === 'serrure' && !seule())) continue
        const f = l.fente(), dx = f.x - h.x, dz = f.z - h.z, d = hypot(dx, dz)
        if (d > (a.haut ? 9 : 9.5)) continue
        if (-(h.x - a.x) * sin(a.yaw) - (h.z - a.z) * cos(a.yaw) < 0.25) continue
        const regard = d < 0.5 ? 1 : max(-sin(cap) * dx - cos(cap) * dz, -sin(h.yaw) * dx - cos(h.yaw) * dz) / d
        if (d > 4 && regard < -0.25) continue
        const v = d * (1.4 - 0.4 * regard) * (l === vise ? 0.82 : 1) + (a.haut ? (enAir ? -4 : 1.6) : enAir ? 1.5 : 0)
        if (v < valeur) { valeur = v; mieux = l }
      }
      return mieux
    }

    // ------------------------------------------------ The goat, who likes paper
    const vache = { e: 'attend', t: 0, arret: 0, prochain: 2, bouche: lettre(), vue: 0 }
    vache.bouche.visible = false
    const avance = (q, v) => gens[BETE].vers(q, v, { stop: 0.3 })
    function chevre(dt, h) {
      const a = gens[BETE], p = a.p, d = plat(p, h), dort = h.z > 57
      vache.t += dt
      if (vache.e === 'attend') {
        if (h.z > 15.5 && d < 11) { vache.e = 'suit'; vache.vue = 6; a.tenu = null; a.libre = true; st.bell(123) }
        return
      }
      vache.vue -= dt
      if (vache.e === 'suit') {
        // Two steps behind, always. Across the tower she takes her own way.
        if ((h.z < 71) !== (p.z < 71) && d < 40) { if (h.z > 71 && p.z > 57) a.put({ x: 1.4, z: 79.6, yaw: PI }); else if (h.z < 71 && p.z < 83) a.put({ x: 1.4, z: 60.4, yaw: 0 }) }
        const q = de({ x: h.x, z: h.z, yaw: h.yaw }, -1.5, 0.55)
        if (d > 2.3) avance(q, d > 9 ? 8.5 : 3.6 + 0.45 * d)
        else { a.halte(); a.face(h) }
        vache.arret = d < 2.6 && (h.speed || 0) < 1.1 ? vache.arret + dt : 0
        if (!dort && vache.t > vache.prochain && vache.arret > 1.25 && sac > 1) {
          sac--
          vache.e = 'vole'
          vache.t = 0
          vache.vue = 5
          vache.bouche.visible = true
          run.chevre4 = (run.chevre4 || 0) + 1
          st.bell(415)
          st.after(0.12, () => st.bell(311))
          const s = p.z > 40 ? -1 : 1
          vache.fuite = { x: clamp(h.x + (h.x > 0 ? -2.6 : 2.6), -2.8, 2.8), z: p.z + s * 8.5 }
          a.face(null)
          a.vers(vache.fuite, 6.4, { stop: 0.5 })
        }
        return
      }
      // Eight metres away, and she chews.
      if (!a.occupe) a.halte()
      const g = de({ x: p.x, z: p.z, yaw: a.yaw }, 0.8, 0, 0.92 + 0.02 * sin(vache.t * 14))
      vache.bouche.position.set(g.x, p.y + g.y - (p.y ?? 0), g.z)
      vache.bouche.rotation.set(0.3 + 0.12 * sin(vache.t * 14), a.yaw, 0.2)
      const rend = () => { vache.bouche.visible = false; vache.e = 'suit'; vache.t = 0; vache.prochain = 11 }
      if (d < 1.55 && vache.t > 0.5) { rend(); sac++; st.bell(659) } else if (vache.t > 15) { const m = lettre(); rend(); tombe(m, g, de({ x: p.x, z: p.z, yaw: a.yaw }, 1.1)) }
    }

    // --------------------------------------------------------------------- The shots
    const vif = (l, cam, extra) => plan(l, { ...cam, ...extra }), pt = (x, y, z) => ({ x, y, z })
    const kd = { ...K, yaw: vers(K, D) }, hd = { ...D, yaw: vers(D, K) }
    const elle = (s = 1, d = 1.5) => ({ from: de(kd, d, 0.55 * s, 1.5), from2: de(kd, d - 0.14, 0.5 * s, 1.48), to: de(kd, 0, 0.04 * s, 1.4), fov: 34 })
    const moi = (s = 1, d = 1.6) => ({ from: de(hd, d, 0.6 * s, 1.52), from2: de(hd, d - 0.12, 0.55 * s, 1.5), to: de(hd, 0, 0.05 * s, 1.38), fov: 35 })
    const deux = { from: pt(2.5, 1.5, -31.6), from2: pt(2.2, 1.45, -31.3), to: pt(-0.2, 1.15, -28.9), fov: 38 }
    function ouverture() {
      const l = c.ouvre
      cache(false)
      st.place(D.x, D.z, hd.yaw, 0)
      mets(KA, K, kd.yaw, 'tient').mood('calme')
      gens[KA].pose.carry = { object: besace.root, where: 'chest', at: [0, 0.02, -0.3] }
      voile.vers(0, 0.9)
      joue([
        vif(null, { from: pt(1.9, 3.1, -18.6), from2: pt(1.5, 2.3, -21.4), to: pt(-0.3, 1.9, -29.5) }, { fov: 44, seconds: 3.4 }),
        vif(l[0], deux, { plus: 0.2, start: () => { gens[KA].gesture('donne'); st.after(0.5, donne) } }),
      ], () => {
        // Ten at a time, over the crate. That is how one is hired here.
        donne()
        cache(true)
        va('attrape')
        but = c.attrape
        liasses = paquets(st, {
          oeil: OE, cap: vers(OE, K), caisse: { ...de(kd, 0.1, 0.82), y: 0, yaw: kd.yaw }, sac: (g) => sacoche(g, st.mat),
          dela: (x) => ({ ...de(kd, 0.42, x < 0 ? 0.3 : -0.3), y: 1.12 }),
          elan: (m) => gens[KA].pose_(m ? { g: 'elanD', d: 'elanG' }[m] : null, { k: 0.55 }),
        })
        liasses.montre()
        voile.vers(0, 0.3)
        st.after(0.45, () => recit.dis(l.slice(1, 7)))
      })
      suite_ = () => joue([
        vif(l[7], elle(1, 1.3), { fov: 32, plus: 0.1, start: () => cache(false) }),
        vif(null, elle(1, 1.22), { fov: 31, seconds: 1.5, start: () => { donne(); gens[KA].pose_('chut') } }),
        // The whole street, and a thread of light under every door.
        vif(null, { from: pt(1.7, 2.1, -31.2), from2: pt(1.1, 3.3, -32.4), to: pt(0, 1.6, -14), to2: pt(0, 1.2, -8) }, { fov: 54, seconds: 3, start: () => st.place(D.x, D.z, PI, 0) }),
      ], () => { donne(); jeu() })
    }
    let liasses = null, suite_ = null
    const OE = { ...de(kd, 2.75, -0.15), y: 1.5 }
    st.add({ clear: () => liasses?.clear() })
    function donne() { if (!aKaede) return; gens[KA].pose.carry = null; gens[KA].pose_(null); st.after(0.08, () => { st.root.add(besace.root); aKaede = false }); st.bell(294) }
    function jeu() {
      cache(false)
      const h = st.hero()
      st.place(h.x, h.z, PI, h.y)
      but = c.but
      va('jeu')
    }
    const RE = lots.find((l) => l.a.relais).a
    // The tower stands in the middle of the street. One goes over it.
    function passe(sud) {
      const h = { x: 0, z: 59 }
      joue(sud ? [
        vif(null, { from: pt(2.6, 0.9, 54.6), from2: pt(2.3, 0.8, 55.2), to: pt(0, 1.4, 60), to2: pt(0, 13, 66) }, { fov: 52, seconds: 2.2, start: () => { cache(false); st.place(h.x, h.z, PI, st.floor(h.x, h.z, 1)) } }),
        // Dark down to the gate.
        vif(null, { from: pt(0, 29, 71), from2: pt(0, 24, 80), to: pt(0, 4, 104), to2: pt(0, 1, 128) }, { fov: 50, seconds: 3.6, start: () => { cache(true); st.bell(98); st.after(1.4, () => st.bell(73)) } }),
        // But for one lamp, on a stool, in front of the door where one lives.
        vif(null, { from: devant(RE, 4.6, -1.5, 0.75), from2: devant(RE, 3.7, -1.15, 0.85), to: devant(RE, 0.5, 0.1, 0.85) }, { fov: 38, seconds: 3.2, start: () => { st.bell(262); st.after(0.35, () => st.bell(392)) } }),
      ] : [vif(null, { from: pt(0, 29, 71), from2: pt(0, 26, 64), to: pt(0, 4, 40), to2: pt(0, 1, 20) }, { fov: 50, seconds: 2.6, start: () => cache(true) })], () => { cache(false); const q = sud ? SUD : NORD; st.place(q.x, q.z, sud ? PI : 0, 0); arrivee = { ...q }; if (sud) but = c.but2; va('jeu') })
    }

    // ------------------------------------------------------------- The last door
    let verrou = null, pivote = null
    const SE = serrure.a, seuil = devant(SE, 3.3, -0.4), PAS = { x: seuil.x - 0.6, z: seuil.z + 1.5 }
    function finale() {
      serrure.tait = true
      serrure.refuse()
      but = ''
      run.fin4 = 1
      const sol = (p, y) => ({ ...p, y: st.floor(p.x, p.z, 1) + y }), a = (av, co, y) => { const q = devant(SE, av, co); return { x: q.x, y, z: q.z } }
      if (vache.e !== 'attend') gens[BETE].halte()
      vache.bouche.visible = false
      va('part')
      but = c.part
      der = null
      verrou = (k) => { const q = rue.tourne(k); st.bell([220, 233, 247, 262, 294][k]); st.bell(110); st.poussiere.spray(q, { count: 4, color: 0xffd9a0, speed: 0.7, up: 0.4, size: 0.025, life: 0.5, fall: 4 }) }
      // One has done one's job. One goes, on one's own feet. Behind, something turns.
      pivote = () => joue([
        vif(null, { from: a(1.35, 0.95, 0.7), from2: a(1.3, 0.9, 1.75), to: a(0.1, 0.45, 0.72), to2: a(0.1, 0.45, 1.78) }, { fov: 36, seconds: 4.4, start: () => { cache(false); st.place(PAS.x, PAS.z, PI, st.floor(PAS.x, PAS.z, 1)); if (vache.e !== 'attend') mets(BETE, { x: PAS.x - 1.6, z: PAS.z - 1.4 }, PI); for (const [k, s] of [[1, 0.7], [2, 1.5], [3, 2.2], [4, 3.6]]) st.after(s, () => verrou(k)) } }),
        vif(null, { from: a(4.4, 2.2, 1.5), from2: a(3.9, 1.9, 1.35), to: a(0.4, 0, 1.0), to2: a(1.0, -0.1, 0.8) }, { fov: 40, seconds: 5.2, start: () => {
          for (let k = 0; k < 5; k++) if (!rue.verrous[k].but) verrou(k)
          st.place(PAS.x, PAS.z, vers(PAS, SE), st.floor(PAS.x, PAS.z, 1))
          serrure.ouvre({ seul: true, vite: 0.5 })
          st.bell(131)
          st.after(0.7, () => sort(serrure, () => { note(serrure, neuvieme * 2); st.after(0.12, () => st.bell(neuvieme)) }))
        } }),
        vif(null, { from: a(2.7, 0.75, 1.5), from2: a(2.5, 0.68, 1.48), to: a(0.86, 0, 1.34) }, { fov: 33, seconds: 3, start: () => { if (!serrure.claire) { mets(HI, devant(SE, 0.86), SE.yaw); gens[HI].pose.carry = null; poser(serrure); note(serrure, neuvieme * 2) } gens[HI].pose_(null).mood('joie'); gens[HI].gesture('oui') } }),
        // One lamp, and all the dark behind it.
        vif(null, { from: { x: PAS.x + 1.4, y: 2.3, z: PAS.z + 5.4 }, from2: { x: PAS.x + 1.2, y: 3.1, z: PAS.z + 6.6 }, to: sol({ x: PAS.x + 0.9, z: PAS.z - 1.6 }, 0.9), to2: { x: 0.8, y: 1.2, z: 96 } }, { fov: 46, seconds: 3.2 }),
      ], () => { cache(true); va('billet'); st.bell(330) })
    }

    // ------------------------------------------------------------- What was served before
    function reprends() {
      for (const l of lots) {
        const { a } = l
        if (!servis.has(a.i)) continue
        const oui = !a.nuit && !a.ferme && !a.relais && a.g !== 'serrure'
        if (a.g === 'bras') { l.tel(true); rue.geste.k = rue.geste.but = 0; rue.geste.ferme = 1 } else l.tel(oui)
        if (oui) { accords++; eclaire(a); if (a.qui && a.qui !== 'trois') poser(l) }
      }
      const z = max(-26, ...[...servis].map((i) => ADRESSES[i].z)), q = abs(z - 71) < 10 ? SUD : { x: 0, z }
      mets(KA, K, PI, 'bras')
      aKaede = false
      st.place(q.x, q.z, PI, st.floor(q.x, q.z, 1.4))
      voile.vers(0, 1)
      jeu()
    }

    lots.find((l) => l.a.fenetre)?.pose()
    // The relay has said yes before anybody.
    { const l = lots.find((q) => q.a.relais), p = devant(l.a, 1.3), o = offrande(st.root, st.mat, KA); o.position.set(p.x, st.floor(p.x, p.z, 0.8), p.z); o.rotation.y = l.a.yaw; l.claire = l.tait = true; eclaire(l.a) }
    mets(BETE, { x: 0.8, z: 24.6 }, 0.1)
    // What a careful player would do.
    let bascule = 0
    st.aide = () => {
      const h = st.hero()
      if (etape === 'billet') return { act: u > 2.4 && (bascule = !bascule) }
      if (etape === 'attrape') { const d = liasses?.but ?? 0; return { x: abs(d) < 0.04 ? 0 : clamp(d * 6, -1, 1) } }
      if (etape === 'part' || etape === 'entend') return { go: { x: 0, z: 127 }, stop: 1 }
      if (etape !== 'jeu') return {}
      // Never on a fixed beat: a slow hand would always fall beside it.
      bascule = Math.random() < 0.6
      const cote = (q) => { if ((q.z > 71) === (h.z > 71)) return null; const g = h.z > 71 ? { x: 0, z: 79.7 } : NORD; return { go: g, stop: 0.5, act: plat(h, g) < 1.4 && !vise && !bascule } }
      if (vache.e === 'vole' && vache.t > 1.2) return { go: gens[BETE].p, stop: 0.6, sprint: true }
      const p = perdus.filter((q) => q.t >= 1).sort((a, b) => plat(a.p, h) - plat(b.p, h))[0]
      if (p) return cote(p.p) ?? { go: p.p, stop: 0.3 }
      const l = lots.find((q) => !partis.has(q.a.i))
      if (!l) return {}
      const g = devant(l.a, l.a.rond ? 2.6 : 3.6), autre = cote(g)
      if (autre) return autre
      const d = plat(g, h), la = vise === l, air = h.grounded === false
      const pret = la || d > 1.2 ? g : devant(l.a, 1.6)
      return { go: { x: pret.x, z: pret.z }, stop: 0.7, sprint: d > 6, jump: l.a.haut && d < 1.6 && !air, act: la && !bascule && (l.a.haut ? air : l.a.g === 'panier' ? rue.panier.bas() : true) }
    }
    st.etat = () => { const h = st.hero(); return { etape, sac, servis: servis.size, terre: perdus.map((p) => p.p.x.toFixed(1) + '/' + p.p.z.toFixed(1)).join(' ') || 0, vols: vols.length, chevre: vache.e, vise: vise?.a.i ?? '-', x: h.x.toFixed(1), z: h.z.toFixed(1), manque: lots.filter((l) => !partis.has(l.a.i)).slice(0, 4).map((l) => l.a.i).join('+') } }
    if (servis.size) reprends(); else ouverture()

    return {
      update(dt, time, input = {}) {
        u += dt
        silence += dt
        froid -= dt
        depuis += dt
        conseil -= dt
        const film = st.update(dt, time, input), h = st.hero()
        recit.update(dt)
        rue.update(dt, time, h)
        capitaine?.pose(time, dt, 0, null)
        vole(dt, time)
        porte(time)
        for (const id of presents) { const a = gens[id], loin = plat(a.p, h) > 42; if (loin === a.visible) a.show(!loin) }
        if (film) { der = film.view; voile.suit(der?.from ?? h); return st.cine(film) }
        if (fini) return { done: true }

        if (etape === 'billet' || etape === 'verso' || etape === 'sort') {
          // The bag is empty but for one. There is no house left.
          const cap = vers(PAS, { x: 0, z: 131 }), oeil = { x: PAS.x, y: st.floor(PAS.x, PAS.z, 1) + 1.5, z: PAS.z }
          der = { from: oeil, to: de({ x: oeil.x, y: 0, z: oeil.z, yaw: cap }, 3, 0, oeil.y - 0.5 + 0.02 * sin(time * 0.8)), fov: 44 }
          st.tiens(der, 44)
          voile.suit(oeil)
          if (etape === 'billet') {
            if (!essais && u > 0.7) { essais = 1; sac = 0; papier.montre(ctx.save?.name || 'Toi'); st.bell(440) }
            if ((u > 2.6 && input.pressed) || u > 11) { va('verso'); papier.cache(); essais = 0 }
          } else if (etape === 'verso') {
            if (!essais && u > 0.55) { essais = 1; papier.montre(c.question); st.bell(494) }
            if ((u > 2.8 && input.pressed) || u > 6) { va('sort'); silence = 0 }
          } else if (silence > 0.4) { if (!ferme) { ferme = true; voile.vers(1, 1) } if (silence > 1.9) fini = true }
          return { hold: true, view: der, goal: '', text: etape === 'billet' && u > 2.6 ? st.touche() + ' : ' + c.retourne : '' }
        }
        if (etape === 'attrape') {
          der = { from: { ...OE, y: OE.y + 0.005 * sin(time * 1.6) }, to: { x: K.x, y: 1.12, z: K.z }, fov: 50 }
          st.tiens(der, 50)
          voile.suit(der.from)
          liasses.update(dt, time, clamp(input.x || 0, -1, 1))
          if (liasses.fini && u > 1 && !recit.parle) { liasses.clear(); liasses = null; suite_(); return { hold: true, view: der, goal: '', text: '' } }
          return { hold: true, view: der, goal: but, text: liasses.recus < 10 ? liasses.recus * 6 + ' / 60' : '' }
        }
        if (etape === 'part' || etape === 'entend') {
          voile.suit(st.game.camera?.position ?? h)
          if (etape === 'part' && u > 1.2 && (plat(h, SE) > 7 || u > 16)) { va('entend'); verrou(0) }
          if (etape === 'entend' && u > 1.15) { pivote(); return { hold: true, view: der ?? undefined, goal: '', text: '' } }
          return { goal: etape === 'part' ? but : '', text: '', target: etape === 'part' ? { name: 'La grande porte', x: 0, z: 130 } : undefined }
        }
        if (etape !== 'jeu') return { goal: '', text: '' }

        // ------------------------------------------------------------ In the street
        voile.suit(st.game.camera?.position ?? h)
        const enAir = h.grounded === false && h.y > st.floor(h.x, h.z, h.y) + 0.35
        for (const l of lots) if (l.a.nuit && !partis.has(l.a.i) && l.a.g !== 'serrure') l.tait = plat(l.a, h) < 7.5
        const main = lots[ADRESSES.findIndex((a) => a.g === 'bras')]
        if (!servis.has(main.a.i)) { const pres = plat(main.a, h) < 13; rue.geste.but = pres ? 1 : 0; rue.geste.tate = pres ? 1 : 0; main.baille(pres ? 1 : 0) }
        ramasse(h)
        chevre(dt, h)
        // Back over the tower: only for whoever has turned round and still owes a letter there.
        const retour = h.z > 79 && h.z < 81.8 && abs(h.x) < 4.5 && cos(h.yaw) > 0.5 && (perdus.some((p) => p.p.z < 71) || lots.some((l) => !partis.has(l.a.i) && l.a.z < 71))
        viser(sac > 0 && !retour ? cherche(h, enAir) : null)
        // Just landed: a finger still on the key must not send one straight back.
        if (arrivee && (plat(arrivee, h) > 2.6 || u > 5)) arrivee = null
        const passage = arrivee ? 0 : retour ? -1 : !vise && abs(h.x) < 4.5 && h.z > 56.5 && h.z < 62.4 ? 1 : 0
        if (vise && !partis.has(vise.a.i) && servis.size < 4) st.invite(st.touche(), c.lance)
        if (passage) st.invite(st.touche(), c.tour)
        if (input.pressed && u > 0.2) {
          if (vise && froid <= 0) lance(vise, h, enAir)
          else if (passage) { passe(passage > 0); return st.cine({ view: null }, { hold: false }) }
        }
        // Where the next one is, once nothing is within reach.
        vaste = vise ? 0 : vaste + dt
        let cible = null
        if (vache.e === 'vole' && vache.t > 1) cible = { name: 'Caporal', ...gens[BETE].p }
        else if (perdus.length) {
          const p = [...perdus].sort((a, b) => plat(a.p, h) - plat(b.p, h))[0].p
          cible = (p.z > 71) === (h.z > 71) ? { name: 'Un pli', ...p } : { name: 'La tour', ...(h.z > 71 ? SUD : NORD) }
        }
        else if (vaste > 1.2) {
          const reste = lots.filter((l) => !partis.has(l.a.i) && (l.a.g !== 'serrure' || seule())), cote = reste.filter((l) => (l.a.z > 71) === (h.z > 71)), l = cote.sort((a, b) => plat(a.a, h) - plat(b.a, h))[0]
          if (l) cible = { name: NOMS[l.a.g], x: l.a.x, z: l.a.z }
          else if (reste.length) cible = { name: 'La tour', ...(h.z > 71 ? SUD : NORD) }
        }
        const text = perdus.length && (vaste > 0.6 || conseil > 0) ? perdus.length + ' ' + (perdus.length > 1 ? 'plis' : 'pli') + ' ' + c.terre : vache.e !== 'attend' && vache.vue > 0 ? c.chevre : vise?.a.haut && !enAir && aSaute < 3 ? c.saute : vise?.a.g === 'panier' && !rue.panier.bas() ? c.panier : seule() && sac === 2 ? c.dernier : sac + (sac > 1 ? ' plis ' : ' pli ') + c.sac
        return { goal: but, text, target: cible ?? undefined }
      },
      clear() { for (const a of Object.values(gens)) { a.pose.carry = null; a.pose.reach = null } st.clear() },
    }
  },
}
