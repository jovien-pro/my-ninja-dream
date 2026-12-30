import * as T from 'three'
import { Batch, V, CLOTH, LIGHT, array, clamp, tint } from '../../../geo.js'
import { legion } from '../../guerres/armee/troupe.js'
import { equip } from '../../guerres/armee/attirail.js'
import { prets } from './gradins.js'

// A whole village on foot, each with a lamp, playing at statues. The bodies are
// those of the great battles; nobody fights. Whoever is looked at stands exactly as
// the look found them, one foot in the air. Positions are in the space of `parent`.
const CORPS = [0, 1, 2, 3, 4, 5, 6, 7], enPage = () => typeof document !== 'undefined', { sin, cos, min, max, exp, hypot } = Math
const wild = (i) => { const s = sin(i * 61.37 + 8.3) * 43758.5453; return s - Math.floor(s) }
const HAUTS = [0x5a7089, 0x8b5e4a, 0x6f7f58, 0xa9854f, 0x7a5674, 0x4d6b6a, 0x9c9384, 0x3f4d63, 0xb06a4e, 0x86794a], BAS = [0x3a3f49, 0x54473b, 0x2f3d42, 0x5e5649, 0x43354a], CHEVEUX = [0x2a2220, 0x4a3226, 0x6d4a2c, 0x8a8078, 0x1f2430, 0x7a3b26, 0xc9b48a], PEAU = [0xf0c8a4, 0xe0ac86, 0xc98e66, 0x9a6844]

// Around every flame, the air. One drawing for all of them.
function halos(parent, n) {
  const g = new T.BufferGeometry(), p = new T.BufferAttribute(new Float32Array(n * 3), 3).setUsage(T.DynamicDrawUsage), f = new T.BufferAttribute(new Float32Array(n), 1).setUsage(T.DynamicDrawUsage)
  g.setAttribute('position', p)
  g.setAttribute('feu', f)
  const mat = new T.ShaderMaterial({
    uniforms: { now: { value: 0 }, haut: { value: 900 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false,
    vertexShader: 'attribute float feu; uniform float now, haut; varying float k; void main() { vec4 q = modelViewMatrix * vec4(position, 1.); k = feu * (.86 + .14 * sin(now * 7. + position.x * 13. + position.z * 7.)); gl_Position = projectionMatrix * q; gl_PointSize = k <= .01 ? 0. : clamp(haut * projectionMatrix[1][1] * .42 / max(.4, -q.z), 3., 260.); }',
    fragmentShader: 'varying float k; void main() { float d = length(gl_PointCoord - .5) * 2., a = max(0., 1. - d); gl_FragColor = vec4(vec3(1., .56, .2) * (a * a * .42 + pow(a, 7.) * .5) * k, 1.); }',
  })
  const points = new T.Points(g, mat)
  points.frustumCulled = false
  points.renderOrder = 5
  parent.add(points)
  return { points, p, f, mat }
}
// Without a picture card, for the sketches: somebody made of five shapes.
function silhouettes(parent, mat, gens) {
  const b = new Batch()
  for (const g of gens) b.place(g.x, g.y, g.z, g.yaw, () => b.place(0, 0, 0, 0, () => {
    b.ball(0, 1.12, 0, 0.2, 0.34, 0.15, g.haut, CLOTH, 8)
    b.ball(0, 1.58, 0, 0.11, 0.14, 0.12, g.peau, CLOTH, 8)
    b.ball(0, 1.65, 0.03, 0.13, 0.12, 0.13, g.cheveux, CLOTH, 8)
    b.box(-0.1, 0.42, 0.1 * (g.vif - 0.5), 0.14, 0.84, 0.15, g.bas, 0.04, CLOTH)
    b.box(0.1, 0.46, -0.22 * g.vif, 0.14, 0.8, 0.15, g.bas, 0.04, CLOTH)
    b.ball(0.27, 1.3, -0.3, 0.07, 0.09, 0.07, 0xffcf7e, LIGHT, 8)
  }, g.taille))
  return b.mesh(parent, mat)
}

// places: [{ x, y, z, yaw }], in the order they come.
export function cortege({ parent, game, places }) {
  const page = enPage() && !!game?.scene?.isObject3D && !!game.light
  const tous = places.map((q, i) => ({
    ...q, i, but: { x: q.x, z: q.z }, corps: Math.floor(wild(i * 3 + 1) * CORPS.length), taille: wild(i + 40) > 0.86 ? 0.74 : 0.92 + 0.13 * wild(i + 7), vif: wild(i + 90), vu: false, feu: 0, bouge: 0, leve: false,
    haut: HAUTS[Math.floor(wild(i + 11) * HAUTS.length)], bas: BAS[Math.floor(wild(i + 23) * BAS.length)], cheveux: CHEVEUX[Math.floor(wild(i + 31) * CHEVEUX.length)], peau: PEAU[Math.floor(wild(i + 47) * PEAU.length)], perche: wild(i + 71) > 0.84,
  }))
  const air = parent && enPage() ? halos(parent, tous.length) : null, base = V()
  let armee = null, toile = null, dessin = null, sale = true
  function monte() {
    armee = legion({ parent, celMat: game.celMat, capacity: tous.length + 8, bodies: CORPS })
    for (const g of tous) {
      g.a = armee.enlist({ body: g.corps, x: g.x, y: g.y, z: g.z, yaw: g.yaw, dyes: { haut: g.haut, bas: g.bas, peau: g.peau, cheveux: g.cheveux }, camp: 0xc9b48a, gear: equip(g.perche ? 'lanterne' : 'lampe'), size: g.taille, geste: 'eclaireMarche' })
      g.a.t = wild(g.i + 3) * 20
      g.a.shown = g.vu
    }
    const avant = game.scene.onBeforeRender
    dessin = function (renderer, scene, camera, cible) {
      avant?.call(this, renderer, scene, camera, cible)
      if (!armee || camera !== game.camera) return
      let r = parent
      while (r.parent && r.parent !== game.scene) r = r.parent
      if (r.parent) armee.draw(camera, base.set(0, 0, 0).sub(r.position))
    }
    game.scene.onBeforeRender = dessin
    dessin.avant = avant
  }
  return {
    tous,
    get pret() { return !page || !!armee },
    // That many of them, each at the place `ou(g)` gives. Done behind somebody's back:
    // nobody sees them come. `fin`: how far they still have to go when one turns round.
    pose(n, ou, fin = 0.5) {
      for (const g of tous) {
        const q = g.i < n && ou(g)
        g.vu = !!q
        if (!q) { g.feu = 0; continue }
        const reste = fin * (0.2 + g.vif), a = q.yaw ?? g.yaw
        Object.assign(g, { x: q.x + sin(a) * reste, z: q.z + cos(a) * reste, y: q.y ?? g.y, yaw: a, but: { x: q.x, z: q.z }, bouge: 1, feu: 1 })
        if (g.a) g.a.t = 20 * wild(g.i * 7 + n)
      }
      sale = true
    },
    // Everybody holds their light higher, one after the other, from there.
    leve(p, vite = 9) { for (const g of tous) g.leve = p ? hypot(g.x - p.x, g.z - p.z) / vite + 0.35 * g.vif : false },
    respire: false,
    update(dt, time) {
      if (page && !armee && prets(9)) monte()
      for (const g of tous) {
        if (g.a) g.a.shown = g.vu
        if (!g.vu) continue
        const dx = g.but.x - g.x, dz = g.but.z - g.z, d = hypot(dx, dz), pas = min(d, dt * 2.6 * (0.7 + 0.6 * g.vif))
        if (d > 0.01) { g.x += (dx / d) * pas; g.z += (dz / d) * pas }
        if (typeof g.leve === 'number') g.leve -= dt
        const haut = typeof g.leve === 'number' && g.leve <= 0
        if (!g.a) continue
        if (this.respire || haut) { if (g.a.g !== 'eclaire') armee.play(g.a, 'eclaire', { fade: 0.5, at: g.vif }); armee.advance(g.a, dt * (0.8 + 0.4 * g.vif)) }
        else {
          if (g.a.g !== 'eclaireMarche') armee.play(g.a, 'eclaireMarche', { fade: 0, at: g.vif })
          armee.advance(g.a, dt, d > 0.01 ? pas : 0)
          // Stopped too late: the whole body leans, and nothing else may move.
          const k = 0.1 * (g.vif - 0.35) * (1 - clamp(d * 3)) + 0.006 * sin(time * 9 + g.i)
          g.a.px = -sin(g.yaw) * k
          g.a.pz = -cos(g.yaw) * k
        }
        g.a.p.set(g.x, g.y, g.z)
        g.a.yaw = g.yaw
      }
      if (air) {
        air.mat.uniforms.now.value = time
        air.mat.uniforms.haut.value = (globalThis.innerHeight || 900) * 0.5
        tous.forEach((g, i) => {
          const s = g.perche ? 0.38 : 0.3, h = (g.perche ? 2.55 : 1.22) * g.taille
          air.p.setXYZ(i, g.x - sin(g.yaw) * s + cos(g.yaw) * 0.26, g.y + h, g.z - cos(g.yaw) * s - sin(g.yaw) * 0.26)
          air.f.setX(i, g.vu ? g.feu : 0)
        })
        air.p.needsUpdate = air.f.needsUpdate = true
      }
      if (!page && sale && parent && game?.celMat) {
        toile?.removeFromParent()
        toile?.geometry.dispose()
        const la = tous.filter((g) => g.vu).map((g) => ({ ...g, ...g.but }))
        toile = la.length ? silhouettes(parent, game.celMat, la) : null
        sale = false
      }
    },
    clear() {
      if (dessin && game.scene.onBeforeRender === dessin) game.scene.onBeforeRender = dessin.avant ?? (() => {})
      armee?.clear()
      armee = null
      toile?.removeFromParent()
      toile?.geometry.dispose()
      if (air) { air.points.removeFromParent(); air.points.geometry.dispose(); air.mat.dispose() }
    },
  }
}

// What a lamp behind somebody's back throws on the ground in front of them: long
// people without a face, who are there before they are.
export function allongees(parent, n = 26) {
  const mat = new T.MeshBasicMaterial({ color: 0x0b0710, transparent: true, opacity: 0.34, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })
  // One metre long, feet at the origin, lying towards +z.
  const forme = (petit) => {
    const s = new T.Shape(), h = petit ? 0.82 : 0.86, w = petit ? 0.1 : 0.085
    s.moveTo(-0.075, 0).lineTo(-0.02, 0).lineTo(-0.006, 0.4).lineTo(0.006, 0.4).lineTo(0.02, 0).lineTo(0.075, 0).lineTo(w * 0.95, 0.45).lineTo(w * 1.25, h - 0.16)
    s.quadraticCurveTo(w * 1.2, h - 0.05, 0.03, h - 0.03).lineTo(-0.03, h - 0.03).quadraticCurveTo(-w * 1.2, h - 0.05, -w * 1.25, h - 0.16).lineTo(-w * 0.95, 0.45).lineTo(-0.075, 0)
    const tete = new T.Shape().absellipse(0, h + 0.035, petit ? 0.062 : 0.045, petit ? 0.07 : 0.06, 0, Math.PI * 2)
    return new T.ShapeGeometry([s, tete], 10).rotateX(Math.PI / 2)
  }
  const formes = [forme(false), forme(true)], liste = array(n, (i) => {
    const m = new T.Mesh(formes[i % 3 === 2 ? 1 : 0], mat)
    m.visible = false
    m.renderOrder = 3
    parent.add(m)
    return { m, k: 0, but: 0, x: 0, z: 0, y: 0, a: 0, l: 4, i }
  })
  return {
    liste,
    // k: 0 to 1, how far this one has come. a: where it leans. l: its length.
    pose(i, { x, y, z, a = 0, l = 4, k = 1 }) { Object.assign(liste[i], { x, y, z, a, l, but: k }) },
    tout(k) { for (const o of liste) o.but = k },
    sec() { for (const o of liste) o.k = o.but = 0 },
    update(dt, time) {
      for (const o of liste) {
        o.k += (o.but - o.k) * (1 - exp(-dt * 2.6))
        o.m.visible = o.k > 0.02
        if (!o.m.visible) continue
        o.m.position.set(o.x, o.y + 0.02 + 0.0006 * o.i, o.z)
        // The flame that throws it is held by a hand.
        o.m.rotation.y = o.a + 0.012 * sin(time * 2.1 + o.i * 1.7)
        o.m.scale.set(1.5 + 0.35 * o.l * 0.4, 1, max(0.01, o.l * o.k))
      }
    },
    clear() { for (const o of liste) o.m.removeFromParent(); for (const g of formes) g.dispose(); mat.dispose() },
  }
}
