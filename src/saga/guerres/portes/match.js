import { BufferAttribute, BufferGeometry, Group, Mesh, ShaderMaterial, Vector3, Vector4 } from 'three'
import { Batch, CLOTH, GOLD, METAL, TAU, V, WOOD, array, cos, sin, tint } from '../../../geo.js'

// What it takes to make five armies run: a satchel, a snack, a sock, the hook
// that fished it out, the chain of a harbour, a net, and a mist that only comes
// up to the shoulders.
const wave = (i) => 0.5 + 0.5 * sin(i * 12.9898 + 4.1)
const garde = (t, g, plus = null) => (t.props.add({ update: plus ?? (() => {}), clear() { g.removeFromParent(), g.traverse((o) => o.geometry?.dispose()) } }), g)
const monte = (t, b, { la = true } = {}) => { const g = new Group(); if (t.vu) b.mesh(g, t.ctx.game.celMat), la && t.ctx.root.add(g); return garde(t, g) }

// Kaede's satchel: saddle leather gone soft at the corners, a flap with a tongue,
// a strap mended twice, and a name on the back that somebody else wrote there.
export function sacoche(t, { nom = false } = {}) {
  const b = new Batch(), r = new Batch(), g = new Group(), rabat = new Group(), CUIR = 0x9a5a30
  if (t.vu) {
    const profil = (y) => { const k = (y + 0.13) / 0.26; return [0.158 + 0.012 * sin(k * Math.PI), 0.052 + 0.03 * sin(k * Math.PI) - 0.012 * k] }
    b.skin(array(8, (j) => { const y = -0.13 + (0.26 * j) / 7, [w, d] = profil(y); return array(25, (i) => { const a = (i * TAU) / 24, c = cos(a), s = sin(a), e = (v) => Math.sign(v) * Math.abs(v) ** 0.42; return V(w * e(s), y + 0.006 * sin(i * 1.7) * (j / 7), d * e(c)) }) }), (i, j) => tint(CUIR, 0.82 + 0.16 * wave(i * 3 + j)), CLOTH)
    b.box(0, -0.13, 0, 0.29, 0.012, 0.088, tint(CUIR, 0.66), 0.006, CLOTH)
    // Dark inside, whatever people hoped.
    b.box(0, 0.108, 0, 0.27, 0.008, 0.07, 0x2a1a12, 0, CLOTH)
    // Seams, one of which was done by a child with the wrong thread.
    for (const s of [-1, 1]) for (let i = 0; i < 9; i++) b.box(s * 0.153, -0.11 + 0.026 * i, 0.066, 0.004, 0.013, 0.004, s > 0 && i > 4 ? 0x3f7fb0 : 0xe2c48c, 0, CLOTH)
    for (const s of [-1, 1]) b.place(s * 0.166, 0.085, 0, [0, Math.PI / 2, 0], () => b.ring(0, 0, 0, 0.02, 0.02, 0.005, 0xb99a4d, GOLD, 14, 6))
    b.pipe([V(-0.166, 0.1, 0), V(-0.2, 0.25, 0.02), V(-0.13, 0.42, 0.03), V(0, 0.47, 0.02), V(0.13, 0.42, 0.01), V(0.2, 0.25, 0), V(0.166, 0.1, 0)], 0.011, tint(CUIR, 0.74), CLOTH, 7)
    for (const [x, y] of [[-0.17, 0.36], [0.182, 0.3]]) b.ball(x, y, 0.02, 0.018, 0.024, 0.016, 0x7b2f45, CLOTH, 9)
    if (nom) for (let i = 0; i < 6; i++) b.place(-0.09 + 0.034 * i, 0.01 - 0.008 * (i % 2), -0.084, [0, 0, 0.16 * (wave(i) - 0.5)], () => { b.box(0, 0, 0, 0.006, 0.05, 0.004, 0xf6ead0, 0, CLOTH), b.box(0.007, 0.012 * (i % 3 - 1), 0, 0.02, 0.006, 0.004, 0xf6ead0, 0, CLOTH) })
    // The flap, hinged at the back.
    for (const s of [0, 1]) r.skin(array(7, (j) => array(9, (i_) => { const i = s ? 8 - i_ : i_; const k = j / 6, x = 0.165 * (i / 4 - 1) * (1 - 0.08 * k * k), q = k * 0.27; return V(x, (q < 0.13 ? 0.012 * sin((q / 0.13) * Math.PI) : -(q - 0.13)) - 0.006 * s, (q < 0.13 ? q : 0.135 + 0.012 * sin(k * 5)) - 0.006 * s) })), (i, j) => tint(s ? 0x6b3f26 : CUIR, 0.96 + 0.12 * wave(i * 5 + j)), CLOTH, true, false)
    r.box(0, -0.1, 0.148, 0.03, 0.11, 0.008, tint(CUIR, 0.62), 0.003, CLOTH), r.box(0, -0.142, 0.151, 0.046, 0.03, 0.01, 0xb99a4d, 0.003, GOLD)
    b.mesh(g, t.ctx.game.celMat), r.mesh(rabat, t.ctx.game.celMat), t.ctx.root.add(g)
  }
  rabat.position.set(0, 0.128, -0.062)
  g.add(rabat)
  g.rotation.order = 'YXZ'
  return Object.assign(garde(t, g), { rabat })
}
// Two rice balls in a leaf, tied with a straw. One of them has already been tasted.
export function gouter(t) {
  const b = new Batch()
  if (t.vu) {
    for (const s of [0, 1]) b.skin(array(5, (j) => array(9, (i_) => { const i = s ? 8 - i_ : i_; return V(0.11 * (i / 4 - 1), 0.012 * Math.abs(i / 4 - 1) ** 2 + 0.004 * sin(j * 2 + i) - 0.005 * s, 0.06 * (j / 2 - 1)) })), (i) => tint(0x4d7a3a, 0.8 + 0.3 * wave(i)), CLOTH, true, false)
    for (const s of [-1, 1]) {
      b.place(s * 0.045, 0.045, 0, [0, 0.3 * s, 0.05 * s], () => b.skin(array(6, (j) => { const k = j / 5 - 0.5; return array(17, (i) => { const a = (i * TAU) / 16, q = 0.036 + 0.009 * cos(3 * a), w = Math.sqrt(Math.max(0.02, 1 - (1.72 * k) ** 2)); return V(q * sin(a) * w, q * cos(a) * w, -0.05 * k) }) }), (i, j) => tint(0xf6f1e4, 0.94 + 0.08 * wave(i * 7 + j)), CLOTH))
      b.box(s * 0.045, 0.026, 0, 0.034, 0.036, 0.054, 0x1f2a24, 0.004, CLOTH)
    }
    b.ball(0.062, 0.078, 0.014, 0.016, 0.012, 0.014, 0xb0453a, CLOTH, 9)
  }
  const g = monte(t, b)
  g.visible = false
  return g
}
// Striped, darned at the heel, alone.
export function chaussette(t) {
  const b = new Batch()
  if (t.vu) {
    b.pipe([V(0, 0.16, 0), V(0, 0.09, 0.002), V(0, 0.03, 0.004), V(0, -0.03, 0), V(0, -0.06, -0.028), V(0, -0.066, -0.075), V(0, -0.062, -0.115)], [0.034, 0.033, 0.031, 0.034, 0.034, 0.031, 0.016], (i, j) => (j % 2 ? 0xd9d2bd : 0xa5482c), CLOTH, 12)
    b.pipe(array(13, (i) => V(0.034 * sin((i * TAU) / 12), 0.162, 0.034 * cos((i * TAU) / 12))), 0.006, 0xa5482c, CLOTH, 6)
    for (let i = 0; i < 4; i++) b.box(-0.012 + 0.008 * i, -0.05, 0.03, 0.004, 0.03, 0.004, 0x3f7fb0, 0, CLOTH)
  }
  const g = monte(t, b)
  g.visible = false
  return g
}
// A boathook of the Mist: four metres of ash and a copper beak, along -z.
export function gaffe(t) {
  const b = new Batch()
  if (t.vu) {
    b.pipe(array(9, (i) => V(0.006 * sin(i * 1.4), 0.006 * cos(i), 4 - 0.5 * i)), array(9, (i) => 0.021 - 0.0004 * i), (i, j) => tint(0xb18a5a, 0.86 + 0.14 * wave(i + j * 3)), WOOD, 9)
    b.lathe(0, 0, 0, [[-0.02, 0.001]], 0xb5653a, METAL, 6)
    b.pipe([V(0, 0, 0.12), V(0, 0, -0.06), V(0, 0.004, -0.2)], [0.029, 0.027, 0.012], 0xb5653a, METAL, 10)
    b.pipe([V(0, 0, -0.03), V(0, -0.05, -0.09), V(0, -0.115, -0.085), V(0, -0.135, -0.02), V(0, -0.115, 0.03)], [0.017, 0.016, 0.014, 0.011, 0.003], 0xc77f52, METAL, 9)
    for (let k = 0; k < 5; k++) b.place(0, 0, 0.16 + 0.018 * k, [0, 0, 0], () => b.ring(0, 0, 0, 0.026, 0.026, 0.006, 0xd9c79a, CLOTH, 14, 5))
  }
  const g = monte(t, b)
  g.rotation.order = 'YXZ'
  return g
}
// The harbour chain, on a line from a to c: one piece, because every link would be
// one more thing to draw. `haut` is where it hangs, 0 on the grass.
export function chaine(t, a, c) {
  const l = Math.hypot(c.x - a.x, c.z - a.z), cap = Math.atan2(c.x - a.x, c.z - a.z), n = Math.round(l / 0.3), b = new Batch()
  const me = { a, b: c, haut: 0, but: 0.34, choc: 0 }
  if (t.vu) {
    for (let i = 0; i < n; i++) {
      const k = (i + 0.5) / n, x = a.x + (c.x - a.x) * k, z = a.z + (c.z - a.z) * k
      b.place(x, t.sol(x, z) + 0.05 + 0.13 * (1 - sin(k * Math.PI)), z, [0, cap, i % 2 ? Math.PI / 2 : 0.1 * (wave(i) - 0.5)], () => {
        const rond = array(13, (q) => { const u = (q * TAU) / 12; return V(0.062 * Math.sign(cos(u)) * Math.abs(cos(u)) ** 0.8, 0, 0.17 * sin(u)) })
        b.pipe(rond, 0.026, (q, u) => tint(0x747b80, 0.78 + 0.26 * wave(i * 3 + q) + 0.05 * u), METAL, 6)
      })
    }
    // Two bollards that three people brought on their shoulders.
    for (const p of [a, c]) { const y = t.sol(p.x, p.z); b.lathe(p.x, y - 0.1, p.z, [[0, 0.17], [0.55, 0.15], [0.6, 0.21], [0.7, 0.2], [0.74, 0.02]], tint(0x5c4632, 0.95), WOOD, 14), b.place(p.x, y + 0.34, p.z, [0, 0, 0], () => b.lathe(0, 0, 0, [[-0.05, 0.16], [-0.03, 0.19], [0.03, 0.19], [0.05, 0.16]], 0x747b80, METAL, 14)) }
  }
  const g = monte(t, b)
  t.props.add({ clear() {}, update(dt, time) {
    me.haut += (me.but - me.haut) * (1 - Math.exp(-dt * (me.but < me.haut ? 14 : 6)))
    me.choc *= Math.exp(-dt * 3)
    g.position.y = me.haut + 0.05 * me.choc * sin(time * 31)
  } })
  // Which side of the chain somebody is on: 0 beyond its ends.
  me.cote = (x, z) => { const u = (x - a.x) * (c.x - a.x) + (z - a.z) * (c.z - a.z); return u < 0 || u > l * l ? 0 : Math.sign((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) }
  me.loin = (x, z) => Math.abs((x - a.x) * (c.z - a.z) - (z - a.z) * (c.x - a.x)) / l
  return me
}
// A fishing net that comes down from a boom, and goes up again with people in it.
export function nasse(t, r = 2.3) {
  const b = new Batch()
  if (t.vu) {
    const at = (i, j) => { const a = (i * TAU) / 16 + 0.08 * (j % 2), k = j / 6, q = r * (0.12 + 0.88 * Math.sin((k * Math.PI) / 2)); return V(q * sin(a), 1.9 * (1 - k * k), q * cos(a)) }
    for (let i = 0; i < 16; i++) for (const s of [0, 1]) b.pipe(array(7, (j) => at(i + (s ? j : -j) * 0.5, j)), 0.013, tint(0xb9a779, 0.86 + 0.2 * wave(i + s)), CLOTH, 5)
    b.pipe(array(33, (i) => { const p = at(i / 2, 6); return V(p.x, 0.02, p.z) }), 0.034, 0x8a6a3c, CLOTH, 7)
    for (let i = 0; i < 12; i++) b.ball(r * sin((i * TAU) / 12), 0.03, r * cos((i * TAU) / 12), 0.075, 0.06, 0.075, 0xc98a3a, WOOD, 9)
    b.pipe([V(0, 1.86, 0), V(0.02, 4, 0), V(0, 12, 0)], 0.026, 0x9a8458, CLOTH, 7)
  }
  const g = monte(t, b)
  g.visible = false
  return g
}

// ---- a mist that stops at the shoulders --------------------------------------
// Seven sheets of the same drifting cloud, one above the other, read in metres of
// the map. From above, heads and lanterns come out of it, and the ground does not.
// It is thin around whoever plays, and it takes the colour of the lamps in it.
const FEUILLES = 7, LAMPES = 10
const vertex = `
attribute float rang;
uniform vec3 base,eye;uniform float haut;
varying vec3 w;varying float k;
void main(){
  vec4 p=vec4(position,1.);
  k=rang;
  w=p.xyz+base;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const fragment = `
varying vec3 w;varying float k;
uniform sampler2D rock;uniform float now,night,force;uniform vec4 clair,couloir,bord;uniform vec4 feux[${LAMPES}];
void main(){
  vec2 v=vec2(now*.0093,now*.0031);
  float a=texture2D(rock,w.xz*.034+v+k*.013).r,b=texture2D(rock,vec2(w.x*.8-w.z*.6,w.x*.6+w.z*.8)*.082-v*1.9+k*.021).r,c=texture2D(rock,w.xz*.23+v*4.).r;
  float n=clamp(.5+2.3*(.5*a+.36*b+.14*c-.5),0.,1.);
  // Torn at the top, whole at the feet.
  float d=smoothstep(k*.72-.12,k*.72+.4,n);
  float r=distance(w.xz,clair.xy)+1.6*(b-.5);
  d*=mix(clair.w,1.,smoothstep(clair.z*.62,clair.z+1.5,r));
  if(couloir.w>.01){
    vec2 e=vec2(-27.,21.),q=w.xz-couloir.xy;
    float u=clamp(dot(q,e)/dot(e,e),0.,1.);
    d*=mix(1.,smoothstep(couloir.z*.7,couloir.z+1.4,length(q-e*u)+1.2*(b-.5)),couloir.w);
  }
  vec2 z=abs(w.xz-bord.xy)/bord.zw;
  d*=1.-smoothstep(.72,1.,length(z));
  float al=(1.-exp(-.36*d))*force;
  if(al<.006)discard;
  vec3 lum=vec3(0.);
  for(int i=0;i<${LAMPES};i++){float q=distance(w.xz,feux[i].xy);lum+=feux[i].z*exp(-q*q*.11)*vec3(1.,.55,.22);}
  vec3 nuit=mix(vec3(.066,.082,.12),vec3(.17,.196,.25),clamp(.2+.6*n+.25*k,0.,1.))+lum*(.2+.3*n),jour=mix(vec3(.5,.54,.57),vec3(.78,.8,.8),n);
  gl_FragColor=vec4(mix(jour,nuit,night),al);
}`
export function nappe(t, { x = -4.5, z = 165.5, w = 27, d = 21, haut = 1.75 } = {}) {
  const { ctx } = t, u = ctx.game?.celMat?.uniforms
  // `vue` metres of clear air around `ou`, `reste` of the mist is left in it.
  const me = { force: 0, but: 1, vue: 5, reste: 0.1, ou: { x, z }, couloir: 0, large: 4, feux: [], vite: 0.5, clear() {} }
  let dessine = null
  t.props.add({ update(dt) { me.force += (me.but - me.force) * (1 - Math.exp(-dt * me.vite * 2)); dessine?.(dt) }, clear: () => me.clear() })
  if (!t.vu || !u?.rock || typeof document === 'undefined') return me
  const N = 20, P = [], K = [], I = []
  for (let f = 0; f < FEUILLES; f++) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) {
    const X = x + w * ((2 * i) / N - 1), Z = z + d * ((2 * j) / N - 1), k = f / (FEUILLES - 1), n = f * (N + 1) ** 2 + j * (N + 1) + i
    P.push(X, t.sol(X, Z) + 0.12 + haut * k, Z), K.push(k)
    if (i < N && j < N) I.push(n, n + N + 1, n + 1, n + 1, n + N + 1, n + N + 2)
  }
  const g = new BufferGeometry(), o = ctx.root.position
  for (let i = 0; i < P.length; i += 3) P[i] += o.x, P[i + 1] += o.y, P[i + 2] += o.z
  g.setAttribute('position', new BufferAttribute(new Float32Array(P), 3)), g.setAttribute('rang', new BufferAttribute(new Float32Array(K), 1)), g.setIndex(I)
  const U = { rock: u.rock, night: u.night, eye: u.eye, now: { value: 0 }, force: { value: 0 }, haut: { value: haut }, base: { value: new Vector3(-o.x, -o.y, -o.z) }, clair: { value: new Vector4() }, couloir: { value: new Vector4(12, 153, 4, 0) }, bord: { value: new Vector4(x, z, w, d) }, feux: { value: array(LAMPES, () => new Vector4()) } }
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: U, transparent: true, depthWrite: false }))
  mesh.material.side = 2
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
  mesh.layers.set(2)
  mesh.renderOrder = 18
  ctx.root.add(mesh)
  dessine = (dt) => {
    U.now.value += dt
    U.force.value = me.force
    mesh.visible = me.force > 0.01
    const q = U.clair.value, k = 1 - Math.exp(-dt * 7)
    q.set(q.x ? q.x + (me.ou.x - q.x) * k : me.ou.x, q.y ? q.y + (me.ou.z - q.y) * k : me.ou.z, q.z + (me.vue - q.z) * (1 - Math.exp(-dt * 2)), me.reste)
    U.couloir.value.z = me.large, U.couloir.value.w += (me.couloir - U.couloir.value.w) * (1 - Math.exp(-dt * 1.4))
    for (let i = 0; i < LAMPES; i++) { const l = me.feux[i]; l ? U.feux.value[i].set(l.x, l.z, (l.feu ?? 1) * (l.force ?? 1), 0) : U.feux.value[i].set(0, 0, 0, 0) }
  }
  me.clear = () => { mesh.removeFromParent(), g.dispose(), mesh.material.dispose() }
  return me
}
