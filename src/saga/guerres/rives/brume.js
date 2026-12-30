import { AdditiveBlending, DynamicDrawUsage, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, PlaneGeometry, ShaderMaterial, Vector3, Vector4 } from 'three'
import { hautLampe } from '../armee/lanternes.js'

// A real mist, and not a grey picture in front of the eye: fourteen soft banks
// in one call. Nine of them are veils around whoever looks, each one reads the
// same drifting clouds at its own distance; five lie on the water and roll by.
// Whoever is close is clear, at six metres they are a shape, and further away
// only the lights are left, as wide pale stains. It opens where it is told to.
const { min, max, exp, hypot, cos, sin } = Math
const ECARTS = [0, 1.3, 2.9, 4.9, 7.4, 10.6, 14.8, 20.5, 28], LOIN = 44, VOILES = ECARTS.length, BANCS = 14 - VOILES
const PRISE = 0.26 // how much one metre of mist takes
const HALOS = 72
// What is left of a shape, `d` metres behind the first veil.
export const passe = (d) => ECARTS.reduce((k, e, i) => (d > e ? k * exp(-PRISE * ((ECARTS[i + 1] ?? LOIN) - e)) : k), 1)

const nuages = `
uniform sampler2D rock;uniform float now,surface;uniform vec3 base;uniform vec4 trou;uniform vec2 puits;
// Everything is read in metres of the map, so that the mist stays where it is
// when the one who looks turns their head.
float epais(vec3 w,out float n){
  vec2 v=vec2(now*.0062,now*.0017);
  float a=texture2D(rock,w.xz*.021+v).r;
  float b=texture2D(rock,vec2(w.x*.8-w.z*.6,w.y*1.5)*.058+v*2.6+a*.2).r;
  float c=texture2D(rock,vec2(w.x*.55+w.z*.83,w.y*2.1)*.15-v*4.1).r;
  n=clamp(.5+2.1*(.5*a+.34*b+.16*c-.5),0.,1.);
  float h=w.y-surface,d=(.3+1.4*n)*mix(1.,.5,smoothstep(3.,13.,h));
  if(puits.x>.01){
    vec2 e=trou.zw-trou.xy,q=w.xz-trou.xy;
    float k=clamp(dot(q,e)/max(.0001,dot(e,e)),0.,1.),r=length(q-e*k)+2.2*(b-.5);
    d*=mix(1.,smoothstep(puits.x*.55,puits.x+1.8,r),puits.y);
  }
  return d;
}`
const vertex = `
attribute vec4 iA,iB;
uniform vec3 eye;
varying vec3 p;varying vec2 q;varying vec4 k;varying float genre;
void main(){
  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),B=vec3(viewMatrix[0][2],viewMatrix[1][2],viewMatrix[2][2]);
  genre=iA.x;q=position.xy*2.;k=iB;
  if(genre<.5){
    // A piece of sphere that fills the picture, at its distance from the eye.
    vec3 v=normalize(vec3(q.x*1.03/projectionMatrix[0][0],q.y*1.03/projectionMatrix[1][1],-1.))*iA.y;
    p=eye+R*v.x+U*v.y+B*v.z;
  }else{
    vec3 s=normalize(vec3(R.x,0.,R.z));
    p=vec3(iA.y,iA.z,iA.w)+s*q.x*iB.x+vec3(0.,1.,0.)*(q.y*iB.y);
  }
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment = `
varying vec3 p;varying vec2 q;varying vec4 k;varying float genre;
uniform float night,dusk,force;uniform vec3 teinte,eye;
${nuages}
void main(){
  vec3 w=p+base;
  float n,d=epais(w,n),h=w.y-surface,a;
  if(genre<.5){
    // The veil starts from nothing where it touches the water, or its foot
    // would draw a circle on the river.
    a=(1.-exp(-k.x*d))*clamp(h/k.y,0.,1.);
  }else{
    float bord=max(0.,1.-dot(q,q));
    a=k.z*bord*bord*smoothstep(.36,.74,n+.34*bord)*min(1.,d)*smoothstep(-.02,.3,h)*smoothstep(1.6,5.,distance(p,eye));
  }
  a*=force;
  if(a<.004)discard;
  vec3 nuit=mix(vec3(.052,.066,.094),vec3(.128,.146,.18),clamp(.16+.7*n+.05*h,0.,1.)),jour=mix(vec3(.44,.49,.53),vec3(.74,.77,.78),n);
  jour=mix(jour,jour*vec3(1.12,.86,.68),dusk);
  gl_FragColor=vec4(mix(jour,nuit,night)*teinte,min(.985,a));
}`
// A light in the mist: a hard point, and all the wet air around it.
const vertexHalo = `
attribute vec4 iL,iC;
uniform vec3 eye;uniform vec2 vue;
varying vec2 q;varying vec4 c;varying vec3 p;varying float pres,bas;
void main(){
  vec3 R=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),U=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),v=eye-iL.xyz;
  float D=max(.2,length(v)),r=iL.w*mix(.42,2.5,smoothstep(1.5,17.,D));
  q=position.xy*2.;c=iC;
  pres=smoothstep(.8,7.,D);
  bas=mix(.34,1.15,smoothstep(5.,16.,D));
  c.a*=(1.-smoothstep(vue.y*.5,vue.y,D-vue.x))*(.3+.7*pres);
  // Far away it hangs a little nearer than its flame, over whoever holds it.
  // Close by it stays where it is: a lamp behind a back lights the edges of it.
  p=iL.xyz+v/D*min(.55*r,D*.35)*smoothstep(3.,9.,D)+(R*q.x+U*q.y)*r;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragmentHalo = `
varying vec2 q;varying vec4 c;varying vec3 p;varying float pres,bas;
uniform float force,night;
${nuages}
void main(){
  float n,d=epais(p+base,n),r=length(q)*(1.+.26*(n-.5));
  if(r>1.||c.a<.004)discard;
  // It fades before the water, that would cut it along a ruler.
  float bord=(1.-r)*smoothstep(-.02,bas,p.y+base.y-surface),air=exp(-r*r*4.6)*bord*(.55+.9*n),coeur=exp(-r*r*mix(60.,150.,pres))*min(1.,bord*1.4);
  gl_FragColor=vec4((c.rgb*air*.5+mix(c.rgb,vec3(1.),.5)*coeur*1.1)*c.a*force*mix(.3,1.,night),1.);
}`

//   force, but     how much mist there is, and where it goes by itself; `vite` per second
//   film           metres in front of a camera of film that stay clear
//   teinte         [r, g, b] times the grey of the night
//   fixe           metres of clear air, when a phase knows better: a veil that crosses
//                  a bridge cuts it along a line (see `cale`)
export function brume(t, { force = 1, film = 4.4, portee = 20, surface = -0.62, z0 = 17.4, z1 = 30.6 } = {}) {
  const { ctx } = t, u = ctx.game?.celMat?.uniforms, halos = new Set()
  const base = () => { const p = ctx.root?.position; return p ? { x: -p.x, y: -p.y, z: -p.z } : { x: 0, y: 0, z: 0 } }
  const me = {
    force, but: force, vite: 0.7, film, portee, teinte: [1, 1, 1], recul: 6, fixe: null, trou: null, halos,
    // The clear air that leaves a veil just in front of something `d` metres away.
    cale: (d, but = 6) => ECARTS.reduce((a, e) => (Math.abs(d - 0.35 - e - but) < Math.abs(a - but) ? d - 0.35 - e : a), 99),
    // A light that shows through. `suit` moves by itself: x, y, z, and `feu` if it can go out.
    halo({ x = 0, y = 1, z = 0, teinte = [1, 0.6, 0.27], force = 1, taille = 1, suit = null }) {
      const l = { x, y, z, teinte, force, taille, suit, clear: () => halos.delete(l) }
      halos.add(l)
      return l
    },
    // Clear air: a well, or a corridor when a second point is given.
    ouvre(x, z, r, { x2 = x, z2 = z, vite = 1.6, sec = false } = {}) {
      me.trou = { x, z, x2, z2, r: sec ? r : me.trou?.r ?? 0, but: r, vite }
      return me
    },
    ferme(vite = 1.6) { if (me.trou) me.trou.but = 0, me.trou.vite = vite; return me },
    // What is left of somebody `d` metres from the hero, for whoever writes the rules.
    voit: (d) => 1 - me.force * (1 - passe(d - 1.5)),
    // The lights of the crowd. A phase may write its own.
    extra(met) {
      for (const f of t.b.tous) {
        if (f.eteint || f.shown === false || !(f.kit === 'lanterne' || f.kit === 'lampe' || f.basse)) continue
        const h = f.kit === 'lanterne'
        met(f.p.x - 0.3 * sin(f.yaw), f.p.y + hautLampe(f), f.p.z - 0.3 * cos(f.yaw), h ? 0.62 : 0.46, h ? [1, 0.7, 0.4] : [1, 0.47, 0.17], 1)
      }
      for (const l of t.lampes.all) if (l.feu > 0.05) met(l.x, l.y + 0.16 * l.taille, l.z, 0.6 * l.feu * l.force, [1, 0.6, 0.27], 0.9)
    },
    clear() {},
  }
  let dessine = null
  const p = {
    update(dt) {
      me.force += (me.but - me.force) * (1 - exp(-dt * me.vite * 2))
      const o = me.trou
      if (o) {
        o.r += max(-o.vite * dt, min(o.vite * dt, o.but - o.r))
        if (o.r <= 0 && !o.but) me.trou = null
      }
      dessine?.(dt)
    },
    clear: () => me.clear(),
  }
  t.props.add(p)
  if (!t.vu || !u?.rock || !u.eye) return me

  const buf = (n) => new InstancedBufferAttribute(new Float32Array(n * 4), 4).setUsage(DynamicDrawUsage), clair = new Vector3(), ici = new Vector3()
  const U = {
    rock: u.rock, night: u.night, dusk: u.dusk, eye: u.eye, now: { value: 0 }, force: { value: 1 }, teinte: { value: me.teinte }, base: { value: new Vector3() }, surface: { value: surface },
    trou: { value: new Vector4() }, puits: { value: [0, 1] }, vue: { value: [4, portee] },
  }
  const make = (plan, names, count, vertexShader, fragmentShader, blending, order) => {
    const g = new InstancedBufferGeometry()
    g.index = plan.index
    g.setAttribute('position', plan.attributes.position)
    const attrs = names.map((n) => { const a = buf(count); g.setAttribute(n, a); return a })
    const mesh = new Mesh(g, new ShaderMaterial({ vertexShader, fragmentShader, uniforms: U, blending, transparent: true, depthWrite: false }))
    mesh.material.side = 2
    mesh.frustumCulled = false
    mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
    mesh.layers.set(2)
    mesh.renderOrder = order // over the strokes on the water, under the signs and the dust
    ctx.root.add(mesh)
    return { g, mesh, attrs, plan }
  }
  const voiles = make(new PlaneGeometry(1, 1, 18, 10), ['iA', 'iB'], 14, vertex, fragment, NormalBlending, 18), taches = make(new PlaneGeometry(1, 1), ['iL', 'iC'], HALOS, vertexHalo, fragmentHalo, AdditiveBlending, 20)
  const bancs = Array.from({ length: BANCS }, (_, i) => ({ x: i * 7.4, z: z0 + ((i * 5.3) % (z1 - z0)), w: 4.6 + 1.7 * sin(i * 2.4), h: 0.72 + 0.2 * cos(i * 3.1), v: 0.22 + 0.05 * (i % 3) }))
  dessine = (dt) => {
    const o = base(), h = t.hero(), e = u.eye.value
    U.now.value += dt
    U.force.value = me.force
    U.teinte.value = me.teinte
    U.base.value.set(o.x, o.y, o.z)
    voiles.mesh.visible = taches.mesh.visible = me.force > 0.01
    if (!voiles.mesh.visible) return
    // While one plays, the clear air is counted from the hero, not from the lens.
    const loin = e.distanceTo(ici.set(h.x - o.x, h.y - o.y + 1.2, h.z - o.z)), but = me.fixe ?? (t.film ? me.film : max(3, min(9, loin + 1.5)))
    me.recul += (but - me.recul) * (t.film || me.fixe !== null || Math.abs(but - me.recul) > 3 ? 1 : 1 - exp(-dt * 4))
    U.vue.value[0] = t.film ? 0 : loin
    U.vue.value[1] = me.portee
    const q = me.trou
    if (q) U.trou.value.set(q.x, q.z, q.x2, q.z2)
    U.puits.value[0] = q?.r ?? 0
    const haut = max(0.5, e.y + o.y - surface), list = []
    for (let i = 0; i < VOILES; i++) {
      const r = me.recul + ECARTS[i], suite = me.recul + (ECARTS[i + 1] ?? LOIN)
      list.push([r, [0, r, 0, 0], [PRISE * (suite - r), max(0.12, haut * (1 - r / suite)), 0, 0]])
    }
    for (const c of bancs) {
      // They go with the river, and come back upstream of whoever walks.
      c.x -= c.v * dt
      const x = e.x + ((((c.x - o.x - e.x + 17) % 34) + 34) % 34) - 17
      clair.set(x, surface - o.y + c.h * 0.62, c.z - o.z)
      list.push([clair.distanceTo(e), [1, clair.x, clair.y, clair.z], [c.w, c.h, 0.5, 0]])
    }
    list.sort((a, b) => b[0] - a[0])
    const [A, B] = voiles.attrs
    list.forEach(([, a, b], i) => { A.setXYZW(i, ...a), B.setXYZW(i, ...b) })
    voiles.g.instanceCount = list.length
    A.needsUpdate = B.needsUpdate = true
    let n = 0
    const [L, C] = taches.attrs, met = (x, y, z, f, c, taille = 1) => {
      if (n >= HALOS || f < 0.01 || hypot(x - o.x - e.x, z - o.z - e.z) > me.portee + 9) return
      L.setXYZW(n, x - o.x, y - o.y, z - o.z, taille)
      C.setXYZW(n, c[0], c[1], c[2], f)
      n++
    }
    for (const l of halos) {
      const s = l.suit ?? l
      met(s.x, s.y ?? l.y, s.z, l.force * (l.suit?.feu ?? 1), l.teinte, l.taille)
    }
    me.extra?.(met)
    taches.g.instanceCount = n
    taches.mesh.visible = n > 0
    L.needsUpdate = C.needsUpdate = true
  }
  me.clear = () => { for (const q of [voiles, taches]) q.mesh.removeFromParent(), q.g.dispose(), q.plan.dispose(), q.mesh.material.dispose() }
  return me
}
