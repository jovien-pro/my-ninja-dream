import * as T from 'three'
import { Batch, V, CLOTH, array, clamp, tint } from '../../../geo.js'
import { legion, preparer } from '../../guerres/armee/troupe.js'
import { equip } from '../../guerres/armee/attirail.js'
import { rumeur } from './rumeur.js'

// The people in the stands. The bodies are those of the great battles, drawn by
// the graphics card, but nobody here fights: they sit, they lean together, they
// rise one after the other, they wave a handkerchief because clapping is noise.
// Everything they do starts at one place and travels, as it does in a real crowd.
// Positions are in the space of the parent given at the start.
const CORPS = [0, 1, 2, 3, 4, 5, 6, 7], MAIN = 11
let cuisson = null, cuits = false
const enPage = () => typeof document !== 'undefined'
// A few milliseconds of tailoring per picture. True once everybody has a body.
export function prets(budget = 22) {
  if (cuits || !enPage()) return true
  cuisson ??= preparer(CORPS)
  const fin = performance.now() + budget
  do if (cuisson.next().done) cuits = true
  while (!cuits && performance.now() < fin)
  return cuits
}
const wild = (i) => { const s = Math.sin(i * 78.233 + 4.1) * 43758.5453; return s - Math.floor(s) }
const HAUTS = [0x5a7089, 0x8b5e4a, 0x6f7f58, 0xa9854f, 0x7a5674, 0x4d6b6a, 0x9c9384, 0x3f4d63, 0xb06a4e, 0x86794a], BAS = [0x3a3f49, 0x54473b, 0x2f3d42, 0x5e5649, 0x43354a], CHEVEUX = [0x2a2220, 0x4a3226, 0x6d4a2c, 0x8a8078, 0x1f2430, 0x7a3b26, 0xc9b48a], PEAU = [0xf0c9a4, 0xe3b48b, 0xc98f66, 0xa56f4a, 0xf6d7b8]
const INDIGO = 0x4a6a9c, BRIQUE = 0xc4593d

// Without a picture card, for the sketches: somebody made of four shapes.
function silhouettes(parent, mat, gens) {
  const b = new Batch()
  for (const g of gens) b.place(g.x, g.y, g.z, g.yaw, () => {
    b.ball(0, 0.92, 0.02, 0.19, 0.3, 0.14, g.haut, CLOTH, 8)
    b.ball(0, 1.36, 0, 0.11, 0.14, 0.12, g.peau, CLOTH, 8)
    b.ball(0, 1.42, 0.03, 0.13, 0.12, 0.13, g.cheveux, CLOTH, 8)
    b.box(0, 0.6, -0.16, 0.34, 0.14, 0.46, g.bas, 0.04, CLOTH)
    b.box(0, 0.28, -0.36, 0.3, 0.5, 0.14, g.bas, 0.04, CLOTH)
  })
  return b.mesh(parent, mat)
}

// A square of linen for each raised hand. Nine corners, two faces, moved here.
function linges(parent, mat, n) {
  const b = new Batch(), L = 0.17
  for (let k = 0; k < n; k++) for (const s of [1, -1]) b.skin(array(3, (j) => array(3, (i) => V((s > 0 ? i - 1 : 1 - i) * L, -j * L, 0))), tint([0xfff8ea, 0xf3e6cf, 0xffeccf, 0xe9f0f2][k % 4], s > 0 ? 1 : 0.86), CLOTH, true, false)
  const mesh = b.mesh(parent, mat)
  mesh.frustumCulled = false
  mesh.visible = false
  const p = mesh.geometry.attributes.position
  p.setUsage(T.DynamicDrawUsage)
  return {
    mesh,
    // k: which one, q: the hand, a: where it faces, w: phase of the wave, g: 0 to 1.
    pose(k, q, a, w, g) {
      const cx = Math.cos(a), cz = -Math.sin(a), o = k * 18
      for (let s = 0; s < 2; s++) for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) {
        const u = (s ? 1 - i : i - 1) * L * g, h = 0.05 - j * L * g, d = 0.09 * j * Math.sin(w - j * 0.9) + 0.035 * Math.sin(w * 1.3 + i * 1.6), c = 0.12 * j * Math.sin(w - 0.6 - j * 0.8)
        p.setXYZ(o + s * 9 + j * 3 + i, q.x + (u + c) * cx - d * cz, q.y + h + 0.03 * Math.abs(Math.sin(w)) * j, q.z + (u + c) * cz + d * cx)
      }
    },
    fin() { p.needsUpdate = true },
    clear() { mesh.removeFromParent(); mesh.geometry.dispose() },
  }
}
// Little « chut » that pop above the heads. One drawing for all of them.
function chuts(parent, n = 16) {
  if (!enPage()) return { lance() {}, update() {}, clear() {} }
  const c = document.createElement('canvas'), g = c.getContext('2d')
  Object.assign(c, { width: 256, height: 128 })
  g.font = 'italic 84px LeafDisplay, "Barlow Condensed", "Arial Narrow", system-ui, sans-serif'
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.lineJoin = 'round'
  g.lineWidth = 15
  g.strokeStyle = 'rgba(28,14,18,.9)'
  g.strokeText('chut', 128, 66)
  g.fillStyle = '#fff1cf'
  g.fillText('chut', 128, 66)
  const map = new T.CanvasTexture(c)
  map.colorSpace = T.SRGBColorSpace
  const mat = new T.SpriteMaterial({ map, transparent: true, depthWrite: false, fog: false }), tous = array(n, () => { const s = new T.Sprite(mat); s.visible = false; s.renderOrder = 6; parent.add(s); return { s, t: 9, v: 1 } })
  let i = 0
  return {
    lance(p, dans = 0, taille = 1) { const o = tous[i++ % n]; o.t = -dans; o.v = taille; o.s.position.set(p.x, p.y, p.z) },
    update(dt) {
      for (const o of tous) {
        o.t += dt
        const k = o.t < 0 || o.t > 1.25 ? 0 : Math.min(1, o.t / 0.09) * (1 + 0.25 * Math.max(0, 1 - Math.abs(o.t - 0.1) / 0.08)) * Math.min(1, (1.25 - o.t) / 0.22)
        o.s.visible = k > 0.02
        o.s.scale.set(1.5 * k * o.v, 0.75 * k * o.v, 1)
        if (k) o.s.position.y += dt * 0.12
      }
    },
    clear() { for (const o of tous) o.s.removeFromParent(); map.dispose(); mat.dispose() },
  }
}

// sieges: places of the stadium. vides: numbers where nobody sits. part: how full.
export function gradins({ parent, game, sieges, centre, vides = [], part = 0.62 }) {
  const page = enPage() && !!game?.scene?.isObject3D && !!game.light, garde = new Set(vides), tous = []
  // Nobody sits right beside a place that is kept.
  const pres = (s) => vides.some((n) => sieges[n].rang === s.rang && Math.abs(n - s.n) === 1)
  for (const s of sieges) {
    if (garde.has(s.n) || wild(s.n) > (pres(s) ? 0.3 : part + 0.12 * Math.sin(s.phi * 3 + s.rang))) continue
    const w = (k) => wild(s.n * 7.3 + k * 31), nord = Math.cos(s.phi) > 0, petit = w(9) > 0.93
    tous.push({
      s, x: centre.x + s.x, y: centre.y + s.y + (petit ? 0.1 : 0), z: centre.z + s.z, yaw: s.yaw, base: s.yaw, but: s.yaw, taille: petit ? 0.76 : 0.92 + 0.13 * w(1), corps: Math.floor(w(2) * CORPS.length),
      haut: HAUTS[Math.floor(w(3) * HAUTS.length)], bas: BAS[Math.floor(w(4) * BAS.length)], cheveux: CHEVEUX[Math.floor(w(5) * CHEVEUX.length)], peau: PEAU[Math.floor(w(6) * PEAU.length)], camp: nord ? BRIQUE : INDIGO,
      noue: w(7) < 0.42, vif: w(8), t: 9 * w(10), debout: 0, leve: 0, penche: 0, attend: 0, veut: null, main: Infinity, linge: -1, corpsVivant: null,
    })
  }
  const bruit = rumeur(), mots = chuts(parent)
  let armee = null, toile = null, dessin = null
  const base = V(), q = V(), m = new T.Matrix4()
  if (page) {
    armee = legion({ parent, celMat: game.celMat, capacity: 300, bodies: CORPS })
    for (const g of tous) g.a = armee.enlist({ body: g.corps, x: g.x, y: g.y, z: g.z, yaw: g.yaw, dyes: { haut: g.haut, bas: g.bas, peau: g.peau, cheveux: g.cheveux }, camp: g.camp, gear: g.noue ? equip('foulard') : equip(), size: g.taille, geste: 'surChaise' })
    for (const g of tous) g.a.t = g.vif * 60
    // Drawn for the camera of this very picture, whatever moved it.
    const avant = game.scene.onBeforeRender
    dessin = function (renderer, scene, camera, cible) {
      avant?.call(this, renderer, scene, camera, cible)
      if (!armee || camera !== game.camera) return
      let r = parent
      while (r.parent && r.parent !== game.scene) r = r.parent
      if (!r.parent) return
      armee.draw(camera, base.set(0, 0, 0).sub(r.position))
    }
    game.scene.onBeforeRender = dessin
    dessin.avant = avant
  } else if (parent && game?.celMat) toile = silhouettes(parent, game.celMat, tous)
  const drapeaux = parent && game?.celMat ? linges(parent, game.celMat, 72) : null
  // Whoever has a handkerchief keeps it: one in three.
  let nb = 0
  for (const g of tous) if (g.vif > 0.52 && nb < 72) g.linge = nb++
  let ovation = 0, but = 0, vise = null, murmure = 0.35, cap = null, souffle = 0
  const geste = (g, nom, o) => armee && armee.play(g.a, nom, o)
  const distance = (g, p) => Math.hypot(g.x - p.x, g.z - p.z)
  const self = {
    tous, bruit, mots,
    // Everybody looks there. Nothing: straight ahead.
    regarde(p) { vise = p },
    // 0 to 1: the whole stand leans over the rail.
    penche(k) { souffle = k },
    murmure(k) { murmure = k },
    // Handkerchiefs, for that many seconds. Not one clap.
    mouchoirs(duree = 4, force = 1) { ovation = Math.max(ovation, duree); but = force; bruit.toile(force) },
    // One tells the next to be quiet, from there and all the way round.
    chut(p, force = 1) {
      const proches = tous.filter((g) => g.vif > 0.35).sort((a, b) => distance(a, p) - distance(b, p)), n = Math.round(4 + 8 * force)
      for (let i = 0; i < n; i++) { const g = proches[Math.floor((i / n) * proches.length * 0.8)]; if (g) mots.lance({ x: g.x, y: g.y + 1.75, z: g.z }, 0.05 * i + 0.12 * g.vif, 0.8 + 0.5 * force) }
      bruit.chut(force)
    },
    // The heads turn to one side, all of them, one after the other; null gives them back.
    tous_vers(yaw, vite = 1) { cap = yaw === null ? null : { yaw, t: 0, vite } },
    // Up, or down again. part: how many of them.
    debout(oui, partie = 1, etale = 1.4) { for (const g of tous) if (g.vif <= partie) { g.veut = oui; g.attend = etale * wild(g.s.n + 5) } },
    // Every hand goes up and stays up, without a sound: first beside `p`, then all
    // the way round. Nothing: they come down.
    mains(p, vite = 7) { for (const g of tous) g.main = p ? 0.25 + distance(g, p) / vite + 0.7 * g.vif : Infinity },
    update(dt, time) {
      ovation = Math.max(0, ovation - dt)
      if (cap) cap.t += dt
      const veut = ovation > 0 ? but : 0
      let visible = false
      for (const g of tous) {
        g.t += dt
        if (g.veut !== null && (g.attend -= dt) <= 0) { g.debout = g.veut ? 1 : 0; g.veut = null }
        const agite = g.linge >= 0 && veut > 0 && g.vif > 1 - 0.5 * veut
        g.leve += ((agite ? 1 : 0) - g.leve) * (1 - Math.exp(-dt * (2.2 + 4 * g.vif)))
        g.main -= dt
        const haut = agite || g.leve > 0.25 || g.main <= 0 ? 'leve' : g.debout ? 'regarde' : 'surChaise'
        // Towards what happens, but nobody turns his back to the ring for it.
        let but_ = g.base
        if (cap && cap.t * cap.vite > 0.25 + 1.5 * g.vif) but_ = cap.yaw + 0.3 * (g.vif - 0.5)
        else if (vise) { const d = Math.atan2(g.x - vise.x, g.z - vise.z) - g.base; but_ = g.base + clamp(Math.atan2(Math.sin(d), Math.cos(d)), -0.6, 0.6) }
        const e = but_ - g.yaw
        g.yaw += Math.atan2(Math.sin(e), Math.cos(e)) * (1 - Math.exp(-dt * (1.6 + 2.5 * g.vif)))
        g.penche += (souffle * (0.5 + 0.5 * g.vif) - g.penche) * (1 - Math.exp(-dt * 7))
        if (!armee) continue
        const a = g.a
        if (a.g !== haut) geste(g, haut, { fade: 0.35, at: g.vif })
        a.yaw = g.yaw
        const l = 0.2 * g.penche
        a.px = -Math.sin(g.yaw) * l
        a.pz = -Math.cos(g.yaw) * l
        armee.advance(a, dt * (0.85 + 0.3 * g.vif))
        if (g.linge >= 0 && drapeaux) {
          if (g.leve > 0.03) { armee.bone(a, MAIN, m); q.setFromMatrixPosition(m); drapeaux.pose(g.linge, q, g.yaw, time * (7 + 4 * g.vif) + g.vif * 40, clamp(g.leve * 1.3)); visible = true } else drapeaux.pose(g.linge, q.set(g.x, g.y - 3, g.z), 0, 0, 0)
        }
      }
      if (drapeaux) { drapeaux.mesh.visible = visible; if (visible) drapeaux.fin() }
      mots.update(dt)
      bruit.update(dt, murmure)
    },
    clear() {
      if (dessin && game.scene.onBeforeRender === dessin) game.scene.onBeforeRender = dessin.avant ?? (() => {})
      armee?.clear()
      armee = null
      toile?.removeFromParent()
      toile?.geometry.dispose()
      drapeaux?.clear()
      mots.clear()
      bruit.clear()
    },
  }
  return self
}
