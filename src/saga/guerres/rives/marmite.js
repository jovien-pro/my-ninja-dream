import { DynamicDrawUsage, Euler, Group, InstancedMesh, Matrix4, Quaternion, Vector3 } from 'three'
import { Batch, CLOTH, GOLD, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'
import { latte } from '../armee/flotte.js'
import { EAU } from './lieu.js'

// The pot of the first scene, the same one, but hollow: tonight it has to be
// emptied. Cast iron, two ears, two hundred portions of beans.
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const iron = 0x3c4248, R = 0.3
export const ANSES = [-0.352, 0.352], HAUT = 0.387
function finish(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  return g
}
const grain = (b, i) => b.ball(0, 0, 0, 0.017, 0.011, 0.0115, tint(0x8c2c22, 0.8 + 0.5 * wave(i * 3)), CLOTH, 7)

// Its feet are at y = 0. `plein` 1 to 0 lowers what is inside.
export function chaudron(parent, celMat) {
  const b = new Batch()
  // Outside, over the lip, and back down to the bottom: the inside is black.
  b.lathe(0, 0, 0, [
    [0.02, 0.02], [0.02, 0.16], [0.035, 0.21], [0.1, 0.276], [0.17, 0.2945], [0.176, 0.3], [0.19, 0.301], [0.196, 0.2985], [0.3, 0.288], [0.35, 0.262], [0.365, 0.285], [0.385, 0.288], [0.387, 0.268], [0.35, 0.248],
    [0.3, 0.272], [0.2, 0.284], [0.1, 0.26], [0.045, 0.2], [0.036, 0.15], [0.036, 0.001],
  ], (i, j) => (j > 13 ? tint(0x1c1a1b, 0.8 + 0.4 * wave(i * 3 + j)) : tint(iron, 0.84 + 0.1 * wave(i * 1.7 + j) + (j < 3 ? 0.16 * wave(i * 5) : 0) + (j === 5 || j === 6 ? 0.2 : 0))), METAL, 40)
  // The seam of the mould, where the two halves met, and the plates of the ears.
  for (const s of [-1, 1]) {
    b.skin(array(8, (j) => { const y = 0.04 + 0.036 * j, r = [0.214, 0.262, 0.284, 0.297, 0.3015, 0.2985, 0.293, 0.287][j]; return [-0.004, 0, 0.004].map((x, k) => V(x, y, s * (r + (k === 1 ? 0.0052 : 0.0005)))) }).reverse(), tint(iron, 1.12), METAL, true, false)
    b.pipe(array(15, (i) => { const a = (i / 14) * Math.PI; return V(s * (0.284 + 0.085 * sin(a)), 0.3 + 0.022 * sin(a), 0.082 * cos(a)) }), 0.0145, tint(iron, 1.15), METAL, 9)
    for (const z of [-0.082, 0.082]) {
      b.ball(s * 0.287, 0.3, z, 0.014, 0.03, 0.026, tint(iron, 1.04), METAL, 10)
      for (const y of [-0.014, 0.014]) b.ball(s * 0.3, 0.3 + y, z, 0.0052, 0.0052, 0.0052, tint(iron, 1.4), METAL, 6)
    }
    // Rag wound round each ear, once burnt, once washed.
    b.pipe(array(49, (i) => { const u = i / 48, a = (0.3 + 0.4 * u) * Math.PI, w = u * TAU * 7; return V(s * (0.284 + (0.085 + 0.0165 * sin(w)) * sin(a)), 0.3 + 0.022 * sin(a) + 0.0165 * cos(w), (0.082 + 0.0165 * sin(w)) * cos(a)) }), 0.0062, s < 0 ? 0xbfae8a : 0xa8967a, CLOTH, 5)
  }
  for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3 + 0.5; b.place(0.19 * sin(a), 0.02, 0.19 * cos(a), [0.2 * cos(a), 0, -0.2 * sin(a)], () => b.lathe(0, 0, 0, [[-0.075, 0.016], [-0.06, 0.024], [0.03, 0.034]], iron, METAL, 9)) }
  b.skin(array(5, (j) => array(13, (i) => { const a = -0.9 + (1.8 * i) / 12, y = 0.06 + 0.05 * j + 0.03 * wave(i * 3) * j * 0.4, r = [0.243, 0.276, 0.291, 0.3035, 0.2995][j] + 0.0022; return V(r * sin(a), y, r * cos(a)) })).reverse(), 0x17181b, CLOTH, true, false)
  // Three dribbles that nobody ever scrubbed.
  for (const [a, l] of [[1.9, 0.1], [2.25, 0.06], [4.4, 0.13]]) b.skin(array(6, (j) => { const u = j / 5, y = 0.35 - l * u, r = 0.2655 + 0.034 * Math.min(1, u * 2.2) ** 0.7, w = 0.011 * (1 - 0.6 * u); return [-w, 0, w].map((x, k) => V(r * sin(a) + x * cos(a) + 0.003 * k * (2 - k) * sin(a), y, r * cos(a) - x * sin(a) + 0.003 * k * (2 - k) * cos(a))) }).reverse(), 0x6a2a20, CLOTH, true, false)
  const g = finish(b, celMat, parent)
  const h = new Batch()
  h.lathe(0, 0, 0, [[-0.012, 0.25], [0, 0.254], [0.006, 0.18], [0.014, 0.08], [0.016, 0.001]], 0x5a1f1a, CLOTH, 26)
  for (let i = 0; i < 90; i++) { const a = i * 2.39996, r = 0.024 * Math.sqrt(i) * 1.02; h.place(r * sin(a), 0.017 - 0.18 * r * r, r * cos(a), [0.4 * wave(i), i * 1.7, 0.3], () => grain(h, i)) }
  g.haricots = finish(h, celMat, g)
  g.plein = (k) => { g.haricots.visible = k > 0.02; g.haricots.position.y = 0.06 + 0.26 * k; g.haricots.scale.setScalar(0.72 + 0.28 * Math.min(1, k * 1.4)) }
  g.plein(1)
  const lid = new Batch()
  lid.lathe(0, 0, 0, [[0, 0.001], [0, 0.284], [0.012, 0.292], [0.022, 0.285], [0.03, 0.2], [0.034, 0.001]], (i, j) => tint(0x8a5c34, 0.82 + 0.1 * wave(Math.floor(i / 3))), WOOD, 36)
  for (const z of [-0.12, 0.12]) lid.box(0, 0.042, z, 0.46, 0.022, 0.05, 0x6d4527, 0.006, WOOD)
  lid.box(0, 0.078, 0, 0.045, 0.052, 0.3, 0x5d3a21, 0.012, WOOD)
  g.couvercle = finish(lid, celMat, g)
  g.couvercle.position.y = 0.386
  const l = new Batch()
  l.lathe(0, 0, 0, [[-0.05, 0.001], [-0.045, 0.034], [-0.02, 0.054], [0, 0.058], [-0.018, 0.05], [-0.038, 0.028], [-0.043, 0.001]], 0x8f969a, METAL, 16)
  l.pipe([V(0, 0, 0.056), V(0, 0.14, 0.09), V(0, 0.36, 0.16), V(0, 0.42, 0.19), V(0, 0.43, 0.225)], 0.0085, 0x8f969a, METAL, 7)
  g.louche = finish(l, celMat, g)
  g.louche.position.set(0.12, 0.4, 0.06)
  g.louche.visible = false
  return g
}

// A bowl of beans, for whoever puts his spear down.
export function bol(parent, celMat, { plein = true } = {}) {
  const b = new Batch()
  b.lathe(0, 0, 0, [[0, 0.001], [0, 0.032], [0.012, 0.034], [0.016, 0.044], [0.045, 0.069], [0.066, 0.074], [0.068, 0.07], [0.046, 0.063], [0.022, 0.03], [0.02, 0.001]], (i, j) => tint(j < 6 ? 0x8c3a2a : 0x3a2a24, 0.9 + 0.12 * wave(i)), WOOD, 20)
  if (plein) for (let i = 0; i < 26; i++) { const a = i * 2.39996, r = 0.0118 * Math.sqrt(i); b.place(r * sin(a), 0.056 - 1.4 * r * r, r * cos(a), [0.5 * wave(i), i * 1.7, 0.3], () => grain(b, i)) }
  return finish(b, celMat, parent)
}

// Two doors and a counter, nailed together by people in a hurry, with somebody's
// letterbox still on it. Its face looks at -Z, its foot is at y = 0.
export function mantelet(parent, celMat) {
  const b = new Batch(), cedar = 0x8f6238, gris = 0x6d6a62
  const planche = (x, w, y0, y1, c, z = 0) => b.box(x, (y0 + y1) / 2, z, w, y1 - y0, 0.045, c, 0.006, WOOD)
  for (let i = 0; i < 9; i++) planche(-1.24 + 0.206 * i, 0.198, 0.04 + 0.02 * wave(i), 1.62 - 0.05 * wave(i * 3), tint(i < 5 ? cedar : gris, 0.78 + 0.3 * wave(i * 2)))
  for (let i = 0; i < 3; i++) planche(0.68 + 0.232 * i, 0.224, 0.1, 1.38 + 0.03 * wave(i), tint(0xa87a48, 0.8 + 0.26 * wave(i + 4)))
  // Rails behind, one of them across, because that is how one does it at night.
  for (const y of [0.34, 1.12]) b.box(0, y, 0.05, 2.66, 0.12, 0.05, tint(cedar, 0.62), 0.008, WOOD)
  b.place(0, 0.75, 0.085, [0, 0, 0.27], () => b.box(0, 0, 0, 2.62, 0.1, 0.045, tint(gris, 0.8), 0.008, WOOD))
  for (const x of [-1.0, -0.33, 0.33, 1.0]) b.pipe(array(9, (i) => { const a = (i / 8) * Math.PI; return V(x + 0.11 * cos(a), 0.99, 0.075 + 0.085 * sin(a)) }), 0.017, 0x5d3a21, WOOD, 7)
  // The first door kept its frame, its ring and its slot.
  for (const x of [-1.32, -0.32]) b.box(x, 0.83, -0.036, 0.07, 1.56, 0.03, tint(cedar, 0.6), 0.006, WOOD)
  for (const y of [0.12, 0.86, 1.56]) b.box(-0.82, y, -0.036, 0.94, 0.08, 0.03, tint(cedar, 0.6), 0.006, WOOD)
  b.place(-0.44, 0.98, -0.062, [Math.PI / 2, 0, 0], () => b.ring(0, 0, 0, 0.045, 0.045, 0.007, 0xb58a42, GOLD, 20, 6))
  b.box(-0.82, 1.1, -0.058, 0.24, 0.055, 0.016, 0xb58a42, 0.004, GOLD)
  b.box(-0.82, 1.1, -0.0665, 0.18, 0.018, 0.004, 0x1a1512, 0, CLOTH)
  // Nails, not all of them straight, and what was already stuck in the wood.
  for (let i = 0; i < 26; i++) b.place(-1.22 + 0.1 * i, (i % 2 ? 0.34 : 1.12) + 0.05 * (wave(i) - 0.5), -0.0225, [Math.PI / 2, 0, 0.4 * (wave(i * 7) - 0.5)], () => b.lathe(0, 0, 0, [[-0.002, 0.011], [-0.008, 0.009], [-0.011, 0.001]], 0x3f454b, METAL, 7))
  for (const [x, y, u] of [[0.78, 1.0, 0.2], [0.14, 1.32, -0.15], [-0.6, 0.5, 0.1]]) b.place(x, y, -0.02, [0.12 + u, u, 0], () => { b.pipe([V(0, 0, 0.02), V(0, 0, -0.5)], 0.006, 0xb79a55, WOOD, 6); for (let k = 0; k < 3; k++) { const a = (k * TAU) / 3; b.skin([[V(0.006 * sin(a), 0.006 * cos(a), -0.48), V(0.036 * sin(a), 0.036 * cos(a), -0.52)], [V(0.006 * sin(a), 0.006 * cos(a), -0.36), V(0.03 * sin(a), 0.03 * cos(a), -0.39)]], 0xe8dcc4, CLOTH, true, false) } })
  for (const s of [-1, 1]) latte(b, array(7, (i) => { const u = i / 6, x = s * 1.16, z = 0.07 + 0.5 * u, y = 1.05 - 1.0 * u; return [V(x - 0.03, y, z), V(x + 0.03, y, z), V(x + 0.03, y + 0.045, z + 0.02), V(x - 0.03, y + 0.045, z + 0.02)] }), tint(cedar, 0.55))
  return finish(b, celMat, parent)
}

// Beans in the air, then on the water. They fly like anything, they bounce on a
// hat, they float, and the river takes them to whoever wants them.
export function haricots(t, M, { n = 190, sol = () => EAU } = {}) {
  const { ctx } = t, vu = t.vu, celMat = ctx.game?.celMat, all = [], m = new Matrix4(), q = new Quaternion(), e = new Euler(), at = new Vector3(), s = new Vector3()
  let mesh = null, suivant = 0, tic = 0
  if (vu) {
    const b = new Batch()
    b.ball(0, 0, 0, 0.0265, 0.0165, 0.0175, 0x9a3226, CLOTH, 8, (p) => { p.y += 0.34 * p.x * p.x * 14; return p })
    b.ball(0, 0.0165, 0, 0.0075, 0.0035, 0.0038, 0xe8d8b4, CLOTH, 5)
    const forme = b.mesh(new Group(), celMat)
    mesh = new InstancedMesh(forme.geometry, celMat, n)
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = 3
    mesh.instanceMatrix.setUsage(DynamicDrawUsage)
    mesh.count = 0
    ctx.root.add(mesh)
  }
  const H = {
    all,
    // vx, vz: where the pot was going. `haut`: how high they jump, in metres.
    lance(x, y, z, { vx = 0, vz = 0, haut = 2, large = 1.5, n: k = 40, retard = 0 } = {}) {
      const h = t.hasard
      for (let i = 0; i < k; i++) {
        const a = h() * TAU, r = large * Math.sqrt(h())
        all[suivant] = { x: x + 0.12 * cos(a), y, z: z + 0.12 * sin(a), vx: vx * (0.5 + 0.7 * h()) + r * cos(a), vz: vz * (0.5 + 0.7 * h()) + r * sin(a), vy: Math.sqrt(2 * 6.4 * haut * (0.35 + 0.75 * h())), t: -retard * h(), a: h() * 6, b: h() * 6, w: 6 + 9 * h(), flotte: false, on: true, k: 0.85 + 0.35 * h(), ph: h() * 6 }
        suivant = (suivant + 1) % n
      }
    },
    // The nearest floating one, for a duck.
    proche(x, z, r = 9) { let best = null; for (const o of all) if (o?.on && o.flotte) { const d = Math.hypot(o.x - x, o.z - z); if (d < r) r = d, best = o } return best },
    mange(o) { if (o) o.on = false },
    get flottants() { return all.reduce((a, o) => a + (o?.on && o.flotte ? 1 : 0), 0) },
    update(dt, time) {
      tic -= dt
      const p = ctx.root?.position
      let c = 0
      for (let i = 0; i < all.length; i++) {
        const o = all[i]
        if (o?.on && (o.t += dt) > 0) {
          if (!o.flotte) {
            // Lighter than real ones: they have to be seen falling.
            o.vy -= 6.4 * dt
            o.x += o.vx * dt, o.y += o.vy * dt, o.z += o.vz * dt
            o.a += o.w * dt, o.b += o.w * 0.7 * dt
            if (o.vy < 0 && !o.rebond && o.y < 2.4 && o.y > 0.4) for (const f of t.b.tous) if (Math.abs(f.p.x - o.x) < 0.17 && Math.abs(f.p.z - o.z) < 0.17 && o.y < f.p.y + 1.72 * (f.scale ?? 1) && o.y > f.p.y + 1.4) {
              o.rebond = true, o.vy = 1.1 + 0.8 * o.k, o.vx = 1.4 * (o.x - f.p.x) * 6, o.vz = 1.4 * (o.z - f.p.z) * 6
              if (tic < 0) tic = 0.09, t.son.toc?.(5)
              break
            }
            const y = sol(o.x, o.z)
            if (o.y <= y && o.vy < 0) {
              o.flotte = true, o.y = y
              if (tic < 0) tic = 0.05, M?.rond(o.x, o.z, 0.45), t.son.ploc?.(4)
            }
          } else {
            const l = Math.exp(-dt * 1.6)
            o.vx = o.vx * l * 0.9 - 0.11 * (1 - l), o.vz *= l
            o.x += (o.vx - 0.05) * dt, o.z += o.vz * dt
          }
        }
        if (!mesh) continue
        const on = o?.on && o.t > 0, u = on ? o.k : 0
        if (on && o.flotte) at.set(o.x, o.y + 0.006 + 0.008 * sin(time * 2.3 + o.ph), o.z), e.set(0.1 * sin(time + o.ph), o.b + 0.1 * time, 0.12 * cos(time * 1.3 + o.ph))
        else if (on) at.set(o.x, o.y, o.z), e.set(o.a, o.b, 0)
        mesh.setMatrixAt(i, m.compose(p ? at.add(p) : at, q.setFromEuler(e), s.setScalar(u)))
        c = i + 1
      }
      if (mesh) mesh.count = c, (mesh.visible = c > 0), (mesh.instanceMatrix.needsUpdate = true)
    },
    clear() { mesh?.removeFromParent(), mesh?.geometry.dispose(), mesh?.dispose?.() },
  }
  return H
}
