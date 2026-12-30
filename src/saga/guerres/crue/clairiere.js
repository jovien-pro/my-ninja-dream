import { BufferAttribute, BufferGeometry, Group, Matrix4, Mesh, Vector3 } from 'three'
import { LEAF } from '../../../geo.js'
import { NUS, POIRIER } from './terre.js'

// Two hundred people have been standing around this tree since the morning: the
// brambles of the map have been walked flat. They stand again when the set goes.
const { hypot } = Math, RAYON = 17, NOMS = ['bramble', 'Lisière · bramble'], plat = new Matrix4().makeScale(0, 0, 0)

// `racine`: anything that holds the land. The land rewrites its plants as the
// player walks: whatever was written after us is laid flat again.
export function fauche(racine, { x, z } = POIRIER, r = RAYON) {
  const faits = new Map(), m = new Matrix4()
  let groupes = null
  function passe() {
    if (!groupes) {
      groupes = new Set()
      racine.traverse((o) => { if (o.isInstancedMesh && NOMS.includes(o.name) && o.parent?.parent) groupes.add(o.name === NOMS[0] ? o.parent.parent : o.parent) })
      if (!groupes.size) return (groupes = null), 0
    }
    let n = 0
    for (const g of groupes) for (const c of g.children) for (const o of c.isInstancedMesh ? [c] : c.children) {
      if (!o.isInstancedMesh || !NOMS.includes(o.name)) continue
      const avant = faits.get(o)
      if (avant?.version === o.instanceMatrix.version) continue
      const garde = [], X = o.position.x + (o === c ? 0 : c.position.x), Z = o.position.z + (o === c ? 0 : c.position.z)
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        const e = m.elements
        if (hypot(X + e[12] - x, Z + e[14] - z) < r && e[0] + e[2]) garde.push([i, m.clone()]), o.setMatrixAt(i, plat)
      }
      if (garde.length) n += garde.length, (o.instanceMatrix.needsUpdate = true)
      faits.set(o, { garde, version: o.instanceMatrix.version })
    }
    return n
  }
  return {
    passe,
    rend() {
      for (const [o, { garde, version }] of faits) if (garde.length && o.instanceMatrix.version === version) { for (const [i, v] of garde) o.setMatrixAt(i, v); o.instanceMatrix.needsUpdate = true }
      faits.clear()
    },
  }
}
// For a phase: flat, or bare, as long as it lasts.
function tient(t, faire) {
  if (!t.vu || !t.ctx.game?.scene) return
  const f = faire(t.ctx.game.scene)
  f.passe()
  t.props.add({ update: f.passe, clear: f.rend })
}
export const clairiere = (t) => tient(t, fauche)
// Once the wave has gone by.
export const denude = (t) => tient(t, effeuille)

// The reeds and the tall grass of the map go down under the front, all the same
// way, and stay combed as long as the lake lasts. `front()`: how far the wave is
// along `dir`, in metres.
const SOUPLES = ['Lisière · reed', 'Lisière · sedge'], PRES = 85, CASSE = 3.5
export function couche(racine, front, dir, { x, z } = POIRIER) {
  const faits = new Map(), m = new Matrix4(), r = new Matrix4(), axe = new Vector3(dir.z, 0, -dir.x).normalize()
  let plantes = null
  function lit(o) {
    const list = []
    let loin = -1e9
    for (let i = 0; i < o.count; i++) {
      o.getMatrixAt(i, m)
      const e = m.elements, X = o.position.x + e[12], Z = o.position.z + e[14]
      if (hypot(X - x, Z - z) > PRES) continue
      const s = X * dir.x + Z * dir.z, grain = Math.abs(Math.sin(X * 12.99 + Z * 78.23))
      list.push({ i, m: m.clone(), s, k: 0, a: 1.2 + 0.28 * grain, l: CASSE * (0.6 + 0.8 * grain) }), (loin = Math.max(loin, s))
    }
    return { list, loin, fini: !list.length, version: o.instanceMatrix.version }
  }
  function passe() {
    if (!plantes) {
      plantes = []
      racine.traverse((o) => { if (o.isInstancedMesh && SOUPLES.includes(o.name)) plantes.push(o.parent) })
      if (!plantes.length) return (plantes = null), 0
      plantes = [...new Set(plantes)]
    }
    const f = front()
    let n = 0
    for (const g of plantes) for (const o of g.children) {
      if (!o.isInstancedMesh || !SOUPLES.includes(o.name)) continue
      let c = faits.get(o)
      if (c?.version !== o.instanceMatrix.version) faits.set(o, (c = lit(o)))
      if (c.fini) continue
      let bouge = false
      for (const p of c.list) {
        const u = Math.min(1, Math.max(0, (f - p.s) / p.l)), k = u * u * (3 - 2 * u)
        if (k <= p.k) continue
        // It turns around its foot: the foot stays where it grew.
        p.k = k, (bouge = true), n++
        m.copy(p.m).setPosition(0, 0, 0).premultiply(r.makeRotationAxis(axe, p.a * k)), m.setPosition(p.m.elements[12], p.m.elements[13], p.m.elements[14])
        o.setMatrixAt(p.i, m)
      }
      if (bouge) o.instanceMatrix.needsUpdate = true, (c.version = o.instanceMatrix.version)
      c.fini = f > c.loin + CASSE * 1.5
    }
    return n
  }
  return {
    passe,
    rend() {
      for (const [o, { list, version }] of faits) if (list.length && o.instanceMatrix.version === version) { for (const p of list) o.setMatrixAt(p.i, p.m); o.instanceMatrix.needsUpdate = true }
      faits.clear()
    },
  }
}
export function roseaux(t, front, dir) {
  if (!t.vu || !t.ctx.game?.scene) return
  const c = couche(t.ctx.game.scene, front, dir)
  c.passe()
  t.props.add({ update: c.passe, clear: c.rend })
}

// The trees that stand in the hollow: the wave went through their leaves, and
// the lake is as high as their boughs. What is left is the wood, and one sees
// under it. The trunks stay where they were: people bump into them.
const ARBRES = ['green', 'maple', 'cherry', 'cedar', '_wood', '_pink', '_spruce'], bois = new WeakMap()
function sansFeuilles(g) {
  if (bois.has(g)) return bois.get(g)
  const n = g.attributes.position.count, ix = g.index, tri = [], w = g.attributes.pigment, of = new Map(), nu = new BufferGeometry()
  for (let i = 0; i < (ix ? ix.count : n); i += 3) {
    const f = [0, 1, 2].map((k) => (ix ? ix.getX(i + k) : i + k))
    if (f.some((v) => w.array[v * w.itemSize + 3] === LEAF)) continue
    for (const v of f) { if (!of.has(v)) of.set(v, of.size); tri.push(of.get(v)) }
  }
  for (const [nom, a] of Object.entries(g.attributes)) {
    if (a.isInstancedBufferAttribute || a.count !== n || !a.array) continue
    const b = new a.array.constructor(of.size * a.itemSize)
    for (const [v, k] of of) for (let j = 0; j < a.itemSize; j++) b[k * a.itemSize + j] = a.array[v * a.itemSize + j]
    nu.setAttribute(nom, new BufferAttribute(b, a.itemSize, a.normalized))
  }
  nu.setIndex(tri)
  bois.set(g, nu)
  return nu
}
export function effeuille(racine) {
  const faits = new Map(), m = new Matrix4(), restes = new Map(), groupe = new Group()
  let groupes = null
  function passe() {
    if (!groupes) {
      groupes = new Set()
      racine.traverse((o) => { if (o.isInstancedMesh && ARBRES.includes(o.name) && o.parent?.parent) groupes.add(o.parent.parent) })
      if (!groupes.size) return (groupes = null), 0
      // Beside the trees they come from: the land moves its own origin.
      for (const g of groupes) g.add(groupe)
    }
    for (const g of groupes) for (const c of [...g.children]) if (c !== groupe) for (const o of c.children) {
      if (!o.isInstancedMesh || !ARBRES.includes(o.name) || faits.get(o)?.version === o.instanceMatrix.version) continue
      const garde = [], X = o.position.x + c.position.x, Y = o.position.y + c.position.y, Z = o.position.z + c.position.z
      for (let i = 0; i < o.count; i++) {
        o.getMatrixAt(i, m)
        const e = m.elements, k = NUS.findIndex(({ x, z }) => hypot(X + e[12] - x, Z + e[14] - z) < 0.6)
        if (k < 0 || !(e[0] || e[2])) continue
        garde.push([i, m.clone()]), o.setMatrixAt(i, plat)
        const q = restes.get(k) ?? new Mesh()
        // The near model has all its boughs: once it has been seen, it stays.
        if (!restes.has(k) || (q.name[0] === '_' && o.name[0] !== '_')) {
          q.geometry = sansFeuilles(o.geometry), (q.material = o.material), (q.name = o.name), (q.matrixAutoUpdate = false), q.matrix.copy(m), (q.matrix.elements[12] += X), (q.matrix.elements[13] += Y), (q.matrix.elements[14] += Z), (q.castShadow = o.castShadow), (q.receiveShadow = o.receiveShadow), (q.matrixWorldNeedsUpdate = true)
          restes.set(k, q), groupe.add(q)
        }
      }
      if (garde.length) o.instanceMatrix.needsUpdate = true
      faits.set(o, { garde, version: o.instanceMatrix.version })
    }
    return restes.size
  }
  return {
    passe,
    rend() {
      for (const [o, { garde, version }] of faits) if (garde.length && o.instanceMatrix.version === version) { for (const [i, v] of garde) o.setMatrixAt(i, v); o.instanceMatrix.needsUpdate = true }
      faits.clear(), groupe.removeFromParent()
      for (const q of restes.values()) q.geometry.dispose()
      restes.clear()
    },
  }
}
