// Those who come and go around the hero: the scout on the roofs, and the animal.
import { build, shapes } from '../action/props.js'
import { animaux } from './attirail.js'
import { vers, voile } from './nuit.js'

// The scout (Rinô, unless the quest says otherwise) follows from roof to roof.
// Where no roof will do, there is always a barrel.
export function eclaireuse(n, spot = null) {
  const { st, q, h, t } = n, ici = spot ?? q.base
  const p = st.person(n.corps('rino'), { x: ici.x + 1.4, y: ici.y, z: ici.z + 0.8, yaw: 0 })
  p.polite = true
  let attente = 0.2, tonneau = null, ancre = null, cible = null, saute = 0
  const choix = () => {
    let best = null, note = Infinity
    for (const r of q.roofs) {
      const d = Math.hypot(r.x - h.x, r.z - h.z)
      if (d < 7 || d > 26) continue
      const e = Math.abs(d - 13) + r.steep * 5 + Math.abs(r.rise - 6) * 0.4
      if (e < note) [best, note] = [r, e]
    }
    return best
  }
  function enTonneau() {
    const c = q.map.nearest(h.x + 7 * Math.sin(h.yaw + 0.8), h.z + 7 * Math.cos(h.yaw + 0.8), 1)
    if (!c) return
    if (!tonneau) {
      tonneau = build(st.root, st.mat, c, shapes.barrel)
      n.remark('rino', enTonneau.mot ??= [t.rino.tonneau], { every: 999 })
    }
    voile(p, false)
    tonneau.visible = true
    tonneau.position.set(c.x, c.y, c.z)
    p.put(c)
  }
  const self = {
    p, get p2() { return p.p },
    // Stays at one place, for the end of a phase. `vise`: what to look at there. No
    // place: only the eyes move.
    ancre(c, vise = null) {
      cible = vise
      if (!c && ancre) return
      ancre = c
      if (tonneau) tonneau.visible = false
      voile(p, true)
      if (c) p.put(c)
    },
    update(dt, time) {
      if (tonneau?.visible) tonneau.rotation.z = 0.05 * Math.sin(time * 6) * (Math.sin(time * 0.7) > 0.6 ? 1 : 0)
      if (ancre) return p.face(cible ?? h)
      if (!st.filming) cible = null
      if (!p.busy) p.face(cible ?? h)
      if (st.filming || (attente -= dt) > 0 || p.airborne) return
      attente = 1.2
      if (Math.hypot(p.p.x - h.x, p.p.z - h.z) < 28 && (saute || tonneau?.visible)) return
      const to = choix()
      if (!to) return enTonneau()
      if (tonneau?.visible) {
        tonneau.visible = false
        voile(p, true)
      }
      saute++
      Math.hypot(p.p.x - to.x, p.p.z - to.z) < 36 ? p.leap(to, { height: 3.4 }) : p.put(to)
    },
  }
  return st.add(self)
}

// The Adjudante, or whatever animal outranks the guards of this town. It sees
// badly and hears everything. Stand still beside it and it adopts you, for better
// (the captain trusts it) and for worse (it hates running, and says so).
export function adjudante(n, spot, { adoptee = false } = {}) {
  const { st, q, map, h, j, r, t } = n, corps = animaux[n.props.animal](st.root, st.mat), p = { x: spot.x, y: spot.y, z: spot.z }
  const luck = q.graine('oie'), vole = n.props.animal !== 'chevre'
  let etat = adoptee ? 'suit' : 'flane', reste = 2, route = [], yaw = 0, vitesse = 0, tendu = 0, court = 0, repos = 0, monte = 0, but = spot, rappel = 0
  const avance = (c, v, dt) => {
    const d = Math.hypot(c.x - p.x, c.z - p.z), pas = Math.min(d, v * dt)
    if (d > 0.02) {
      yaw += Math.atan2(Math.sin(vers(p, c) - yaw), Math.cos(vers(p, c) - yaw)) * (1 - Math.exp(-dt * 9))
      p.x += ((c.x - p.x) / d) * pas
      p.z += ((c.z - p.z) / d) * pas
    }
    vitesse = pas / Math.max(dt, 1e-3)
    return d - pas < 0.3
  }
  const crie = (rayon, force) => {
    corps.crie()
    st.bell(520)
    n.remark('oie', t.verrous.onk, { every: 1 })
    n.bruit(p, rayon * r.ouie, force, { couleur: 0xffffff })
  }
  const self = {
    p, corps,
    get adoptee() { return etat === 'suit' },
    get etat() { return etat },
    // At heel, and not running: the captain looks away.
    get escorte() { return etat === 'suit' && Math.hypot(p.x - h.x, p.z - h.z) < 5 && h.vitesse < 5.6 },
    vers(c) { but = c },
    adopte() {
      etat = 'suit'
      n.exploit('oie')
    },
    // Settles at a place of its own choosing, and that is that.
    perche(c) {
      etat = 'perche'
      Object.assign(p, { x: c.x, z: c.z })
      but = c
    },
    update(dt, time) {
      vitesse = 0
      repos -= dt
      const d = Math.hypot(p.x - h.x, p.z - h.z), bas = Math.abs(h.y - p.y) < 2.5
      if (etat === 'perche') {
        yaw += 0.6 * dt * Math.sin(time * 0.8)
        p.y += (but.y - p.y) * (1 - Math.exp(-dt * 7))
        return corps.pose(p, yaw, 0, dt, time, false)
      }
      if (etat === 'suit') {
        if (d > 1.6) avance({ x: h.x + 1.1 * Math.sin(h.yaw + 0.5), z: h.z + 1.1 * Math.cos(h.yaw + 0.5) }, d > 9 ? 15 : d > 4 ? 9 : Math.max(2.4, h.vitesse), dt)
        // Geese fly. She would rather it were not mentioned. A goat climbs, below.
        if (vole) monte += ((h.y - h.sol > 1.6 || d > 9 ? Math.max(1.2, h.y - h.sol + 0.4) : 0) - monte) * (1 - Math.exp(-dt * 5))
        if (!st.filming) court = h.vitesse > 5.6 ? court + dt : Math.max(0, court - dt)
        if (court > 2.4 && repos <= 0 && !self.muette) {
          repos = 5
          court = 0.6
          crie(10, 0.1)
          n.remark('rino', t.verrous.court, { every: 30 })
        }
      } else if (!st.filming) {
        if (d < 4.4 && bas && st.still > 1.5) {
          self.adopte()
          st.burst(p)
          n.poussiere.spray(p, { count: 16, color: 0xffffff, up: 2.5, fall: 3, life: 1.4 })
          n.say('rino', t.verrous.adoption, { urgent: true })
        } else if (etat === 'cou') {
          yaw += Math.atan2(Math.sin(vers(p, h) - yaw), Math.cos(vers(p, h) - yaw)) * (1 - Math.exp(-dt * 7))
          if ((reste -= dt) <= 0) {
            if (h.vitesse > 0.8 && d < 9) {
              crie(15, 0.16)
              repos = 6
            }
            etat = 'flane'
            reste = 1.5
          }
        } else if (repos <= 0 && bas && ((d < 4.2 && h.vitesse > 0.8) || (d < 9 && h.vitesse > 5.6))) {
          etat = 'cou'
          reste = 1.3
          route = []
          n.remark('rino', t.verrous.cou, { every: 12 })
        } else flane(dt)
      }
      // Up there with the hero if there is a roof under its feet. If not, it waits in the street.
      const toit = !vole && etat === 'suit' && h.y - h.sol > 1.2 ? st.floor(p.x, p.z, h.y + 0.5) : null
      const rue = map.height(p.x, p.z), pave = Number.isFinite(rue) ? st.floor(p.x, p.z, rue) : NaN
      // The map knows a height per cell: on the edge of a step, the ground itself is right.
      const y = toit !== null && Math.abs(toit - h.y) < 1.2 ? toit : Math.abs(pave - rue) < 1.5 ? pave : rue, sol = Number.isFinite(y) ? y : p.y - monte
      p.y += (sol + monte - p.y) * (1 - Math.exp(-dt * 12))
      tendu = etat === 'cou'
      corps.pose(p, yaw, monte > 0.6 ? 3 : vitesse, dt, time, tendu)
    },
  }
  function flane(dt) {
    if (route.length) {
      if (avance(route[0], 1.5, dt)) route.shift()
      return
    }
    if ((reste -= dt) > 0) return
    reste = luck.range(1.5, 4)
    if ((rappel = (rappel + 1) % 3) === 0) return
    const c = map.nearest(but.x + luck.range(-11, 11), but.z + luck.range(-11, 11), 2)
    if (c) route = q.route(p, c).slice(1)
  }
  return st.add(self)
}
