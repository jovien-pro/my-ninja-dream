import { Group, Mesh, PlaneGeometry, ShaderMaterial, Vector3 } from 'three'
import { Batch, CLOTH, TAU, V, WOOD, array, clamp, cos, mix, sin, tint } from '../../../geo.js'
import { rame } from '../armee/flotte.js'
import { DEBOUT, double, pose as pose_ } from '../double.js'
import { caisse, filin } from './epaves.js'
import { heros } from './heros.js'
import { corde, etiquette, porteEssuie, pose } from './objets.js'
import { cap, tour } from './portes.js'
import { COUVERCLE, LEVEE } from './poses.js'
import { ROLES, horsTronc, signes } from './lieu.js'

// One door, and everybody on it: Oren at the bow, who looks backwards, the hero
// in the middle with the lid of a pot, the lady at the stern, who rows on the left
// side and only there. A drum follows on its string: it is a sake vat, it floats
// better than the rest. The story is in `porte.js`; here is how the thing moves.
const { PI, max, exp, hypot, atan2, floor, abs } = Math
const wave = (i) => 0.5 + 0.5 * sin(i * 78.233 + 1.7)
const doux = (a, b, x) => { const k = clamp((x - a) / (b - a)); return k * k * (3 - 2 * k) }
// The moon of the game, as the shadows have it, and how far in front of an eye one
// metre above the lake its light comes back.
export const LUNE = { x: -0.397, z: -0.918, haut: 0.31 }
export const HAUT = 0.1, LARGE = 0.475, LONG = 1.025

// ---- Poses
const assis = { hanches: [0, 0.62, 0.04, -0.04, 0, 0], pg: [-0.1, 0, 0.17, 0.1, -1.2], pd: [0.1, 0, 0.17, -0.1, -1.2] }
export const OREN = pose_(DEBOUT, { ...assis, torse: [-0.1, 0, 0], tete: [0.04, 0, 0], g: [-0.17, 0.05, -0.27, -0.8, -0.5, 0.4, -0.3, 0.4, 0.3], d: [0.17, 0.05, -0.27, 0.8, -0.5, 0.4, 0.3, 0.4, 0.3] })
export const OREN_TAPE = pose_(OREN, { torse: [-0.24, -0.12, 0], d: [0.24, -0.2, -0.36, 0.8, -0.2, 0.4, 0.2, 0.5, 0.2] })
export const OREN_LEVE = pose_(OREN_TAPE, { d: [0.24, -0.08, -0.36, 0.8, -0.2, 0.4, 0.2, 0.1, 0.2] })
const POCHE = pose_(OREN, { torse: [-0.2, 0.14, 0.1], tete: [-0.22, 0.24, 0], g: [-0.3, 0.05, -0.12, -0.9, -0.2, 0.5, -0.4, 0.5, 0.7], d: [0.2, 0.34, -0.34, 0.7, -0.8, 0.2, 1.2, 0.2, 0.1] })
const OTE = pose_(OREN, { hanches: [0, 0.6, 0.02, 0, 0.1, 0], torse: [0.06, 0.24, 0], tete: [0.1, -0.1, 0], g: [-0.22, 0.46, -0.16, -1, -0.1, 0.3, -0.4, 0.6, 0.8], d: [0.3, 0.42, 0.02, 1, 0.1, 0.4, 0.4, 0.5, 0.8] })
const RENTRE = pose_(OREN, { torse: [-0.14, 0, 0], tete: [-0.12, 0.05, 0.08], g: [-0.06, 0.22, -0.24, -1, -0.3, 0.2, -0.8, 0.6, 0.7], d: [0.06, 0.18, -0.25, 1, -0.3, 0.2, 0.8, 0.6, 0.7] })
const GRATTE = pose_(OREN, { hanches: [0, 0.6, 0.04, -0.34, 0, 0], torse: [-0.56, -0.12, 0], tete: [-0.06, 0, 0], g: [-0.2, -0.02, -0.12, -0.9, -0.2, 0.5, -0.2, 0.6, 0.3], d: [0.02, -0.22, -0.6, 0.8, 0.3, 0.3, 0.2, 0.3, 0.3] })
const LIT = pose_(GRATTE, { hanches: [0, 0.6, 0.02, -0.16, 0, 0], torse: [-0.34, 0, 0], tete: [0.02, 0, 0] })
const HONTE = pose_(OREN, { torse: [-0.26, 0, 0], tete: [-0.4, 0.06, 0.04], g: [-0.08, 0.04, -0.3, -0.9, -0.4, 0.3, -0.6, 0.4, 0.6], d: [0.08, 0.04, -0.3, 0.9, -0.4, 0.3, 0.6, 0.4, 0.6] })
const RECOIT = pose_(OREN, { hanches: [0, 0.58, -0.02, -0.14, 0, 0], torse: [-0.16, 0, 0], tete: [0.2, 0, 0], g: [-0.07, 0.34, -0.44, -0.8, -0.7, 0.1, 0.8, -0.1, 0.1], d: [0.09, 0.34, -0.44, 0.8, -0.7, 0.1, -0.8, -0.1, 0.1] })
const MANGE = pose_(OREN, { torse: [-0.2, 0, 0], tete: [-0.1, 0, 0], g: [-0.05, 0.42, -0.22, -0.9, -0.6, 0.1, -0.8, 0.5, 0.6], d: [0.07, 0.43, -0.22, 0.9, -0.6, 0.1, 0.8, 0.5, 0.6] })
const SALUT = pose_(OREN, { hanches: [0, 0.62, 0.04, -0.2, 0, 0], torse: [-0.34, 0, 0], tete: [-0.3, 0, 0] })
const PENCHE = pose_(OREN, { hanches: [0.06, 0.6, 0.02, -0.06, 0.2, -0.1], torse: [-0.12, 0.2, -0.26], tete: [0, 0.1, -0.06], d: [0.36, 0.2, -0.36, 0.8, -0.5, 0.2, 1.2, 0, 0], g: [-0.24, -0.02, -0.2, -0.9, -0.3, 0.4, -0.2, 0.5, 0.2] })

// The lady: a long oar, two hands, one side.
const pieds = { pg: [-0.15, 0, -0.22, 0.12, 0], pd: [0.17, 0, 0.2, -0.45, 0] }
const TIENT_D = [0.8, -0.4, 0.3, 0.2, 0.2, 1], TIENT_G = [-0.8, -0.4, 0.3, -0.2, 0.2, 1]
export const RAME = pose_(DEBOUT, { hanches: [-0.02, 0.08, 0, -0.05, 0.1, 0], torse: [-0.1, 0.12, 0.04], tete: [0.06, -0.12, 0], g: [-0.4, 0.4, -0.2, ...TIENT_G], d: [-0.02, 0.84, -0.22, ...TIENT_D], ...pieds })
const PLONGE = pose_(RAME, { hanches: [-0.03, 0.13, -0.09, -0.16, 0.02, 0.02], torse: [-0.3, -0.06, 0.08], tete: [0.26, 0.04, 0], g: [-0.42, 0.2, -0.46, ...TIENT_G], d: [-0.12, 0.74, -0.4, ...TIENT_D] })
const TIRE = pose_(RAME, { hanches: [-0.04, 0.12, 0.05, -0.06, 0.24, 0.02], torse: [-0.16, 0.34, 0.1], tete: [0.1, -0.4, 0], g: [-0.46, 0.14, -0.02, ...TIENT_G], d: [-0.14, 0.72, -0.1, ...TIENT_D] })
const GRAND = pose_(PLONGE, { hanches: [-0.05, 0.24, -0.14, -0.3, -0.1, 0.05], torse: [-0.42, -0.2, 0.14], g: [-0.46, 0.14, -0.52, ...TIENT_G], d: [-0.14, 0.66, -0.52, ...TIENT_D] })
const ARRACHE = pose_(TIRE, { hanches: [-0.06, 0.2, 0.12, 0.02, 0.42, 0.04], torse: [0.08, 0.5, 0.14], g: [-0.5, 0.1, 0.16, ...TIENT_G], d: [-0.2, 0.68, 0.02, ...TIENT_D] })
export const REPOSE = pose_(LEVEE, { hanches: [0.02, 0.06, 0.02, -0.02, -0.1, 0], torse: [-0.06, -0.1, 0.02], tete: [-0.16, 0.1, 0.04], g: [-0.2, 0.34, -0.3, -0.9, -0.4, 0.2, -0.2, 0.1, 1], d: [0.24, 0.12, -0.34, 0.9, -0.3, 0.3, 0.2, 0.1, 1] })
// One hand on the oar, the other one for the rest of the world.
const UNE = pose_(RAME, { hanches: [0, 0.05, 0.02, -0.03, 0, 0], torse: [-0.06, 0, 0], tete: [0, 0, 0], g: [-0.43, 0.24, -0.06, ...TIENT_G], d: [0.25, -0.05, -0.08, 0.7, -0.2, 0.6, 0, 0.12, 0.35] })
export const FOUILLE = pose_(UNE, { tete: [-0.3, -0.24, 0], torse: [-0.12, -0.2, 0], d: [0.13, 0.12, -0.17, 0.9, -0.2, 0.5, 0.6, 0.6, 0.4] })
const TIENT_NAVET = pose_(UNE, { d: [0.12, 0.34, -0.4, 0.8, -0.7, 0.1, -0.8, 0.1, 0.4] })
const VISE = pose_(UNE, { torse: [0, -0.24, 0], d: [0.14, 0.44, -0.38, 0.9, -0.4, 0.2, 0.5, 0.1, 0.6], tete: [-0.3, 0.2, 0] })
const COUPE = pose_(UNE, { hanches: [0, 0.09, 0, -0.1, 0.16, 0], torse: [-0.22, 0.26, 0], d: [-0.22, 0.32, -0.34, 0.9, -0.1, 0.2, 0.2, 0.3, 0.7], tete: [-0.3, 0.2, 0] })
export const TEND = pose_(UNE, { hanches: [0, 0.16, -0.06, -0.28, 0, 0], torse: [-0.36, 0, 0], tete: [0.12, 0, 0], d: [0.12, 0.14, -0.6, 0.7, -0.7, 0.1, 1.3, -0.1, 0.1] })
const AU_LOIN = pose_(UNE, { torse: [0.02, 0.3, 0], tete: [0.02, 0.7, 0], d: [0.24, -0.06, -0.08, 0.6, -0.3, 0.6, 0, 0.12, 0.4] })

// The hero: kneeling, then all of him over the edge.
export const REPOS = pose_(COUVERCLE, { hanches: [0, 0.5, 0.05, -0.04, -0.06, 0], d: [0.3, 0.16, -0.3, 0.9, -0.6, 0.3, 0.6, 0.1, 0.9] })
export const PLANTE = pose_(COUVERCLE, {
  hanches: [0.12, 0.6, 0.02, -0.08, -0.22, -0.2], torse: [-0.4, -0.24, -0.4], tete: [0.3, 0.12, 0.3],
  d: [0.62, -0.24, -0.1, 0.9, 0.3, 0.3, 0.2, 0.1, 0.9], g: [-0.34, 0.0, -0.12, -0.9, -0.3, 0.3, -0.5, 0.4, 0.8],
})
const VERS_ELLE = pose_(REPOS, { torse: [-0.04, -0.3, 0], tete: [0.14, -0.35, 0], d: [0.3, 0.02, -0.2, 0.9, -0.5, 0.3, 0.5, 0.2, 0.9] })
const PAUME = pose_(VERS_ELLE, { g: [-0.1, 0.3, -0.42, -0.8, -0.7, 0.1, 0.8, -0.05, 0.05] })
const PREND = pose_(VERS_ELLE, { torse: [-0.1, -0.5, 0], g: [0.0, 0.42, -0.46, -0.8, -0.6, 0.1, 0.8, 0, 0.15] })
const CROQUE = pose_(REPOS, { torse: [-0.12, 0.1, 0], tete: [-0.04, 0, 0], g: [-0.07, 0.43, -0.22, -0.9, -0.6, 0.1, -0.8, 0.5, 0.6] })
const GARDE_LE = pose_(REPOS, { torse: [-0.1, 0.1, 0], g: [-0.16, 0.42, -0.48, -0.8, -0.8, 0.1, -3, -0.15, 0] })
export const TOUSSE = pose_(COUVERCLE, { hanches: [0, 0.5, 0.12, -0.5, 0, 0], torse: [-0.62, 0, 0.05], tete: [-0.2, 0.1, 0], g: [-0.22, -0.16, -0.5, -0.9, 0, 0.4, 0, 0.9, 0.1], d: [0.26, -0.1, -0.46, 0.9, 0, 0.4, 0, 0.6, 0.7], pg: [-0.14, 0.075, 0.42, 0.05, -1.15], pd: [0.14, 0.075, 0.42, -0.05, -1.15], yeux: 0.6 })
const SURPRIS = { heros: pose_(REPOS, { hanches: [0, 0.54, 0.2, 0.2, 0, 0], torse: [0.2, 0, 0], tete: [-0.1, 0, 0], g: [-0.52, 0.2, 0.06, -0.7, -0.5, 0.3, 0, 0.2, 0.1] }), oren: pose_(OREN, { hanches: [0, 0.6, -0.12, -0.3, 0, 0], torse: [-0.2, 0, 0], tete: [0.4, 0, 0], g: [-0.4, 0.1, -0.3, -0.8, -0.3, 0.3, 0, 0.6, 0.1], d: [0.4, 0.1, -0.3, 0.8, -0.3, 0.3, 0, 0.6, 0.1] }) }
// Three people wipe their feet, one foot, then the other one, on a door.
const frotte = (s, d, m = {}) => pose_(DEBOUT, { hanches: [-0.035 * s, 0.07, 0, -0.06, 0.03 * s, 0.03 * s], torse: [-0.1, 0, -0.03 * s], tete: [-0.42, 0, 0], g: [-0.32, 0.02, -0.12, -0.7, -0.3, 0.6, 0, 0, 0.2], d: [0.32, 0.02, -0.12, 0.7, -0.3, 0.6, 0, 0, 0.2], pg: [-0.12, 0, s > 0 ? 0 : d, 0.1, 0], pd: [0.12, 0, s > 0 ? d : 0, -0.1, 0], ...m })
const PIEDS = { oren: { g: [-0.2, -0.08, -0.2, -0.8, -0.2, 0.5, 0, 0.2, 0.8], d: [0.2, -0.08, -0.2, 0.8, -0.2, 0.5, 0, 0.2, 0.8] }, heros: { d: [0.27, 0.0, -0.2, 0.8, -0.3, 0.5, 0.4, 0.2, 0.9] }, dame: { g: [...UNE.slice(12, 21)], tete: [-0.34, 0, 0] } }
export const ESSUIE = Object.fromEntries(Object.entries(PIEDS).map(([k, m]) => [k, [frotte(1, -0.15, m), frotte(1, 0.15, m), frotte(-1, -0.15, m), frotte(-1, 0.15, m)]]))
export const GESTES = { POCHE, OTE, RENTRE, GRATTE, LIT, HONTE, RECOIT, MANGE, SALUT, PENCHE, UNE, TIENT_NAVET, VISE, COUPE, AU_LOIN, VERS_ELLE, PAUME, PREND, CROQUE, GARDE_LE }

// ---- Models
function fini(b, celMat, parent) {
  const g = new Group()
  b.mesh(g, celMat)
  parent?.add(g)
  g.jette = () => { g.removeFromParent(), g.traverse((o) => (o.userData.jette?.(), o.geometry?.dispose())) }
  return g
}
// The lid of the pot for two hundred, the same as on the pot: 0 is its handle, and
// it is a round wooden wall in front of the hand, towards -Z.
export function couvercle(parent, celMat) {
  const b = new Batch()
  b.place(0, 0, -0.078, [PI / 2, 0, 0], () => {
    b.lathe(0, 0, 0, [[0, 0.001], [0, 0.284], [0.012, 0.292], [0.022, 0.285], [0.03, 0.2], [0.034, 0.001]], (i, j) => tint(0x8a5c34, (j ? 0.82 : 0.6) + 0.1 * wave(floor(i / 3))), WOOD, 36)
    for (const z of [-0.12, 0.12]) b.box(0, 0.042, z, 0.46, 0.022, 0.05, 0x6d4527, 0.006, WOOD)
    b.box(0, 0.078, 0, 0.045, 0.052, 0.3, 0x5d3a21, 0.012, WOOD)
  })
  return fini(b, celMat, parent)
}
// Nobody likes turnips. Whole, or one half with its white side towards +Z.
export function navet(parent, celMat, { moitie = false } = {}) {
  const b = new Batch(), T = [[-0.082, 0.0015], [-0.06, 0.006], [-0.044, 0.02], [-0.022, 0.043], [0.002, 0.052], [0.022, 0.047], [0.037, 0.03], [0.043, 0.01], [0.044, 0.001]]
  const peau = (i, j) => (j > 3 ? tint(0x8d4a7c, 0.86 + 0.2 * wave(i * 3 + j)) : j === 3 ? tint(0xc79ab4, 0.94 + 0.1 * wave(i * 5)) : tint(0xeee6d8, 0.9 + 0.12 * wave(i * 3 + j * 5)))
  if (!moitie) b.lathe(0, 0, 0, T, peau, CLOTH, 18)
  else {
    const q = T.map(([y, r]) => array(11, (i) => { const a = (i * PI) / 10; return V(r * cos(a), y, -r * sin(a)) }))
    b.skin(q, peau, CLOTH, true, false)
    for (let j = 0; j < q.length - 1; j++) b.face(q[j][10], q[j][0], q[j + 1][0], q[j + 1][10], j > 5 ? 0xe9dfe0 : 0xf4efe2, CLOTH)
  }
  for (let i = 0; i < 5; i++) { const a = moitie ? PI + (i * PI) / 4 : (i * TAU) / 5; b.pipe([V(0.006 * cos(a), 0.042, 0.006 * sin(a)), V(0.012 * cos(a), 0.062, 0.012 * sin(a)), V(0.02 * cos(a), 0.078 + 0.012 * wave(i), 0.02 * sin(a))], 0.0034, tint(0x7d8f4a, 0.8 + 0.3 * wave(i)), CLOTH, 5) }
  return fini(b, celMat, parent)
}
// What is left of the long red and white string, with its label on its back.
export function bout(parent, celMat) {
  const b = new Batch()
  corde(b, [V(-0.95, 0, 0.12), V(-0.6, 0.004, -0.1), V(-0.3, 0, 0.1), V(0, 0.004, -0.03), V(0.28, 0, 0.12), V(0.62, 0.004, 0.02), V(0.9, 0, -0.16), V(0.7, 0.006, -0.3), V(0.5, 0, -0.2)], { r: 0.0105, pas: 0.05, n: 5 })
  const g = fini(b, celMat, parent), e = etiquette(g, celMat, { mot: 0, k: 2.3, fil: 0.07 })
  e.rotation.x = -PI / 2, e.position.set(0, 0.012, -0.02)
  return g
}
export function pepin(parent, celMat) {
  const b = new Batch()
  b.ball(0, 0, 0, 0.0075, 0.0045, 0.0125, 0x3d2215, WOOD, 10), b.ball(0, 0.0008, 0.0105, 0.0032, 0.003, 0.0045, 0xc79a62, WOOD, 6)
  return fini(b, celMat, parent)
}

// ---- What the game has no picture of
// A moon. The night of the town has its light and its shadows, not its face.
export function lune(t) {
  if (!t.vu || typeof document === 'undefined') return { clear() {} }
  const u = t.ctx.game.light.u, m = new Mesh(new PlaneGeometry(2, 2), new ShaderMaterial({
    vertexShader: `varying vec2 q;uniform vec3 sun;
void main(){q=position.xy;vec3 d=normalize(sun),r=normalize(cross(d,vec3(0.,1.,0.))),h=cross(r,d);
  vec4 p=projectionMatrix*viewMatrix*vec4(cameraPosition+100.*(d+.11*(r*q.x+h*q.y)),1.);gl_Position=vec4(p.xy,p.w*.99999,p.w);}`,
    fragmentShader: `varying vec2 q;uniform sampler2D rock;
void main(){
  float r=length(q)*4.6,n=texture2D(rock,q*.31+.2).r;
  float a=smoothstep(1.,.955,r),halo=.34*exp(-1.5*max(0.,r-1.))*smoothstep(4.6,2.6,r);
  vec3 c=mix(vec3(.93,.95,.88),vec3(.62,.70,.74),smoothstep(.44,.6,n))*(.92+.08*smoothstep(1.,.2,r));
  gl_FragColor=vec4(mix(vec3(.42,.56,.78),c,a),max(a,halo));
}`, transparent: true, depthWrite: false, uniforms: { rock: u.rock, sun: u.sun },
  }))
  m.frustumCulled = false, m.renderOrder = 0.6
  m.layers.set(2)
  t.ctx.root.add(m)
  const p = { update() {}, clear() { m.removeFromParent(), m.geometry.dispose(), m.material.dispose() } }
  t.props.add(p)
  return p
}
// The lake seen from below, for three seconds: a dark ceiling, a lamp that melts
// in it, and the long shadow of a door.
export function dessous(t, P, l) {
  if (!t.vu || typeof document === 'undefined') return { retire() {} }
  const u = { rock: t.ctx.game.light.u.rock, now: { value: 0 }, feu: { value: [0, 0] }, bois: { value: [0, 0, 0, 1] } }
  const m = new Mesh(new PlaneGeometry(34, 34).rotateX(-PI / 2), new ShaderMaterial({
    vertexShader: 'varying vec2 w;void main(){w=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `varying vec2 w;uniform sampler2D rock;uniform float now;uniform vec2 feu;uniform vec4 bois;
void main(){
  float a=texture2D(rock,w*.09+vec2(now*.021,-now*.013)).r,b=texture2D(rock,w*.23-vec2(now*.034,now*.027)+a*.2).r;
  vec2 o=w+1.1*vec2(a-.5,b-.5),l=o-feu;
  float d=length(l),chaud=.95*exp(-d*d*1.5)+.42*exp(-d*.95);
  vec3 c=mix(vec3(.012,.035,.05),vec3(.05,.115,.14),smoothstep(.35,.7,.55*a+.45*b));
  c+=vec3(1.,.63,.27)*chaud*(.75+.5*b);
  vec2 k=o-bois.xy,v=abs(vec2(bois.z*k.x-bois.w*k.y,bois.w*k.x+bois.z*k.y))-vec2(.47,1.02);
  float s=smoothstep(.16,-.1,max(v.x,v.y));
  gl_FragColor=vec4(mix(c,vec3(.008,.014,.018),.9*s),mix(.84,.66,s));
}`, transparent: true, depthWrite: false, side: 2, uniforms: u,
  }))
  m.frustumCulled = false, m.renderOrder = 23
  m.layers.set(2)
  t.ctx.root.add(m)
  const p = { update(dt) {
    u.now.value += dt, m.position.set(P.x, P.y + 0.02, P.z)
    u.feu.value[0] = l.x - P.x, (u.feu.value[1] = l.z - P.z), (u.bois.value[2] = cos(P.yaw)), (u.bois.value[3] = sin(P.yaw))
  }, clear() { m.removeFromParent(), m.geometry.dispose(), m.material.dispose() } }
  t.props.add(p)
  p.retire = () => (t.props.delete(p), p.clear())
  return p
}

// ---- The door
const A = new Vector3(), B = new Vector3(), D = new Vector3(), LAME = new Vector3(0, 0, -1), CREUX_MAIN = [0, -0.09, 0]
export const TOURNE = 0.52, RETOUR = 0.66, ALLURE = 1.02, CORDE = 0.62
//   boum()   the vat has touched the wood      coup()   the oar goes into the water
export function bord(t, L, { x, z, yaw = 0 }, { boum = () => {}, coup = () => {} } = {}) {
  const { son } = t, eau = (x, z) => max(L.eau.surface(x, z), t.sol(x, z)), S = signes(t)
  const P = { x, z, yaw, y: eau(x, z) - 0.02, v: 0, w: 0, dx: 0, dz: 0, rx: 0, rz: 0, vr: 0, vt: 0, k: 0, a: 0, rame: 1.1, casse: 0, fige: false, mode: 'gauche', nage: true, glisse: null }
  const O = double(t, ROLES.oren, x, z, 0), W = double(t, ROLES.dame, x, z, 0), H = heros(t)
  const bois = pose(t, porteEssuie, { x, y: -50, z }), rame_ = pose(t, rame, { x, y: -50, z }), tape_ = pose(t, couvercle, { x, y: -50, z }), cuve = pose(t, caisse, { x, y: -50, z }), fil = pose(t, filin, { x, y: -50, z }, { r: 0.012 })
  const lampe = t.lanterne({ sorte: 2, x, y: P.y + 0.2, z, taille: 1, feu: 1, force: 0.62 })
  const local = (o, a, c, h = 0) => { const k = cos(P.yaw), s = sin(P.yaw); o.x = P.x + k * a - s * c, (o.z = P.z - s * a - k * c), (o.y = P.y + HAUT + h + P.rz * a + P.rx * c); return o }
  // Somebody's place: to the right, forwards, and turned how much from the bow.
  const siege = (D, a, c, r) => {
    const s = { a, c, r, a0: a, c0: c, r0: r, vite: 3.2 }, o = { x, y: P.y, z, yaw, v: 0 }
    s.va = (a, c = s.c0, r = s.r0, sec = false) => { s.a0 = a, (s.c0 = c), (s.r0 = r); if (sec) s.a = a, (s.c = c), (s.r = r) }
    s.suit = (dt) => { const k = 1 - exp(-dt * s.vite); s.a += (s.a0 - s.a) * k, (s.c += (s.c0 - s.c) * k), (s.r += (s.r0 - s.r) * k) }
    D.porte = () => (local(o, s.a, s.c), (o.yaw = P.yaw + s.r), o)
    return (D.siege = s)
  }
  // A line of the stage names a role; a body knows its own name.
  for (const [D, r] of [[O, ROLES.oren], [W, ROLES.dame]]) { const e = D.entend; D.entend = (w, texte) => e(w === r ? r.name : w, texte) }
  siege(O, 0, 0.8, PI), siege(W, 0.03, -0.76, 0), siege(H.d, 0, 0.0, 0)
  O.tient(OREN, { sec: true }), W.tient(RAME, { sec: true }), H.prend(REPOS, true)
  H.d.marche = false, (H.d.humeur = 'calme'), (O.humeur = 'doute'), (W.humeur = 'calme')

  // ---- the oar, the lid, the lamp, the vat
  function outils() {
    local(lampe, 0.42, 0.3), (lampe.yaw = P.yaw), (lampe.roulis = P.rz), (lampe.tangage = P.rx)
    if (!t.vu) return
    W.os('g', A, CREUX_MAIN), W.os('d', B, CREUX_MAIN)
    if (P.mode === 'haute') D.copy(B).sub(A).normalize(), rame_.position.copy(A).addScaledVector(D, 0.95)
    else {
      // The blade goes on from the high hand through the low one, down to the lake.
      if (P.mode === 'gauche') D.copy(A).sub(B).normalize()
      else { const k = cos(P.yaw), s = sin(P.yaw), a = -0.13, c = 0.05; D.set(k * a - s * c, -0.99, -s * a - k * c).normalize() }
      rame_.position.copy(A).addScaledVector(D, 0.1)
    }
    rame_.quaternion.setFromUnitVectors(LAME, D)
    H.d.os('d', A, CREUX_MAIN)
    tape_.position.copy(A), tape_.rotation.set(mix(-1.2, 0.06, P.k), P.yaw + 0.12 * P.k, mix(0.2, -0.05, P.k), 'YXZ')
  }
  const Q = { x: x + sin(yaw) * 1.6, z: z + cos(yaw) * 1.6, vx: 0, vz: 0, y: 0, elan: 0 }, ici = { x: 0, y: 0, z: 0 }, la = { x: 0, y: 0, z: 0 }
  function traine(dt) {
    local(ici, 0, -LONG, -0.05)
    const e = L.eau.courant(Q.x, Q.z), k = 1 - exp(-dt * 1.2)
    Q.vx += (e.x * 0.45 * (P.fige ? 0 : 1) - Q.vx) * k, (Q.vz += (e.z * 0.45 * (P.fige ? 0 : 1) - Q.vz) * k)
    // When the door stops, it does not: it comes and knocks.
    if (Q.elan > 0) { const l = hypot(ici.x - Q.x, ici.z - Q.z) || 1; Q.elan -= dt, (Q.vx = ((ici.x - Q.x) / l) * 1.9), (Q.vz = ((ici.z - Q.z) / l) * 1.9) }
    Q.x += Q.vx * dt, (Q.z += Q.vz * dt)
    let l = hypot(Q.x - ici.x, Q.z - ici.z) || 0.01
    if (l > CORDE) Q.x = ici.x + ((Q.x - ici.x) * CORDE) / l, (Q.z = ici.z + ((Q.z - ici.z) * CORDE) / l), (l = CORDE)
    // It never goes on board: behind the stern, or beside it.
    const a = cos(P.yaw) * (Q.x - P.x) - sin(P.yaw) * (Q.z - P.z), c = -sin(P.yaw) * (Q.x - P.x) - cos(P.yaw) * (Q.z - P.z)
    if (abs(a) < LARGE + 0.2 && c > -LONG - 0.15) {
      const touche = Q.elan > 0
      local(la, a, -LONG - 0.15), (Q.x = la.x), (Q.z = la.z)
      if (touche) Q.elan = 0, (P.vt += 0.5), (P.vr += 0.3 * (a > 0 ? 1 : -1)), boum()
      Q.vx = Q.vz = 0
    }
    Q.y = eau(Q.x, Q.z) + 0.035 + 0.012 * sin(P.a * 2.3)
    const y = cap(Q, ici)
    if (!t.vu) return
    cuve.position.set(Q.x, Q.y, Q.z), cuve.rotation.set(-PI / 2 + 0.07 * sin(P.a * 1.7), y, 0.09 * sin(P.a * 1.3), 'YXZ')
    la.x = Q.x - sin(y) * 0.38, (la.z = Q.z - cos(y) * 0.38), (la.y = Q.y + 0.13)
    fil.tend?.(ici, la)
  }

  // ---- how it goes
  // Down at one end, up at the other: `a` to the right, `c` forwards.
  const tape = (a, c, k = 1) => { P.vr -= a * 1.7 * k, (P.vt -= c * 0.55 * k) }
  const cadence = 2.15
  function vogue(dt, plante, { eau: force = 0.42, allure = 1 } = {}) {
    P.k += ((plante ? 1 : 0) - P.k) * (1 - exp(-dt * 7))
    if (P.nage && (P.rame -= dt) < 0) P.rame = cadence, rameLa(), coup()
    // A stroke is a push that fades, and it only pushes from the left.
    const pousse = P.nage ? exp(-max(0, cadence - P.rame - 0.55) * 1.3) * (cadence - P.rame > 0.5 ? 1 : 0) : 0, vite = ALLURE * allure * mix(1, 0.72, P.k) * (0.45 + 1.15 * pousse)
    P.v += (vite - P.v) * (1 - exp(-dt * 1.1))
    const vire = mix(-TOURNE * (0.72 + 0.62 * pousse), RETOUR, P.k)
    P.w += (vire - P.w) * (1 - exp(-dt * mix(1.5, 2.4, P.k)))
    P.yaw = tour(P.yaw + P.w * dt)
    const c = L.eau.courant(P.x, P.z), k = 1 - exp(-dt * 0.8)
    P.dx += (c.x * force - P.dx) * k, (P.dz += (c.z * force - P.dz) * k)
    P.x += (P.dx - sin(P.yaw) * P.v) * dt, (P.z += (P.dz - cos(P.yaw) * P.v) * dt)
    // The wood leans on the lid, and into its turns.
    P.vr += (-1.5 * P.k * abs(P.v + 0.3) - 0.5 * P.w * P.v) * dt * 1.4
    const q = horsTronc(P.x, P.z, 0.95), x_ = q.x - P.x, z_ = q.z - P.z, l = hypot(x_, z_)
    P.x = q.x, (P.z = q.z)
    return l > 0.004 ? { x: x_ / l, z: z_ / l } : null
  }
  const rameLa = () => { W.joue([[0, PLONGE, 9], [0.55, TIRE, 7.5, 0.9], [1.15, RAME, 6.5, 0.9]], { fin: cadence }), t.apres(0.42, () => { if (P.mode === 'gauche') son.rame(2), rond(-0.95, -0.5, 0.75), goutte(-0.95, -0.4) }), t.apres(1.35, () => P.mode === 'gauche' && son.ploc(3)) }
  // The one stroke that shows how it is done.
  function redresse(vers, but, s = 2.6) {
    P.glisse = { t: 0, s, x: P.x, z: P.z, yaw: P.yaw, tourne: tour(vers - P.yaw), but }
    P.k *= 0.2, (P.mode = 'gauche')
    W.joue([[0, GRAND, 11], [0.45, ARRACHE, 13, 0.7], [1.3, RAME, 6]], { fin: 2 })
    t.apres(0.5, () => { son.rame(0), son.plouf(1, 0.8), rond(-0.9, -0.5, 1.6), t.secoue(0.3), tape(-0.5, -0.8, 1.6), (P.casse = 1); H.d.joue([[0, SURPRIS.heros, 24, 0.6], [0.7, REPOS, 9]], { fin: 1.2 }), O.joue([[0, SURPRIS.oren, 24, 0.6], [0.8, OREN, 8]], { fin: 1.4 }) })
  }
  function glisse(dt) {
    const g = P.glisse
    g.t += dt
    const k = doux(0.45, 1.5, g.t), e = 1 - (1 - clamp((g.t - 0.5) / (g.s - 0.5))) ** 2.4
    P.yaw = tour(g.yaw + g.tourne * k), (P.x = mix(g.x, g.but.x, e)), (P.z = mix(g.z, g.but.z, e))
    P.v = 0.6, (P.w = P.dx = P.dz = 0)
    const q = horsTronc(P.x, P.z, 0.95)
    P.x = q.x, (P.z = q.z)
    if (g.t >= g.s) P.glisse = null, (P.rame = 0.7)
  }

  // ---- signs on the water: rings, a wake, the two lights
  const ronds = array(6, () => ({ s: S.pose({ kind: 1, x: 0, z: 0, w: 0.3, colour: [0.72, 0.84, 0.95], value: 1, force: 0 }), t: 9, r: 1 })), sillage = [-1, 1].map((s) => ({ s, m: S.pose({ kind: 3, x: 0, z: 0, w: 0.16, d: 1.7, colour: [0.6, 0.74, 0.86], value: 1, force: 0 }) }))
  const eclats = array(5, (i) => S.pose({ kind: 3, x: 0, z: 0, w: [0.34, 0.62, 0.82, 0.56, 0.3][i], d: 0.13, colour: [1, 1.05, 1], value: 1, force: 0 })), reflet = array(2, (i) => S.pose({ kind: 3, x: 0, z: 0, w: 0.34 + 0.2 * i, d: 2.2 + 2.4 * i, colour: [1.5, 0.92, 0.42], value: 1, force: 0 })), p1 = { x: 0, y: 0, z: 0 }
  let rang = 0
  const cercle = (x, z, r = 1) => { const o = ronds[rang++ % 6]; o.t = 0, (o.r = r), o.s.move(x, z) }
  const rond = (a, c, r) => (local(p1, a, c), cercle(p1.x, p1.z, r))
  const goutte = (a, c, n = 3, k = 1) => { local(p1, a, c); t.dust.souffle?.(p1.x, eau(p1.x, p1.z) + 0.04, p1.z, { n, r: 0.18, size: 0.24 * k, colour: 0xcfdde6, force: 1.1 * k, life: 0.55, alpha: 0.4 }) }
  function reflets(dt, oeil) {
    for (const o of ronds) if (o.t < 2.2) o.t += dt, (o.s.w = o.s.d = 0.12 + o.r * 0.85 * (1 - exp(-o.t * 1.5))), (o.s.force = 0.55 * max(0, 1 - o.t / 2.1) ** 1.4)
    const va = clamp((P.v - 0.1) * 1.6)
    for (const { s, m } of sillage) { local(p1, s * 0.62, -1.9); m.move(p1.x, p1.z), (m.yaw = P.yaw + s * 0.24), (m.force = (0.1 + 0.2 * va) * (P.fige ? 0.3 : 1)) }
    if (!oeil) return
    // The moon comes back in five pieces, and each wave throws them further apart.
    P.casse = max(0, P.casse - dt * 0.55)
    const n = L.H + L.eau.etat.niveau, h = max(0.3, oeil.y - n), r = h / LUNE.haut, yl = cap({ x: 0, z: 0 }, LUNE)
    eclats.forEach((s, i) => {
      const e = (i - 2) * (0.34 + 0.13 * h) * (1 + 0.5 * P.casse), b = (0.1 + 0.55 * P.casse) * sin(P.a * (1.7 + 0.4 * i) + i * 2.1), c = r + e
      s.move(oeil.x + LUNE.x * c - LUNE.z * b, oeil.z + LUNE.z * c + LUNE.x * b), (s.yaw = yl), (s.force = r < 16 ? 0.62 * (1 - 0.35 * P.casse) * (0.75 + 0.25 * sin(P.a * 3 + i * 1.9)) : 0)
    })
    const l = L.lampe, ux = oeil.x - l.x, uz = oeil.z - l.z, u = hypot(ux, uz) || 1
    reflet.forEach((s, i) => { const c = 1.3 + 3.2 * i; s.move(l.x + (ux / u) * c, l.z + (uz / u) * c), (s.yaw = atan2(ux, uz)), (s.force = (u > 6 ? 0.8 : 0.4) - 0.3 * i) })
  }

  const me = {
    P, O, W, H, bois, cuve: Q, lampe, lid: tape_, local, tape, vogue, redresse, rond, cercle, goutte, reflets, S,
    // Something hits the wood at (a, c): it leans, and the vat arrives late.
    heurte(a, c, k = 1) { tape(a, c, 2.2 * k), (P.casse = 1), (Q.elan = 1.4) },
    mode(m) { P.mode = m, (P.nage = m === 'gauche') },
    // Call it every picture, after `vogue`, a film included.
    update(dt) {
      P.a += dt
      if (P.glisse) glisse(dt)
      // It lies on the wave, by its four sides: the deck stays dry, except when somebody leans.
      const k = cos(P.yaw), s = sin(P.yaw), dr = eau(P.x + 0.4 * k, P.z - 0.4 * s), ga = eau(P.x - 0.4 * k, P.z + 0.4 * s), av = eau(P.x - 0.85 * s, P.z - 0.85 * k), ar = eau(P.x + 0.85 * s, P.z + 0.85 * k), roule = (dr - ga) / 0.8, plonge = (av - ar) / 1.7
      P.y += ((dr + ga + av + ar) / 4 - 0.006 - P.y) * (1 - exp(-dt * 11))
      P.vr += (-(P.rz - roule - 0.012 * sin(P.a * 1.5)) * 58 - P.vr * 5.5) * dt, (P.rz = clamp(P.rz + P.vr * dt, -0.2, 0.2))
      P.vt += (-(P.rx - plonge) * 70 - P.vt * 6.5) * dt, (P.rx = clamp(P.rx + P.vt * dt, -0.14, 0.14))
      // The writing is upside down for whoever steers, and the right way up for Oren.
      bois.position.set(P.x, P.y + 0.045, P.z), bois.rotation.set(-P.rx, P.yaw + PI, -P.rz, 'YXZ')
      for (const D of [O, W, H.d]) D.siege.suit(dt)
      local(p1, H.d.siege.a, H.d.siege.c)
      t.pose(p1.x, p1.z, P.yaw + H.d.siege.r)
    },
    seche() { P.v = P.w = P.dx = P.dz = 0, (P.k = 0) },
  }
  t.props.add({ update(dt) { outils(), traine(dt) }, clear() {} })
  return me
}
