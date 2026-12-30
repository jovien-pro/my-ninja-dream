// Third phase: the loot rings, the district gets up, and the only way out is
// where the loud one (Takeru, unless the quest says otherwise) has just led everybody.
import { cart, build, shapes, glow } from '../action/props.js'
import { along } from '../action/streets.js'
import { quartier } from './quartier.js'
import { caisse as minuterie, reponses } from './regles.js'
import * as D from './decor.js'
import { nuit, devant, tour, vers } from './nuit.js'
import { battue, phares } from './battue.js'
import { adjudante, eclaireuse } from './amis.js'
import { boites, charges, vacarmes } from './attirail.js'
import { dire } from './texte.js'

const couleurs = [0xff5a4a, 0x5aa8ff, 0xffd24a]

export function toutLeMonde(ctx) {
  const seuil = () => { const q = quartier(ctx); return { ...q.sol(devant(q.depot, q.porte.yaw, 6.5)), yaw: q.porte.yaw } }
  const n = nuit(ctx, 2, { cape: true, retour: seuil }), { st, q, map, h, j, r, essai, but, t: { debout, reperes, infos } } = n
  const luck = q.graine('debout' + essai), depart = seuil()
  let etape = 'takeru', couvertes = 0, reposOie = 0

  // ---- Cast and places
  const postes = []
  for (let i = 0; i < 6; i++) postes.push(q.lieu(q.depot, 30, 84, { libre: 2, gap: 17, loin: [q.depot, q.impasse, q.barriere, q.vacarme, ...postes] }))
  const troupes = battue(n, postes), escouades = troupes.liste, lampes = phares(n, 3 - Math.min(2, essai) + r.phares)
  const depot = D.depot(st.root, st.mat, q.depot, q.porte.yaw, n.props.depot)
  depot.ouvre(1)
  for (const x of depot.battants) st.veil(x, { r: 1.9, h: 2.3 })
  const cap = st.person(n.corps('capitaine'), { ...q.sol(devant(q.depot, q.porte.yaw + 0.5, 6)), yaw: q.porte.yaw + Math.PI })
  const oie = adjudante(n, map.nearest(depart.x + 2, depart.z + 2) ?? depart, { adoptee: n.carnet.exploits.includes('oie') }), rino = eclaireuse(n)
  oie.muette = true
  const takeru = st.person(n.corps('takeru'), { ...q.vacarme, yaw: 0 }), tambour = q.sol(devant(q.vacarme, 0.7, 1.3))
  const batterie = vacarmes[n.props.vacarme], cuisine = batterie(st.root, st.mat, map.nearest(tambour.x, tambour.z) ?? q.vacarme, 0.7)
  st.veil(cuisine.root, { r: 1.8, h: 2 })
  const montre = minuterie(r, 8), boite = boites[n.props.boite](st.root, st.mat)
  if (but.personne) boite.root.scale.setScalar(1.3)
  st.add({ update(dt, time) {
    const dos = devant(h, h.yaw, -0.34)
    if (!pose) {
      boite.root.position.set(dos.x, h.y + 0.82, dos.z)
      // Its eye blinks towards whoever follows: the player.
      boite.root.rotation.set(0, h.yaw, 0)
    }
    boite.update(dt, time, pose ? 9 : montre.reste)
  } })
  let pose = false

  // ---- Pans hung in the streets: run into them, they shout for you
  const pieges = map.spots(5, q.graine('casseroles'), { far: [10, 84], room: 2, spread: 20, avoid: [q.vacarme, q.impasse, q.barriere, q.sortie, q.depot] }).map((c) => ({ ...c, corps: batterie(st.root, st.mat, c, c.x % 3), rond: n.rond(c, 1.5, 0xffb35c), bruit: 0, repos: 0 }))
  for (const c of pieges) st.veil(c.corps.root, { r: 1.5, h: 2.2 })
  function casseroles(dt, time) {
    for (const c of pieges) {
      c.repos -= dt
      c.bruit = Math.max(0, c.bruit - dt)
      c.corps.tape(time, Math.min(1, c.bruit / 2))
      c.rond.show(c.repos <= 0 && etape !== 'course')
      if (c.repos > 0 || q.ecart(h, c) > 1.4 || Math.abs(h.y - c.y) > 1.6) continue
      c.repos = 40
      c.bruit = 10
      st.bell(300)
      n.ondes.ring(c, 26, 0xffb35c, 1)
      n.poussiere.spray(c, { count: 18, color: 0xffd76a, power: 1.6, up: 5 })
      const pente = q.pente(c)
      for (const e of escouades) if (q.ecart(e.p, c) < 30) e.rue(pente)
      n.remark('garde', debout.casse, { every: 5 })
    }
  }

  // ---- The crate
  function sonne() {
    boite.frappe()
    st.bell(1100)
    if (etape === 'barriere' && dialogue) return (tinte = true)
    const pres = etape === 'takeru' && q.ecart(h, q.vacarme) < 12, piege = pieges.find((c) => c.bruit > 0 && q.ecart(h, c) < 13)
    // On the mark of the trap, every ring counts: nothing may cover it.
    const surLaMarque = etape === 'piege' && armee
    const par = surLaMarque ? null : pres || piege ? 'bruit' : h.rafale ? 'vent' : etape !== 'piege' && oie.adoptee && reposOie <= 0 ? 'oie' : null
    if (par) {
      couvertes++
      n.carnet.couvertes = (n.carnet.couvertes ?? 0) + 1
      if (h.rafale) n.mesures.masques++
      if (couvertes >= 4) n.exploit('sourdine')
      n.ondes.ring(h, 5, 0x63e08a, 0.8)
      if (par === 'oie') {
        reposOie = 26
        oie.corps.crie()
        n.say('rino', debout.onkCouvre)
      } else n.remark('rino', par === 'vent' ? debout.couverteVent : debout.couverte, { every: 4 })
      // Once is luck. The second time, with half the district around, is work.
      if (pres && ++numero < 2) {
        const pente = q.pente(q.vacarme)
        for (const e of escouades.slice(0, 3)) e.rue(pente)
        st.after(2.6, () => n.say('takeru', debout.encoreUne, { urgent: true }))
      } else if (pres) st.after(1.6, fuite)
      return
    }
    const R = r.portee * r.ouie, pente = q.pente(h)
    n.ondes.ring(h, R, 0xff5a3a, 1.3)
    j.entendre(0.18)
    let n0 = 0
    for (const e of escouades) if (q.ecart(e.p, h) < R || (etape === 'piege' && armee && e.k < 4)) {
      e.rue(pente)
      n0++
    }
    for (const l of lampes) if (q.ecart(l.p, h) < R) l.attire({ x: h.x, y: h.y, z: h.z })
    if (but.personne) st.after(2.2, () => st.remark(but.personne, debout.passager, { every: 16 }))
    if (etape === 'piege' && armee) return declenche()
    if (n0) n.remark('rino', debout.sonnee, { every: 9 })
  }

  // ---- 1. Under cover of the loud one
  let cri = 3, presente = false, numero = 0
  function vacarme(dt, time) {
    const d = q.ecart(h, q.vacarme)
    cuisine.tape(time, 0.8)
    takeru.face(cuisine.root.position)
    if ((cri -= dt) <= 0) {
      cri = 6.5
      n.ondes.ring(q.vacarme, 12, 0xffd76a, 0.9)
      if (d < 45) n.remark('takeru', debout.trente, { every: 8 })
    }
    if (d < 11 && !presente) {
      presente = true
      n.progres()
      if (n.own || !n.connu) n.say('takeru', debout.inconnu, { urgent: true })
    }
  }
  function fuite() {
    if (etape !== 'takeru') return
    etape = 'fuite'
    n.progres()
    const p = q.route(q.vacarme, q.sortie), fil = along(p), loin = fil.at(Math.min(24, fil.length * 0.5)), tk = takeru.p
    const pente = q.pente(q.sortie)
    escouades.forEach((e, i) => {
      if (i < 4) {
        e.figure = true
        e.rue(pente)
      }
    })
    const cote = n.oeil(n.recul(tk, vers(tk, p[Math.min(p.length - 1, 4)] ?? loin) + 0.5, 7), 2.6)
    const suivi = { get x() { return tk.x }, get y() { return tk.y + 1.3 }, get z() { return tk.z } }
    n.film([
      { from: cote, to: { x: tk.x, y: tk.y + 1.2, z: tk.z }, to2: { x: loin.x, y: q.hauteur(loin) + 1, z: loin.z }, seconds: 3.6, fov: 46, who: n.qui('takeru'), text: debout.fuite, follow: (oeil) => takeru.face(oeil), start() {
        takeru.face(cote)
        takeru.gesture('montre')
        st.after(2.2, () => takeru.follow(p, 7.5))
      } },
      { cadre: () => ({ from: n.oeil(n.recul(tk, takeru.yaw + 0.3, 11), 2.8), to: suivi }), seconds: 2.6, fov: 44, who: n.qui('rino'), text: debout.notre },
      // The penny drops: he stops, and says it to our face.
      { cadre() {
        const from = n.oeil(n.recul(tk, takeru.yaw + 0.4, 5), 1.8)
        takeru.stop()
        takeru.face(from)
        return { from, to: suivi }
      }, follow: (oeil) => takeru.face(oeil), seconds: 1.8, fov: 40, who: n.qui('takeru'), text: debout.ah },
      { from: n.oeil(n.recul(q.sortie, vers(q.sortie, p[Math.max(0, p.length - 8)] ?? tk), 15), 5), to: { x: q.sortie.x, y: q.sortie.y + 0.5, z: q.sortie.z }, seconds: 4, fov: 46, who: n.qui('rino'), text: debout.pleine },
    ], () => {
      etape = 'piege'
      escouades.forEach((e) => (e.figure = false))
      const haut = q.roofs.filter((c) => q.ecart(c, q.impasse) < 17).sort((a, b) => q.ecart(a, q.impasse) - q.ecart(b, q.impasse))[0] ?? q.lieu(q.impasse, 9, 15, { libre: 1 })
      takeru.stop()
      takeru.put(haut)
      takeru.face(q.impasse)
      marque.show(true)
      st.after(0.4, () => n.say('rino', debout.piege, { urgent: true }))
      st.after(7.2, () => n.say('takeru', debout.rondins))
    })
  }

  // ---- 2. The trap: let it ring, then be elsewhere
  const marque = n.rond(q.impasse, 2.4, 0xff7a4a), bois = charges[n.props.charge](st.root, st.mat, 26), buches = []
  // The load hangs over the mark from the start: whoever looks up understands.
  const mur = Array.from({ length: 16 }, (_, i) => (i * Math.PI) / 8).map((a) => ({ a, c: devant(q.impasse, a, 3.6) })).filter(({ c }) => map.open(c.x, c.z)).sort((x, y) => map.room(x.c.x, x.c.z) - map.room(y.c.x, y.c.z))[0]?.a ?? 0
  const grue = D.potence(st.root, st.mat, q.impasse, mur + Math.PI)
  for (let i = 0; i < 26; i++) {
    const rang = Math.floor(i / 5), z = ((i % 5) - 2) * 0.5 + (rang % 2 ? 0.12 : -0.12), y = q.impasse.y + 5.65 + rang * 0.42
    buches.push({ i, x: q.impasse.x + z * Math.sin(mur), y, z: q.impasse.z + z * Math.cos(mur), vx: 0, vy: 0, vz: 0, yaw: mur, roule: 0, sauts: 0 })
    bois.set(i, { x: buches[i].x, y, z: buches[i].z, yaw: mur })
  }
  marque.show(false)
  let armee = false, piege = 0, essaisBois = 0
  const dedansBois = [debout.dedans]
  function impasse(dt) {
    const d = q.ecart(h, q.impasse)
    armee = d < 2.6 && !h.air
    marque.fill(armee ? 1 - montre.reste / r.sonnerie : 0)
    if (armee && !piege) {
      n.progres()
      n.remark('rino', debout.attends, { every: 6 })
    }
    if (!piege) return
    piege += dt
    n.progres()
    const la = escouades.slice(0, 4).filter((e) => q.ecart(e.p, q.impasse) < 8.5).length
    if (d < 9 && piege > 2) n.remark('takeru', dedansBois, { every: 4, urgent: true })
    if (la >= (piege > 14 ? 1 : piege > 10 ? 2 : 4 - Math.min(1, essai)) && d > 9.5) return lache()
    if (piege > 22) {
      piege = 0
      marque.show(true)
      if (essaisBois++ < 9) n.remark('takeru', debout.rate, { every: 1, urgent: true })
    }
  }
  function declenche() {
    piege = 0.01
    marque.show(false)
    n.say('rino', debout.dehors, { urgent: true })
    // Nobody hesitates in this scene: the four squads come from wherever they are.
    for (const e of escouades.slice(0, 4)) if (q.de(q.impasse)(e.p.x, e.p.z) > 46) {
      const c = q.lieu(q.impasse, 34, 46, { libre: 1, vers: (x) => q.ecart(x, h) })
      Object.assign(e.p, { x: c.x, y: c.y, z: c.z })
      e.rue(q.pente(q.impasse))
    }
  }
  function lache() {
    etape = 'bois'
    n.carnet.bois = (n.carnet.bois ?? 0) + 1
    const c = q.impasse, sommet = takeru.p
    // Once, whether the film plays to its end or is skipped.
    const tombe = () => {
      if (tombent) return
      tombent = true
      grue.lache()
      for (const b of buches) Object.assign(b, { vx: luck.range(-4.6, 4.6), vy: luck.range(-1, 1.5), vz: luck.range(-4.6, 4.6), tour: luck.range(-1.6, 1.6) })
      st.after(0.95, () => {
        st.bell(110)
        for (const e of escouades.slice(0, 4)) {
          if (q.ecart(e.p, c) > 9) Object.assign(e.p, { x: c.x + luck.range(-3, 3), y: c.y, z: c.z + luck.range(-3, 3) })
          e.eparpille(c, 5)
        }
        n.poussiere.spray(c, { count: 90, speed: 9, up: 7, spread: 5, life: 1.4, size: 0.14 })
      })
      st.after(2.3, () => n.remark('escouade', debout.tas, { every: 1, urgent: true }))
    }
    const oeil = n.oeil(devant(c, vers(c, h), 13), 7)
    n.film([
      { from: n.oeil(devant(sommet, vers(sommet, c), 4), 1.6), to: { x: sommet.x, y: sommet.y + 1.4, z: sommet.z }, seconds: 1.7, fov: 40, who: n.qui('takeru'), text: debout.bois, start: () => takeru.gesture('donne') },
      { from: oeil, from2: { ...oeil, y: oeil.y + 2 }, to: { x: c.x, y: c.y + 3, z: c.z }, to2: { x: c.x, y: c.y + 0.8, z: c.z }, seconds: 4.2, fov: 54, start: tombe },
    ], () => {
      tombe()
      etape = 'barriere'
      montre.repousse()
      n.say('rino', debout.ecrases, { urgent: true })
      st.after(6, () => n.say('rino', debout.barriere))
    })
  }
  let tombent = false
  st.add({ update(dt) {
    if (tombent) for (const b of buches) {
      if (b.sauts > 3) continue
      b.vy -= 20 * dt
      b.y += b.vy * dt
      const x = b.x + b.vx * dt, z = b.z + b.vz * dt
      if (map.open(x, z)) Object.assign(b, { x, z })
      b.roule += b.vx * dt * 1.2
      b.yaw += (b.tour ?? 0) * dt
      const sol = n.pied(b.x, b.z, q.impasse.y) + 0.3 + (b.i % 4) * 0.42
      if (b.y < sol && b.vy < 0) {
        b.y = sol
        b.vy *= -0.32
        b.sauts++
        if (b.sauts === 1) n.poussiere.spray(b, { count: 5, speed: 6 })
      }
      bois.set(b.i, { x: b.x, y: b.y, z: b.z, yaw: b.yaw, pitch: b.roule })
    }
  } })

  // ---- 3. The barrier
  const bras = D.barriere(st.root, st.mat, q.barriere, q.guichet.yaw), duo = [-1.1, 1.1].map((l, i) => {
    const c = q.sol({ x: q.barriere.x + l * Math.cos(q.guichet.yaw), z: q.barriere.z - l * Math.sin(q.guichet.yaw) })
    // Once we are past them, they stand between the hero and the lens.
    return Object.assign(st.person(n.corps(i ? 'oublieux' : 'patient'), { ...c, yaw: q.guichet.yaw }), { polite: true })
  })
  const places = q.guichet.ronds.map((p, i) => ({ p, rond: n.rond(p, 1.15, couleurs[i]), mot: D.etiquette(st.root, couleurs[i]) }))
  for (const x of places) {
    x.mot.place(x.p)
    x.rond.show(false)
    x.mot.show(false)
  }
  const mots = n.carnet.donne
  const reponse = n.reponses(places)
  let posee = [-1, -99], visite = 0, dialogue = 0, choix = null, bouche = 0, attente = 0, tinte = false, leve = 0
  // The next question, unless the hero has walked away in the meantime.
  const bientot = (s) => {
    const v = visite
    st.after(s, () => { if (v === visite && dialogue) demande() })
  }
  function demande() {
    const [liste, qui, texte] = [
      null, [reponses(luck, mots.nouveau, [mots.mot, debout.toi]).choix, 'patient', debout.halte],
      [luck.shuffle(debout.ventre).map(([mot]) => mot), 'oublieux', debout.bruit], [luck.shuffle(debout.dedansCaisse).map(([mot]) => mot), 'patient', debout.contenu],
    ][dialogue]
    choix = liste
    bouche = 1.2
    attente = 12 + 3 * essai
    if (posee[0] !== dialogue || n.temps - posee[1] > 30) n.say(qui, texte, { urgent: true })
    posee = [dialogue, n.temps]
    reponse.change()
    places.forEach((x, i) => x.mot.ecrit(choix[i]))
  }
  function guichet(dt, input) {
    const d = q.ecart(h, q.barriere)
    for (const p of duo) p.face(h)
    if (!dialogue) {
      if (d < 6.4 && !h.air) {
        dialogue = 1
        n.progres()
        demande()
      }
      return
    }
    if (d > 13 && dialogue < 4) {
      visite++
      dialogue = 0
      choix = null
      tinte = false
      for (const x of places) {
        x.rond.show(false)
        x.mot.show(false)
      }
      return
    }
    n.progres()
    const montrees = !!choix && bouche <= 0
    for (const x of places) {
      x.rond.show(!!choix?.length)
      x.mot.show(!!choix?.length)
    }
    // The second question is asked by the crate itself.
    if (!choix && dialogue === 2 && tinte) {
      duo[0].gesture('non')
      return bientot(0.9), (tinte = false, choix = [], bouche = 9)
    }
    if ((bouche -= dt) > 0 || !montrees || !choix.length) return
    if ((attente -= dt) <= 0) {
      attente = 8
      j.gaffe(0.1)
      n.remark('patient', debout.presse, { every: 1, urgent: true })
    }
    const i = reponse.lit(dt, input.act)
    if (i < 0) return
    const mot = choix[i]
    if (dialogue === 1) {
      if (mot === mots.mot) return rate('patient', debout.avant)
      n.say(mot === debout.toi ? 'oublieux' : 'patient', mot === debout.toi ? debout.panique : debout.correct, { urgent: true })
      suite(montre.reste > 5 ? montre.reste - 4 : 0)
    } else {
      const [, qui, texte, faux] = (dialogue === 2 ? debout.ventre : debout.dedansCaisse).find(([m]) => m === mot)
      if (faux) return rate(qui, texte)
      n.say(qui, texte, { urgent: true })
      suite()
    }
  }
  function rate(qui, texte) {
    j.gaffe(0.32)
    st.bell(240)
    n.say(qui, texte, { urgent: true })
    bouche = 99
    bientot(3.6)
  }
  function suite(avance = 0) {
    st.bell(620 + dialogue * 90)
    choix = null
    dialogue++
    tinte = false
    if (dialogue === 2) return avance && montre.hate(avance)
    if (dialogue === 3) return bientot(3.6)
    st.after(3.4, () => n.say('patient', debout.file, { urgent: true }))
    st.after(5.4, laCourse)
  }

  // ---- 4. The run
  const piste = q.route(q.barriere, q.sortie), fil = along(piste), barrage = Math.max(26, fil.length * 0.56)
  const folle = cart(st.root, st.mat, { ...q.barriere }, 0), miettes = []
  folle.root.visible = false
  // The lantern of the way out stands beside the ring, not in it, and leaves room
  // around the spot where the box will be put down.
  const depose = q.sol(devant(q.sortie, 0.4, 1.5)), borne = q.sol([2.9, 3.5, 2.3, 4.1, 1.7].map((a) => devant(q.sortie, a, 3)).find((c) => map.open(c.x, c.z) && q.ecart(c, depose) > 3.9) ?? devant(q.sortie, 2.9, 1.9))
  const etal = cart(st.root, st.mat, q.sol(map.nearest(q.sortie.x + 2, q.sortie.z) ?? q.sortie), 0.8), phareFin = glow(st.root, { x: borne.x, y: borne.y + 3, z: borne.z, r: 0.22, color: 0x63e08a, power: 3 })
  build(st.root, st.mat, { ...borne, yaw: 0.3 }, (b) => shapes.lantern(b, 0x63e08a))
  st.veil(etal.root, { r: 1.6, h: 1.6 })
  const arrivee = n.rond(q.sortie, 2.6, 0x63e08a)
  arrivee.show(false)
  let avance = -14, chocs = 0, chasse = 0, elan = 0
  function laCourse() {
    if (etape !== 'barriere') return
    for (const x of places) {
      x.rond.show(false)
      x.mot.show(false)
    }
    // Two squads close the street ahead, shoulder to shoulder.
    escouades.slice(4).forEach((e, i) => {
      const c = fil.at(barrage + i * 2.2)
      e.barre({ ...c, y: q.hauteur(c) }, c.yaw + Math.PI)
    })
    const loin = q.along(q.route(q.barriere, q.impasse)).at(17)
    cap.put({ ...loin, y: q.hauteur(loin) })
    cap.face(h)
    const devantNous = fil.at(9), sens = vers(h, devantNous)
    leve = 0.01
    n.film([
      { from: n.oeil(devant(cap.p, vers(cap.p, h), 4), 2), to: { x: cap.p.x, y: cap.p.y + 1.5, z: cap.p.z }, seconds: 3, fov: 36, who: n.qui('capitaine'), text: debout.finale, start: () => cap.gesture('montre') },
      { from: n.oeil(n.recul(h, sens + Math.PI + 0.35, 6), 3), to: { x: devantNous.x, y: q.hauteur(devantNous) + 0.9, z: devantNous.z }, seconds: 2.4, fov: 46, who: n.qui('rino'), text: debout.cours },
    ], () => {
      etape = 'course'
      arrivee.show(true)
      folle.root.visible = true
      st.after(0.3, () => n.remark('takeru', debout.frein, { every: 0, urgent: true }))
    })
  }
  function course(dt) {
    n.progres()
    // She follows the very steps of the hero. No shortcut: it would be cheating.
    if (!h.air && !h.toit && (!miettes.length || q.ecart(miettes.at(-1), h) > 0.9)) miettes.push({ x: h.x, z: h.z })
    if ((chasse -= dt) <= 0) {
      chasse = 0.35
      while (miettes.length > 2 && q.ecart(miettes[0], cap.p) < 1.2) miettes.shift()
      if (miettes.length) cap.follow(miettes, (9.4 - essai) * Math.min(1, r.allure + 0.1))
    }
    // She shouts, so she is heard from the other end of the street.
    if (q.ecart(cap.p, h) < 45) n.remark('capitaine', debout.poursuite, { every: q.ecart(cap.p, h) < 16 ? 5 : 9 })
    if (q.ecart(cap.p, h) < 1.3 && Math.abs(cap.p.y - h.y) < 2 && elan <= 0) {
      j.pris(1)
      elan = 4
      if (j.perdu) return n.echec('capitaine')
      const recul = fil.at(Math.max(0, fil.project(h).s - 16))
      cap.put({ ...recul, y: q.hauteur(recul) })
      miettes.length = 0
    }
    elan -= dt
    // The cart: no brake, a bell, and a path of its own.
    const avant = avance
    if (avance < fil.length - 4) avance = Math.min(fil.length - 4, avance + 21 * dt)
    const c = fil.at(avance), y = n.pied(c.x, c.z, h.sol)
    folle.root.position.set(c.x, y + 0.1 * Math.abs(Math.sin(avance)), c.z)
    folle.root.rotation.y = c.yaw
    folle.roll(avance - avant)
    takeru.put({ x: c.x, y: y + 0.95, z: c.z })
    takeru.face(devant(c, c.yaw, 5))
    if (avance > avant && Math.random() < 0.5) n.poussiere.spray({ x: c.x, y, z: c.z }, { count: 3, speed: 3 })
    for (const [i, e] of escouades.slice(4).entries()) if (chocs === i && avance > barrage + i * 2.2 - 1) {
      chocs++
      e.eparpille(c, 8)
      st.bell(130)
      n.poussiere.spray({ x: c.x, y: y + 0.5, z: c.z }, { count: 40, speed: 9, up: 7, life: 1.2 })
    }
    if (q.ecart(h, q.sortie) < 3.2 && !h.air) final()
    return null
  }
  function final() {
    etape = 'final'
    pose = true
    cap.stop()
    const sol = depose, total = n.carnet.alertes[0] + n.carnet.alertes[1] + j.alertes, rond = debout.fin.some((x) => x[2] === 'table')
    // One side of the box belongs to the lens and stays empty. Friends stand on both
    // sides, everybody else behind: guards in half a ring, then the two carts.
    const libre = (a, d) => map.open(...Object.values(devant(sol, a, d))), scene = (f) => {
      let v = Math.abs(tour(vers(sol, borne) - f)) < 0.8 ? -8 : 0
      for (const a of [-0.45, 0, 0.45]) for (let d = 1; d <= 6; d++) v += libre(f + a, d) ? 1 : -1
      for (const a of [1.75, -1.75, 2.75]) v += libre(f + a, 1.9) ? 1 : -2
      for (let k = 0; k < 7; k++) v += libre(f + 1.6 + k * 0.51, 3.3) ? 0.7 : -0.7
      return v + (libre(f + Math.PI, 5.4) ? 2 : 0)
    }
    const face = Array.from({ length: 24 }, (_, k) => (k * Math.PI) / 12).map((f) => [f, scene(f)]).sort((u, v) => v[1] - u[1])[0][0]
    const place = (a, d) => {
      while (d > 1 && !libre(face + a, d)) d -= 0.3
      return q.sol(devant(sol, face + a, d))
    }
    boite.root.position.set(sol.x, sol.y + 0.06, sol.z)
    boite.root.rotation.set(0.3, face + Math.PI, 0)
    const regard = devant(sol, face, 1.6)
    rino.ancre(place(1.75, 1.9), regard)
    takeru.put(place(-1.75, 1.9))
    takeru.face(regard)
    oie.perche(place(-0.95, 1))
    const moi = place(2.75, 2)
    ctx.place?.(moi.x, moi.z, vers(moi, sol))
    // The carts, where they fill the picture without hiding anything. No room: the
    // mad one has gone on without us.
    const garage = [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2].flatMap((a) => [5.4, 6.6].map((d) => devant(sol, face + Math.PI + a, d)))
      .filter((c) => [[0, 0], [1.1, 0], [-1.1, 0], [0, 1.1], [0, -1.1]].every(([x, z]) => map.open(c.x + x, c.z + z)) && q.ecart(c, borne) > 1.8)
    const range = (corps, c) => {
      if (c) corps.position.set(c.x, q.hauteur(c), c.z)
      corps.rotation.y = c ? vers(sol, c) + 0.35 : corps.rotation.y
      return c
    }
    const pain = range(etal.root, garage[0])
    folle.root.visible = !!range(folle.root, garage.find((c) => !pain || q.ecart(c, pain) > 3))
    // Whoever still runs after us has lost the trail, or sits down with the others.
    for (const e of escouades) if (q.ecart(e.p, sol) < 16) e.loge()
    if (rond) {
      cap.put(place(2.2, 2.5))
      cap.face(sol)
    } else cap.put(q.sol(fil.at(Math.max(0, fil.length - 34))))
    const vue = (yaw, d, y) => ({ ...devant(sol, face + yaw, d), y: sol.y + y }), centre = { x: sol.x, y: sol.y + 0.8, z: sol.z }
    // A lens closer than that to the hero is sharp on nobody else: long lenses.
    const plans = [[0.3, 5.4, 2.2, 42], [-0.35, 4.6, 1.8, 37], [0.3, 4.2, 1.2, 25], [-0.25, 4.4, 1.7, 32]]
    // The last look steps back only where no wall, no pipe and no post enters the picture.
    const large = (a, d) => [-1.2, 0, 1.2].every((l) => libre(a + l / d, d)) && [-2.6, 0, 2.6].every((l) => n.ligne(devant(sol, face + a, d), devant(sol, face + a + Math.PI / 2, l)))
    const [virage, lointain] = [12, 10, 8.5].flatMap((d) => [0.4, 0, -0.4, 0.75].map((a) => [a, d])).find(([a, d]) => large(a, d)) ?? [0.3, 7.4]
    // What happens on a line of the ending. The box has no say in it any more.
    const effets = {
      cri: () => oie.corps.crie(),
      cloche() {
        st.bell(500)
        oie.corps.crie()
      },
      rire: () => takeru.gesture('rire'),
      couve: () => oie.perche({ x: sol.x, y: sol.y + 0.52, z: sol.z }),
      // The guards sit down around it, and nobody is a guard any more.
      table() {
        escouades.slice(0, 3).forEach((e, i) => e.attable(sol, 3.3, [face + 1.45 + i * 1.13, face + 2.58 + i * 1.13]))
        boite.ouvre?.()
        st.bell(990)
      },
    }
    const [ligne, humeur] = !total && !ctx.run.failures ? [debout.bilan.parfait, 'salut'] : total <= 3 ? [debout.bilan.bien, 'rire'] : [debout.bilan.gros, 'non']
    n.film([
      ...debout.fin.map(([role, texte, effet], i) => {
        const text = n.dire(texte), bas = effet === 'cri' || effet === 'cloche' || effet === 'couve'
        // The last word is said to our face.
        if (i === debout.fin.length - 1) {
          const qui = role === 'rino' ? rino.p : takeru, oeil = vue(role === 'rino' ? 0.35 : -0.35, 5, 1.6)
          return { from: oeil, from2: { ...oeil, y: oeil.y - 0.15 }, to: { x: qui.p.x, y: qui.p.y + 1.35, z: qui.p.z }, seconds: 2.4, fov: 19, who: n.qui(role), text, start() {
            if (role === 'rino') rino.ancre(null, oeil)
            else takeru.face(oeil)
            effets[effet]?.()
          } }
        }
        const [yaw, d, y, fov] = plans[i % plans.length]
        return { from: vue(yaw, d, y), from2: vue(yaw + 0.12, d * 0.92, y), to: bas ? { ...centre, y: sol.y + 0.4 } : centre, seconds: 2.4, fov, who: n.qui(role), text, start: () => effets[effet]?.() }
      }),
      { from: vue(0.2, 7, 3), from2: vue(virage, lointain, lointain * 0.5), to: centre, seconds: 4.6, fov: 48, who: n.qui('rino'), text: n.dire(ligne), start: () => rino.p.gesture(humeur) },
    ], () => (etape = 'fini'))
  }

  // ---- Opening
  if (essai) n.film([{ from: n.oeil(devant(h, h.yaw, -7), 5), to: { x: h.x, y: h.y + 1.3, z: h.z }, seconds: 3.4, fov: 48, who: n.qui('rino'), text: debout.encore }])
  else {
    const toit = n.oeil(n.recul(q.depot, q.porte.yaw, 14), 7), v = q.vacarme, ordre = n.oeil(n.recul(cap.p, vers(cap.p, q.depot) + 0.5, 4.2), 1.8)
    n.film([
      { from: ordre, to: { x: cap.p.x, y: cap.p.y + 1.5, z: cap.p.z }, seconds: 3.8, fov: 34, who: n.qui('capitaine'), text: n.dire(debout.ordre), follow: (oeil) => cap.face(oeil), start() {
        cap.face(ordre)
        cap.gesture('montre')
      } },
      { from: toit, from2: { ...toit, y: toit.y + 3.5 }, to: { x: q.depot.x, y: q.depot.y + 1.2, z: q.depot.z }, seconds: 4.4, fov: 52, who: n.qui('rino'), text: n.dire(debout.regle) },
      { from: n.oeil(devant(v, 0.9, 6), 2.6), to: { x: v.x, y: v.y + 1.3, z: v.z }, seconds: 2.8, fov: 42, who: n.qui('takeru'), text: debout.appel, start: () => takeru.gesture('salut') },
    ], () => {
      cap.follow(q.route(cap.p, postes[0]), 5)
      st.after(6, () => n.say('rino', debout.vers))
      st.after(12, () => n.say('takeru', debout.casseroles))
    })
  }
  n.vue = {
    get etape() { return etape }, escouades, lampes, pieges, montre, oie, places, takeru, cap,
    get choix() { return choix }, get dialogue() { return dialogue }, get bouche() { return bouche }, get piege() { return piege }, get couvertes() { return couvertes }, bon: () => (dialogue === 1 ? mots.nouveau : [null, null, debout.ventre, debout.dedansCaisse][dialogue]?.find(([, , , faux]) => !faux)[0]),
  }
  return {
    update(dt, time, input) {
      const pause = n.tick(dt, time, input)
      if (leve > 0) bras.leve(leve = Math.min(1, leve + dt * 0.7))
      if (pause) return pause
      if (etape === 'fini') return n.reussi()
      reposOie -= dt
      phareFin.set(2.4 + Math.sin(time * 5))
      casseroles(dt, time)
      if (etape !== 'course' && !st.filming) {
        const avant = montre.reste
        if (montre.tick(dt)) sonne()
        else if (avant > 3 && montre.reste <= 3 && !dialogue) n.remark('rino', debout.bientot, { every: 13 })
      }
      if (etape === 'takeru') vacarme(dt, time)
      else if (etape === 'piege') impasse(dt)
      else if (etape === 'barriere') guichet(dt, input)
      else if (etape === 'course') {
        const perdu = course(dt)
        if (perdu) return perdu
      }
      return bilan()
    },
    clear() {
      for (const x of places) x.mot.clear()
      n.clear()
    },
  }
  function bilan() {
    const secondes = dire(infos.sonne, { n: Math.max(1, Math.ceil(montre.reste)) + '\u00a0s' })
    if (etape === 'takeru') return n.statut({ target: { name: reperes.takeru, x: q.vacarme.x, z: q.vacarme.z }, text: (q.ecart(h, q.vacarme) < 12 ? '' : infos.takeru + ' · ') + secondes })
    if (etape === 'piege') {
      if (piege) return n.statut({ target: { name: reperes.barriere, x: q.barriere.x, z: q.barriere.z }, text: infos.sors })
      return n.statut({ target: { name: reperes.piege, x: q.impasse.x, z: q.impasse.z }, text: (armee ? infos.attends + ' · ' : '') + secondes })
    }
    if (etape === 'barriere') {
      const i = choix?.length ? places.findIndex((x) => q.ecart(h, x.p) < 1.2) : -1
      const texte = !dialogue ? infos.barriere + ' · ' + secondes : i >= 0 ? dire(infos.disTu, { mot: choix[i] }) : choix?.length ? dire(infos.rouge, { a: choix[0], b: choix[1], c: choix[2] }) : secondes
      return n.statut({ target: { name: reperes.barriere, x: q.barriere.x, z: q.barriere.z }, text: texte })
    }
    return n.statut({ target: { name: reperes.sortie, x: q.sortie.x, z: q.sortie.z }, text: infos.cours })
  }
}
