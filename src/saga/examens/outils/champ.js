// During a conversation of eight people, somebody always stands before the lens.
// On a film set, that person is asked to leave the frame for the length of the
// shot. Here each body asks itself the question, every frame, on the ground plan.
export const champ = { actif: false, camera: null, hero: null, parle: null, jeu: null }

const plan = (cam, p) => {
  const dx = p.x - cam.x, dz = p.z - cam.z
  return { loin: dx * cam.dx + dz * cam.dz, ecart: Math.abs(dx * cam.dz - dz * cam.dx) }
}
// cam: { x, z, dx, dz, fov }, a point and a direction of length one.
// parle: the last person of the exam who spoke. hero: the player.
export function gene(cam, moi, parle, hero) {
  const h = plan(cam, hero), v = parle && plan(cam, parle), m = plan(cam, moi)
  let limite
  // The world frames a pair at 40 degrees, a shoulder at 36, a face at 30.
  if (cam.fov > 38) limite = Math.min(h.loin, v ? v.loin : h.loin) - 0.2
  else {
    const sujet = v && v.ecart < 0.36 && v.loin > 0.9 && !(h.ecart < 0.36 && h.loin > 0.9 && h.loin < 1.7 && cam.fov < 33) ? v : h
    limite = sujet.loin - 0.45
    // The shoulder in the foreground is wanted: it belongs to whoever listens.
    if (sujet === h && parle && moi.x === parle.x && moi.z === parle.z) return cam.fov < 33 && m.loin < limite && m.ecart < 0.5
  }
  if (m.loin > -0.4 && m.loin < limite && m.ecart < 0.42 + 0.4 / Math.max(0.55, m.loin)) return true
  // Nor between the lens and the face of whoever speaks, wherever that face is.
  if (!v || v.loin < 0.9 || v.ecart > 0.75 * v.loin || (moi.x === parle.x && moi.z === parle.z)) return false
  const vx = parle.x - cam.x, vz = parle.z - cam.z, l = Math.hypot(vx, vz), mx = moi.x - cam.x, mz = moi.z - cam.z, long = (mx * vx + mz * vz) / l
  return long > 0 && long < l - 0.45 && Math.abs(mx * vz - mz * vx) / l < 0.36
}

const cam = { x: 0, z: 0, dx: 0, dz: -1, fov: 40 }
// Called by each body once posed. True when it must not be drawn now.
export function dehors(root, voix) {
  if (!champ.camera?.matrixWorld || (!champ.actif && !champ.jeu?.())) return false
  if (voix && champ.actif) champ.parle = root.position
  if (champ.actif && champ.parle === root.position && voix) return false
  const e = champ.camera.matrixWorld.elements, d = Math.hypot(e[8], e[10]) || 1
  Object.assign(cam, { x: champ.camera.position.x, z: champ.camera.position.z, dx: -e[8] / d, dz: -e[10] / d, fov: champ.camera.fov })
  if (champ.actif) return gene(cam, root.position, champ.parle, champ.hero())
  // While playing, whoever walks into the glass is not drawn: a back at one metre
  // hides the whole river.
  const h = plan(cam, champ.hero()), m = plan(cam, root.position), dy = champ.camera.position.y - root.position.y
  return h.loin > 1.8 && m.loin > -0.3 && m.loin < 1.25 && m.ecart < 0.9 && dy > -0.3 && dy < 2.1
}
