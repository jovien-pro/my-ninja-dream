import { AddEquation, BackSide, BoxGeometry, CustomBlending, DstColorFactor, Mesh, OneFactor, PlaneGeometry, ShaderMaterial, Vector3, ZeroFactor } from 'three'

// A night that ends inside a phase. The town only knows three hours and jumps
// from one to the next, so the way between two of them is made of things laid
// over it: a sky of our own in front of the stars, a gain on everything that has
// already been drawn, and a moon that loses its strength where it stands. From
// 0 to 1 the town is still in its night and nothing ever jumps. Above 1 it is
// really morning, with a sun low in the east: that one is seen, so it is asked
// for behind a cut. Whatever was borrowed is given back as it was found.
const { min, max } = Math
const NUIT = 0.56 // the shaders keep their night above one half
const rampe = (a, b, x) => { const t = min(1, max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
//   gain    what the light of the sky does to people and walls
//   zen, haut, est, ouest    the sky, from above to its two edges
//   braise  what glows where the sun will come;  nue: the clouds
const CLES = [
  { k: 0, gain: [1, 1, 1], zen: [0.005, 0.017, 0.063], haut: [0.012, 0.03, 0.08], est: [0.05, 0.1, 0.13], ouest: [0.02, 0.04, 0.09], braise: [0.01, 0.03, 0.03], nue: [0.02, 0.035, 0.07] },
  { k: 0.25, gain: [1.35, 1.26, 1.12], zen: [0.018, 0.036, 0.09], haut: [0.03, 0.07, 0.12], est: [0.15, 0.27, 0.24], ouest: [0.03, 0.046, 0.1], braise: [0.07, 0.1, 0.05], nue: [0.05, 0.075, 0.11] },
  { k: 0.5, gain: [2.3, 1.78, 1.32], zen: [0.045, 0.088, 0.19], haut: [0.12, 0.175, 0.26], est: [0.6, 0.5, 0.42], ouest: [0.13, 0.13, 0.24], braise: [0.36, 0.2, 0.1], nue: [0.4, 0.26, 0.3] },
  { k: 0.75, gain: [3.7, 2.2, 1.38], zen: [0.085, 0.15, 0.32], haut: [0.3, 0.32, 0.43], est: [1.2, 0.72, 0.47], ouest: [0.32, 0.25, 0.37], braise: [0.8, 0.36, 0.12], nue: [1.1, 0.52, 0.42] },
  { k: 1, gain: [5.3, 2.75, 1.55], zen: [0.15, 0.26, 0.5], haut: [0.5, 0.51, 0.6], est: [1.8, 1.04, 0.52], ouest: [0.48, 0.38, 0.48], braise: [1.5, 0.72, 0.22], nue: [1.9, 0.98, 0.58] },
]
export function teintes(k) {
  const i = CLES.findIndex((c, i) => i === CLES.length - 2 || k < CLES[i + 1].k), a = CLES[i], b = CLES[i + 1], q = min(1, max(0, (k - a.k) / (b.k - a.k)))
  return Object.fromEntries(Object.keys(a).filter((n) => n !== 'k').map((n) => [n, a[n].map((x, j) => x + (b[n][j] - x) * q)]))
}
const plein = `void main(){gl_Position=vec4(position.xy*2.,0.,1.);}`
const plus = `uniform vec3 gain;void main(){gl_FragColor=vec4(gain-1.,0.);}`
// Just in front of the stars, behind everything else.
const voute = `
varying vec3 dir;
void main(){dir=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=vec4(p.xy,p.w*.999995,p.w);}`
const ciel_ = `
varying vec3 dir;
uniform vec3 zen,haut,est,ouest,braise,nue;uniform float voile,now;uniform sampler2D rock;
void main(){
  vec3 d=normalize(dir);
  float y=max(0.,d.y),cote=.5+.5*d.x/max(.001,length(d.xz)),s=max(0.,dot(d,vec3(.9998,.02,0.)));
  vec3 bas=mix(ouest,est,smoothstep(.2,1.,cote));
  vec3 c=mix(bas,haut,smoothstep(0.,.3,y));
  c=mix(c,zen,smoothstep(.16,.85,y));
  // The shadow of the earth goes down on the other side, under a pink belt.
  c+=nue*.14*(1.-cote)*smoothstep(.03,.13,y)*smoothstep(.34,.15,y);
  c+=braise*(.5*pow(s,5.)+.95*pow(s,38.));
  // Long flat clouds, lit from underneath.
  vec2 q=d.xz/(y+.16);
  float n=texture2D(rock,q*vec2(.034,.071)+vec2(now*.0009,.3)).r*.64+texture2D(rock,q*vec2(.11,.23)-now*.0006).r*.36;
  float f=smoothstep(.5,.63,n)*smoothstep(.02,.11,y)*(1.-smoothstep(.5,.95,y));
  c=mix(c,nue*(.7+.75*pow(s,3.)),.72*f);
  gl_FragColor=vec4(c,voile);
}`

export function ciel({ ctx, vu }) {
  const L = vu ? ctx.game?.light : null, u = L?.u, mien = !!(u?.night && u.sun?.value && u.rock) && u.night.value > 0.5
  const me = { k: 0, jour: true, gain: [1, 1, 1], update() {}, clear() {} }
  me.va = (k) => { me.k = k, (me.gain = teintes(min(1, k)).gain); return me }
  if (!mien) return me
  const n0 = u.night.value, d0 = u.dusk.value, lune = u.sun.value.clone(), sol = new Vector3()
  const vec = () => ({ value: new Vector3(1, 1, 1) })
  const U = { gain: vec(), zen: vec(), haut: vec(), est: vec(), ouest: vec(), braise: vec(), nue: vec(), voile: { value: 0 }, now: { value: 0 }, rock: u.rock }
  const pose = (g, o, order) => {
    const m = new Mesh(g, new ShaderMaterial({ uniforms: U, transparent: true, depthWrite: false, ...o }))
    m.frustumCulled = false
    m.matrixAutoUpdate = m.matrixWorldAutoUpdate = false
    m.layers.set(2)
    m.renderOrder = order
    m.visible = false
    ctx.root.add(m)
    return m
  }
  // It multiplies what is there. The alpha of the picture says who is a person: it stays.
  const lumiere = pose(new PlaneGeometry(1, 1), { vertexShader: plein, fragmentShader: plus, depthTest: false, side: 2, blending: CustomBlending, blendEquation: AddEquation, blendSrc: DstColorFactor, blendDst: OneFactor, blendSrcAlpha: ZeroFactor, blendDstAlpha: OneFactor }, -20)
  const dome = pose(new BoxGeometry(2, 2, 2), { vertexShader: voute, fragmentShader: ciel_, side: BackSide }, 0.5)
  let nuit = n0, ecrit = n0, matin = false, cap = 0
  const retourne = () => {
    u.night.value = +(n0 > 0.5), u.dusk.value = +(d0 > 0.5)
    u.sun.value.copy(lune)
  }
  // The town in the morning, for good this time: shadows are drawn again.
  const leve = (k) => {
    const h = 0.05 + 0.2 * (k - 1)
    if (matin && Math.abs(h - cap) < 0.008) return
    cap = h
    u.night.value = 0, u.dusk.value = 1
    u.sun.value.copy(sol.set(1, h * 1.35, -0.13)).normalize()
    L.invalidate()
    matin = true
  }
  me.update = (dt) => {
    U.now.value += dt
    if (me.k > 1) return (lumiere.visible = dome.visible = false), leve(me.k)
    if (matin) matin = false, retourne(), L.invalidate(), (nuit = ecrit = u.night.value)
    const k = me.k, c = teintes(k)
    for (const n in c) U[n].value.set(...c[n])
    lumiere.visible = dome.visible = k > 0.002
    U.voile.value = rampe(0.01, 0.34, k)
    // Somebody else may be holding the night as well: the clearer of the two wins.
    if (u.night.value !== ecrit) nuit = u.night.value
    ecrit = u.night.value = min(nuit, n0 * (1 - (1 - NUIT) * rampe(0, 0.8, k)))
    // The moon keeps its place, so that no shadow has to move; it only pales.
    u.sun.value.copy(lune).multiplyScalar(max(0.02, 1 - rampe(0.06, 0.55, k)))
  }
  me.clear = () => {
    for (const m of [lumiere, dome]) m.removeFromParent(), m.geometry.dispose(), m.material.dispose()
    retourne()
    if (matin) L.invalidate()
  }
  return me
}
