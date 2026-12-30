// Second phase: three locks in any order, each with several ways in, a captain
// the cloak does not fool, a goose with two stripes, and a parade with a gap.
import { build, glow, shapes } from '../action/props.js'
import { quartier } from './quartier.js'
import { reponses, sieste } from './regles.js'
import * as D from './decor.js'
import { nuit, devant, vers, lecture } from './nuit.js'
import { garde, rondes } from './gardes.js'
import { adjudante, eclaireuse } from './amis.js'
import { phares } from './battue.js'
import { boites } from './attirail.js'
import { dire } from './texte.js'

const couleurs = [0xff5a4a, 0x5aa8ff, 0xffd24a]

export function troisVerrous(ctx) {
  const n = nuit(ctx, 1, { cape: true, retour: () => quartier(ctx).linge }), { st, q, map, h, j, r, essai, t: { verrous, reperes, infos } } = n
  const luck = q.graine('verrous' + essai), fait = { cle: null, noir: null, porte: null }
  let etape = 'verrous', dehors = 0, choisi = null
  // The dark passage halves every eye on it.
  const milieu = q.passage[q.passage.length >> 1], ombre = () => (fait.noir && Math.min(...q.lanternes.map((l) => q.ecart(l, h))) < 6 ? 0.5 : 1)

  const depot = D.depot(st.root, st.mat, q.depot, q.porte.yaw, n.props.depot)
  const patrouilles = rondes(n, { combien: 3, dupe: true, connues: n.carnet.connues ?? ['clous', 'lacets', 'neuves', 'bottes'] })
  const arret = (p, vers2) => q.along(q.route(p, vers2)).at(6), oieLa = () => oie.escorte
  const jalons = [arret(q.dormeur, milieu), milieu, arret(q.depot, milieu)].map((p) => map.nearest(p.x, p.z, 2) ?? q.base)
  const capitaine = garde(n, {
    nom: n.qui('capitaine'), qui: n.corps('capitaine'), route: q.route(jalons[2], jalons[0]), jalons: [jalons[2], jalons[1], jalons[0]], connu: true, couleur: 0xb98aff, cris: verrous.reconnue,
    vue: Math.min(12, r.vue), allure: 2.5,
    ignore: () => {
      if (dedans || !oieLa()) return dedans
      if (Math.hypot(capitaine.p.x - h.x, capitaine.p.z - h.z) < 9) n.remark('capitaine', verrous.escorte, { every: 18 })
      return true
    },
  })
  n.ecrans.push(...q.lanternes)
  const oie = adjudante(n, map.nearest(milieu.x + 3, milieu.z + 3, 2) ?? milieu, { adoptee: n.carnet.exploits.includes('oie') }), rino = eclaireuse(n)
  phares(n, r.phares, [q.dormeur, milieu])
  function gagne(quoi, comment, phrase) {
    if (fait[quoi]) return
    fait[quoi] = comment
    n.progres()
    const i = ['cle', 'noir', 'porte'].indexOf(quoi), nb = Object.values(fait).filter(Boolean).length
    depot.scelle(i, true)
    st.bell([660, 780, 930][nb - 1])
    st.burst(h)
    n.ondes.ring(h, 5, 0x63e08a)
    st.after(1.4, () => n.say('rino', phrase, { urgent: true }))
    if (nb === 2) st.after(7, laReleve)
    else if (nb === 1) st.after(6.5, () => n.say('rino', verrous.resteDeux[essai % verrous.resteDeux.length]))
  }

  // ---- 1. The key, and the light sleeper
  const siege = D.tabouret(st.root, st.mat, q.dormeur, q.assise.yaw), dodo = sieste(luck, Math.min(1, essai)), releve = q.assise.ronds[1]
  D.semelles(st.root, st.mat, releve, vers(releve, q.dormeur))
  const dormeur = garde(n, {
    nom: n.qui('dormeur'), qui: n.corps('dormeur'), poste: q.dormeur, yaw: q.assise.yaw, vue: 8, angle: 1.7, court: false, connu: true, couleur: 0xffd27a, lampe: false,
    // Only what moves exists, for him.
    ignore: () => h.vitesse < 0.7 || !!fait.cle || q.ecart(h, q.dormeur) > 8,
    surBruit(b) {
      if (fait.cle || dodo.etat === 'debout') return true
      dodo.reveille(10)
      dormeur.ferme(false)
      n.say('dormeur', verrous.tabouret, { urgent: true })
      dormeur.enquete(b, 2.6)
      return true
    },
  })
  dormeur.ferme(true)
  const rondCle = n.rond(q.dormeur, 1.7, 0xffd27a)
  let presente = {}
  function cle(dt, input) {
    const d = q.ecart(h, q.dormeur), parti = dodo.etat === 'debout' && q.ecart(dormeur.p, q.dormeur) > 2.6
    rondCle.show(!fait.cle && d < 18)
    if (fait.cle) return
    if (d < 20 && !presente.cle && !h.air && !dialogue) presente.cle = n.say('rino', verrous.dormeur)
    if (dodo.etat !== 'debout' || dormeur.etat === 'poste') {
      const avant = dodo.tick(dt)
      if (avant) {
        dormeur.ferme(avant !== 'regarde')
        if (d < 15) {
          if (avant === 'ronfle') n.remark('dormeur', verrous.ronfle, { every: 8 })
          else if (avant === 'bouge') dormeur.pers.gesture('non')
          else n.remark('dormeur', verrous.regarde, { every: 9 })
        }
      }
    }
    rondCle.tint({ ronfle: 0x63e08a, bouge: 0xffb340, regarde: 0xff5a4a, debout: 0x7fe0ff }[dodo.etat])
    if (d < 8 && dodo.etat === 'regarde' && h.vitesse > 0.9) n.remark('dormeur', verrous.gigote, { every: 5, urgent: true })
    if (d < 12) n.progres2(dt)
    const pret = st.still >= 0.9 || input.act
    if (parti && d < 1.9) prend('leurre')
    else if (dodo.etat === 'regarde' && !n.louche && q.ecart(h, releve) < 1.1 && st.still > 0.5) {
      n.say('dormeur', verrous.voila, { urgent: true })
      dormeur.pers.gesture('donne')
      prend('releve')
    } else if (d < 1.7 && !h.air && dodo.etat !== 'regarde' && dodo.etat !== 'debout' && pret) prend('vol')
    rondCle.fill(d < 1.7 ? st.still / 0.9 : 0)
  }
  function prend(comment) {
    n.act(0.6)
    siege.cle.visible = false
    n.poussiere.spray(q.dormeur, { count: 10, color: 0xffd76a, power: 2, up: 3 })
    dormeur.ferme(true)
    gagne('cle', comment, verrous.cle[comment])
  }

  // ---- 2. The lanterns, and the man who loves them
  const lampes = q.lanternes.map((l, i) => {
    build(st.root, st.mat, { ...l, yaw: l.yaw }, (b) => shapes.lantern(b, i % 2 ? 0xe0563a : 0xe8a03a))
    const c = Math.cos(l.yaw), s = Math.sin(l.yaw), feu = glow(st.root, { x: l.x + 0.52 * c, y: l.y + 1.83, z: l.z - 0.52 * s, r: 0.2, color: 0xffb35c, power: 3 })
    return { l, feu, allume: true, eteinte: 0, rond: n.rond(l, 1.7, 0xff9a3a) }
  })
  const bidon = D.burette(st.root, st.mat, q.burette)
  let huile = true, rallumees = 0, soin = 0, tache = null, sansHuile = 0, rafaleVue = false
  const allumeur = garde(n, {
    nom: n.qui('allumeur'), qui: n.corps('allumeur'), poste: { ...q.lanternes[1], y: q.lanternes[1].y }, yaw: q.lanternes[1].yaw, vue: 7, angle: 1.3, court: false, connu: true, couleur: 0xffc070, dupe: true,
  })
  function eteint(x) {
    x.allume = false
    x.eteinte = 0
    x.feu.set(0.04)
    x.rond.tint(0x41506e)
    n.act(0.8)
    n.progres()
    n.poussiere.spray({ x: x.l.x, y: x.l.y + 1.8, z: x.l.z }, { count: 8, color: 0x9aa3b5, up: 1.6, speed: 0.8, fall: -1, life: 1.3 })
    st.bell(330)
    n.remark('allumeur', verrous.souffle, { every: 4 })
  }
  function noir(dt, input) {
    const d = Math.min(...q.lanternes.map((l) => q.ecart(l, h)))
    lampes.forEach((x) => x.rond.show(!fait.noir && d < 24))
    if (fait.noir) return
    if (d < 20 && !presente.noir && !h.air && !dialogue) presente.noir = n.say('rino', verrous.allumeur)
    for (const x of lampes) {
      const e = q.ecart(h, x.l)
      x.eteinte += dt
      if (!x.allume) continue
      x.rond.fill(e < 1.7 ? st.still / 0.7 : 0)
      // A breath, or the draught of somebody in a hurry.
      // Leaning over the eave above it works too.
      if (h.y - x.l.y < 5 && e < 1.7 && (st.still >= 0.7 || input.act || (e < 1.5 && h.vitesse > 6))) eteint(x)
    }
    if (h.rafale && !rafaleVue) {
      const x = lampes.find((y) => y.allume)
      if (x) eteint(x)
    }
    rafaleVue = h.rafale
    if (huile && q.ecart(h, q.burette) < 1.6 && !h.air && (st.still >= 0.9 || input.act)) {
      huile = false
      bidon.visible = false
      n.act(0.8)
      sansHuile = 34
      tache = null
      n.say('allumeur', verrous.huile, { urgent: true })
      allumeur.va(q.route(allumeur.p, q.lieu(q.burette, 24, 40, { libre: 1 })), 3.2)
    }
    if (lampes.every((x) => !x.allume)) {
      if (rallumees <= 1) n.exploit('souffle')
      return gagne('noir', huile ? 'souffle' : 'huile', verrous.noir[huile ? 'souffle' : 'huile'])
    }
    if (rallumees >= 6 - essai) return
    // He goes to the one that has been dark the longest, and means it.
    if (sansHuile > 0) {
      if ((sansHuile -= dt) <= 0) huile = bidon.visible = true
      return
    }
    if (tache && allumeur.etat === 'poste' && q.ecart(allumeur.p, tache.l) < 2.4) {
      allumeur.fixe(vers(allumeur.p, tache.l))
      if (h.rafale) return
      if ((soin += dt) < r.allumage) return
      soin = 0
      if (!tache.allume) {
        tache.allume = true
        tache.feu.set(3)
        tache.rond.tint(0xff9a3a)
        if (++rallumees >= 6 - essai) {
          n.say('allumeur', verrous.abandon, { urgent: true })
          return allumeur.va(q.route(allumeur.p, q.base), 2.6, () => allumeur.montre(false))
        }
        n.remark('allumeur', verrous.rallume, { every: 7 })
      }
      tache = null
    } else if (!tache || tache.allume) {
      tache = lampes.filter((x) => !x.allume && x.eteinte > 1.5).sort((a, b) => b.eteinte - a.eteinte)[0] ?? null
      soin = 0
      if (tache) allumeur.va(q.route(allumeur.p, tache.l), 2.3 * r.allure)
    } else if (allumeur.etat === 'poste') allumeur.va(q.route(allumeur.p, tache.l), 2.3 * r.allure)
  }

  // ---- 3. The door, and the man who talks
  const bavard = garde(n, {
    nom: n.qui('bavard'), qui: n.corps('bavard'), poste: q.porte.garde, yaw: q.porte.yaw, vue: 7.5, angle: 1.5, court: false, connu: true, couleur: 0xffc46a, dupe: true,
    surBruit(b) {
      if (fait.porte || dialogue === 'barque' || (bavard.voit(h) > 0 || q.ecart(h, q.depot) < 5)) return true
      if (bavard.etat === 'poste') {
        n.say('bavard', verrous.poubelle, { urgent: true })
        bavard.enquete(b, 3.2)
      }
      return true
    },
  })
  const places = q.porte.ronds.map((p, i) => ({ p, rond: n.rond(p, 1.15, couleurs[i]), mot: D.etiquette(st.root, couleurs[i]) }))
  for (const x of places) x.mot.place(x.p)
  let dialogue = null, question = 0, donne = null, attente = 0, bouche = 0, fautes = 0, ligneBarque = 0, nez = 0, crochet = 0, vexations = 0, expose = 0
  const d3 = n.carnet.donne
  const faux = { 0: [d3.hier, d3.diner], 1: d3.courge.slice(1), 2: d3.repas.slice(1), 3: null }
  const vrai = [d3.mot, d3.courge[0], d3.repas[0]]
  // Asked again at once, a question is not repeated: its answers are still there.
  const reponse = n.reponses(places)
  let posee = [-1, -99]
  function pose() {
    donne = question < 3 ? reponses(luck, vrai[question], faux[question]) : { choix: verrous.franchise.map(([mot]) => mot), bon: -1 }
    attente = 14 + 3 * essai
    bouche = 1.4
    if (posee[0] !== question || n.temps - posee[1] > 30) n.say('bavard', verrous.questions[question], { urgent: true })
    posee = [question, n.temps]
    reponse.change()
    places.forEach((x, i) => x.mot.ecrit(donne.choix[i]))
  }
  function porte(dt, input) {
    const d = q.ecart(h, q.depot), la = q.ecart(bavard.p, q.porte.garde) < 2.2, parle = dialogue === 'parle'
    for (const x of places) {
      x.rond.show(parle && !fait.porte)
      x.mot.show(parle && !fait.porte)
    }
    if (fait.porte) return
    if (d < 20 && !presente.porte && !h.air && (presente.porte = n.say('rino', verrous.bavard, { urgent: d < 14 }))) expose = n.temps + 0.7 * lecture(n.dire(verrous.bavard))
    // He went to question a barrel: the latch is anybody's.
    if (!la) {
      if (d < 2.6 && !h.air) crochet += st.still > 0.2 || input.held ? dt : 0
      n.progres2(dt)
      if (crochet > 1.2) {
        bavard.ferme(true)
        gagne('porte', 'leurre', verrous.porte.leurre)
      }
      return
    }
    crochet = 0
    if (d < 9) bavard.fixe(vers(bavard.p, h))
    else bavard.fixe(q.porte.yaw)
    if (dialogue === null) {
      // He waits for the rule to be read before he asks.
      if (d < 5.6 && !n.louche && !h.air && bavard.etat === 'poste' && presente.porte && n.temps > expose) {
        dialogue = 'parle'
        pose()
      }
      return
    }
    if (dialogue === 'barque') return barque(dt, d)
    if (d > 10 || n.louche && d > 6) {
      dialogue = null
      return
    }
    n.progres()
    if ((bouche -= dt) > 0) return
    if ((attente -= dt) <= 0) {
      attente = 9
      j.gaffe(0.1)
      n.remark('bavard', verrous.attend, { every: 1, urgent: true })
      if (question === 0 && (essai || n.run.skipped)) st.after(3, () => n.say('rino', verrous.souvenir))
    }
    const i = reponse.lit(dt, input.act)
    if (i < 0) return
    const choix = donne.choix[i]
    if (question === 3) {
      dialogue = 'barque'
      bouche = 5
      ligneBarque = 0
      vexations = 0
      const [, cousin, bref] = verrous.franchise.find(([mot]) => mot === choix)
      n.carnet.franc = bref ? 1 : 0
      n.say('bavard', cousin, { urgent: true })
      st.after(5.2, () => n.say('rino', verrous.partir))
      return
    }
    if (i === donne.bon) {
      st.bell(700 + question * 90)
      n.remark('bavard', verrous.juste, { every: 0, urgent: true })
      question++
      bouche = 99
      st.after(2.4, pose)
    } else {
      fautes++
      j.gaffe(0.3)
      st.bell(240)
      n.remark('bavard', verrous.faux, { every: 0, urgent: true })
      bouche = 99
      st.after(2.8, pose)
    }
  }
  function barque(dt, d) {
    n.progres()
    bouche -= dt
    if ((nez -= dt) > 0) bavard.aveugler(0.2)
    if (bouche <= 0) {
      const texte = verrous.barque[Math.min(ligneBarque, 3)]
      n.say('bavard', texte, { urgent: true })
      // From the second line on, he ends every sentence with his nose in the air.
      if (ligneBarque || n.carnet.franc) st.after(2.6, () => {
        nez = 4.2
        bavard.pers.gesture('montre')
      })
      ligneBarque = ligneBarque >= 3 ? 1 : ligneBarque + 1
      bouche = 8
    }
    if (nez <= 0 && d > 5 && h.vitesse > 1 && d < 9 && vexations < 2) {
      vexations++
      j.gaffe(0.2)
      n.remark('bavard', verrous.vexe, { every: 3, urgent: true })
    }
    if (d < 7.5) return
    // Carried off by the sleeve is not leaving politely: he will ask again.
    if (d > 14) return (dialogue = null)
    bavard.ferme(true)
    if (!fautes) n.exploit('oreille')
    gagne('porte', 'mots', verrous.porte.mots)
  }

  // ---- The parade, and the gap the size of the hero
  const rangs = 12, troupe = D.foule(st.root, st.mat, rangs * 2, { ...n.props.tenue, feu: false }), fil = q.along(q.defile), trou = 9, allureDefile = 3
  const marque = n.rond(q.defile[0], 1.35, 0x63e08a)
  marque.show(false)
  let tete = -1, dedans = false, sauf = 0, cadence = 0, entame = false, finReleve = false
  const place = (i, s) => {
    const c = fil.at(s - Math.floor(i / 2) * 1.55), cote = (i % 2 ? 1 : -1) * 0.62
    return { x: c.x + cote * Math.cos(c.yaw), z: c.z - cote * Math.sin(c.yaw), yaw: c.yaw, s: s - Math.floor(i / 2) * 1.55 }
  }
  const hauteurs = new Float32Array(rangs * 2)
  function laReleve() {
    if (tete >= 0 || etape !== 'verrous') return
    tete = 17
    for (let i = 0; i < rangs * 2; i++) hauteurs[i] = q.hauteur(place(i, tete))
    const c = fil.at(16), loin = n.oeil(devant(c, c.yaw + 0.5, 9), 3.6), large = n.oeil(devant(c, c.yaw + 0.9, 15), 9)
    entame = true
    n.film([
      { from: { ...loin }, from2: { ...loin, y: loin.y - 1 }, to: { x: c.x, y: q.hauteur(c) + 1.2, z: c.z }, seconds: 3.2, fov: 40, who: n.qui('releve'), text: verrous.pas[0] },
      { from: large, to: { x: place(trou, 17).x, y: q.hauteur(c) + 0.8, z: place(trou, 17).z }, seconds: 4.4, fov: 34, who: n.qui('rino'), text: verrous.releve },
    ])
  }
  function defile(dt, time) {
    if (tete < 0 || finReleve) return
    if (!st.filming) tete += allureDefile * dt
    cadence += dt
    if (cadence > 0.52) {
      cadence = 0
      if (h && !st.filming) st.bell(140)
    }
    let pres = Infinity, enScene = 0
    for (let i = 0; i < rangs * 2; i++) {
      if (i === trou) continue
      const c = place(i, tete)
      if (c.s < 0 || c.s >= fil.length) {
        troupe.hide(i)
        continue
      }
      enScene++
      const y = n.pied(c.x, c.z, hauteurs[i])
      hauteurs[i] += (y - hauteurs[i]) * Math.min(1, dt * 9)
      troupe.set(i, { x: c.x, y: hauteurs[i] + 0.07 * Math.abs(Math.sin(time * 6 + (i % 2) * 0.2)), z: c.z, yaw: c.yaw, roll: 0.05 * Math.sin(time * 6) })
      const e = Math.hypot(c.x - h.x, c.z - h.z)
      if (e < pres) pres = e
    }
    const c = place(trou, tete), ici = c.s >= 0 && c.s < fil.length - 1
    marque.show(ici)
    if (ici) marque.move({ x: c.x, y: n.pied(c.x, c.z, h.sol), z: c.z })
    dedans = ici && Math.hypot(c.x - h.x, c.z - h.z) < 1.7 && !h.air && h.vitesse < 6
    if (st.filming) return
    sauf = dedans ? 4 : sauf - dt
    if (dedans) {
      dehors += dt
      n.progres()
      marque.fill(dehors / 8)
      n.remark('rino', verrous.dedans, { every: 7 })
      if (dehors > 8) n.exploit('defile')
    } else if (sauf <= 0 && pres < 6 && !dialogue && !(ici && Math.hypot(c.x - h.x, c.z - h.z) < 5.5) && Math.abs(h.y - h.sol) < 2 && !h.cache) {
      // A gap in a rank is a duty: whoever watches from the kerb is asked why.
      j.voir(0.5 * (1 - pres / 9), dt)
      n.remark('releve', verrous.trottoir, { every: 6, urgent: true })
    } else if (!dialogue) n.remark('releve', verrous.pas, { every: 18 })
    if (!enScene) {
      finReleve = true
      dedans = false
      marque.show(false)
      n.say('rino', dehors > 8 ? verrous.defile : verrous.evite)
      if (!Object.values(fait).every(Boolean)) st.after(5, () => n.say('rino', verrous.resteUn))
    }
  }

  // The captain keeps walking while others talk: her shots start where she is. She
  // stops to speak, and so does everybody around: nobody walks in front of her.
  function portrait() {
    const { p: g, regard } = capitaine
    for (const g of n.gardes) if (q.ecart(g.p, capitaine.p) < 14) g.halte?.(4.5)
    return { from: n.oeil(n.recul(g, regard + 0.55, 6.5), 1.9), to: { get x() { return g.x }, get y() { return g.y + 1.45 }, get z() { return g.z } } }
  }

  // ---- The store opens
  const rondDepot = n.rond(q.sol(devant(q.depot, q.porte.yaw, 1.1)), 1.6, 0x63e08a), caisse = boites[n.props.boite](st.root, st.mat)
  rondDepot.show(false)
  const niche = devant(q.depot, q.porte.yaw, -1.9)
  caisse.root.position.set(niche.x, q.depot.y + 0.84, niche.z)
  caisse.root.rotation.y = q.porte.yaw + Math.PI
  let ouvre = 0, ouvrant = false
  st.add({ update(dt, time) {
    if (ouvrant) depot.ouvre(ouvre = Math.min(1, ouvre + dt * 0.8))
    caisse.update(dt, time, ouvrant ? 1 : 9)
  } })
  function coffre(input) {
    rondDepot.show(true)
    if (q.ecart(h, q.depot) > 2.4 || h.air) return
    rondDepot.fill(st.still / 1)
    if (st.still < 1 && !input.act) return
    etape = 'prise'
    ouvrant = true
    rondDepot.show(false)
    const f = (a, d, y) => ({ ...devant(q.depot, q.porte.yaw + a, d), y: q.depot.y + y }), c = { x: niche.x, y: q.depot.y + 1, z: niche.z }
    n.film([
      { from: f(0.5, 7, 2.6), from2: f(0.3, 5, 2), to: { ...c, y: c.y + 0.4 }, seconds: 4, fov: 42, who: n.qui('rino'), text: n.dire(verrous.tic) },
      // From inside, between the door and the table: the hero is behind the lens.
      { from: { ...devant(niche, q.porte.yaw + 0.7, 1.3), y: q.depot.y + 1.75 }, exact: true, to: c, seconds: 2.6, fov: 40, start() {
        caisse.frappe()
        st.bell(1100)
        n.ondes.ring({ ...c, y: q.depot.y }, 40, 0xff7a4a, 1.6)
        n.poussiere.spray(c, { count: 30, color: 0xffb35c, power: 2, up: 5, speed: 6 })
      } },
      { cadre: portrait, seconds: 3.4, fov: 34, who: n.qui('capitaine'), text: verrous.alarme },
    ], () => (etape = 'fini'))
  }

  // ---- Opening
  if (essai) n.film([{ from: n.oeil(devant(h, h.yaw, -7), 6), to: { x: h.x, y: h.y + 1.3, z: h.z }, seconds: 3.6, fov: 48, who: n.qui('rino'), text: verrous.encore }])
  else {
    const f = (a, d, y) => ({ ...devant(q.depot, q.porte.yaw + a, d), y: q.depot.y + y }), l = q.lanternes[1]
    n.film([
      { from: { ...n.oeil(devant(q.depot, q.porte.yaw - 0.5, 15), 8) }, from2: f(-0.2, 8, 3), to: { x: q.depot.x, y: q.depot.y + 2.4, z: q.depot.z }, seconds: 4.4, fov: 42, who: n.qui('rino'), text: verrous.ouverture[0] },
      { from: n.oeil(n.recul(l, l.yaw, 6), 2.6), to: { x: l.x, y: l.y + 1.6, z: l.z }, seconds: 3.6, fov: 42, who: n.qui('rino'), text: verrous.ouverture[1] },
      { cadre: portrait, seconds: 3, fov: 36, who: n.qui('capitaine'), text: verrous.serment },
      { from: { x: oie.p.x + 1.8, y: oie.p.y + 0.8, z: oie.p.z + 1.4 }, to: { x: oie.p.x, y: oie.p.y + 0.5, z: oie.p.z }, seconds: 4, fov: 32, who: n.qui('rino'), text: verrous.ouverture[2] },
    ])
  }
  let sourde = 0
  n.surAlerte = () => st.after(5.5, () => n.remark('rino', (n.motGrille ??= [verrous.grillee]), { every: 30 }))
  n.vue = {
    get etape() { return etape }, fait, dodo, dormeur, lampes, allumeur, bavard, places, oie, capitaine, patrouilles, rino, releve,
    get dialogue() { return dialogue }, get question() { return question }, get donne() { return donne }, get bouche() { return bouche }, get nez() { return nez }, get huile() { return huile }, get sansHuile() { return sansHuile },
    get tete() { return finReleve ? -1 : tete }, get dedans() { return dedans }, trou: () => place(trou, tete), get tache() { return tache },
  }
  return {
    update(dt, time, input) {
      defile(dt, time)
      const pause = n.tick(dt, time, input)
      if (pause) return pause
      if (etape === 'fini') return n.reussi()
      cle(dt, input)
      noir(dt, input)
      porte(dt, input)
      if (Math.hypot(capitaine.p.x - h.x, capitaine.p.z - h.z) < 26) n.remark('capitaine', verrous.capitaine, { every: 26 })
      const tous = Object.values(fait).every(Boolean)
      if (tous && etape === 'verrous' && (!entame || finReleve)) {
        etape = 'coffre'
        st.after(3.5, () => n.say('rino', verrous.coffre, { urgent: true }))
      }
      if (etape === 'coffre') coffre(input)
      // The nearest lock leads, unless the player is already at another.
      const lieux = [['cle', q.dormeur, reperes.cle], ['noir', milieu, reperes.lanterne], ['porte', q.depot, reperes.porte]].filter(([k]) => !fait[k])
      const pres = lieux.map((l) => ({ l, d: q.ecart(h, l[1]) })).sort((a, b) => (dialogue ? (b.l[0] === 'porte') - (a.l[0] === 'porte') : 0) || a.d - b.d)[0]
      if ((sourde -= dt) <= 0) {
        sourde = 3
        if (pres) oie.vers(pres.l[1])
      }
      choisi = pres?.l ?? null
      if (tete >= 0 && !finReleve && !dialogue) {
        const c = place(trou, tete), a = c.s >= 0 && c.s < fil.length - 1
        return n.statut({ target: a ? { name: reperes.rang, x: c.x, z: c.z } : undefined, text: dedans ? infos.rang : infos.defile })
      }
      if (etape === 'coffre') return n.statut({ target: { name: reperes.depot, x: q.depot.x, z: q.depot.z }, text: infos.coffre })
      return n.statut({ target: choisi && { name: choisi[2], x: choisi[1].x, z: choisi[1].z }, text: consigne(choisi?.[0], pres?.d ?? 99) })
    },
    clear() {
      for (const x of places) x.mot.clear()
      n.clear()
    },
  }
  function consigne(quoi, d) {
    if (quoi === 'cle' && d < 16) return { ronfle: infos.cle, bouge: infos.bouge, regarde: infos.oeil, debout: infos.debout }[dodo.etat]
    if (quoi === 'noir' && d < 26) return dire(infos.lanternes, { n: lampes.filter((x) => !x.allume).length, total: lampes.length })
    if (quoi === 'porte' && d < 16) {
      if (q.ecart(bavard.p, q.porte.garde) > 2.2) return infos.libre
      if (dialogue === 'barque') return nez > 0 ? infos.nez : infos.depart
      if (dialogue !== 'parle' || !donne) return infos.approche
      const i = places.findIndex((x) => q.ecart(h, x.p) < 1.2)
      return i >= 0 ? dire(infos.disTu, { mot: donne.choix[i] }) : dire(infos.rouge, { a: donne.choix[0], b: donne.choix[1], c: donne.choix[2] })
    }
    return infos.choisis
  }
}
