// Rules of the night, with no mesh and no street: what is heard, what is seen,
// what the twists change, and what a medal is worth.
const base = {
  // A guard: how far, how wide (radians), how fast doubt fills the meter.
  vue: 13, angle: 1.15, doute: 0.62, allure: 1,
  // Noise radius in metres. Walking is silent, a glide lands without a sound.
  ouie: 1, marche: 0, course: 10, tuiles: 12, ruee: 13, chute: 1,
  limite: 3,
  // Seconds before dawn, for each phase.
  aube: [420, 540, 420],
  // The crate rings every `sonnerie` seconds and is heard `portee` metres away.
  sonnerie: 11, portee: 34,
  allumage: 1.7, phares: 0,
  rafale: null, plaques: null, traces: 0, fragile: 0, voile: Infinity, cachette: false,
}
export const variantes = {
  feuilles: { plaques: { genre: 'feuilles', nombre: 14, rayon: 1.7, marche: 7, course: 14 }, cachette: true },
  sable: { course: 4.5, traces: 12 },
  eboulement: { fragile: 2.2, eboulis: 14 },
  vent: { rafale: { tous: 17, dure: 6 }, ouie: 1.25 },
  brume: { vue: 8, ouie: 1.35, voile: 16 },
  pluie: { ouie: 0.55, plaques: { genre: 'flaques', nombre: 11, rayon: 1.6, marche: 12, course: 20 }, allumage: 3.4 },
  crue: { marche: 4.5, course: 13, allure: 0.7 },
  tour: { phares: 1 },
}
// Second and third tries: one more alert allowed, slower doubt, later dawn.
export function reglage(twist, essais = 0) {
  const k = Math.min(2, Math.max(0, essais)), v = Object.hasOwn(variantes, twist ?? '') ? variantes[twist] : null
  const r = { ...base, ...v, variante: v ? twist : null }
  return {
    ...r,
    limite: r.limite + k,
    doute: r.doute * [1, 0.8, 0.62][k],
    vue: r.vue * [1, 0.93, 0.86][k],
    aube: r.aube.map((s) => s * [1, 1.2, 1.45][k]),
    sonnerie: r.sonnerie + k,
  }
}

export const rapide = 5.2
// Radius of the noise a step makes. p: { vitesse, toit, plaque, rafale }
export function bruitPas(r, { vitesse, toit = false, plaque = false, rafale = false }) {
  if (rafale || vitesse < 0.8) return 0
  const vite = vitesse > rapide
  let m = vitesse > 20 ? r.ruee : toit ? (vite ? r.tuiles : 0) : vite ? r.course : r.marche
  if (plaque && !toit) m = Math.max(m, vite ? r.plaques.course : r.plaques.marche)
  return m * r.ouie
}
// A jump lands at 15 m/s, a double jump at 21, a glide at 4.
export function bruitChute(r, vitesse, rafale = false) {
  return rafale ? 0 : Math.max(0, Math.min(15, (vitesse - 6) * 0.95)) * r.chute * r.ouie
}
export const enRafale = (r, t) => !!r.rafale && t % r.rafale.tous > r.rafale.tous - r.rafale.dure

// How clearly a guard sees someone: 0 to 1.25. haut: metres above the guard.
export function exposition(r, { d, ecart, haut = 0, vitesse = 0, cache = false, vue = r.vue, angle = r.angle }) {
  if (cache || haut > 2.6 || haut < -4) return 0
  if (d < 1.7) return 1
  if (d > vue || Math.abs(ecart) > angle / 2) return 0
  return (0.28 + 0.72 * (1 - d / vue)) * (vitesse < 0.6 ? 0.7 : vitesse > rapide ? 1.25 : 1)
}

// The suspicion meter. Only an eye can raise an alert: a noise stops short of it.
export function jauge(r) {
  let v = 0, calme = 9, alertes = 0, repit = 0
  return {
    get valeur() { return v },
    get alertes() { return alertes },
    get repit() { return repit },
    get perdu() { return alertes >= r.limite },
    voir(e, dt) {
      if (e <= 0 || repit > 0) return
      calme = 0
      v = Math.min(1, v + e * r.doute * dt)
    },
    entendre(force) {
      if (repit > 0) return
      calme = 0
      v = Math.max(v, Math.min(0.85, v + force))
    },
    // A blunder in plain sight, for instance a wrong answer.
    gaffe(force) {
      if (repit > 0) return
      calme = 0
      v = Math.min(1, v + force)
    },
    // Returns true on the frame an alert starts.
    tick(dt) {
      repit = Math.max(0, repit - dt)
      calme += dt
      if (v >= 1) {
        alertes++
        v = 0.45
        repit = 5
        return true
      }
      if (calme > 0.8) v = Math.max(0, v - 0.16 * dt)
      return false
    },
    // Caught by the sleeve: back to the start of the street. The alert that led
    // there was already counted; only the captain adds one of her own.
    pris(encore = 0) {
      alertes += encore
      v = 0.3
      repit = 6
    },
  }
}

// What the captain dealt tonight. Same dice, same night.
export function donne(luck, { mots, courges, repas }) {
  const [mot, hier, diner, nouveau] = luck.shuffle(mots)
  return { mot, hier, diner, nouveau, courge: luck.shuffle(courges), repas: luck.shuffle(repas) }
}
// Three replies around the talkative guard. bon: index of the right one.
export function reponses(luck, juste, fausses) {
  const choix = luck.shuffle([juste, ...fausses.slice(0, 2)])
  return { choix, bon: choix.indexOf(juste) }
}

// The light sleeper: he snores, he stirs (a warning), then he looks.
export function sieste(luck, k = 0) {
  let etat = 'ronfle', reste = luck.range(3.4, 5.2)
  return {
    get etat() { return etat },
    get reste() { return reste },
    reveille(s) {
      etat = 'debout'
      reste = s
    },
    tick(dt) {
      if ((reste -= dt) > 0) return null
      etat = { ronfle: 'bouge', bouge: 'regarde', regarde: 'ronfle', debout: 'ronfle' }[etat]
      reste = etat === 'bouge' ? 0.9 + 0.25 * k : etat === 'regarde' ? luck.range(1.4, 2.2) - 0.25 * k : luck.range(3.2, 5.6) + 0.6 * k
      return etat
    },
  }
}

// The crate. hate() brings the next ring forward, repousse() winds it up again.
export function caisse(r, premier = 7) {
  let reste = premier, coups = 0
  return {
    get reste() { return reste },
    get coups() { return coups },
    hate(s) { reste = Math.max(1.5, reste - s) },
    repousse() { reste = r.sonnerie + 4 },
    tick(dt) {
      if ((reste -= dt) > 0) return false
      reste += r.sonnerie
      coups++
      return true
    },
  }
}

export const exploits = ['rondes', 'oreille', 'souffle', 'oie', 'defile', 'sourdine', 'ombre']
// nuit: { alertes: [n, n, n] of the winning tries, exploits: [names] }
export function medaille(run) {
  const nuit = run?.nuit ?? {}, alertes = (nuit.alertes ?? []).reduce((s, n) => s + (n || 0), 0)
  const beaux = new Set((nuit.exploits ?? []).filter((e) => exploits.includes(e))).size, pertes = run?.failures ?? 0
  if (!pertes && alertes <= 2 && beaux >= 4) return 3
  return pertes >= 2 || alertes >= 6 || (pertes && beaux < 2) ? 1 : 2
}
