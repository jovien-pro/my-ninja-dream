import { hazards } from '../../combat/hazards.js'

// Each captain has a distinct win condition independent of damage dealt.
//   m: { duel, hero(): { x, y, z, floor, evading }, lui(): { x, z } | null,
//        centre: { x, z }, hasard(): 0..1, dit(name, data) }
const { hypot, atan2, sin, cos, min } = Math
const seg = (p, a, yaw) => { const dx = p.x - a.x, dz = p.z - a.z; return { long: -dx * sin(yaw) - dz * cos(yaw), cote: Math.abs(dx * cos(yaw) - dz * sin(yaw)) } }
// Where she stands, just in front of the stools.
export const BORD = 5.7, COIN = 1.48
// How each of them wins and loses: the circle, the number asked for.
export const buts = {
  gonza: { rayon: 6.2, out: 'wall', total: 5 },
  hachiro: { rayon: 6.2, out: 'wall', total: 4 },
  kinji: { rayon: 6.2, out: 'wall', total: 3 },
  gennai: { rayon: 5.8, out: 'loss', total: 3 },
  daigen: { rayon: 6.2, out: 'wall', total: 0 },
}

const lance = { launcher: true, armed: false, swing: 0 }
export function regle(nom, m) {
  const but = buts[nom], { duel } = m, champ = hazards({ hurt: (p, h) => { if (h.power) { duel.hazard(p); m.dit('touche', h) } }, dodged: (h) => m.dit('evite', h), news: (type, h) => type === 'strike' && h.coup?.(h) })
  let n = 0, aide = 0, avant = '', attente = nom === 'hachiro' ? 5 : 3.5, bete = null, serie = 0, sauve = 0, prises = 0
  const vole = (yaw) => { const f = duel.fighters?.[0]; if (!f || !f.standing || f.air?.stage) return false; const oui = f.launch({ ...lance, yaw }); if (oui) aide++; return oui }

  // --------------------------------------------------- What he says before he strikes
  function annonces() {
    const f = duel.fighters?.[0], t = f?.threat || ''
    if (t && t !== avant && f.standing) m.dit('annonce', { genre: t, nom: f.action })
    avant = t
  }
  // ---------------------------------------------------------------- The corporal
  // She waits on the edge, scrapes the ground, then goes straight on to the other
  // side. She does not look at uniforms.
  function chevre(dt) {
    const h = m.hero(), lui = m.lui()
    if (!bete) { const a = COIN; bete = { x: m.centre.x + BORD * sin(a), z: m.centre.z - BORD * cos(a), yaw: a + Math.PI, etat: 'attend', t: 0 } }
    bete.t += dt
    if (bete.etat === 'attend') {
      bete.yaw = atan2(bete.x - h.x, bete.z - h.z)
      if ((attente -= dt) > 0 || !lui) return
      // Through the two of them, or nearly: he always stands where he should not.
      const k = 0.35 + 0.3 * m.hasard(), q = { x: h.x + (lui.x - h.x) * k, z: h.z + (lui.z - h.z) * k }
      bete.yaw = atan2(bete.x - q.x, bete.z - q.z)
      const dx = m.centre.x - bete.x, dz = m.centre.z - bete.z, long = 2 * (-dx * sin(bete.yaw) - dz * cos(bete.yaw))
      Object.assign(bete, { etat: 'gratte', t: 0, long: Math.max(5, long), fait: 0, pris: null })
      champ.add({ shape: 'lane', x: bete.x, z: bete.z, yaw: bete.yaw, length: bete.long, width: 1.5, warn: 1.35, power: 0, style: 'earth' })
      m.dit('gratte', bete)
    } else if (bete.etat === 'gratte') {
      if (bete.t > 1.35) { bete.etat = 'charge'; bete.t = 0; m.dit('charge', bete) }
    } else {
      const pas = min(13.5 * dt, bete.long - bete.fait)
      bete.x -= sin(bete.yaw) * pas
      bete.z -= cos(bete.yaw) * pas
      bete.fait += pas
      const f = duel.fighters?.[0]
      if (lui && bete.pris !== 'lui' && f?.standing) { const s = seg(lui, bete, bete.yaw); if (Math.abs(s.long) < 0.9 && s.cote < 0.95 && vole(bete.yaw)) { bete.pris = 'lui'; m.dit('corne', bete) } }
      if (sauve <= 0) { const s = seg(h, bete, bete.yaw); if (Math.abs(s.long) < 0.75 && s.cote < 0.72 && h.y - h.floor < 0.9) { sauve = 1.2; if (h.evading) m.dit('evite', bete); else { duel.hazard(9); m.dit('touche', bete) } } }
      if (bete.fait >= bete.long - 0.01) { bete.etat = 'attend'; attente = 4.2 + 2 * m.hasard() }
    }
  }
  // ---------------------------------------------------------------- The lightning
  // Three rounds on the ground, one after the other. The first is for the one who
  // plays; whoever stands in the others when it falls goes up.
  function orage(dt) {
    if ((attente -= dt) > 0) return
    const h = m.hero(), lui = m.lui()
    attente = 4.4
    serie++
    const pose = (x, z, retard) => champ.add({ shape: 'circle', x, z, r: 1.55, warn: 1.45, power: 11, style: 'steel', coup: (q) => {
      const l = m.lui(), touche = l && hypot(l.x - q.x, l.z - q.z) < q.r + 0.15 && vole(atan2(h.x - l.x, h.z - l.z))
      m.dit('foudre', { x: q.x, z: q.z, touche })
    } }, retard)
    pose(h.x, h.z, 0)
    const a = m.hasard() * 6.283, r = 1 + 3.6 * m.hasard()
    pose(m.centre.x + r * sin(a), m.centre.z + r * cos(a), 0.35)
    if (lui && serie % 2) pose(h.x + (lui.x - h.x) * 0.72, h.z + (lui.z - h.z) * 0.72, 0.7)
    m.dit('gronde', {})
  }
  // ------------------------------------------------------------------- The planks
  // Twice he catches the end of a plank, and the plank stays in his hand. The third
  // time there is no plank left. Asked before the circle judges him.
  function planches() {
    const f = duel.fighters?.[0], q = m.lui()
    if (!f?.standing || f.air?.stage || !q || prises >= but.total - 1) return
    const dx = m.centre.x - q.x, dz = m.centre.z - q.z, d = hypot(dx, dz)
    if (d < but.rayon - 0.45) return
    const yaw = atan2(-dx, -dz)
    f.nudge(yaw, min(1.7, d - but.rayon + 2.1))
    f.push(yaw, 4.5)
    f.calm(0.9)
    n = ++prises
    m.dit('planche', { x: q.x, z: q.z, n, yaw })
  }
  return {
    champ, get n() { return n }, get aide() { return aide }, get bete() { return bete }, total: but.total,
    update(dt) {
      if (!duel?.active || duel.paused || duel.result) return
      sauve -= dt
      const h = m.hero()
      champ.update(dt, h)
      if (nom === 'gonza') annonces()
      if (nom === 'hachiro') chevre(dt)
      if (nom === 'kinji') orage(dt)
      if (nom === 'gennai') planches()
      if (nom === 'daigen') annonces()
    },
    verdict(t) {
      if (nom === 'gennai') return undefined
      const k = nom === 'gonza' ? (t.parries || 0) + (t.evades || 0) : nom === 'hachiro' ? (t.breaks || 0) + aide : nom === 'kinji' ? (t.launched || 0) + aide : 0
      if (k > n) { n = k; m.dit('compte', { n: min(k, but.total), total: but.total }) }
      return but.total && n >= but.total ? 'win' : undefined
    },
  }
}
