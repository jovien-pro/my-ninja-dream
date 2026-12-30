import { Group, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial } from 'three'
import { Batch, METAL, SOIL, STONE, TAU, V, array, clamp, cos, mix, sin, tint } from '../../../geo.js'
import { sample } from '../../../relief.js'
import { barque } from '../armee/flotte.js'
import { marques } from '../armee/marques.js'
import { roseaux } from './clairiere.js'
import { ARETE, cote, courant, crete, estPlat, hauteur, seuilsVus } from './terre.js'

// The water of the valley: what it covers, where it goes, what it leaves, and
// what it takes from whoever runs on it.
const { max, min, hypot, exp } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const pale = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
const suite = (table) => (s) => {
  if (s <= table[0][0]) return table[0][1]
  for (let i = 1; i < table.length; i++) if (s <= table[i][0]) { const [a, u] = table[i - 1], [b, v] = table[i]; return mix(u, v, pale(0, 1, (s - a) / (b - a)) * 0.35 + 0.65 * ((s - a) / (b - a))) }
  return table.at(-1)[1]
}

// ---- The four times of the water (§ 3)
// 2, `marches`: one sill of the old street every six seconds and a half.
export const PAS_SEUIL = 6.5
export const marches = (t) => suite([[0, seuilsVus(t)[0] - 0.42], ...seuilsVus(t).map((y, i) => [PAS_SEUIL * (i + 1), y + 0.02])])
// 3, `vague`: a front that runs at nine metres a second, a crest, and behind it
// only a thin sheet that climbs the bank and comes back down.
export const VAGUE = { x: 0.6, z: 0.8, v: 9, crete: 1.4, large: 7, au: 445.2 }
// 4, `retour`: seconds since the crest has passed.
export const retour = suite([[0, -7.6], [25, -5.5], [45, -2], [100, 0], [165, 0.5]])
export const lame = (s) => 0.9 * (1 - pale(0, 25, s))

// The trial by Node has a flat ground: the water is laid there with its depth,
// so that people wade, swim and stand exactly where they do on the real one.
const poser = (t, e) => {
  if (t.vu || !estPlat(t)) return e
  const vrai = e.niveau, H = hauteur(t)
  e.niveau = (x, z) => {
    const m = e.mince
    e.mince = 0
    const y = vrai(x, z) - H - cote(t, x, z)
    e.mince = m
    return H + (m > 0 && e.reste(x, z) < 0 ? max(y, m - 0.04) : y)
  }
  return e
}
// The violet of that evening, for the water that does not look at the sun.
const SOIR = [0.45, 0.41, 0.56, 0.85]
// « La rue »: fine meshes over the old street. It stops along the ridge, and only
// spills over it where the ridge is lower than the water.
export function laRue(t, { s = 0 } = {}) {
  const d = hypot(1, ARETE.pente), dir = { x: -ARETE.pente / d, z: 1 / d }, H = hauteur(t), y = marches(t), sur = (x) => x * dir.x + crete(x) * dir.z, etat = { niveau: -3 }
  const e = poser(t, t.eau({ x0: 40, x1: 112, z0: 466, z1: 520, pas: 0.95, dir, bas: H - 9, haut: H + y(s), front: sur(62) + 2.4, large: 2.6, houle: 0.35, vif: 0.8, trouble: 1, ciel: SOIR, dentelle: 1, courant: (x, z) => courant(x, z, etat) }))
  e.etat = etat
  // Seconds → level. Gives back how many sills are under.
  e.a = (sec) => {
    const l = y(sec)
    e.haut = H + l
    e.etat.niveau = l
    return min(11, Math.floor(max(0, sec) / PAS_SEUIL))
  }
  e.a(s)
  return e
}
// « La vallée »: everything, from the northern road to the far fields.
//   rue   the old street, already full to its eleventh sill when the wave arrives:
//         true, or the water that `laRue` gave
//   trouble   1: all mud. The longer the night, the more of it has settled
export function laVallee(t, { niveau = null, s = null, front = null, rue = null, trouble = 1 } = {}) {
  const H = hauteur(t), etat = { niveau: -8, poussee: 0, lame: 0 }
  if (rue === true) rue = laRue(t, { s: 11 * PAS_SEUIL })
  const e = poser(t, t.eau({ x0: -70, x1: 150, z0: 456, z1: 760, pas: 2, dir: { x: VAGUE.x, z: VAGUE.z }, bas: H - 12, haut: H - 8, front: 4000, large: VAGUE.large, houle: 0.8, vif: 1.6, trouble, ciel: SOIR, dentelle: 1, mince: 0, courant: (x, z) => courant(x, z, etat) }))
  e.etat = etat
  // Two waters for a few seconds: the big one is drawn over the small one.
  if (rue?.mesh) rue.mesh.renderOrder = 16.5
  e.rue = rue
  const pose = (l) => { e.haut = H + l, (e.etat.niveau = l) }
  // The wave, seconds before (−) or after the crest is on the tree.
  e.vague = (sec) => {
    e.front = VAGUE.au + VAGUE.large * 0.8 + VAGUE.v * sec
    e.crete = VAGUE.crete * (1 - pale(9, 16, sec))
    // Under the crest the water is as high as the talus is not.
    pose(sec < 0 ? -1 : mix(-1, retour(sec), pale(0, 9, sec)))
    e.mince = e.etat.lame = lame(max(0, sec))
    if (e.rue && sec > 5) e.rue.retire(), (e.rue = null)
  }
  e.retour = (sec) => { e.front = 4000, (e.crete = 0), pose(retour(sec)), (e.mince = e.etat.lame = lame(sec)) }
  e.tient = (l) => { e.front = 4000, (e.crete = 0), pose(l), (e.mince = e.etat.lame = 0) }
  // `poussee`: the two seconds when the river leans on the chain.
  e.pousse = (k) => (e.etat.poussee = k)
  if (niveau !== null) e.tient(niveau)
  else if (s !== null) e.retour(s)
  else e.vague(front ?? -12)
  roseaux(t, () => e.front, VAGUE)
  return e
}

// ---- The mud
// What the river left before the flood: a brown skin four centimetres above its
// bed, puddles that keep the sky, and two boats sitting in it.
export function vase(t) {
  if (!t.vu) return { clear() {}, retire() {} }
  const X0 = -52, X1 = 120, Z0 = 448, Z1 = 510, P = 2, nx = (X1 - X0) / P, nz = (Z1 - Z0) / P, b = new Batch(), g = new Group()
  const mouille = (x, z) => { const s = sample(x, z); return max(s.water ?? 0, 0) }
  const at = array(nz + 1, (j) => array(nx + 1, (i) => { const x = X0 + i * P + (i && i < nx ? 0.9 * (wave(i * 3 + j * 7) - 0.5) : 0), z = Z0 + j * P + (j && j < nz ? 0.9 * (wave(i * 5 + j * 3) - 0.5) : 0); return { x, z, y: t.sol(x, z), w: mouille(x, z), plus: 0 } }))
  // The mud goes one step up the bank: no thread of the old river along the grass.
  const pres = (i, j) => { let w = 0; for (let v = max(0, j - 1); v <= min(nz, j + 1); v++) for (let u = max(0, i - 1); u <= min(nx, i + 1); u++) w = max(w, at[v][u].w); return w }
  for (const [j, row] of at.entries()) for (const [i, p] of row.entries()) p.l = pres(i, j)
  // Between two vertices the ground may be higher than the line that joins them.
  const pont = (a, c) => { const k = t.sol((a.x + c.x) / 2, (a.z + c.z) / 2) - (a.y + c.y) / 2; if (k > 0) a.plus = max(a.plus, k * 1.1), c.plus = max(c.plus, k * 1.1) }
  for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { if (i < nx) pont(at[j][i], at[j][i + 1]); if (j < nz) pont(at[j][i], at[j + 1][i]); if (i < nx && j < nz) pont(at[j][i], at[j + 1][i + 1]) }
  const pt = at.map((row, j) => row.map((p, i) => { const bord = i === 0 || j === 0 || i === nx || j === nz, k = bord ? 0 : pale(0.25, 0.6, p.l); return V(p.x, p.y + mix(-0.35, 0.04 + p.plus + 0.035 * (wave(i * 11 + j * 17) - 0.5), k), p.z) }))
  const teinte = (i, j) => tint(0x4d3d2e, 0.9 + 0.09 * wave(i * 2.3 + j * 5.1) + 0.12 * sin(i * 0.31 + j * 0.23) * sin(j * 0.4 - i * 0.12))
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) {
    const q = [at[j][i], at[j][i + 1], at[j + 1][i + 1], at[j + 1][i]]
    if (max(...q.map((p) => p.l)) < 0.25) continue
    const c = teinte(i, j)
    b.tri(pt[j][i], pt[j + 1][i], pt[j + 1][i + 1], c, SOIL)
    b.tri(pt[j][i], pt[j + 1][i + 1], pt[j][i + 1], tint(c, 1.02), SOIL)
  }
  for (let k = 0; k < 70; k++) {
    const x = mix(X0 + 6, X1 - 6, wave(k * 7.7)), z = mix(Z0 + 3, Z1 - 3, wave(k * 3.1 + 5))
    if (mouille(x, z) < 0.75) continue
    const r = 0.5 + 1.5 * wave(k * 2.9) ** 2, n = 14, a0 = k * 1.9, bord = array(n, (i) => { const a = (i * TAU) / n, q = r * (1 + 0.22 * sin(a * 2 + k) + 0.12 * sin(a * 5 - k)); return [x + q * cos(a + a0) * 1.5, z + q * sin(a + a0) * 0.7] })
    // Flat, as high as the highest ground under it, and a wet lip around.
    const y = max(...bord.map(([u, v]) => t.sol(u, v)), t.sol(x, z)) + 0.075
    if (y - min(...bord.map(([u, v]) => t.sol(u, v))) > 0.3) continue
    for (let i = 0; i < n; i++) {
      const [u, v] = bord[i], [w, q] = bord[(i + 1) % n], large = (p, c, s) => c + (p - c) * s
      b.tri(V(x, y, z), V(w, y, q), V(u, y, v), tint(0x5b6a74, 0.9 + 0.12 * wave(i + k)), METAL)
      b.face(V(u, y, v), V(w, y, q), V(large(w, x, 1.16), t.sol(large(w, x, 1.16), large(q, z, 1.16)) + 0.02, large(q, z, 1.16)), V(large(u, x, 1.16), t.sol(large(u, x, 1.16), large(v, z, 1.16)) + 0.02, large(v, z, 1.16)), 0x3c2f24, SOIL)
    }
  }
  // Stones of the bed, and the stakes where boats used to be tied.
  for (let k = 0; k < 30; k++) { const x = mix(X0 + 5, X1 - 5, wave(k * 5.3 + 2)), z = mix(Z0 + 3, Z1 - 3, wave(k * 9.1)), r = 0.14 + 0.3 * wave(k * 4) ** 2; if (mouille(x, z) > 0.6) b.ball(x, t.sol(x, z) + r * 0.25, z, r * 1.3, r * 0.6, r, tint(0x6e685c, 0.8 + 0.3 * wave(k)), STONE, 7) }
  b.mesh(g, t.ctx.game.celMat)
  t.ctx.root.add(g)
  for (const [x, z, yaw, roll, seed] of [[71, 490, 0.7, 0.24, 3], [88, 484, 2.3, -0.3, 8]]) { const n = barque(g, t.ctx.game.celMat, { seed, teinte: 0x49606a }); n.position.set(x, t.sol(x, z) + 0.02, z), n.rotation.set(0.05, yaw, roll, 'YXZ') }
  const p = { clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }
  t.props.add(p)
  return { g, clear: p.clear, retire: () => (t.props.delete(p), p.clear()) }
}

// ---- What floats
// Anything that has x and z goes where the water goes. `poids` 0…1: how deep it
// sits, and how little it cares. `o.libre` 0…1 may change: a door can wait for
// somebody. Gives back { x, y, z, yaw, roulis, tangage }.
export function flotte(t, o, { poids = 0.3, tour = 0.15, libre = 1 } = {}) {
  const f = Object.assign(o, { vx: o.vx ?? 0, vz: o.vz ?? 0, yaw: o.yaw ?? 0, phase: o.phase ?? wave((o.x ?? 0) + (o.z ?? 0) * 3) * TAU, y: o.y ?? 0, roulis: 0, tangage: 0, a: 0 })
  f.va = (dt) => {
    const e = t.b.eau
    f.a += dt
    if (!e) return f
    const c = e.courant?.(f.x, f.z) ?? { x: 0, z: 0 }, k = 1 - exp(-dt * mix(1.6, 0.5, poids)), eau = e.surface(f.x, f.z), sol = t.sol(f.x, f.z), part = f.libre ?? libre
    if (eau > sol + 0.08) f.vx += (c.x * part - f.vx) * k, f.vz += (c.z * part - f.vz) * k
    else f.vx *= exp(-dt * 6), f.vz *= exp(-dt * 6)
    f.x += f.vx * dt
    f.z += f.vz * dt
    f.yaw += dt * tour * (0.6 + sin(f.a * 0.5 + f.phase))
    f.y = max(eau, sol) - 0.05 * poids
    f.roulis = 0.09 * (1 - poids * 0.6) * sin(f.a * 1.9 + f.phase)
    f.tangage = 0.07 * (1 - poids * 0.6) * sin(f.a * 1.5 + f.phase * 2)
    return f
  }
  return f
}

// ---- Signs on the water
// `t.marque` paints the ground, even under three metres of river. These ones
// float: same options, minus the height.
// `fixe`: signs on the grass, that stay above the mud and only follow the ground
// when they are moved. The others lie on the water and rise with every ripple.
export function signes(t, { fixe = false, haut = 0 } = {}) {
  if (!t.vu || typeof document === 'undefined') return { pose: () => ({ value: 0, force: 1, move() {}, colour() {}, clear() {} }), clear() {} }
  const { root, game } = t.ctx, o = V(0, 0, 0), m = marques({ parent: root, light: { u: game.celMat.uniforms }, floor: (x, z) => (fixe ? max(t.sol(x, z), t.b.eau?.surface(x, z) ?? -1e3) : t.b.eau?.surface(x, z) ?? t.sol(x, z)) + haut }), tous = []
  const p = { update(dt) { for (const s of tous) { if (!fixe) s.dirty = true; s.mesh.visible = s.force > 0.01 } m.update(dt, o.copy(root.position).negate()) }, clear: () => m.clear() }
  t.props.add(p)
  return { pose(at) { const s = m.pose({ y: 0, ...at }), fin = s.clear; s.clear = () => (tous.splice(tous.indexOf(s), 1), fin()); tous.push(s); return s }, clear: () => (t.props.delete(p), p.clear()) }
}

// ---- The breath of the hero
// Six seconds on the water, one to get them back wherever a foot finds
// something: the ridge, a door, a shoulder. At nought one sinks to the chest,
// goes at a walk and drifts, and nothing worse. `appui(h)` says when a door or a
// shoulder is under the feet. The phase must return `hold` when update does.
export const SOUFFLE = 6, REPREND = 1, PIED = 1.5
export function souffle(t, { appui = () => false } = {}) {
  const page = t.vu && typeof document !== 'undefined', me = { v: 1, sous: false, sur: 'terre', actif: true, k: 0, chutes: 0 }
  let anneau = null, dernier = 0
  if (page) {
    const L = t.ctx.game.light.u
    anneau = new Mesh(new PlaneGeometry(2, 2, 8, 8), new ShaderMaterial({
      vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0006*gl_Position.w;}',
      // It tightens around the feet, and beats when there is a second left.
      fragmentShader: `varying vec2 q;uniform sampler2D rock;uniform float v,now,night,force;
void main(){
  float n=texture2D(rock,q*.4+now*.03).r,r=length(q),R=mix(.34,.88,v),w=mix(.085,.05,v)*(1.+.5*(n-.5));
  float bat=v<.34?.72+.28*sin(now*mix(26.,13.,v*3.)):1.;
  float a=smoothstep(w,w*.3,abs(r-R+.03*(n-.5)))*bat+.2*smoothstep(R,R*.2,r)*(1.-v);
  a=max(a,.28*smoothstep(.025,.0,abs(r-.9)));
  vec3 c=mix(vec3(1.,.42,.2),vec3(.86,.97,1.),smoothstep(.12,.6,v));
  a*=force;if(a<.01)discard;
  gl_FragColor=vec4(c*mix(1.,.72,night),min(.92,a));
}`, transparent: true, depthWrite: false, blending: NormalBlending,
      uniforms: { rock: L.rock, night: L.night, v: { value: 1 }, now: { value: 0 }, force: { value: 0 } },
    }))
    anneau.frustumCulled = false
    anneau.layers.set(2)
    anneau.renderOrder = 19
    t.ctx.root.add(anneau)
  }
  // Where the feet are: 'terre', 'pied', 'appui' or 'eau'.
  const sous = () => {
    const e = t.b.eau, h = t.hero()
    if (!e) return 'terre'
    if (appui(h)) return 'appui'
    const p = e.surface(h.x, h.z) + (e.trou ? e.trou.de : 0) - t.sol(h.x, h.z)
    return p < 0.22 ? 'terre' : p < PIED ? 'pied' : 'eau'
  }
  const pousse = (dx, dz) => { const g = t.ctx.game, h = t.hero(); if (g?.sim?.p) g.sim.p.x += dx, g.sim.p.z += dz; else t.ctx.place?.(h.x + dx, h.z + dz, h.yaw) }
  me.update = (dt, time, input) => {
    const e = t.b.eau, h = t.hero()
    me.sur = sous()
    if (!me.actif || !e) me.v = 1, me.sous = false
    else if (me.sur === 'eau') me.v = max(0, me.v - dt / SOUFFLE)
    else me.v = min(1, me.v + dt / REPREND)
    if (e && me.actif) {
      if (me.v <= 0 && !me.sous) me.sous = true, me.chutes++, t.son.ploc?.(2)
      // A foot on the ridge is not enough: one stands up once there is air again.
      if (me.sous && me.v > 0.35) me.sous = false
    }
    me.k += ((me.sous ? 1 : 0) - me.k) * (1 - exp(-dt * (me.sous ? 7 : 5)))
    if (e) e.trou = me.k > 0.02 ? { x: h.x, z: h.z, r: 1.7, de: 1.08 * me.k } : null
    if (e && me.sous) {
      const c = e.courant?.(h.x, h.z) ?? { x: 0, z: 0 }, yaw = t.ctx.game?.yaw?.() ?? h.yaw ?? 0, l = max(1, hypot(input?.x ?? 0, input?.y ?? 0)), x = (input?.x ?? 0) / l, y = (input?.y ?? 0) / l
      pousse((1.6 * (cos(yaw) * x - sin(yaw) * y) + 0.8 * c.x) * dt, (1.6 * (-sin(yaw) * x - cos(yaw) * y) + 0.8 * c.z) * dt)
    }
    // The soles sing higher and higher: one hears the end before one sees it.
    if (me.sur === 'eau' && !me.sous && time - dernier > mix(0.16, 0.42, me.v)) dernier = time, t.son.semelle?.(me.v)
    if (anneau) {
      const y = e ? e.surface(h.x, h.z) : h.y, u = anneau.material.uniforms, on = e && (me.sur === 'eau' || me.v < 0.98) ? 1 : 0
      u.v.value = me.v
      u.now.value = time % 1000
      u.force.value += (on - u.force.value) * (1 - exp(-dt * 9))
      anneau.visible = u.force.value > 0.02
      anneau.position.set(h.x, y + 0.05, h.z)
      anneau.rotation.set(-Math.PI / 2, 0, 0)
    }
    return me.sous
  }
  me.plein = () => { me.v = 1, (me.sous = false), (me.k = 0) }
  const p = { update() {}, clear() { if (t.b.eau) t.b.eau.trou = null; anneau?.removeFromParent(), anneau?.geometry.dispose(), anneau?.material.dispose() } }
  t.props.add(p)
  me.clear = () => (t.props.delete(p), p.clear())
  return me
}
