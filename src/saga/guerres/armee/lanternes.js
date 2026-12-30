import { DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, ShaderMaterial, Vector4 } from 'three'
import { Batch, CLOTH, LIGHT, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'

// Paper lanterns: some float on a plank, some hang from a hand or a pole. They
// are drawn in two calls whatever their number, and the ones near the hero are
// handed to the lamps of the street, so that they light faces and walls.
export const FLOTTANTE = 0, RONDE = 1, MINEUR = 2
const MAX = 220
// How high somebody carries their light: a pole, a raised hand, or a belt.
export const hautLampe = (f) => (f.kit === 'lanterne' ? 2.7 : f.kit === 'lampe' ? 1.3 : 0.92) * (f.scale ?? 1)

function flottante() {
  const b = new Batch(), W = 0.15, H = 0.31
  // A plank with rounded ends, two rails, and a paper box around a candle.
  b.box(0, 0.012, 0, 0.46, 0.034, 0.3, 0x7a5530, 0.012, WOOD)
  for (const z of [-0.12, 0.12]) b.box(0, 0.036, z, 0.42, 0.016, 0.026, 0x5d3d22, 0.005, WOOD)
  const paper = array(9, (j) => { const y = 0.05 + (H * j) / 8, k = W * (1 - 0.05 * sin((j / 8) * Math.PI)); return array(5, (i) => V([-k, k, k, -k, -k][i], y, [-k, -k, k, k, -k][i])) })
  b.skin(paper, (i, j) => tint(0xffe2b0, 1.02 - 0.05 * (j % 2)), LIGHT, false, false)
  for (const x of [-W, W]) for (const z of [-W, W]) b.box(x, 0.05 + H / 2, z, 0.014, H + 0.03, 0.014, 0x4a2f1c, 0.003, WOOD)
  for (const y of [0.052, 0.05 + H]) for (const s of [-1, 1]) {
    b.box(0, y, s * W, 2 * W, 0.016, 0.016, 0x4a2f1c, 0.003, WOOD)
    b.box(s * W, y, 0, 0.016, 0.016, 2 * W, 0x4a2f1c, 0.003, WOOD)
  }
  return b
}
function ronde() {
  const b = new Batch(), R = 0.17, H = 0.4
  b.lathe(0, 0, 0, array(17, (j) => { const t = j / 16; return [H * (t - 0.5), R * (0.5 + 0.55 * sin(Math.PI * (0.08 + 0.84 * t))) - (j % 2 ? 0.006 : 0)] }), (i, j) => tint(0xffd9a0, j % 2 ? 0.86 : 1), LIGHT, 20)
  for (const s of [-1, 1]) b.lathe(0, s * H * 0.5, 0, [[-0.022, 0.1], [-0.02, 0.112], [0.02, 0.112], [0.022, 0.1]], 0x2a2220, WOOD, 16)
  b.ring(0, H * 0.5 + 0.07, 0, 0.055, 0.055, 0.006, 0x3a3230, METAL, 14, 5)
  b.pipe([V(0, -H * 0.5 - 0.02, 0), V(0.004, -H * 0.5 - 0.1, 0), V(0, -H * 0.5 - 0.2, 0.003)], [0.012, 0.018, 0.006], 0xa5342a, CLOTH, 6)
  return b
}
function mineur() {
  const b = new Batch()
  // Brass foot, four bars, a glass, a hood with its handle.
  b.lathe(0, 0, 0, [[0, 0.001], [0, 0.066], [0.012, 0.074], [0.05, 0.07], [0.058, 0.05]], 0xb98a3c, METAL, 14)
  b.lathe(0, 0.058, 0, [[0, 0.046], [0.05, 0.05], [0.1, 0.044]], 0xffe6b4, LIGHT, 14)
  for (let i = 0; i < 4; i++) b.pipe([V(0.06 * sin((i * TAU) / 4), 0.05, 0.06 * cos((i * TAU) / 4)), V(0.056 * sin((i * TAU) / 4), 0.165, 0.056 * cos((i * TAU) / 4))], 0.005, 0x8d6a30, METAL, 5)
  b.lathe(0, 0.16, 0, [[0, 0.06], [0.012, 0.064], [0.05, 0.036], [0.075, 0.03], [0.08, 0.001]], 0xb98a3c, METAL, 14)
  b.pipe(array(11, (i) => V(0.045 * cos((i / 10) * Math.PI), 0.225 + 0.05 * sin((i / 10) * Math.PI), 0)), 0.0045, 0x6d5226, METAL, 5)
  return b
}

const vertex = `
attribute vec4 pigment,iPlace,iFeu;
uniform float now;
varying vec3 p,n,c;varying float papier,feu,haut,souffle;
void main(){
  float s=iFeu.y,a=iPlace.w,x=cos(a),y=sin(a);
  mat3 turn=mat3(x,0.,-y,0.,1.,0.,y,0.,x);
  vec3 q=position*s;
  // Tilt: rocked by the water, or by the walk of whoever carries it.
  float r=iFeu.z,l=iFeu.w;
  q.xy=mat2(cos(r),sin(r),-sin(r),cos(r))*q.xy;
  q.yz=mat2(cos(l),sin(l),-sin(l),cos(l))*q.yz;
  vec4 w=modelMatrix*vec4(turn*q+iPlace.xyz,1.);
  p=w.xyz;n=turn*normal;c=pigment.rgb/255.;papier=step(abs(pigment.w-${LIGHT}.),.1);haut=position.y;feu=iFeu.x;
  souffle=.88+.12*sin(now*9.+iPlace.x*13.+3.*sin(now*4.3+iPlace.z*7.));
  gl_Position=projectionMatrix*viewMatrix*w;
}`
const fragment = `
varying vec3 p,n,c;varying float papier,feu,haut,souffle;
uniform float night,dusk;uniform vec3 sun,eye;uniform vec4 forme;
void main(){
  float l=.42+.58*max(0.,dot(normalize(n),sun)),jour=mix(mix(1.,.78,dusk),.2,night);
  vec3 a=c*c*l*jour;
  if(papier>.5){
    // The candle stands low: the paper is white near it, and red at the top.
    float d=clamp(abs(haut-forme.x)/forme.y,0.,1.),v=max(0.,dot(normalize(n),normalize(eye-p)));
    vec3 chaud=mix(vec3(1.,.80,.42),vec3(.98,.33,.07),smoothstep(.05,.95,d));
    a=mix(a,c*chaud*(.75+.55*v)*souffle*mix(1.25,2.5,max(night,dusk*.6)),feu);
  }else a+=c*vec3(1.,.42,.12)*feu*.5*max(night,dusk*.5)*smoothstep(.3,.0,abs(haut-forme.x));
  gl_FragColor=vec4(a,1.);
}`
const SORTES = [[flottante, [0.13, 0.26]], [ronde, [-0.05, 0.24]], [mineur, [0.1, 0.06]]]

// `porteurs` lists the lights that people carry: they are drawn with their body.
export function lanternes({ parent, light, hero, porteurs = () => [] }) {
  const u = light?.u, now = { value: 0 }, all = new Set(), pools = []
  let base = 0, last = null
  const own = []
  function pool(k) {
    if (pools[k]) return pools[k]
    const [make, forme] = SORTES[k], g0 = make().mesh(new Group(), null).geometry, g = new InstancedBufferGeometry()
    g.index = g0.index
    for (const n of ['position', 'normal', 'pigment']) g.setAttribute(n, g0.attributes[n])
    const place = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(DynamicDrawUsage), feu = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4).setUsage(DynamicDrawUsage)
    g.setAttribute('iPlace', place)
    g.setAttribute('iFeu', feu)
    const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { now, night: u.night, dusk: u.dusk, sun: u.sun, eye: u.eye, forme: { value: new Vector4(...forme, 0, 0) } } }))
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = 4
    parent.add(mesh)
    return (pools[k] = { mesh, g, place, feu })
  }
  return {
    all,
    // `feu` goes from 0 to 1 by itself towards `but`; `force` is what it gives to the street.
    // The street only has a few places: with `rang` under 1, a far lamp passes before near ones.
    pose({ sorte = FLOTTANTE, x, y, z, yaw = 0, taille = 1, feu = 1, force = 1, rang = 1 }) {
      const l = { rang, sorte, x, y, z, yaw, taille, feu, but: feu, force, roulis: 0, tangage: 0, clear: () => all.delete(l) }
      all.add(l)
      return l
    },
    update(dt, o) {
      now.value += dt
      const n = [0, 0, 0]
      for (const l of all) {
        l.feu += (l.but - l.feu) * (1 - Math.exp(-dt * 5))
        if (!parent) continue
        const q = pool(l.sorte), i = n[l.sorte]
        if (i >= MAX) continue
        n[l.sorte]++
        q.place.setXYZW(i, l.x - o.x, l.y - o.y, l.z - o.z, l.yaw)
        q.feu.setXYZW(i, l.feu, l.taille, l.roulis, l.tangage)
      }
      pools.forEach((q, k) => {
        q.g.instanceCount = n[k]
        q.mesh.visible = n[k] > 0
        q.place.needsUpdate = q.feu.needsUpdate = true
      })
    },
    // Just before the picture: the street keeps its own lamps, ours come after.
    // The game only rewrites its list when the hero walks, so what we added is told apart.
    eclaire(o) {
      if (!u?.bazaar) return
      const lamps = u.bazaar.value
      if (!last || u.lampCount.value !== last.n || (last.n > base && (lamps[base].x !== last.x || lamps[base].z !== last.z))) base = u.lampCount.value
      const h = hero()
      own.length = 0
      for (const l of all) if (l.feu > 0.05 && l.force > 0) {
        const d = (l.x - h.x) ** 2 + (l.z - h.z) ** 2
        if (d * l.rang < 26 ** 2) own.push([d * l.rang, l])
      }
      for (const f of porteurs()) {
        const d = (f.p.x - h.x) ** 2 + (f.p.z - h.z) ** 2
        if (d < 26 ** 2) own.push([d, { x: f.p.x - 0.3 * Math.sin(f.yaw), y: f.p.y + hautLampe(f), z: f.p.z - 0.3 * Math.cos(f.yaw), force: f.kit === 'lanterne' ? 1 : 0.75, feu: 1 }])
      }
      own.sort((a, b) => a[0] - b[0])
      let i = Math.min(base, lamps.length - 8)
      const first = i
      for (const [d, l] of own) {
        if (i >= lamps.length) break
        // Two flames side by side make one light.
        let near = false
        for (let j = first; j < i && !near; j++) near = (l.x - o.x - lamps[j].x) ** 2 + (l.z - o.z - lamps[j].z) ** 2 < 2.2
        if (!near) lamps[i++].set(l.x - o.x, l.y - o.y + 0.25, l.z - o.z, 0.85 * l.force * l.feu * Math.min(1, (26 - Math.sqrt(d)) * 0.142))
      }
      base = first
      u.lampCount.value = i
      last = { n: i, x: lamps[first]?.x, z: lamps[first]?.z }
    },
    clear() {
      all.clear()
      for (const q of pools) if (q) q.g.instanceCount = 0, q.mesh.visible = false
      if (u?.lampCount && last && u.lampCount.value === last.n) u.lampCount.value = base
      last = null
    },
    dispose() {
      this.clear()
      for (const q of pools) if (q) q.mesh.removeFromParent(), q.g.dispose(), q.mesh.material.dispose()
      pools.length = 0
    },
  }
}
