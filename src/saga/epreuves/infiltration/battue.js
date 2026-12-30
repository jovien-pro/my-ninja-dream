// The whole district awake: squads of torches that run to the noise, and
// searchlights that also see the roofs. Both answer to the same calls as a
// guard, so the night treats every eye and every ear alike.
import { sight } from '../action/props.js'
import { exposition } from './regles.js'
import { tour, vers } from './nuit.js'
import * as D from './decor.js'

const pasTrace = 0.35, allures = { ronde: 2.9, ruee: 5.4, chasse: 7.4, retour: 4.2 }

export function battue(n, postes, { taille = 6 } = {}) {
  const { st, q, map, r, h, t } = n, foule = D.foule(st.root, st.mat, postes.length * taille, { ...n.props.tenue, feu: n.props.heure > 0 }), luck = q.graine('battue')
  // One walking field per post, computed the first time somebody goes there.
  const pentes = new Map(), pente = (p) => pentes.get(p) ?? (pentes.set(p, q.pente(p)), pentes.get(p))
  const liste = postes.map((depart, k) => escouade(depart, k))

  function escouade(depart, k) {
    const p = { x: depart.x, y: depart.y, z: depart.z }, trace = [], eventail = sight(st.root, { angle: 1.5, length: 9 })
    const vols = Array.from({ length: taille }, () => ({ y: p.y }))
    let etat = 'ronde', reste = 0, champ = null, pas = null, cap = luck.range(0, 6), regard = cap, ici = k, sourd = 0, dernier = null, fixe = false
    const portee = Math.min(10, r.vue * 0.75)
    const e = {
      p, k, nom: n.qui('escouade'), court: true, dupe: false, cris: null, portee, angle: 1.5,
      get etat() { return etat },
      get regard() { return regard },
      get aveugle() { return etat === 'hors' },
      voit(o) {
        if (etat === 'hors' || etat === 'table') return 0
        const d = Math.hypot(o.x - p.x, o.z - p.z)
        if (d > portee) return 0
        const x = exposition(r, { d, ecart: tour(vers(p, o) - regard), haut: o.y - p.y, vitesse: o.vitesse, cache: o.cache, vue: portee, angle: 1.5 })
        return x && n.ligne(p, o) ? x : 0
      },
      // Steps draw a squad only when it is close: they are listening to a bell.
      entend(b, rayon) {
        if (etat === 'hors' || etat === 'table' || etat === 'chasse' || fixe || Math.hypot(b.x - p.x, b.z - p.z) > rayon) return false
        if (sourd <= 0 && etat !== 'ruee') {
          sourd = 4
          e.rue(q.pente(b))
        }
        return true
      },
      rue(c) {
        if (etat === 'hors' || etat === 'chasse' || fixe) return
        etat = 'ruee'
        champ = c
        pas = null
      },
      enquete(b) { e.rue(q.pente(b)) },
      chasse() {
        if (etat === 'hors' || fixe) return
        etat = 'chasse'
        reste = 6
        champ = q.pente(h)
        pas = null
        dernier = { x: h.x, z: h.z }
      },
      rentre() {
        if (etat === 'hors' || etat === 'ronde' || fixe) return
        etat = 'retour'
        champ = pente(postes[ici])
        pas = null
      },
      // Back to its post in one go, behind a cut of the film.
      loge() {
        if (etat === 'hors' || etat === 'table') return
        fixe = false
        etat = 'ronde'
        Object.assign(p, { x: postes[ici].x, y: postes[ici].y, z: postes[ici].z })
        pas = champ = null
        trace.length = 0
        range(0)
      },
      // Stands across a street, facing it.
      barre(c, yaw) {
        Object.assign(p, { x: c.x, y: c.y, z: c.z })
        fixe = true
        etat = 'barre'
        cap = regard = yaw
        trace.length = 0
      },
      // All in a ring around something, sitting, for the last picture. `arc`: from
      // which angle to which, so that nobody sits in front of the camera.
      attable(centre, rayon, [de, a]) {
        etat = 'table'
        eventail.show(false)
        vols.forEach((v, i) => {
          const c = de + ((a - de) * (i + 0.5)) / taille
          let d = rayon
          while (d > 1.8 && !map.open(centre.x - Math.sin(c) * d, centre.z - Math.cos(c) * d)) d -= 0.3
          Object.assign(v, { x: centre.x - Math.sin(c) * d, z: centre.z - Math.cos(c) * d, yaw: c + Math.PI, vole: false })
          v.y = n.pied(v.x, v.z, centre.y) - 0.44
        })
        Object.assign(p, { x: centre.x, y: centre.y, z: centre.z })
      },
      // Blown about by a cart or whatever fell from the roof, then a heap.
      eparpille(centre, force = 7) {
        etat = 'hors'
        eventail.show(false)
        vols.forEach((v, i) => {
          const a = luck.range(0, 6.28), f = luck.range(0.5, 1) * force
          Object.assign(v, { vole: true, vx: Math.cos(a) * f + (v.x - centre.x) * 0.6, vy: luck.range(5, 9), vz: Math.sin(a) * f + (v.z - centre.z) * 0.6, roule: 0, tourne: luck.range(-7, 7), couche: (i % 2 ? 1 : -1) * luck.range(1.35, 1.7) })
        })
      },
      update(dt, time) {
        sourd -= dt
        if (etat === 'hors') return tombe(dt)
        if (etat === 'table') return vols.forEach((v, i) => foule.set(k * taille + i, { x: v.x, y: v.y + 0.03 * Math.abs(Math.sin(time * 5 + i * 1.9)), z: v.z, yaw: v.yaw, pitch: -0.08 }))
        if (!st.filming || e.figure) marche(dt)
        regard += Math.max(-2.8 * dt, Math.min(2.8 * dt, tour(cap - regard)))
        range(time)
        const pres = Math.hypot(p.x - h.x, p.z - h.z) < Math.min(60, r.voile)
        eventail.show(pres)
        if (!pres) return
        eventail.tint(etat === 'chasse' ? 0xff4a3a : etat === 'ruee' || etat === 'cherche' ? 0xff9a3a : 0xffc46a, etat === 'chasse' ? 0.36 : 0.22)
        eventail.set(p, regard, (a) => {
          for (let d = 1; d < portee; d++) if (!map.open(p.x - Math.sin(a) * d, p.z - Math.cos(a) * d)) return Math.max(0.6, d - 0.6)
          return portee
        }, (x, z) => n.pied(x, z, p.y))
      },
    }
    function marche(dt) {
      if (etat === 'barre') return
      reste -= dt
      if (etat === 'cherche') {
        cap += 1.5 * dt * (k % 2 ? 1 : -1)
        if (reste <= 0) e.rentre()
        return
      }
      if (etat === 'chasse') {
        if (reste <= 0) {
          st.remark(e.nom, t.garde.perdu, { every: 7 })
          return cherche(2.5)
        }
        if (e.voit(h) || 6 - reste < 1.2) dernier = { x: h.x, z: h.z }
        if (map.clear(p, dernier)) pas = dernier
      }
      if (!pas || Math.hypot(pas.x - p.x, pas.z - p.z) < 0.4) {
        champ ??= pente(postes[ici])
        pas = champ(p)
        if (!pas) {
          if (etat === 'ruee' || etat === 'chasse') return cherche(3.4)
          etat = 'ronde'
          ici = (ici + 1 + luck.int(0, postes.length - 2)) % postes.length
          champ = pente(postes[ici])
          return
        }
      }
      const d = Math.hypot(pas.x - p.x, pas.z - p.z), v = Math.min(d, allures[etat] * r.allure * dt)
      if (d > 1e-3) {
        cap = vers(p, pas)
        p.x += ((pas.x - p.x) / d) * v
        p.z += ((pas.z - p.z) / d) * v
      }
      p.y = n.pied(p.x, p.z, p.y)
      const queue = trace[0]
      if (!queue || Math.hypot(queue.x - p.x, queue.z - p.z) > pasTrace) {
        trace.unshift({ x: p.x, z: p.z, yaw: cap })
        if (trace.length > 14) trace.pop()
      }
    }
    function cherche(s) {
      etat = 'cherche'
      reste = s
      pas = null
    }
    // Two by two behind the leader, or shoulder to shoulder across a street.
    function range(time) {
      for (let i = 0; i < taille; i++) {
        const rang = i >> 1, cote = i % 2 ? 0.55 : -0.55, v = vols[i]
        let c, l = cote
        if (etat === 'barre') {
          c = { x: p.x, z: p.z, yaw: regard }
          l = (i - (taille - 1) / 2) * 1.05
        } else c = trace[Math.min(trace.length - 1, Math.round((rang * 1.3) / pasTrace))] ?? { x: p.x, z: p.z, yaw: cap }
        const recul = trace.length || etat === 'barre' ? 0 : rang * 1.3
        v.x = c.x + l * Math.cos(c.yaw) + recul * Math.sin(c.yaw)
        v.z = c.z - l * Math.sin(c.yaw) + recul * Math.cos(c.yaw)
        v.y += (n.pied(v.x, v.z, p.y) - v.y) * 0.4
        v.yaw = etat === 'cherche' ? regard + i * 1.05 : c.yaw
        const cadence = etat === 'cherche' || etat === 'barre' ? 0.02 * Math.sin(time * 3 + i) : 0.09 * Math.abs(Math.sin(time * (etat === 'ronde' ? 6 : 10) + i))
        foule.set(k * taille + i, { x: v.x, y: v.y + Math.max(0, cadence), z: v.z, yaw: v.yaw, roll: 0.05 * Math.sin(time * 8 + i * 2) })
      }
    }
    function tombe(dt) {
      vols.forEach((v, i) => {
        if (!v.vole) return
        v.vy -= 18 * dt
        const x = v.x + v.vx * dt, z = v.z + v.vz * dt
        if (map.open(x, z)) Object.assign(v, { x, z })
        v.y += v.vy * dt
        v.roule += v.tourne * dt
        const sol = n.pied(v.x, v.z, p.y) + 0.26
        if (v.y < sol && v.vy < 0) {
          v.y = sol + (i % 3) * 0.16
          v.vole = false
          v.roule = v.couche
          n.poussiere.spray(v, { count: 4 })
        }
        foule.set(k * taille + i, { x: v.x, y: v.y, z: v.z, yaw: v.yaw, roll: v.roule })
      })
    }
    st.add(e)
    n.gardes.push(e)
    return e
  }
  return { liste, foule, taille }
}

// Searchlights. They sweep back and forth between a few places, over the roofs too.
export function phares(n, combien, autour = null) {
  if (!combien) return []
  const { st, q, map, r, h, t } = n, luck = q.graine('phares' + n.phase)
  const pieds = map.spots(combien, luck, { far: [16, 76], room: 3, spread: 30, avoid: [q.base, q.depot, q.vacarme, q.barriere, q.sortie, q.impasse, ...(autour ?? [])] })
  return pieds.map((p, i) => {
    const corps = D.phare(st.root, st.mat, p), cells = map.all().filter((c) => { const d = q.ecart(c, p); return d > 11 && d < 34 && c.room > 1 && q.ecart(c, h) > 14 })
    const jalons = cells.length ? Array.from({ length: 4 }, () => luck.pick(cells)) : [p]
    const o = { x: jalons[0].x, y: jalons[0].y, z: jalons[0].z }
    let k = 0, pause = 0, chaud = 0
    const g = {
      p: o, nom: n.qui('guetteur'), court: false, dupe: false, etat: 'phare', cris: t.garde.guetteur, phare: true, rayon: corps.rayon, portee: corps.rayon,
      voit(x) {
        // Nobody is caught before their first step.
        if (n.temps < 5 || x.cache || Math.hypot(x.x - o.x, x.z - o.z) > corps.rayon || Math.abs(x.y - o.y) > 4) return 0
        chaud = 0.3
        n.remark('rino', t.rino.phare, { every: 12, urgent: true })
        return 0.95
      },
      entend: () => false, enquete() {}, chasse() {}, rentre() {},
      // The ring turns towards a noise, slowly: a warning in itself.
      attire(b) {
        jalons[k] = b
        pause = 0
      },
      update(dt) {
        chaud = Math.max(0, chaud - dt)
        const b = jalons[k], d = Math.hypot(b.x - o.x, b.z - o.z), v = Math.min(d, (chaud ? 3.2 : 5) * dt)
        if (d > 0.3) {
          o.x += ((b.x - o.x) / d) * v
          o.z += ((b.z - o.z) / d) * v
        } else if ((pause += dt) > 0.8) {
          k = (k + 1) % jalons.length
          pause = 0
        }
        const y = st.floor(o.x, o.z, p.y + 16)
        if (Number.isFinite(y)) o.y += (y - o.y) * Math.min(1, dt * 14)
        corps.vise(o)
        corps.teinte(chaud ? 0xff6a4a : 0xffe2a0)
      },
    }
    st.add(g)
    n.gardes.push(g)
    return g
  })
}
