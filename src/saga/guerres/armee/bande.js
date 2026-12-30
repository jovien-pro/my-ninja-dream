import { BufferAttribute, CanvasTexture, DoubleSide, Group, Mesh, SRGBColorSpace, ShaderMaterial } from 'three'
import { Batch, CLOTH, V, array, tint } from '../../../geo.js'
import { pinceau } from './ecrit.js'

// Hospital bandages, eleven metres each, held by a lot of hands. One sheet of
// cloth for all of them and one call to draw it: it is a rope between two teams, or
// eight tied end to end, or a ring that ten people hold, or something white left in
// the grass. The names on them are written with the brush of Rinô, one by one.
//   const B = bandes(parent, celMat, 8)
//   B.tend(i, a, b, { creux, tour })   between two points, at the height of hands
//   B.rond(i, { x, y, z, r, a, creux }) a ring, knotted at the angle `a`
//   B.pose_(i, a, b)                   dropped in the grass
//   B.ecris(i, [noms], n)              `n` of them so far, spread along the cloth
//   B.noeud(i, x, y, z, yaw)           the red scarf in the middle; B.noeud(i) hides it
//   B.attache(j, x, y, z, yaw)         where two of them are tied together, white
const { sin, cos, min, max, hypot, PI } = Math
const PANS = 40, LARGE = 0.15, W = 2048, H = 32, LIN = 0xf3eddc
const programs = new WeakMap()
// Anything of cloth with ink on one side can wear it: a `feuille` attribute, a `toile`.
export function program(celMat) {
  if (programs.has(celMat)) return programs.get(celMat)
  const needle = 'vec3 base=clr;', main = 'void main(){'
  if (!celMat.fragmentShader.includes(needle) || !celMat.vertexShader.includes(main)) throw new Error('La peinture des personnages a changé de forme : bande.js est à revoir.')
  const p = {
    vertexShader: 'attribute vec2 feuille;varying vec2 cote;\n' + celMat.vertexShader.replace(main, main + 'cote=feuille;'),
    // The ink is on one side only. On the other one can see it through, backwards.
    fragmentShader: 'varying vec2 cote;uniform sampler2D toile;\n' + celMat.fragmentShader.replace(needle, 'vec4 lu=texture2D(toile,vec2(cote.x,1.-cote.y));vec3 base=clr*mix(vec3(1.),lu.rgb,gl_FrontFacing?1.:.22);'),
  }
  programs.set(celMat, p)
  return p
}
const grain = (n) => { const s = sin(n * 127.1 + 3.7) * 43758.5; return s - Math.floor(s) }

export function bandes(parent, celMat, n) {
  const g = new Group(), page = typeof document !== 'undefined', b = new Batch()
  parent.add(g)
  for (let i = 0; i < n; i++) b.skin(array(PANS + 1, (j) => [V(j, LARGE, i), V(j, 0, i)]), (c, j) => tint(LIN, 0.93 + 0.09 * grain(i * 57 + j)), CLOTH, true, false)
  const drap = b.mesh(g, celMat), P = drap.geometry.attributes.position, N = drap.geometry.attributes.normal, col = (PANS + 1) * 2
  drap.frustumCulled = false
  P.array.fill(-900)
  let toile = null, c = null
  if (page) {
    const uv = new Float32Array(P.count * 2)
    for (let k = 0; k < P.count; k++) {
      const i = Math.floor(k / col), j = (k % col) >> 1
      uv[k * 2] = j / PANS
      uv[k * 2 + 1] = (i + ((k & 1) ? 0.94 : 0.06)) / n
    }
    drap.geometry.setAttribute('feuille', new BufferAttribute(uv, 2))
    const canvas = document.createElement('canvas')
    canvas.width = W
    canvas.height = H * n
    c = canvas.getContext('2d')
    c.fillStyle = '#fff'
    c.fillRect(0, 0, W, H * n)
    toile = new CanvasTexture(canvas)
    toile.colorSpace = SRGBColorSpace
    toile.anisotropy = 8
    drap.material = new ShaderMaterial({ ...program(celMat), uniforms: { ...celMat.uniforms, toile: { value: toile } }, defines: { ...celMat.defines }, side: DoubleSide })
  }
  // The knot: a scarf from the other war, tied around the cloth, two tails.
  const tissu = (rouge, t) => {
  const k = new Batch()
  k.ball(0, 0, 0, 0.075, 0.085, 0.07, (i, j) => tint(rouge, 0.86 + 0.2 * grain(i + j * 3)), CLOTH, 12)
  k.ring(0, 0, 0, 0.09, 0.03, 0.022, tint(rouge, 0.92), CLOTH, 14, 6)
  for (const [s, l] of [[1, 0.42], [-1, 0.34]]) k.skin(array(7, (j) => {
    const m = j / 6, w = 0.03 + 0.045 * m, x = s * (0.03 + 0.1 * sin(m * 1.9)), y = -0.05 - l * m, z = 0.03 * sin(m * 5 + s)
    return [V(x - w, y, z), V(x, y - 0.012 * m, z - 0.012), V(x + w, y + 0.02 * m, z), V(x, y, z + 0.012)]
  }), (i, j) => tint(rouge, 0.88 + 0.1 * grain(i * 5 + j)), CLOTH, true, true)
  const m = k.mesh(g, celMat)
  m.removeFromParent()
  m.geometry.scale(t, t, t)
  return m.geometry
  }
  const formes = { rouge: tissu(0xa5282c, 1), blanc: null }, noeuds = [], attaches = []
  const met_ = (liste, i, geo, x, y, z, yaw = 0) => {
    let o = liste[i]
    if (x === undefined) return void (o && (o.visible = false))
    if (!o) g.add((o = liste[i] = new Mesh(geo(), celMat)))
    o.visible = true
    o.position.set(x, y, z)
    o.rotation.y = yaw
    return o
  }

  let sale = true
  const etat = array(n, () => ({ ecrit: -1 }))
  // Two corners of the cloth at this step: `h` is which way its width goes.
  function met(i, j, x, y, z, hx, hy, hz, nx, ny, nz) {
    const k0 = (i * col + j * 2) * 3, l = LARGE / 2
    P.array.set([x + hx * l, y + hy * l, z + hz * l, x - hx * l, y - hy * l, z - hz * l], k0)
    N.array.set([nx, ny, nz, nx, ny, nz], k0)
    sale = true
  }
  const me = {
    g, n, etat,
    tend(i, a, b_, { creux = 0.08, onde = 0.012, temps = 0 } = {}) {
      const dx = b_.x - a.x, dz = b_.z - a.z, l = hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l
      for (let j = 0; j <= PANS; j++) {
        const m = j / PANS, t = 0.55 * sin(m * 13 + i * 2.1) * sin(m * PI), s = sin(t), q = cos(t), w = onde * sin(temps * 17 + m * 31 + i)
        met(i, j, a.x + dx * m + nx * w, a.y + (b_.y - a.y) * m - creux * 4 * m * (1 - m) + 0.6 * w, a.z + dz * m + nz * w, nx * s, q, nz * s, nx * q * 0.6, 0.8 - s * 0.3, nz * q * 0.6)
      }
    },
    rond(i, { x, y, z, r, a = 0, creux = 0.03, temps = 0, sol = false }) {
      for (let j = 0; j <= PANS; j++) {
        const w = a + (j / PANS) * 2 * PI, s = sin(w), q = cos(w), d = creux * sin(10 * w - a * 10 + 1.57)
        const R = r * (sol ? 1 + 0.05 * sin(3 * w + i) + 0.025 * sin(7 * w + i * 2) : 1)
        sol ? met(i, j, x + R * s, y + 0.03 + 0.012 * sin(9 * w), z + R * q, s, 0.12, q, 0, 1, 0) : met(i, j, x + R * s, y + d + 0.008 * sin(temps * 5 + 6 * w), z + R * q, s * 0.18, 0.98, q * 0.18, s * 0.6, 0.8, q * 0.6)
      }
    },
    // Whoever lets go of it lets go of it like this.
    pose_(i, a, b_, { serpente = 0.5, y = 0 } = {}) {
      const dx = b_.x - a.x, dz = b_.z - a.z, l = hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l
      for (let j = 0; j <= PANS; j++) {
        const m = j / PANS, w = serpente * (0.6 * sin(m * 8 + i * 1.7) + 0.4 * sin(m * 17 + i)) * sin(m * PI) ** 0.5, t = 0.9 * sin(m * 11 + i)
        met(i, j, a.x + dx * m + nx * w, y + 0.035 + 0.03 * Math.abs(sin(m * 19 + i)), a.z + dz * m + nz * w, nx * cos(t), 0.25 * sin(t), nz * cos(t), 0, 1, 0)
      }
    },
    cache(i) { P.array.fill(-900, i * col * 3, (i + 1) * col * 3); sale = true; me.noeud(i) },
    ecris(i, noms, combien = noms.length) {
      const e = etat[i], m = min(noms.length, combien)
      if (e.ecrit === m && e.noms === noms) return
      e.ecrit = m
      e.noms = noms
      if (!c) return
      const y = i * H
      c.fillStyle = '#fff'
      c.fillRect(0, y, W, H)
      for (let q = 0; q < m; q++) pinceau(c, noms[q], ((q + 0.5) / noms.length) * W, y + H * 0.53, min(26, (W / noms.length / max(3, noms[q].length)) * 1.5), '#2a2530', i * 11 + q, 'center')
      toile.needsUpdate = true
    },
    noeud: (i, ...a) => met_(noeuds, i, () => formes.rouge, ...a),
    attache: (i, ...a) => met_(attaches, i, () => (formes.blanc ??= tissu(LIN, 0.72)), ...a),
    update() {
      if (!sale) return
      sale = false
      P.needsUpdate = N.needsUpdate = true
    },
    clear() {
      g.removeFromParent()
      drap.geometry.dispose()
      formes.rouge.dispose()
      formes.blanc?.dispose()
      if (toile) toile.dispose(), drap.material.dispose()
    },
  }
  return me
}
// White lines on the grass: [x, z, yaw, length], in metres of the parent.
export function craie(parent, celMat, traits, sol = () => 0) {
  const b = new Batch()
  for (const [x, z, yaw, l] of traits) for (let i = 0; i < 9; i++) {
    const m = (i / 8 - 0.5) * l, w = 0.05 + 0.03 * grain(i * 3 + x), s = sin(yaw), q = cos(yaw), px = x + s * m + 0.03 * (grain(i + z) - 0.5), pz = z + q * m, y = sol(px, pz) + 0.02, h = (l / 9) * (0.36 + 0.2 * grain(i * 7 + z))
    b.skin([[V(px - s * h - q * w, y, pz - q * h + s * w), V(px - s * h + q * w, y, pz - q * h - s * w)], [V(px + s * h - q * w, y, pz + q * h + s * w), V(px + s * h + q * w, y, pz + q * h - s * w)]].reverse(), tint(0xf4f1e4, 0.9 + 0.1 * grain(i)), CLOTH, true, false)
  }
  const m = b.mesh(parent, celMat)
  return { m, clear() { m.removeFromParent(), m.geometry.dispose() } }
}
