import { PARURES, equip } from './armee/attirail.js'

// The rules of a crowd that fights without wanting to. Nobody dies here:
// people lose their breath, sit down, drop a tool, run home, or change sides.
// Pure logic: `army` only receives gestures, so all of it plays under Node.
const { hypot, atan2, sin, cos, exp, min, max, abs, floor: int, PI } = Math
export const KITS = {
  lance: ['hampe', 'lance'], faux: ['hampe', 'faux'], baton: ['hampe', 'baton'], maillet: ['arme', 'maillet', 'couvercle'], hachoir: ['arme', 'hachoir', 'couvercle'],
  sabre: ['arme', 'sabre', 'couvercle'], porte: ['porte', 'porte'], libre: [''], tambour: ['', 'baguettes'], etendard: ['etendard'], seau: ['', 'seau'],
  arc: ['arc', 'arc', 'fleche'],
  lampe: ['eclaire', 'lampe'], lanterne: ['eclaire', 'lanterne'], rame: ['hampe', 'rame'], parapluie: ['porte', 'parapluie'], verre: ['porte', 'verre'],
}
// What nobody fights with.
const SANS = new Set(['etendard', 'eclaire'])
const OUTILS = ['lance', 'faux', 'maillet', 'sabre', 'hachoir', 'baton', 'couvercle', 'porte', 'baguettes', 'seau', 'lampe', 'lanterne', 'rame', 'parapluie', 'verre', 'arc', 'fleche'].reduce((m, n) => m | (1 << PARURES[n]), 0)
const HAUTS = [0x5d6b57, 0x7a5a44, 0x8a7a5c, 0x4d5a6b, 0x93604a, 0x6d5670, 0x9a8f78, 0x3f5552, 0xa8865a, 0x6a4038, 0x7d8a86, 0x54473c]
const BAS = [0x3a3f4a, 0x5a4a3c, 0x6b6250, 0x2f3b3a, 0x4a3540, 0x7a6d58]
// The paint of the game brightens hair a lot: anything lighter than this glows.
const CHEVEUX = [0x1c1716, 0x2b201b, 0x33261f, 0x3a2a22, 0x141519, 0x7d7a76, 0x40291f, 0x1f1b20]
const PEAUX = [0xf0c4a0, 0xe0ac84, 0xc98f68, 0xa87250, 0xf4d2b4, 0x8a5a3e]
// Two camps, never more: indigo went north, brick went south.
export const CAMPS = [0x3a4a78, 0xa5482c]
const wrap = (a) => atan2(sin(a), cos(a))
export const cap = (dx, dz) => atan2(-dx, -dz)

export function bataille({ army, floor, dust, son, hero, oeil = () => null, murs = () => [], hasard = Math.random }) {
  const tous = [], cells = new Map(), objets = []
  const pick = (a) => a[int(hasard() * a.length)], r = (a, b) => a + (b - a) * hasard()
  let time = 0, clock = 0
  const key = (x, z) => (int(x / 1.6) + 4e4) * 1e5 + int(z / 1.6) + 5e4
  let proches = [], relu = 0, vue = null
  const loin = (x, z) => { const h = hero(); return hypot(x - h.x, z - h.z) }

  const geste = {
    repos: (f) => (f.style === 'eclaire' ? 'eclaire' : f.style === 'etendard' ? 'etendard' : f.arme && f.style ? f.style + '.repos' : 'regarde'),
    marche: (f) => (f.style === 'eclaire' ? 'eclaireMarche' : f.style === 'etendard' ? 'etendardMarche' : f.arme && f.style ? f.style + '.marche' : 'marcheLibre'),
    course: (f) => (f.style === 'eclaire' ? 'eclaireCourse' : f.style === 'etendard' ? 'etendardCourse' : f.arme && f.style ? f.style + (f.assaut && f.style !== 'arc' ? '.assaut' : '.course') : 'courseLibre'),
    garde: (f) => (f.arme && f.style && !SANS.has(f.style) ? f.style + '.garde' : geste.repos(f)),
    mur: (f) => (f.arme && f.style && !SANS.has(f.style) ? f.style + '.mur' : geste.repos(f)),
  }
  function recrute({ camp = 0, x, z, yaw = 0, kit = pick(['lance', 'lance', 'faux', 'maillet', 'hachoir', 'sabre', 'baton']), body = int(hasard() * 8), extra = null, nom = '', size = r(0.95, 1.05), couleur = CAMPS[camp], habits = null, allure = r(1.35, 1.6) }) {
    const [style, ...tools] = KITS[kit], more = extra ?? []
    if (!extra) {
      more.push(hasard() < 0.72 ? 'foulard' : 'brassard')
      if (hasard() < 0.34 && ![2, 6].includes(body) && kit !== 'porte') more.push('chapeau') // a brim goes through the paper of a door
      if (hasard() < 0.2) more.push('cape')
      else if (hasard() < 0.13 && kit !== 'etendard') more.push('fanion')
    }
    const dyes = habits ?? { haut: hasard() < 0.75 ? pick(HAUTS) : undefined, bas: hasard() < 0.7 ? pick(BAS) : undefined, cheveux: pick(CHEVEUX), peau: pick(PEAUX) }
    const f = army.enlist({ body, x, y: floor(x, z, 1e4), z, yaw, camp: couleur, gear: equip(...tools, ...more), size, dyes, geste: 'regarde' })
    Object.assign(f, {
      camp, style, kit, nom, arme: !!style || tools.length > 0, allure, etat: 'libre', but: null, regard: null, vx: 0, vz: 0, souffle: 1, rival: null, attente: r(0, 1.5), fige: 0, suite: null, assaut: false,
      pose: null, hx: 1e9, hz: 1e9, solide: true, gy: f.p.y, saut: 0, grain: hasard(), escouade: null, dernier: '',
    })
    army.play(f, geste.repos(f), { fade: 0, at: hasard() })
    tous.push(f)
    return f
  }
  function sol(f, force) {
    const moved = hypot(f.p.x - f.hx, f.p.z - f.hz)
    if (moved > 0.22 || force) {
      const y = floor(f.p.x, f.p.z, f.p.y + 1.1)
      if (Number.isFinite(y)) f.gy = y
      f.hx = f.p.x
      f.hz = f.p.z
      if (force || (f.pente = (f.pente ?? 0) + moved) > 0.8) {
        f.pente = 0
        const e = 0.45, a = floor(f.p.x + e, f.p.z, f.p.y + 1.1) - floor(f.p.x - e, f.p.z, f.p.y + 1.1), b = floor(f.p.x, f.p.z + e, f.p.y + 1.1) - floor(f.p.x, f.p.z - e, f.p.y + 1.1), n = hypot(a, 2 * e, b)
        if (Number.isFinite(n) && n < 2.2) {
          f.nx = -a / n
          f.nz = -b / n
        }
      }
    }
  }
  // A one-shot gesture. `au` is the share of the gesture at which `quand` is called.
  function joue(f, name, { fade = 0.12, au = 1, quand = null, puis = null, vite = 1, tenir = false, at = 0 } = {}) {
    army.play(f, name, { fade, again: true, speed: vite, at })
    f.fige = tenir ? 1e9 : army.seconds(name) / vite
    f.suite = quand ? { reste: (army.seconds(name) / vite) * au, fn: quand } : null
    f.puis = puis
    f.pose = name
  }
  function libre(f) {
    f.fige = 0
    f.suite = f.puis = f.pose = null
  }
  // Sits down, out of breath. The tool stays on the grass beside them.
  function assied(f, { doux = false, puis = null } = {}) {
    if (f.etat === 'terre') return
    f.etat = 'terre'
    f.but = f.rival = f.regard = null
    f.vx = f.vz = 0
    if (doux) joue(f, 'genou', { fade: 0.3, puis: () => { joue(f, 'assis', { fade: 0.6, tenir: true }); puis?.(f) } })
    else {
      joue(f, 'chute', { fade: 0.08, au: 0.48, quand: () => {
        dust?.souffle(f.p.x, f.p.y, f.p.z, { n: 7, r: 0.4, size: 0.7 })
        son?.chute(loin(f.p.x, f.p.z))
      }, puis: () => {
        // The fall slides back: keep the seat where the body landed.
        joue(f, 'assis', { fade: 0.25, tenir: true })
        puis?.(f)
      } })
    }
  }
  function releve(f, { garder = true } = {}) {
    if (!garder) depose(f)
    f.etat = 'libre'
    f.souffle = 1
    joue(f, 'genou', { fade: 0.4, puis: () => libre(f), vite: 1.6 })
  }
  // Leaves the tools on the ground and goes on with empty hands.
  function depose(f) {
    const tools = f.gear & OUTILS
    if (!tools) return
    f.gear &= ~OUTILS
    f.arme = false
    const o = army.enlist({ body: f.body, x: f.p.x, y: f.gy, z: f.p.z, yaw: f.yaw + r(-0.4, 0.4), gear: tools, geste: 'assis' })
    o.scale = f.scale
    o.nx = f.nx
    o.nz = f.nz
    objets.push(o)
    if (objets.length > 90) army.dismiss(objets.shift())
    return o
  }
  function renvoie(f) {
    const i = tous.indexOf(f)
    if (i >= 0) tous.splice(i, 1)
    f.escouade?.membres.delete(f)
    for (const o of tous) if (o.rival === f) o.rival = null
    army.dismiss(f)
  }

  // Formation of a group: a place for everyone around a point and a heading.
  function escouade({ x, z, yaw = 0, cols = 8, ecart = 0.95, rang = 1.15, forme = 'ligne', nom = '' }) {
    const e = { x, z, yaw, cols, ecart, rang, forme, nom, membres: new Set(), pace: null, places: new Map(), sale: true }
    e.ajoute = (f) => {
      f.escouade?.membres.delete(f)
      f.escouade = e
      f.etat = 'rang'
      e.membres.add(f)
      e.sale = true
      return f
    }
    e.change = (more) => (Object.assign(e, more), (e.sale = true), e)
    e.debout = () => [...e.membres].filter((f) => f.etat !== 'terre')
    e.place = (i, n) => {
      if (e.forme === 'rond') {
        const a = (i / n) * PI * 2, q = max(1.7, (n * e.ecart) / (PI * 2))
        return { x: q * sin(a), z: -q * cos(a), yaw: -a }
      }
      if (e.forme === 'deux') {
        // Back to back.
        const half = Math.ceil(n / 2), front = i < half, k = front ? i : i - half, m = front ? half : n - half
        return { x: (k - (m - 1) / 2) * e.ecart * 1.85, z: front ? -0.5 : 0.5, yaw: front ? 0 : PI }
      }
      if (e.forme === 'ouvert') {
        // Two hedges with a street between them.
        const side = i % 2 ? 1 : -1, k = i >> 1
        return { x: side * (1.5 + 0.35 * (k % 2)), z: (k - n / 4) * 1.05, yaw: (side * PI) / 2 }
      }
      const c = min(e.cols, n), row = int(i / c), here = min(c, n - row * c)
      return { x: ((i % c) - (here - 1) / 2) * e.ecart, z: row * e.rang, yaw: 0 }
    }
    e.spot = (i, n) => {
      const q = e.place(i, n), c = cos(e.yaw), s = sin(e.yaw)
      return { x: e.x + c * q.x + s * q.z, z: e.z - s * q.x + c * q.z, yaw: e.yaw + q.yaw, pace: e.pace ?? undefined, stop: 0.1 }
    }
    e.range = () => {
      e.sale = false
      const list = e.debout(), n = list.length
      e.places.clear()
      // Nearest person to each place, so that nobody crosses the whole line.
      for (let i = 0; i < n; i++) {
        const q = e.spot(i, n)
        let best = null, far = 1e9
        for (const f of list) if (!e.places.has(f)) {
          const d = (f.p.x - q.x) ** 2 + (f.p.z - q.z) ** 2
          if (d < far) far = d, best = f
        }
        e.places.set(best, i)
      }
      e.nombre = n
    }
    e.suit = () => {
      if (e.sale) e.range()
      for (const [f, i] of e.places) if (f.etat === 'rang') f.but = e.spot(i, e.nombre)
    }
    escouades.add(e)
    return e
  }
  const escouades = new Set()

  function impact(a, b) {
    if (b.etat === 'terre' || a.etat === 'terre' || a.envol || b.envol) return
    const x = (a.p.x + b.p.x) / 2, z = (a.p.z + b.p.z) / 2, y = a.p.y + 1.15, d = loin(x, z), near = d < 30
    if (hasard() < 0.72 || b.fige > 0.3) {
      if (b.fige <= 0.05) joue(b, geste.garde(b).replace('.garde', '.pare'), { fade: 0.06 })
      if (near) {
        const wood = b.style !== 'hampe' || a.style === 'hampe'
        wood ? son?.bois(d, 0.6) : son?.acier(d, 0.8)
        wood ? dust?.copeaux(x, y, z, { n: 2, force: 1.8, size: 0.06 }) : dust?.choc(x, y, z, { n: 5, force: 3 })
      }
      b.souffle -= 0.11 * api.ardeur
    } else {
      if (b.arme && b.style && !SANS.has(b.style)) joue(b, b.style + '.touche', { fade: 0.05 })
      b.souffle -= 0.3 * api.ardeur
      if (near) son?.bois(d, 0.8)
    }
    b.flash = near ? 0.35 : 0
    if (b.souffle <= 0) {
      assied(b)
      a.rival = null
      a.souffle = min(1, a.souffle + 0.35)
      api.aTerre?.(b, a)
    }
  }
  function lutte(f, dt) {
    if (!f.rival || f.rival.etat === 'terre' || f.rival.camp === f.camp) {
      f.rival = null
      if ((f.cherche = (f.cherche ?? hasard() * 0.4) - dt) > 0) return
      f.cherche = 0.35 + 0.2 * hasard()
      let best = null, far = (f.portee ?? 11) ** 2
      for (const o of tous) {
        if (o.camp === f.camp || o.nage || o.etat === 'terre' || o.etat === 'scene' || o.etat === 'fuite') continue
        const d = (o.p.x - f.p.x) ** 2 + (o.p.z - f.p.z) ** 2 + (o.rival && o.rival !== f ? 12 : 0)
        if (d < far) far = d, best = o
      }
      if (!best) return (f.but = f.elan ?? f.but)
      f.rival = best
      if (!best.rival) best.rival = f
    }
    const o = f.rival, dx = o.p.x - f.p.x, dz = o.p.z - f.p.z, d = hypot(dx, dz), reach = f.style === 'hampe' && o.style === 'hampe' ? 2.0 : f.style === 'hampe' ? 1.75 : 1.4
    f.regard = o.p
    if (d > reach + 0.25) {
      f.assaut = d > 3
      f.but = { x: o.p.x - (dx / d) * reach, z: o.p.z - (dz / d) * reach, pace: d > 4 ? f.allure * 2.7 : f.allure * 1.25, stop: 0.12 }
      return
    }
    f.assaut = false
    f.but = null
    if (f.fige > 0) return
    if ((f.attente -= dt * api.ardeur) > 0) return
    f.attente = r(0.9, 2.6)
    o.attente = max(o.attente, 0.55)
    if (f.arme && f.style && !SANS.has(f.style)) joue(f, f.style + (hasard() < 0.55 ? '.coup1' : '.coup2'), { fade: 0.1, au: 0.5, quand: () => impact(f, o) })
  }

  // Keep the landing separate from the take-off. A soldier sitting down in the
  // air would leave the dust and the sound behind at the top of the arc.
  function projette(f, vx, vz, hauteur) {
    f.vx = vx
    f.vz = vz
    const h = hauteur * (0.9 + 0.2 * f.grain), duree = 2 * Math.sqrt(2 * h / 23)
    // Let the shoulders lead in the direction of the impulse. Offset the
    // limbs and the turn for each soldier, without extra skeletons or clips.
    const vitesse = hypot(vx, vz) || 1, tour = 2 * f.grain - 1
    f.envol = { age: 0, h, duree, tour, px: f.envol?.px ?? f.px ?? 0, pz: f.envol?.pz ?? f.pz ?? 0,
      x: (0.48 * vx - 0.29 * tour * vz) / vitesse, z: (0.48 * vz + 0.29 * tour * vx) / vitesse }
    if (h < 0.6 || !army.table?.envol) return
    joue(f, 'envol', { fade: 0.065, at: f.grain, vite: army.seconds('envol') / (duree - 0.2), puis: () => {
      if (f.etat === 'terre') joue(f, 'chute', { fade: 0.12, vite: 1.65, puis: () => joue(f, 'assis', { fade: 0.15, tenir: true }) })
      else if (f.arme && f.style && !SANS.has(f.style)) joue(f, f.style + '.touche', { fade: 0.11, vite: 1.32 })
    } })
  }

  // One impulse per soldier, even if several neighbours crash into the same row.
  // assied() cancels ordinary motion, so apply the knockback after choosing the pose.
  function repousse(f, h, { force = 3, perte = 0.55, hauteur = 0, eclats = 8 } = {}) {
    const dx = f.p.x - h.x, dz = f.p.z - h.z, d = hypot(dx, dz)
    const x = d > 0.01 ? dx / d : -sin(h.yaw), z = d > 0.01 ? dz / d : -cos(h.yaw)
    f.souffle -= perte
    f.flash = 0.3
    if (f.souffle <= 0) {
      assied(f)
      api.aTerre?.(f, null)
    } else if (f.arme && f.style && !SANS.has(f.style)) {
      joue(f, f.style + '.touche', { fade: 0.045, vite: force >= 8 ? 0.94 : 1.28 })
    }
    if (hauteur) projette(f, x * force, z * force, hauteur)
    else f.vx = x * force, f.vz = z * force
    if (eclats) {
      dust?.choc(f.p.x - x * 0.3, f.p.y + 1.1, f.p.z - z * 0.3, { n: eclats, force: 3 + force * 0.26 })
      dust?.copeaux(f.p.x, f.p.y + 1.1, f.p.z, { n: eclats >> 1, force: 2.6, size: 0.09 })
    }
  }

  function bouge(f, dt) {
    const moving = !f.envol && f.fige <= 0 && f.etat !== 'terre'
    let dx = 0, dz = 0, want = 0
    const b = f.but, eau = api.eau
    // Water: up to the waist it slows people down, beyond that it takes them.
    const fond = eau ? eau.surface(f.p.x, f.p.z) - f.gy : 0, haut = 1.32 * f.scale
    f.mouille = max(0, fond)
    if (eau && !f.sec) {
      if (f.nage ? fond < haut - 0.22 : fond > haut) {
        f.nage = !f.nage
        libre(f)
        if (f.nage) {
          if (f.envol) f.px = f.envol.px, f.pz = f.envol.pz, f.envol = null
          f.avant = f.etat
          f.etat = 'eau'
          f.rival = f.but = f.regard = null
          depose(f)
          son?.plouf?.(loin(f.p.x, f.p.z), 0.7)
          api.flotte?.(f)
        } else {
          f.etat = 'libre'
          api.pied?.(f)
        }
      }
    }
    if (moving && b) {
      dx = b.x - f.p.x
      dz = b.z - f.p.z
      const d = hypot(dx, dz), stop = b.stop ?? 0.12
      if (d > stop) {
        want = min(b.pace ?? f.allure, max(0.35, (d - stop * 0.5) * 2.4)) * (f.nage ? 0.4 : 1 - 0.6 * min(1, f.mouille / 1.1))
        dx /= d
        dz /= d
      } else {
        dx = dz = 0
        if (b.arrive) {
          const go = b.arrive
          b.arrive = null
          go(f)
        }
      }
    }
    let sx = 0, sz = 0
    if (moving && f.solide) {
      const gx = int(f.p.x / 1.6), gz = int(f.p.z / 1.6)
      for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) {
        const cell = cells.get((gx + i + 4e4) * 1e5 + gz + j + 5e4)
        if (cell) for (const o of cell) {
          if (o === f || !o.solide) continue
          const x = f.p.x - o.p.x, z = f.p.z - o.p.z, d = x * x + z * z, gap = f.style === 'porte' && o.style === 'porte' && f.escouade === o.escouade ? 0.62 : o.etat === 'terre' ? 0.9 : 0.78
          if (d > gap * gap || d < 1e-6) continue
          const l = Math.sqrt(d), k = (gap - l) * 4.2
          sx += (x / l) * k
          sz += (z / l) * k
          // Slide around someone who stands in the way.
          if (want > 0.5 && x * dx + z * dz < 0) {
            const side = f.grain < 0.5 ? 1 : -1
            sx += -dz * side * k * 0.55
            sz += dx * side * k * 0.55
          }
        }
      }
      const h = hero(), x = f.p.x - h.x, z = f.p.z - h.z, d = hypot(x, z)
      if (d < 0.82 && d > 0.01 && abs(f.p.y - h.y) < 1.6) {
        sx += (x / d) * (0.82 - d) * 7
        sz += (z / d) * (0.82 - d) * 7
      }
      // Nobody stands between the hero and whoever is watching.
      if (vue && !f.mur && f.style !== 'porte') for (const [ex, ez, gap] of vue) {
        const x = f.p.x - ex, z = f.p.z - ez, d = hypot(x, z)
        if (d > gap || d < 0.01) continue
        const cote = x * vue.z - z * vue.x > 0 ? 1 : -1
        sx += (vue.z * cote * 0.8 + (x / d) * 0.4) * (gap - d) * 5
        sz += (-vue.x * cote * 0.8 + (z / d) * 0.4) * (gap - d) * 5
      }
    }
    if (moving) for (const o of proches) {
      // Trunks, fences, houses: slide along them.
      const c = o.a ? cos(o.a) : 1, s = o.a ? sin(o.a) : 0, x = f.p.x - o.x, z = f.p.z - o.z, a = c * x - s * z, b_ = s * x + c * z
      if (o.round) {
        const d = hypot(x, z), gap = o.w + 0.5
        if (d < gap && d > 0.01) {
          sx += (x / d) * (gap - d) * 8 - (z / d) * (f.grain < 0.5 ? 1 : -1) * want * 0.6
          sz += (z / d) * (gap - d) * 8 + (x / d) * (f.grain < 0.5 ? 1 : -1) * want * 0.6
        }
      } else {
        const u = o.w + 0.45 - abs(a), v = o.d + 0.45 - abs(b_)
        if (u > 0 && v > 0) {
          const pa = u < v ? Math.sign(a) * u * 8 : 0, pb = u < v ? 0 : Math.sign(b_) * v * 8
          sx += c * pa + s * pb
          sz += -s * pa + c * pb
        }
      }
    }
    if (f.nage && !f.tient) {
      // Whoever holds nothing goes with the current.
      const c = eau.courant?.(f.p.x, f.p.z) ?? { x: eau.dir.x * eau.vif * 0.5, z: eau.dir.z * eau.vif * 0.5 }
      sx += c.x
      sz += c.z
    }
    // Integrate air drag over the frame, so the distance to the landing is the
    // same on a phone and at 120 Hz. On foot the usual steering takes over.
    const k = 1 - exp(-dt * (f.envol ? 3 : f.nage ? 1.8 : want ? 6.5 : 9))
    f.vx += (dx * want + sx - f.vx) * k
    f.vz += (dz * want + sz - f.vz) * k
    let v = hypot(f.vx, f.vz)
    if (v < 0.05) f.vx = f.vz = v = 0
    const avance = f.envol ? k / (3 * (1 - k)) : dt, step = v * avance
    f.p.x += f.vx * avance
    f.p.z += f.vz * avance
    if (step) sol(f)
    if (f.nage) {
      f.p.y += (eau.surface(f.p.x, f.p.z) - haut + 0.05 - f.p.y) * (1 - exp(-dt * 7))
      f.lift = 0
    } else {
      if (f.envol) {
        const a = f.envol, k = min(1, (a.age += dt) / a.duree), arc = 4 * k * (1 - k)
        f.p.y = f.gy + a.h * arc
        f.px = a.px + arc * a.x
        f.pz = a.pz + arc * a.z
        f.yaw += dt * arc * a.tour * 3.2
        if (k === 1) {
          f.envol = null
          dust?.souffle(f.p.x, f.gy, f.p.z, { n: 3, r: 0.38, size: 0.95, life: 0.54 })
          const d = loin(f.p.x, f.p.z)
          if (d < 12 && time >= prochainSon) prochainSon = time + 0.09, son?.chute?.(d)
        }
      } else f.p.y += (f.gy + f.saut - f.p.y) * (1 - exp(-dt * 16))
      f.lift = max(0, f.p.y - f.gy)
    }
    if (dust && f.mouille > 0.12 && (f.vague = (f.vague ?? hasard()) - dt * (0.5 + 1.4 * min(2, v))) < 0) {
      f.vague = 0.5 + 0.5 * hasard()
      if ((v > 0.5 || f.nage) && loin(f.p.x, f.p.z) < 45) dust.souffle(f.p.x, f.gy + f.mouille, f.p.z, { n: 2, r: 0.35, size: 0.42, colour: 0xe4ece8, force: 0.7, life: 0.7, alpha: 0.4 })
    }
    f.v = v
    // Heading: a rival first, then the road, then the order.
    let aim = f.yaw
    if (f.etat !== 'terre' && !f.envol) {
      if (f.regard && (v < 3 || f.rival)) aim = cap(f.regard.x - f.p.x, f.regard.z - f.p.z)
      else if (want > 0.3 && v > 0.25) aim = cap(f.vx, f.vz)
      else if (b?.yaw !== undefined) aim = b.yaw
    }
    const turn = wrap(aim - f.yaw)
    f.yaw += turn * (1 - exp(-dt * (v > 2.4 ? 9 : 6)))
    if (f.fige > 0) {
      f.fige -= dt
      if (f.suite && (f.suite.reste -= dt) <= 0) {
        const { fn } = f.suite
        f.suite = null
        fn(f)
      }
      if (f.fige <= 0) {
        const { puis } = f
        libre(f)
        puis?.(f)
      }
    }
    if (f.fige <= 0) {
      const back = -sin(f.yaw) * f.vx - cos(f.yaw) * f.vz < -0.2 * v
      if (f.nage) army.play(f, f.tient ? (f.tient === true ? 'tenu' : f.tient) : 'nage', { fade: 0.25, speed: 0.85 + 0.3 * f.grain })
      else if (v > 2.25) army.play(f, geste.course(f), { fade: 0.2 })
      else if (v > 0.22) army.play(f, f.mouille > 0.55 && !f.arme ? 'patauge' : geste.marche(f), { fade: 0.2 })
      else army.play(f, f.tenue ?? (f.mur ? geste.mur(f) : f.rival || f.alerte ? geste.garde(f) : geste.repos(f)), { fade: 0.26, speed: 0.85 + 0.3 * f.grain })
      army.advance(f, dt, back ? -step : step)
    } else army.advance(f, dt, 0)
  }

  let prochainSon = 0
  const api = {
    tous, objets, tempo: 1, ardeur: 1, aTerre: null, eau: null, flotte: null, pied: null, geste,
    recrute, renvoie, escouade, joue, libre, assied, releve, depose, impact,
    camp: (c) => tous.filter((f) => f.camp === c),
    debout: (c) => tous.reduce((n, f) => n + (f.etat !== 'terre' && f.etat !== 'fuite' && (c === undefined || f.camp === c)), 0),
    proche(x, z, far = 3, test = () => true) {
      let best = null
      for (const f of tous) {
        const d = hypot(f.p.x - x, f.p.z - z)
        if (d < far && test(f)) far = d, best = f
      }
      return best
    },
    charge(f, x, z) {
      f.etat = 'lutte'
      f.elan = f.but = { x, z, pace: f.allure * r(2.5, 3), stop: 0.6 }
      f.assaut = true
      f.rival = null
    },
    fuit(f, x, z, { sans = true, puis = null } = {}) {
      if (sans) depose(f)
      libre(f)
      f.etat = 'fuite'
      f.rival = f.regard = null
      f.assaut = f.mur = false
      f.but = { x, z, pace: r(3.4, 4.6), stop: 0.8, arrive: puis ?? (() => renvoie(f)) }
    },
    // The blow of the hero. An angle is measured to either side of the heading.
    repousse, projette,
    frappe(h, { portee = 2.3, angle = 1.05, camp = null, test = () => true, ...coup } = {}) {
      const hit = [], x = -sin(h.yaw), z = -cos(h.yaw), bord = cos(angle)
      for (const f of tous) {
        if (f.etat === 'terre' || f.etat === 'scene' || (camp !== null && f.camp !== camp) || !test(f)) continue
        const dx = f.p.x - h.x, dz = f.p.z - h.z, d = hypot(dx, dz)
        if (d > portee || abs(f.p.y - h.y) > 1.6 || (d > 0.01 && angle < PI && dx * x + dz * z < d * bord)) continue
        repousse(f, h, hit.length < 10 ? coup : { ...coup, eclats: 0 })
        hit.push(f)
      }
      if (hit.length) son?.bois(0, 1)
      return hit
    },
    update(dt) {
      dt *= api.tempo
      time += dt
      if (relu-- <= 0) {
        relu = 90
        proches = murs()
      }
      const e = oeil(), h = e && hero(), l = e ? hypot(h.x - e.x, h.z - e.z) : 0
      vue = null
      if (l > 1 && l < 8.5) {
        const at = (k, gap) => [e.x + (h.x - e.x) * k, e.z + (h.z - e.z) * k, gap]
        vue = Object.assign([at(0, 1.5), at(0.4, 1.05), at(0.72, 0.85)], { x: (h.x - e.x) / l, z: (h.z - e.z) / l })
      }
      cells.clear()
      for (const f of tous) {
        const k = key(f.p.x, f.p.z), c = cells.get(k)
        c ? c.push(f) : cells.set(k, [f])
      }
      for (const e of escouades) if (e.membres.size) e.suit()
      for (const f of [...tous]) {
        // `tempo`: somebody for whom time goes at another pace, alone.
        const q = f.tempo === undefined ? dt : dt * f.tempo
        if (f.etat === 'lutte' && !f.envol) lutte(f, q)
        bouge(f, q)
      }
      // Marching feet raise the dust of the pass.
      if (dust && (clock -= dt) < 0) {
        clock = 0.07
        for (let i = 0; i < 3; i++) {
          const f = tous[int(hasard() * tous.length)]
          if (f && f.v > 1.1) dust.souffle(f.p.x, f.gy, f.p.z, { n: 1, r: 0.3, size: 0.5 + 0.2 * f.v, alpha: 0.2, force: 0.5, life: 1.4 })
        }
      }
    },
    clear() {
      for (const f of tous) army.dismiss(f)
      for (const o of objets) army.dismiss(o)
      tous.length = objets.length = 0
      api.eau = api.flotte = api.pied = null
      escouades.clear()
    },
    get time() { return time },
    pose: (f) => sol(f, true),
  }
  return api
}
