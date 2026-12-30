// Two people back to back are one body with two heads. These are its rules and
// nothing else: no picture, no sound, everything plays under Node.
//
// Yaw as everywhere here: 0 looks north (-Z), a quarter turn to the left adds
// PI / 2. A blow has a bearing, seen from the middle of the pair. The hero
// meets what comes within 55 degrees of his heading, Takeru what comes within
// 55 degrees of his own, and the two flanks belong to nobody.
const { PI, atan2, sin, cos, exp, min, max, abs, hypot } = Math
export const DEG = PI / 180, SECTEUR = 55 * DEG, FENETRE = 0.35, OUVERT = 2.5
export const SIGNES = [2.6, 1.6, 0.8] // the lace, the breath, the foot: seconds before the gap
// While he tires his feet stay planted: he does not turn with us any more. One
// leaves his back and comes square against his right shoulder.
export const EPAULE_D = PI / 2, LARGE = 28 * DEG
export const wrap = (a) => atan2(sin(a), cos(a))
export const vers = (dx, dz) => atan2(-dx, -dz)

export function ronde({ x = 0, z = 0, cap = 0, accord = 0.22, souffle = 1, fenetre = FENETRE, repit = 0, poids = 1, sur = () => {} } = {}) {
  const passe = [] // headings of the last half second, for the one who follows
  const R = {
    x, z, theta: cap, omega: 0, tak: wrap(cap + PI), accord, souffle, vite: 220 * DEG, coups: [], file: [], temps: 0,
    // How far each of the two can still reach, on their left and on their right.
    hero: { g: SECTEUR, d: SECTEUR }, takeru: { g: SECTEUR, d: SECTEUR },
    trou: { etat: 'ferme', t: 0, dans: Infinity, signe: 0, cap0: cap, k: 0, cale: 0, long: 1, sans: false }, genou: 0, attente: 0, tenu: false, pousse: 0,
    avant: 0, apres: 0, rates: 0, recus: 0, ripostes: 0, pares: 0, mene: null, plein: false, fini: false, veut: null,
    // The place of a blow: where it comes from, in how long, and with what.
    menace({ cap: from, delai = 1.2, arme = 'lance', trou = false, qui = null }) {
      const c = { cap: wrap(from), t: delai, delai, arme, trou, qui, etat: 'vient', leve: false }
      if (R.coups.length >= 4) return R.file.push(c), c
      return entre(c), c
    },
    // Takeru tires: his right side opens in `s` seconds.
    // `long` stretches the signs, `sans`: nobody takes advantage of it.
    fatigue(s, { long = 1, sans = false } = {}) { if (R.trou.etat === 'ferme') Object.assign(R.trou, { dans: s, long, sans }) },
    // Where one should look to stand at his right shoulder.
    get place() { return wrap(R.trou.cap0 - EPAULE_D) },
    // Who would meet something coming from there, right now?
    garde(from) {
      const a = wrap(from - R.theta), b = wrap(from - R.tak)
      if (R.plein) return abs(a) <= PI / 2 ? 'hero' : 'takeru'
      if (a <= R.hero.g && a >= -R.hero.d) return 'hero'
      if (!R.genou && b <= R.takeru.g && b >= -R.takeru.d) return 'takeru'
      return null
    },
    appuie, update, double: 0,
    get ensemble() { return !R.attente && !!partenaire(devant()) },
  }
  function entre(c) {
    R.coups.push(c)
    sur('arme', c)
  }
  function ferme(comment) {
    const T = R.trou
    Object.assign(T, { etat: 'ferme', t: 0, signe: 0, dans: Infinity })
    sur(comment, T)
  }
  function devant() {
    let best = null
    for (const c of R.coups) if (c.etat === 'vient' && c.t <= (R.plein ? 9 : fenetre) && (R.plein || R.garde(c.cap) === 'hero') && (!best || c.t < best.t)) best = c
    return best
  }
  // With both backs covered, a late counter cues the partner against the
  // second blow of the pair. A loose sleeve or an exposed flank still matters.
  function partenaire(best) {
    if (!best || best.t > 0.23 || R.genou || R.trou.etat !== 'ferme' || R.garde(best.cap) !== 'hero') return null
    return R.coups.find((c) => c.etat === 'vient' && !c.trou && c.t <= best.t + 0.42 && R.garde(c.cap) === 'takeru')
  }
  function appuie() {
    if (R.fini) return null
    const T = R.trou
    // The nearest blow in front wins over the shoulder: one does not nudge
    // somebody while a spear is arriving.
    const best = devant()
    if (best && R.attente <= 0) {
      const duo = partenaire(best)
      if (duo) {
        duo.etat = 'riposte'
        duo.sur = 'takeru'
        R.double = 1.15
      }
      best.etat = 'riposte'
      R.attente = 0.12
      sur('prend', best)
      return 'riposte'
    }
    if (T.etat === 'signe') return couvre('epaule'), 'epaule'
    if (T.etat === 'ouvert') return tard('epaule'), 'epaule'
    if (R.attente <= 0) {
      R.attente = 0.55
      sur('vide', null)
    }
    return null
  }
  function couvre(par) {
    R.avant++
    R.souffle = min(1, R.souffle + 0.12)
    ferme('avant')
    R.trou.par = par
    R.trou.repos = 9
  }
  function tard(par) {
    R.apres++
    for (const c of R.coups) if (c.trou && c.etat === 'vient') c.etat = 'tard'
    ferme('apres')
    R.trou.par = par
    R.trou.repos = 7
  }
  // Nobody hit him. He lost his footing by himself, which is worse to explain.
  function seul() {
    R.rates++
    R.genou = 2.2
    ferme('rate')
    sur('glisse', null)
  }
  function touche(c, qui) {
    c.etat = 'touche'
    c.sur = qui
    R.recus++
    R.souffle = max(0, R.souffle - (c.arme === 'maillet' ? 0.2 : 0.15) * poids)
    sur('touche', c)
  }
  function contact(c) {
    if (c.trou && c.etat === 'vient' && R.garde(c.cap) === null) {
      // Nobody was there. He takes it, and lies about it.
      R.rates++
      R.genou = 3
      ferme('rate')
      return touche(c, 'takeru')
    }
    if (c.etat === 'tard') {
      c.etat = 'pare'
      c.sur = 'takeru'
      R.souffle = max(0, R.souffle - 0.04)
      return sur('recule', c)
    }
    if (c.etat === 'riposte') {
      R.ripostes++
      R.souffle = min(1, R.souffle + 0.045)
      c.sur ??= 'hero'
      return sur('riposte', c)
    }
    const qui = R.garde(c.cap)
    if (!qui) return touche(c, abs(wrap(c.cap - R.theta)) < PI / 2 ? 'hero' : 'takeru')
    c.etat = 'pare'
    c.sur = qui
    R.pares++
    // One parry out of three, Takeru gives it back: more as the night goes on.
    if (qui === 'takeru' && (R.k = (R.k ?? 0) + (R.accord < 0.1 ? 0.6 : 0.34)) >= 1) {
      R.k -= 1
      c.etat = 'riposte'
      return sur('riposte', c)
    }
    // Holding is not enough: only a blow given back sends somebody home.
    R.souffle = max(0, R.souffle - (qui === 'takeru' ? 0.022 : 0.045) - (c.arme === 'maillet' ? 0.015 : 0))
    sur('pare', c)
  }
  // The heading that would leave the fewest blows to nobody.
  function axe() {
    let best = R.theta, note = -1e9
    const near = R.coups.filter((c) => c.etat === 'vient').sort((a, b) => a.t - b.t).slice(0, 3)
    if (!near.length) return null
    for (let i = 0; i < 72; i++) {
      const a = i * 5 * DEG
      let s = -0.12 * abs(wrap(a - R.theta))
      near.forEach((c, k) => {
        const u = abs(wrap(c.cap - a)), v = PI - u
        s += (min(u, v) < 48 * DEG ? 1 : -min(u, v)) * (1 - 0.25 * k)
      })
      if (s > note) note = s, best = a
    }
    return best
  }
  function update(dt, stick = null) {
    if (R.fini) return R
    R.temps += dt
    R.attente = max(0, R.attente - dt)
    R.double = max(0, R.double - dt)
    // Heading: the stick shows where the hero looks, up is north.
    const n = stick ? hypot(stick.x, stick.y) : 0
    let but = n > 0.35 ? atan2(-stick.x, stick.y) : null, force = 1
    // He weighs on our back while he tires, and the pair turns like a heavy door.
    const lourd = R.trou.etat === 'ferme' ? 1 : 120 / 220
    if (R.mene) {
      // Somebody else turns the pair, and one feels it more than one sees it.
      const a = typeof R.mene === 'number' ? R.mene : axe()
      if (a !== null) {
        const libre = but === null ? 1 : 0.72
        but = but === null ? a : but + wrap(a - but) * libre
        force = 0.85
        R.pousse = wrap(a - R.theta)
      } else R.pousse = 0
    }
    R.veut = but
    const goal = but === null ? 0 : max(-1, min(1, wrap(but - R.theta) / (22 * DEG))) * R.vite * force * lourd
    R.omega += (goal - R.omega) * (1 - exp(-dt / 0.075))
    R.theta = wrap(R.theta + R.omega * dt)
    passe.push([R.temps, R.theta])
    while (passe.length > 2 && passe[1][0] < R.temps - 0.6) passe.shift()
    if (R.trou.etat === 'ferme') {
      let veut = R.theta + PI
      if (R.accord > 0) {
        const at = R.temps - R.accord
        let i = passe.length - 1
        while (i > 0 && passe[i][0] > at) i--
        veut = passe[i][1] + PI
      } else veut -= R.accord * R.omega
      // Back against ours after a gap, he comes round; he does not jump.
      const e = wrap(veut - R.tak), pas = 420 * DEG * dt
      R.tak = wrap(R.tak + max(-pas, min(pas, e)))
    }

    // The gap on his right, which is the hero's left.
    const T = R.trou
    T.repos = max(0, (T.repos ?? 0) - dt)
    if (T.etat === 'ferme' && T.dans < Infinity && !R.genou && (T.dans -= dt) <= 0) {
      Object.assign(T, { etat: 'signe', t: (SIGNES[0] + repit) * T.long, signe: 1, dans: Infinity, cap0: R.tak, cale: 0 })
      sur('signe', T)
    }
    if (T.etat === 'signe' || T.etat === 'ouvert') {
      T.cale = abs(wrap(R.theta - R.place)) < LARGE ? T.cale + dt : 0
      T.t -= dt
      const cale = T.cale > 0.3
      if (T.etat === 'signe') {
        const s = T.t < SIGNES[2] * T.long ? 3 : T.t < SIGNES[1] * T.long ? 2 : 1
        if (s !== T.signe) sur('signe', Object.assign(T, { signe: s }))
        if (cale) couvre('tourne')
        else if (T.t <= 0) {
          Object.assign(T, { etat: 'ouvert', t: OUVERT })
          if (!T.sans) R.menace({ cap: R.tak - 45 * DEG, delai: 1.15, arme: 'maillet', trou: true })
          sur('ouvert', T)
        }
      } else if (cale) tard('tourne')
      else if (T.t <= 0) T.sans ? seul() : ferme('passe')
    }
    const k = T.etat === 'ouvert' ? 1 : T.etat === 'signe' ? max(0.16, 1 - T.t / ((SIGNES[0] + repit) * T.long)) * 0.8 : 0
    T.k += (k - T.k) * (1 - exp(-dt * (k > T.k ? 5 : 9)))
    R.takeru.d = R.takeru.dFixe ?? SECTEUR - (T.etat === 'ouvert' ? 50 * DEG : 0)
    if (R.genou > 0 && (R.genou = max(0, R.genou - dt)) === 0) sur('debout', null)

    for (const c of [...R.coups]) {
      c.t -= dt
      if (!c.leve && c.t <= 0.3) {
        c.leve = true
        sur('coup', c)
      }
      if (c.t > 0) continue
      R.coups.splice(R.coups.indexOf(c), 1)
      contact(c)
    }
    while (R.file.length && R.coups.length < 4) entre(R.file.shift())
    if (R.souffle <= 0) {
      R.fini = true
      sur('assis', null)
    } else R.souffle = min(1, R.souffle + dt * (R.genou ? 0.004 : 0.011))
    return R
  }
  return R
}

// A wave: [[second, degrees clockwise from north, weapon], …]. Pairs share a
// second. Whoever was only pushed away catches their breath and comes back, twice.
export function vagues(R, list, { delais = { lance: 1.2, maillet: 1.6, sabre: 1.2, faux: 1.35, baton: 1.2, hachoir: 1.2 }, retour = 3.4, fois = 2, miroir = false } = {}) {
  let t = 0, i = 0
  const suivis = new Set(), partis = []
  const lance = (o) => {
    const c = R.menace({ ...o, delai: delais[o.arme] ?? 1.2 })
    c.fois = o.fois
    suivis.add(c)
  }
  return {
    get reste() { return list.length - i + suivis.size + partis.length },
    get fini() { return i >= list.length && !suivis.size && !partis.length },
    update(dt) {
      // While he tires nobody new comes: the whole bridge is that sleeve.
      if (R.trou.etat !== 'ferme') return
      t += dt
      while (i < list.length && t >= list[i][0]) {
        const [, deg, arme = 'lance'] = list[i++]
        lance({ cap: -deg * DEG * (miroir ? -1 : 1), arme, fois: 0, qui: null })
      }
      for (const c of suivis) {
        if (c.etat === 'vient' || R.coups.includes(c) || R.file.includes(c)) continue
        suivis.delete(c)
        if (c.etat === 'pare' && c.fois < fois && !c.trou) partis.push({ t: retour, cap: c.cap + (((i * 37) % 50) - 25) * DEG, arme: c.arme, fois: c.fois + 1, qui: c.qui })
      }
      for (const o of [...partis]) if ((o.t -= dt) <= 0) {
        partis.splice(partis.indexOf(o), 1)
        lance(o)
      }
    },
  }
}
