// The guards: they walk, they stop, they hear, they look, they run, they give up.
import { sight } from '../action/props.js'
import { exposition } from './regles.js'
import { tour, vers, devant } from './nuit.js'

const calme = 0xffe08a, orange = 0xff9a3a, rouge = 0xff4a3a, pale = 0xb9c4d6

// o: { nom, qui, route | poste, yaw, allure, habitude, vue, angle, dupe, court, couleur, connu, lampe }
export function garde(n, o) {
  const { st, map, r, q, t } = n, depart = o.poste ?? o.route[0]
  const pers = st.person(o.qui, { x: depart.x, y: depart.y, z: depart.z, yaw: o.yaw ?? 0 }), { p } = pers
  const eventail = sight(st.root, { angle: o.angle ?? r.angle, length: r.vue })
  const perche = o.lampe === false ? -1 : n.perche(), allure = (o.allure ?? 2.2) * r.allure
  const luck = q.graine(o.nom + depart.x)
  // Way points of the round, walked back and forth.
  const jalons = o.jalons ?? (o.route ? [o.route[0], o.route[o.route.length - 1]] : [])
  let etat = o.route ? 'ronde' : 'poste', reste = 0, sens = 1, etape = 0, cap = o.yaw ?? 0, regard = cap, but = null, balaie = 0, aveugle = 0, rappel = 0, faux = luck.range(9, 15), flair = 0, dernier = null, fermes = false

  const g = {
    p, pers, nom: o.nom, court: o.court ?? true, dupe: !!o.dupe, connu: !!o.connu, habitude: o.habitude ?? null, cris: o.cris ?? null,
    visible: true,
    get etat() { return etat },
    get regard() { return regard },
    get aveugle() { return aveugle > 0 || fermes },
    get portee() { return (o.vue ?? r.vue) * (o.habitude === 'neuves' ? 0.55 : 1) },
    get angle() { return o.angle ?? r.angle },
    get sourd() { return o.habitude === 'bottes' || !!o.sourd },
    ferme(v) { fermes = v },
    // Stops where he is for a moment, to speak in front of the lens.
    halte(s) {
      if (etat !== 'ronde' && etat !== 'pause') return
      pers.stop()
      etat = 'halte'
      reste = s
      cap = regard
    },
    fixe(yaw) { cap = yaw },
    vire(yaw) { cap = regard = yaw },
    aveugler(s) { aveugle = Math.max(aveugle, s) },
    voit(h) {
      if (aveugle > 0 || fermes || !g.visible || (g.dupe && !n.louche) || o.ignore?.()) return 0
      const d = Math.hypot(h.x - p.x, h.z - p.z)
      if (d > g.portee * (o.ombre?.() ?? 1)) return 0
      const e = exposition(r, { d, ecart: tour(vers(p, h) - regard), haut: h.y - p.y, vitesse: h.vitesse, cache: h.cache, vue: g.portee * (o.ombre?.() ?? 1), angle: g.angle })
      if (!e || !n.ligne(p, h)) return 0
      dernier = { x: h.x, z: h.z }
      return e
    },
    // True when the noise reached these ears.
    entend(b, rayon) {
      if (g.sourd || !g.visible || etat === 'chasse') return false
      const d = Math.hypot(b.x - p.x, b.z - p.z)
      if (d > rayon || (d > rayon * 0.72 && !n.ligne(p, b))) return false
      if (o.surBruit?.(b)) return true
      if (etat === 'curieux') but = { x: b.x, z: b.z }
      else if (etat === 'va voir' || etat === 'cherche') {
        // Already on it: a second noise only turns his head, or moves his goal.
        if (d < 5) {
          pers.stop()
          cherche(Math.max(1.6, reste))
          o.arret = vers(p, b)
        } else if (etat === 'cherche') g.enquete(b)
        else but = { x: b.x, z: b.z }
      } else if (etat !== 'va') {
        st.remark(g.nom, t.garde.curieux, { every: 11 })
        g.enquete(b)
      }
      return true
    },
    enquete(b, vitesse = 3) {
      if (etat === 'chasse') return
      pers.stop()
      etat = 'curieux'
      but = { x: b.x, z: b.z, vitesse }
      reste = 0.9
      cap = vers(p, b)
    },
    chasse() {
      pers.stop()
      etat = 'chasse'
      reste = 7
      rappel = 0
      dernier = { x: n.h.x, z: n.h.z }
    },
    rentre() {
      // Somebody the phase is moving finishes the walk: it is part of the story.
      if (etat === 'poste' || etat === 'ronde' || etat === 'va') return
      etat = 'retour'
      const cible = o.poste ?? o.route.reduce((a, b) => (Math.hypot(b.x - p.x, b.z - p.z) < Math.hypot(a.x - p.x, a.z - p.z) ? b : a))
      pers.follow(q.route(p, cible), allure * 1.25, () => {
        etat = o.route ? 'ronde' : 'poste'
        reste = 0
        cap = o.yaw ?? cap
        if (o.route) reprend()
      })
    },
    // Another person of the phase moves this guard: to a new fire, off the stage.
    va(points, vitesse, fin = null) {
      etat = 'va'
      pers.follow(points, vitesse, () => {
        etat = 'poste'
        o.poste = { x: p.x, y: p.y, z: p.z }
        fin?.()
      })
    },
    montre(v) {
      g.visible = v
      eventail.show(v)
    },
    update(dt, time) {
      aveugle = Math.max(0, aveugle - dt)
      reste -= dt
      let vif = 2.3
      if (etat === 'ronde') patrouille(dt)
      else if (etat === 'pause') {
        balaie += dt
        if (o.habitude === 'clous') cap = o.mur
        else cap = o.arret + 0.75 * Math.sin(balaie * 1.7)
        if (reste <= 0) {
          etat = 'ronde'
          avance()
          reprend()
        }
      } else if (etat === 'curieux') {
        if (reste <= 0) {
          etat = 'va voir'
          reste = 9
          pers.follow(q.route(p, but), (but.vitesse ?? 3) * r.allure, () => cherche(2.6))
        }
      } else if (etat === 'va voir') {
        cap = pers.yaw
        if (reste <= 0) cherche(1.5)
      } else if (etat === 'cherche') {
        balaie += dt
        cap = o.arret + 1.25 * Math.sin(balaie * 2)
        if (reste <= 0) {
          st.remark(g.nom, t.garde.rien, { every: 13 })
          g.rentre()
        }
      } else if (etat === 'chasse') {
        vif = 4
        cap = pers.busy ? pers.yaw : vers(p, n.h)
        if ((rappel -= dt) <= 0) {
          rappel = 0.45
          const vu = g.voit(n.h) || 7 - reste < 1.4, c = vu ? n.h : dernier
          if (Math.hypot(c.x - p.x, c.z - p.z) > 1) pers.follow(map.clear(p, c, 1) ? [c] : q.route(p, c), 6.4 * r.allure)
        }
        if (reste <= 0) {
          st.remark(g.nom, t.garde.perdu, { every: 6 })
          pers.stop()
          cherche(2)
        }
      } else if (etat === 'halte') {
        if (reste <= 0) {
          etat = 'ronde'
          reprend()
        }
      } else if (etat === 'retour' || etat === 'va') cap = pers.yaw
      else o.surPoste?.(dt, time)
      regard += Math.max(-vif * dt, Math.min(vif * dt, tour(cap - regard)))
      if (!pers.busy) pers.face(devant(p, regard, 4))
      dessine(time)
    },
  }
  function cherche(s) {
    etat = 'cherche'
    reste = s
    balaie = 0
    o.arret = regard
  }
  function avance() {
    if (!jalons[etape + sens]) sens = -sens
    etape += sens
  }
  function reprend() {
    if (Math.hypot(jalons[etape].x - p.x, jalons[etape].z - p.z) < 1) avance()
    pers.follow(q.route(p, jalons[etape]), allure * (o.habitude === 'neuves' ? 0.8 : 1), () => {
      etat = 'pause'
      reste = { clous: 3.4 }[o.habitude] ?? luck.range(1.4, 2.4)
      balaie = 0
      o.arret = regard
      // The stone in his sole: he turns his back to the whole street.
      o.mur = regard + (luck.chance(0.5) ? 0.5 : -0.5)
    })
  }
  function patrouille(dt) {
    cap = pers.yaw
    if (!pers.busy) reprend()
    if (o.habitude === 'lacets' && (faux -= dt) <= 0) {
      faux = luck.range(15, 21)
      aveugle = 2.6
      pers.stop()
      pers.gesture('non')
      etat = 'curieux'
      but = { ...devant(p, regard, 1.5), vitesse: 1.6 }
      reste = 2.4
      if (Math.hypot(p.x - n.h.x, p.z - n.h.z) < 26) st.remark(g.nom, t.garde.lacet, { every: 12 })
      return
    }
    // Fresh prints in the sand lead to whoever made them.
    if (r.traces && (flair -= dt) <= 0) {
      flair = 0.5
      const piste = n.traces.find((e) => n.temps - e.t < r.traces && n.temps - e.t > 1.4 && Math.hypot(e.x - p.x, e.z - p.z) < 2)
      if (piste) {
        flair = 9
        n.mesures.pistes++
        st.remark(g.nom, t.garde.traces, { every: 9 })
        g.enquete(n.traces.at(-1), 3.2)
      }
    }
  }
  function dessine(time) {
    const loin = Math.hypot(p.x - n.h.x, p.z - n.h.z)
    if (perche >= 0) n.porte(perche, p, pers.yaw, g.visible)
    const montre = g.visible && !g.aveugle && loin < Math.min(58, r.voile)
    eventail.show(montre)
    if (!montre) return
    const vif = etat === 'chasse', doute = etat === 'curieux' || etat === 'va voir' || etat === 'cherche'
    eventail.tint(vif ? rouge : doute ? orange : !g.connu ? pale : o.couleur ?? calme, vif ? 0.36 : g.dupe && !n.louche ? 0.1 : g.connu ? 0.24 : 0.15)
    const max = g.portee * (o.ombre?.() ?? 1)
    eventail.set(p, regard, (a) => {
      const dx = -Math.sin(a), dz = -Math.cos(a)
      for (let d = 1; d < max; d += 1) if (!map.open(p.x + dx * d, p.z + dz * d)) return Math.max(0.6, d - 0.6)
      return max
    }, (x, z) => { const y = map.height(x, z); return Number.isFinite(y) ? y : p.y })
  }
  st.add(g)
  n.gardes.push(g)
  if (o.route) reprend()
  return g
}

// The four patrols keep their streets and their shoes from one phase to the next.
export const habitudes = ['clous', 'lacets', 'neuves', 'bottes']
const allures = { clous: 2.3, lacets: 2.5, neuves: 1.9, bottes: 2.2 }
export function rondes(n, { combien = 4, dupe = false, connues = [] } = {}) {
  const { t } = n, ordre = n.q.graine('habitudes').shuffle(habitudes)
  return n.q.rondes.slice(0, combien).map((route, i) => {
    const habitude = ordre[i], connu = connues.includes(habitude)
    return garde(n, {
      nom: connu ? t.semelles.marques[habitude].nom : n.qui('garde'), qui: { seed: 11 + i * 9, trade: 'garde', tones: n.props.ronde },
      route, habitude, connu, dupe, allure: allures[habitude],
    })
  })
}
