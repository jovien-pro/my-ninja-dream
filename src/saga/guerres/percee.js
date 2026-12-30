import { ETINCELLE, POUSSIERE } from './armee/nuee.js'

// Only the phases that hand the player an open battlefield opt in. Both armies
// charge the same barricade. Its bearers, civilians, runners and named actors
// never enter the list, even when the player lands in the middle of them.
const { abs, sin, cos, hypot, min, max, PI } = Math
export const combatant = (f) => (f.etat === 'lutte' || f.etat === 'vague') &&
  f.shown && !f.nom && !f.nage && !f.envol && !f.civil && f.arme && (f.style === 'arme' || f.style === 'hampe' || f.style === 'arc')

function profil(p) {
  const fin = !!(p.dive || p.finish || p.swing === 2)
  return {
    fin,
    portee: min(4.6, max(2.35, (p.range ?? 1.65) + 0.68) + (fin ? 1.05 : p.run ? 0.65 : 0)),
    angle: fin || p.turn ? PI : p.run ? 0.91 : 1.21,
    rayon: p.dive ? 7.8 : p.turn ? 6.9 : 6.3,
    force: fin ? (p.dive ? 18 : 15) : p.run ? 7 : 3.2,
    hauteur: fin ? (p.dive ? 3.25 : 2.45) : 0,
    perte: fin ? 1.24 : p.run ? 0.72 : 0.44,
  }
}

export function percee(t) {
  const { b, ui } = t
  let dernier = null, cible = null, vise = 0, serie = 0, reste = 0, action = ''
  let vue = 0, choc = 0, vol = 0
  const suite = []

  function compte(n, nom) {
    serie += n
    reste = 1.3
    action = nom
  }

  // The hand or blade lifts the inner circle immediately. The shock reaches
  // the other rows in order of distance. One pass over the crowd, including
  // when the outer row is the only one left after the preceding punches.
  function propage(h, coup, touches) {
    const avant = suite.length
    const onde = { nombre: touches.length }
    for (const f of b.tous) {
      if (!combatant(f) || abs(f.p.y - h.y) > 1.6) continue
      const d = hypot(f.p.x - h.x, f.p.z - h.z)
      if (d <= coup.portee || d > coup.rayon) continue
      const u = (d - coup.portee) / (coup.rayon - coup.portee)
      suite.push({ f, h, onde, etat: f.etat, x: f.p.x, z: f.p.z, u, delai: 0.045 + 0.18 * u })
    }
    if (!touches.length && suite.length === avant) return
    vol = choc = 1
    t.son.impact(0.95)
    // Thirty-two radial strokes and a little dust in the existing particle
    // buffers, independent of how many people the blow sends flying.
    for (let i = 0; i < 32; i++) {
      const a = h.yaw + PI * i / 16, x = -sin(a), z = -cos(a), v = 4.2 * coup.rayon
      t.dust.add(ETINCELLE, h.x + x, h.y + 0.55, h.z + z, x * v, 1 + i % 3, z * v, 0.28, 0.085, 0xffc777, { alpha: 0.7, drag: 1.6, fall: 8 })
      if (i % 2) t.dust.add(POUSSIERE, h.x + x, h.y + 0.13, h.z + z, x * 14, 1.1, z * 14, 0.55, 1.5, 0xe9c999, { alpha: 0.48, drag: 2 })
    }
  }

  // A single, reusable ring marks the nearest opponent in the striking arc.
  // Refresh at 10 Hz: draping a moving mark needs a sample of the terrain.
  function guide(dt, h, coup) {
    if ((vise -= dt) > 0) return
    vise = 0.1
    const x = -sin(h.yaw), z = -cos(h.yaw), bord = cos(coup.angle)
    const f = b.proche(h.x, h.z, coup.portee + 0.01, (f) => combatant(f) && abs(f.p.y - h.y) <= 1.6 &&
      (f.p.x - h.x) * x + (f.p.z - h.z) * z >= bord * hypot(f.p.x - h.x, f.p.z - h.z))
    if (f) {
      cible ??= t.marque({ kind: 1, x: f.p.x, z: f.p.z, w: 0.91, colour: [1, 0.73, 0.24] })
      cible.move(f.p.x, f.p.z, f.gy)
      cible.force = 1
    } else if (cible) cible.force = 0
  }
  // The normal camera has already tested the walls and followed the stick.
  // Lift it over the first row, pivoting down around the same point. Close-ups
  // stay under manual control, and a film or the next phase owns its own lens.
  function cadre(dt, out) {
    const { camera, still, sim } = t.ctx.game ?? {}
    if (!camera?.isCamera || !sim?.p || out.view || t.film) {
      vue = choc = vol = 0
      return
    }
    vue += ((out.front ? 1 : 0) - vue) * (1 - Math.exp(-dt * 6))
    if (vue < 0.001) return
    const p = camera.position, d = hypot(p.x - sim.p.x, p.z - sim.p.z)
    const poids = vue * min(1, max(0, d - 2.3))
    const hauteur = poids * min(2.65, max(0, 4.9 - (p.y - sim.p.y)) * 0.85)
    if (hauteur) {
      p.y += hauteur
      camera.rotation.x = -Math.atan2(hauteur - d * Math.tan(camera.rotation.x), d + 0.65 * poids)
    }
    // Keep the crest of the airborne rank in frame, then ease back as it lands.
    let suivi = 0
    if (!still && vol > 0) {
      vol = max(0, vol - dt)
      suivi = poids * sin(PI * vol)
      p.y += 0.16 * suivi
      camera.rotation.x += 0.05 * suivi
    }
    if (!still && choc > 0) {
      p.y += choc * 0.055 * sin(13 * choc)
      choc = max(0, choc - dt * 5)
    }
    return 12 * poids + 8 * suivi
  }

  return (dt, input, out) => {
    const ouverture = cadre(dt, out)
    const pose = input.strikePose
    // A held attack produces several poses and only one key press. Count each
    // pose once, on the frame the hand or blade actually reaches its target.
    const contact = 'strikePose' in input ? pose && pose !== dernier && pose.phase >= 0.45 : input.strike
    if (contact) dernier = pose
    if (!out.front || out.hold || t.film || t.choisit || ui.etat.roue) {
      if (cible) cible.force = 0
      ui.etat.front = null
      vise = reste = serie = suite.length = 0
      return ouverture
    }

    if ((reste -= dt) <= 0) serie = 0
    const joueur = t.hero(), h = { ...joueur, yaw: pose?.yaw ?? t.ctx.game?.yaw?.() ?? joueur.yaw }
    const coup = profil(pose ?? {})
    guide(dt, h, coup)
    const impacts = []
    let balaies = 0
    for (let i = suite.length - 1; i >= 0; i--) {
      const q = suite[i], f = q.f
      if ((q.delai -= dt * b.tempo) > 0) continue
      suite.splice(i, 1)
      if (!combatant(f) || f.etat !== q.etat || hypot(f.p.x - q.x, f.p.z - q.z) > 1.45 || !b.tous.includes(f)) continue
      b.repousse(f, q.h, { force: 13 - 3 * q.u, hauteur: 2.1 - 0.88 * q.u, perte: 0.9 - 0.28 * q.u, eclats: 3 })
      balaies = max(balaies, ++q.onde.nombre)
      impacts.push(f)
    }
    if (impacts.length) compte(impacts.length, 'En chaîne')
    if (contact) {
      const touches = b.frappe(h, { ...coup, test: combatant })
      if (coup.fin) propage(h, coup, touches)
      if (touches.length) {
        if (!coup.fin) choc = 0.45
        compte(touches.length, coup.fin ? 'Balayage' : pose?.run ? 'Percée' : 'Enchaînement')
        balaies = max(balaies, touches.length)
        impacts.push(...touches)
        vise = 0
      }
    }
    if (impacts.length && typeof out.front === 'function') out.front(impacts, balaies)
    ui.etat.front = { serie, action, cible: !!cible?.force }
    return ouverture
  }
}
