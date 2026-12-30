// First phase: learn the shoes, learn the word, borrow the cloak.
import { build, brazier, glow, shapes } from '../action/props.js'
import * as D from './decor.js'
import { nuit, devant, vers, voile } from './nuit.js'
import { garde, rondes } from './gardes.js'
import { eclaireuse } from './amis.js'
import { phares } from './battue.js'
import { dire } from './texte.js'

const duree = (s) => 1.5 + s.split(/\s+/).length / 2.9

export function reperage(ctx) {
  const n = nuit(ctx, 0), { st, q, map, h, j, r, t: { semelles, reperes, infos } } = n
  const patrouilles = rondes(n, { combien: 4 }), rino = eclaireuse(n)
  const cherche = 3
  phares(n, r.phares, [q.feu, q.feu2, q.linge])
  let etape = 'ronde', marques = 0, minuteur = 0

  // ---- Watching
  const vus = patrouilles.map((g) => ({ g, k: 0, rond: n.rond(g.p, 1.05, 0x7fe0ff), traces: null }))
  function observe(dt) {
    let but = null, pres = Infinity
    for (const v of vus) {
      const { g } = v, d = Math.hypot(g.p.x - h.x, g.p.z - h.z)
      v.rond.move({ x: g.p.x, y: map.height(g.p.x, g.p.z) || g.p.y, z: g.p.z })
      if (g.connu) continue
      if (d < pres) [but, pres] = [v, d]
    }
    if (!but) return null
    const { g } = but, haut = h.y - h.sol > 2.2, voit = pres > 2.5 && pres < (haut ? 32 : 26) && (haut ? n.surplomb(h, g.p) : n.ligne(h, g.p))
    but.voit = voit && g.voit(h) === 0
    if (but.voit) {
      but.k = Math.min(1, but.k + dt / 3.6)
      but.rond.fill(but.k)
      n.progres()
      if (but.k >= 1) marque(but)
    }
    return but
  }
  function marque(v) {
    const { g } = v, { nom, dit } = semelles.marques[g.habitude]
    g.connu = true
    g.nom = nom
    marques++
    n.carnet.connues = [...new Set([...(n.carnet.connues ?? []), g.habitude])]
    v.rond.tint(0x63e08a)
    v.rond.fill(0)
    st.bell(660)
    n.ondes.ring(g.p, 3, 0x7fe0ff)
    // His whole round appears on the ground, printed by his own soles.
    const fil = q.along(q.rondes[patrouilles.indexOf(g)]), pas = Math.min(46, Math.floor(fil.length / 0.9)), tr = D.empreintes(st.root, st.mat, pas)
    for (let i = 0; i < pas; i++) {
      const c = fil.at(i * 0.9), s = (i % 2 ? 1 : -1) * 0.14
      tr.set(i, { x: c.x + s * Math.cos(c.yaw), y: q.hauteur(c) + 0.03, z: c.z - s * Math.sin(c.yaw), yaw: c.yaw })
    }
    n.say('rino', dit, { urgent: true })
    if (marques === 4) {
      n.exploit('rondes')
      st.after(6, () => n.say('rino', semelles.quatre))
    }
    if (marques === cherche && etape === 'ronde') {
      minuteur = 6.5
      etape = 'souffle'
    }
  }

  // ---- The two guards by the fire
  brazier(st.root, st.mat, q.feu)
  brazier(st.root, st.mat, q.feu2)
  const flammes = [q.feu, q.feu2].map((f) => glow(st.root, { x: f.x, y: f.y + 1.2, z: f.z, r: 0.16, color: 0xff9a3a, power: 3 }))
  const autour = (f, a) => map.nearest(f.x + 1.5 * Math.sin(a), f.z + 1.5 * Math.cos(a)) ?? f
  const duo = [['patient', 0.5], ['oublieux', -0.9]].map(([qui, a]) => garde(n, {
    nom: n.qui(qui), qui: n.corps(qui), poste: autour(q.feu, a), yaw: 0, vue: 8, angle: 0.95, court: false, connu: true, couleur: 0xffc46a,
  }))
  const [patient, oublieux] = duo
  const oreille = 10.5, portee = n.rond(q.feu, oreille, 0x7fe0ff)
  portee.show(false)
  let ligne = 0, lit = 0, silence = 0, frisson = 9, tourne = 0, pret = 0, feu = q.feu, marche = false, entend = false
  function causerie(dt) {
    const milieu = { x: (patient.p.x + oublieux.p.x) / 2, z: (patient.p.z + oublieux.p.z) / 2 }, d = q.ecart(h, milieu)
    entend = d < oreille && Math.abs(h.y - patient.p.y) < 6
    portee.show(ligne < semelles.causerie.length)
    portee.move({ ...milieu, y: patient.p.y })
    portee.tint(entend ? 0x63e08a : 0x7fe0ff)
    if (!marche) for (const [g, o] of [[patient, oublieux], [oublieux, patient]]) if (g.etat === 'poste' && !(g === oublieux && tourne > 0)) g.fixe(vers(g.p, o.p))
    // The forgetful one is cold in the back, always when it matters.
    if (d < 16 && !marche && ligne < semelles.causerie.length) {
      if (tourne > 0) {
        tourne -= dt
        if (tourne < 1.9) oublieux.fixe(vers(oublieux.p, h) + 0.7 * Math.sin(tourne * 3.2))
      } else if ((frisson -= dt) <= 0 && lit < 0.3) {
        frisson = 11
        tourne = 3.1
        lit = 2.6
        oublieux.pers.gesture('non')
        // A warning first, between two lines: a second to step out of the way.
        n.remark('rino', semelles.frisson, { every: 1, urgent: true })
      }
    }
    if (ligne >= semelles.causerie.length) return true
    // Gone to look at a noise: the conversation waits for them.
    if (!marche && duo.some((g) => g.etat !== 'poste')) return false
    if (!entend) {
      silence += dt
      if (silence > 4 && silence - dt <= 4 && ligne > 0) {
        n.say(...semelles.fil[0])
        st.after(3, () => n.say(...semelles.fil[1]))
      }
      return false
    }
    if (silence > 4) lit = Math.max(lit, 1)
    silence = 0
    n.progres()
    // They only start once the hero has been told to listen.
    if ((lit -= dt) > 0 || !pret || n.temps < pret) return false
    const [qui, texte, effet] = semelles.causerie[ligne++]
    n.say(qui, texte, { urgent: true })
    lit = duree(n.dire(texte))
    if (effet === 'marche') st.after(2.4, change)
    return false
  }
  function change() {
    marche = true
    st.after(1.2, () => n.say('rino', semelles.suivre))
    let restent = 2
    duo.forEach((g, i) => g.va(q.route(g.p, autour(q.feu2, i ? -0.9 : 0.5)), 2.1 * r.allure, () => {
      if (--restent) return
      marche = false
      feu = q.feu2
      frisson = 7
    }))
  }

  // ---- The clothes line
  const vide = n.q.graine('linge' + n.essai).int(0, 2), cote = q.lieu ? orienter() : 0
  const linge = st.add(D.cordeALinge(st.root, st.mat, q.linge, cote, vide, n.props)), ronds = linge.places.map((p) => n.rond(q.sol(p), 1.1, 0xffd27a))
  const la = [true, true, true]
  let tinte = 0, essais = 0
  function orienter() {
    let best = 0, note = -1
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 12, k = [-1.75, 1.75].reduce((s, x) => s + map.room(q.linge.x + x * Math.cos(a), q.linge.z - x * Math.sin(a)), 0)
      if (k > note) [best, note] = [a, k]
    }
    return best
  }
  for (const c of ronds) c.show(false)
  function etendage(dt, input) {
    const d = q.ecart(h, q.linge)
    tinte -= dt
    if (d < 5 && h.vitesse > 5.2 && tinte <= 0) {
      tinte = 1.2
      st.bell(1320)
      n.bruit(q.linge, 15 * r.ouie, 0.22, { couleur: 0xffe9a0 })
      n.remark('rino', semelles.pinces, { every: 9, urgent: true })
    }
    let i = -1, pres = 1.5
    linge.places.forEach((p, k) => {
      const e = q.ecart(h, p)
      if (la[k] && e < pres) [i, pres] = [k, e]
    })
    ronds.forEach((c, k) => {
      c.show(la[k] && d < 16)
      c.fill(k === i ? st.still / 0.9 : 0)
    })
    if (i < 0 || h.air || !(st.still >= 0.9 || input.act)) return false
    n.progres()
    la[i] = false
    linge.capes[i].visible = false
    n.poussiere.spray(linge.places[i], { count: 14, color: 0x8fb6d8, up: 3 })
    if (i === vide) return true
    essais++
    // Somebody was in it. He leaves, wrapped in his dignity.
    const p = st.person({ seed: 5 + i, trade: 'garde', tones: 'lin' }, { ...linge.places[i], y: q.hauteur(linge.places[i]), yaw: 0 })
    n.remark('linge', semelles.sechoir, { every: 0, urgent: true })
    p.gesture('salut')
    p.follow(q.route(p.p, q.base), 5.5, () => voile(p, false))
    st.after(3.4, () => n.remark('rino', semelles.etendu, { every: 1 }))
    n.bruit(linge.places[i], 12 * r.ouie, 0.1)
    j.gaffe(0.4)
    return false
  }

  // ---- Films
  const capitaine = st.person(n.corps('capitaine'), { ...q.sol(devant(q.depot, q.porte.yaw, 2)), yaw: q.porte.yaw })
  function ouverture() {
    const [a, b, c] = semelles.ouverture, toit = n.oeil(q.base, 11)
    if (n.essai) return n.film([{ from: n.oeil(devant(q.base, 0.4, -9), 7), to: { x: h.x, y: h.y + 1.4, z: h.z }, seconds: 3.4, fov: 50, who: n.qui('rino'), text: n.dire(semelles.encore) }])
    n.film([
      { from: { ...toit, y: toit.y + 11 }, from2: { ...toit, y: toit.y + 4.5 }, to: { x: q.depot.x, y: q.depot.y + 1, z: q.depot.z }, seconds: 4.4, fov: 38, who: n.qui('rino'), text: n.dire(a) },
      // A patrol on its way, not too far, seen from the side where nothing will come in
      // between while it walks on: the lens follows it.
      { cadre() {
        let choix = null
        for (const { p: g, regard, pers } of patrouilles) for (const a of [0.5, -0.5, 0.9, -0.9, 0.2, 1.3, -1.3]) {
          const o = n.recul(g, regard + a, 7), vu = pers.busy ? [0, 2.5, 5, 7.5].filter((d) => n.ligne(o, pers.ahead(d), 0.7)).length : 1.5
          const note = vu - q.ecart(g, h) * 0.02 - Math.abs(a) * 0.1
          if (!choix || note > choix.note) choix = { note, g, o }
        }
        const { g, o } = choix
        return { from: n.oeil(o, 2.6), to: { get x() { return g.x }, get y() { return g.y + 1.1 }, get z() { return g.z } } }
      }, seconds: 3.8, fov: 40, who: n.qui('rino'), text: b },
      { from: n.oeil(devant(h, h.yaw, 6), 3.2), to: { x: h.x, y: h.y + 1.3, z: h.z }, seconds: 3.8, fov: 46, who: n.qui('rino'), text: c },
      ...regle(),
    ])
  }
  // What the weather changes tonight, in front of what it changes: the nearest
  // patch of leaves or water, or the street the hero is about to walk.
  function regle() {
    const text = n.t.rino.regle[r.variante]
    if (!text) return []
    const c = [...n.plaques].sort((a, b) => q.ecart(a, h) - q.ecart(b, h))[0]
    // Nothing on the ground to show tonight: the scout says it to the lens, the hero behind.
    if (!c) return [{ cadre() {
      const p = rino.p.p, from = n.oeil(n.recul(p, vers(h, p) + 0.45, 4.4), 1.6)
      rino.ancre(null, from)
      return { from, to: { x: p.x, y: p.y + 1.25, z: p.z } }
    }, follow: (oeil) => rino.ancre(null, oeil), seconds: 4, fov: 30, who: n.qui('rino'), text }]
    const o = vers(c, h)
    return [{ from: n.oeil(devant(c, o + 0.5, 6.5), 3), from2: n.oeil(devant(c, o - 0.3, 5), 2.4), to: { x: c.x, y: c.y + 0.3, z: c.z }, seconds: 4, fov: 44, who: n.qui('rino'), text }]
  }
  function recrue() {
    etape = 'recrue'
    n.enCape(true)
    st.bell(990)
    const cap = map.nearest(...Object.values(devant(h, h.yaw, 9)), 1) ?? q.linge, face = devant(h, vers(h, cap), 2.4)
    capitaine.put(q.sol(cap))
    st.after(0.1, () => capitaine.follow(q.route(cap, map.open(face.x, face.z) ? face : cap), 3.4, () => capitaine.face(h)))
    const coin = devant(h, vers(h, cap) + 1.3, 5), flanc = [1.45, -1.45].map((a) => devant({ x: (h.x + cap.x) / 2, z: (h.z + cap.z) / 2 }, vers(h, cap) + a, 6))
    // Both of them from the side, on whichever side the street is open.
    const large = flanc.find((c) => map.open(c.x, c.z)) ?? flanc[0]
    n.film([
      { from: { x: coin.x, y: h.y + 2.1, z: coin.z }, to: { x: h.x, y: h.y + 1.3, z: h.z }, seconds: 3.4, fov: 40, who: n.qui('rino'), text: semelles.cape },
      { from: n.oeil(large, 2.2), to: { x: h.x * 0.55 + cap.x * 0.45, y: h.y + 1.3, z: h.z * 0.55 + cap.z * 0.45 }, to2: { x: h.x * 0.75 + cap.x * 0.25, y: h.y + 1.3, z: h.z * 0.75 + cap.z * 0.25 }, seconds: 4.6, fov: 48, who: n.qui('capitaine'), text: semelles.recrue, start: () => capitaine.gesture('montre') },
      { from: { x: coin.x, y: h.y + 1.9, z: coin.z }, to: { x: h.x, y: h.y + 1.4, z: h.z }, seconds: 3, fov: 34, who: n.qui('rino'), text: semelles.hoche },
    ], () => (etape = 'fini'))
  }
  const cloth = D.capeDuHeros(st.root, st.mat, n.props.cape)
  cloth.show(false)
  st.add({ update(dt, time) { if (n.cape) { cloth.show(true); cloth.suit(h, dt, time) } } })
  ouverture()

  n.vue = {
    get etape() { return etape }, vus, duo, linge, vide, la, patrouilles, rino,
    get feu() { return feu }, get marche() { return marche }, get tourne() { return tourne }, get entend() { return entend },
  }
  return {
    update(dt, time, input) {
      const pause = n.tick(dt, time, input)
      flammes.forEach((f, i) => f.set(2.4 + 0.9 * Math.sin(time * 11 + i * 3)))
      if (pause) return pause
      if (etape === 'fini') return n.reussi()
      const but = observe(dt)
      if (etape === 'souffle' && (minuteur -= dt) <= 0) {
        etape = 'feu'
        if (marques < 4) n.say('rino', semelles.assez)
        st.after(4.5, () => {
          n.say('rino', semelles.feu, { urgent: true })
          pret = n.temps + duree(n.dire(semelles.feu)) - 1
        })
      }
      if (etape === 'feu' && causerie(dt)) {
        if ((lit -= dt) <= 0) {
          etape = 'linge'
          n.say('rino', n.dire(semelles.mot), { urgent: true })
          st.after(5.5, () => n.say('rino', semelles.linge, { urgent: true }))
        }
      }
      if (etape === 'linge' && etendage(dt, input)) recrue()
      if (etape === 'ronde' || etape === 'souffle') {
        const g = but?.g
        return n.statut({
          target: g && { name: reperes.ronde, x: g.p.x, z: g.p.z },
          text: but?.k > 0 && but.voit ? dire(infos.observe, { n: Math.round(but.k * 100) }) : dire(infos.restent, { n: marques, total: cherche }),
        })
      }
      if (etape === 'feu') return n.statut({ target: { name: reperes.feu, x: patient.p.x, z: patient.p.z }, text: marche && !entend ? infos.suis : !marche && duo.some((g) => g.etat !== 'poste') ? infos.cherchent : entend ? infos.ecoute : infos.sourd })
      return n.statut({ target: { name: reperes.linge, x: q.linge.x, z: q.linge.z }, text: q.ecart(h, q.linge) < 7 ? infos.grelots : infos.cape })
    },
    clear: n.clear,
  }
}
