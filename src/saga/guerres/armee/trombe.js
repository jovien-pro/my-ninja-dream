import { BufferAttribute, Group, InstancedBufferAttribute, InstancedBufferGeometry, Mesh, NormalBlending, ShaderMaterial, Vector3, Vector4 } from 'three'
import { Batch, V, WOOD } from '../../../geo.js'

// Columns of sand that somebody blows up from the ground. Each one is two skins
// of torn sand turning inside one another, a hundred puffs that climb around
// them, and sixty threads of grains. They lean, they breathe, and when nobody
// blows any more they come down.
//   const T = trombes({ parent, light, floor })
//   const c = T.pose({ x, z, r: 4, haut: 22 })    c.but = 1 … 0
//   c.rythme(age) → 0 … 1    c.penche, c.cap      c.dedans(p) → how much it lifts at p
const { sin, cos, min, max, hypot, PI } = Math, TAU = PI * 2
const MAX = 6, TOUR = 40, HAUTEUR = 26, BOUFFEES = 100, GRAINS = 60
const commun = `
uniform vec4 lieu[${MAX}],sens[${MAX}],vie[${MAX}];uniform vec3 origine;
float large(float u){return (.3+.7*smoothstep(0.,.24,u))*(1.+.38*u*u);}
// The axis bends more at the top than at the foot.
vec3 axe(int k,float u,float t){
  vec4 L=lieu[k],S=sens[k];
  vec2 d=S.xy*(.35*u+.65*u*u)*S.z+vec2(sin(u*4.2-t*1.1),cos(u*3.7-t*.9))*.55*u;
  return vec3(L.x+d.x,L.y+u*S.z*mix(.3,1.,vie[k].x),L.z+d.y)-origine;
}`
const peau = {
  vertex: `
attribute vec2 aQui;varying vec2 q;varying float a,k_,face,haut;varying vec3 p;
uniform vec3 eye;${commun}
void main(){
  int k=int(aQui.x);vec4 v=vie[k];
  float u=position.y,t=v.y*(1.+.35*aQui.y),w=position.x*6.28318+t*(.8-.3*u);
  float r=lieu[k].w*large(u)*mix(1.,.62,aQui.y)*(.94+.06*sin(w*3.+u*9.))*mix(.55,1.,v.x);
  vec3 n=vec3(sin(w),0.,cos(w)),c=axe(k,u,t);
  p=c+n*r;q=vec2(position.x,u);a=v.x;k_=v.z+aQui.y*.37;haut=u;
  vec3 e=eye-p;face=abs(dot(normalize(vec3(e.x,0.,e.z)+1e-4),n));
  gl_Position=v.x<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(p,1.);
}`,
  fragment: `
varying vec2 q;varying float a,k_,face,haut;varying vec3 p;
uniform sampler2D rock;uniform vec3 eye;uniform vec2 pres;uniform float night,dusk,now;
void main(){
  float n=texture2D(rock,vec2(q.x*3.+.4*q.y+k_,q.y*1.5-now*.42)).r*.6+texture2D(rock,vec2(q.x*5.-.6*q.y,q.y*2.9-now*.71+k_)).r*.4;
  float fil=texture2D(rock,vec2(q.x*17.+q.y*1.4,q.y*.7-now*.6+k_*3.)).r;
  float o=a*smoothstep(.02,.62,face)*smoothstep(0.,.05,q.y)*(1.-smoothstep(.6,1.,q.y+.5*(n-.5)))*smoothstep(.3,.68,n*.75+fil*.32);
  o*=.66*smoothstep(pres.x,pres.y,distance(eye,p));
  if(o<.008)discard;
  vec3 tone=vec3(.79,.62,.42)*(.55+.62*n+.28*fil);
  tone*=mix(vec3(1.),vec3(.27,.33,.52),night)*mix(vec3(1.),vec3(1.06,.76,.6),dusk);
  // Lanterns and helmets of a battle light its foot from below.
  tone+=vec3(1.,.5,.19)*pow(1.-q.y,5.)*(.1+.22*n)*max(night,.4*dusk);
  gl_FragColor=vec4(tone,o);
}`,
}
const bouffee = {
  vertex: `
attribute vec4 aGrain;varying vec2 q;varying float a,s,haut,fin;varying vec3 p;
${commun}
void main(){
  int k=int(aGrain.w);vec4 L=lieu[k],v=vie[k];
  bool g=aGrain.y>1.;
  float e=fract(aGrain.y),t=v.y,u=fract(aGrain.x+t*(g?.3+.2*e:.15+.1*e)),w=6.28318*(aGrain.z+t*(.17+.12*e)+u*1.3);
  float r=L.w*large(u)*(g?.35+.75*fract(e*7.3):.5+.6*fract(e*5.1));
  p=axe(k,u,t)+vec3(sin(w)*r,.35*sin(t*2.+aGrain.z*40.),cos(w)*r);
  q=position.xy*2.;s=aGrain.x;haut=u;fin=g?1.:0.;
  a=v.x*smoothstep(0.,.09,u)*pow(1.-u,g?.4:.75);
  vec4 c=viewMatrix*vec4(p,1.);
  if(g){vec2 d=normalize((viewMatrix*vec4(cos(w)*.5,1.,-sin(w)*.5,0.)).xy+1e-4);c.xy+=d*position.y*(.5+.6*e)+vec2(-d.y,d.x)*position.x*.034;}
  else{float z=6.28*e+t*.3*(e-.5);c.xy+=mat2(cos(z),sin(z),-sin(z),cos(z))*position.xy*(1.1+2.9*u+.9*e);}
  gl_Position=a<.01?vec4(2.,2.,2.,1.):projectionMatrix*c;
}`,
  fragment: `
varying vec2 q;varying float a,s,haut,fin;varying vec3 p;
uniform sampler2D rock;uniform vec3 eye;uniform vec2 pres;uniform float night,dusk;
void main(){
  float o,n=.6;
  if(fin>.5)o=a*.75*smoothstep(1.,.1,abs(q.x))*smoothstep(1.,.35,abs(q.y));
  else{
    n=texture2D(rock,q*.17+s*7.).r*.62+texture2D(rock,q*.43-s*3.).r*.38;
    o=a*.36*smoothstep(1.,.1,length(q)+.8*(.62-n));
  }
  o*=fin>.5?smoothstep(.8,5.5,distance(eye,p)):smoothstep(.57*pres.x,.79*pres.y,distance(eye,p));
  if(o<.006)discard;
  vec3 tone=mix(vec3(.8,.64,.44)*(.62+.6*n+.14*q.y),vec3(1.,.86,.6),fin);
  tone*=mix(vec3(1.),vec3(.27,.33,.52),night)*mix(vec3(1.),vec3(1.06,.76,.6),dusk);
  tone+=vec3(1.,.5,.19)*pow(1.-haut,6.)*.24*max(night,.4*dusk);
  gl_FragColor=vec4(tone,o);
}`,
}
const rayon = (u) => { const k = min(1, max(0, u / 0.24)); return (0.3 + 0.7 * k * k * (3 - 2 * k)) * (1 + 0.38 * u * u) }

// `pres`: from how many metres to how many a veil thickens. Whoever flies inside a
// column needs to see through the nearest one.
export function trombes({ parent = null, light = null, floor = () => 0, croquis = null, celMat = null, pres = [1.4, 7] }) {
  const lieu = Array.from({ length: MAX }, () => new Vector4(0, 0, 0, 1)), sens = Array.from({ length: MAX }, () => new Vector4(0, 0, 22, 0)), vie = Array.from({ length: MAX }, (_, i) => new Vector4(0, 0, i * 0.61, 0))
  const now = { value: 0 }, origine = { value: new Vector3() }, meshes = [], all = []
  if (parent && light) {
    const u = light.u, uniforms = { lieu: { value: lieu }, sens: { value: sens }, vie: { value: vie }, now, origine, pres: { value: pres }, rock: u.rock, eye: u.eye, night: u.night, dusk: u.dusk }
    const fais = (g, m, ordre) => {
      const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: m.vertex, fragmentShader: m.fragment, uniforms, transparent: true, depthWrite: false, side: 2, blending: NormalBlending }))
      mesh.frustumCulled = false
      mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
      mesh.layers.set(2)
      mesh.renderOrder = ordre
      mesh.visible = false
      parent.add(mesh)
      meshes.push(mesh)
    }
    const g = new InstancedBufferGeometry(), at = [], index = []
    for (let j = 0; j <= HAUTEUR; j++) for (let i = 0; i <= TOUR; i++) at.push(i / TOUR, j / HAUTEUR, 0)
    for (let j = 0; j < HAUTEUR; j++) for (let i = 0; i < TOUR; i++) { const a = j * (TOUR + 1) + i, c = a + TOUR + 1; index.push(a, a + 1, c, a + 1, c + 1, c) }
    g.setAttribute('position', new BufferAttribute(new Float32Array(at), 3))
    g.setIndex(index)
    // The inner skin first, then the one that hides it.
    g.setAttribute('aQui', new InstancedBufferAttribute(new Float32Array(Array.from({ length: MAX * 2 }, (_, i) => [i % MAX, i < MAX ? 1 : 0]).flat()), 2))
    fais(g, peau, 20)
    const p = new InstancedBufferGeometry(), n = BOUFFEES + GRAINS, grain = []
    p.setAttribute('position', new BufferAttribute(new Float32Array([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0]), 3))
    p.setIndex([0, 1, 2, 0, 2, 3])
    for (let k = 0; k < MAX; k++) for (let i = 0; i < n; i++) grain.push((i * 0.618034) % 1, (i < BOUFFEES ? 0 : 2) + 0.998 * Math.random(), Math.random(), k)
    p.setAttribute('aGrain', new InstancedBufferAttribute(new Float32Array(grain), 4))
    fais(p, bouffee, 21)
  }
  return {
    all,
    pose({ x, z, r = 4, haut = 22, force = 0 }) {
      const k = all.length % MAX, y = floor(x, z)
      let dessin = null
      if (croquis && celMat) {
        // The sketches of the workshop have no shaders: a cage says where the sand is.
        const b = new Batch()
        dessin = new Group()
        for (let i = 0; i < 7; i++) b.pipe(Array.from({ length: 15 }, (_, j) => { const u = j / 14, a = (i * TAU) / 7 + 1.5 * u, q = r * rayon(u); return V(q * sin(a), haut * u, q * cos(a)) }), 0.05, 0xc9a46c, WOOD, 4)
        b.mesh(dessin, celMat)
        dessin.position.set(x, y, z)
        croquis.add(dessin)
      }
      const c = {
        x, z, y, r, haut, force, but: force, age: 0, temps: 10 * k, penche: 0, cap: 0, rythme: null, vite: 1, souffle: 1,
        // Where its axis passes at a height, and how much it lifts whoever is there.
        axe(h, out = {}) { const u = min(1, max(0, (h - y) / haut)), d = c.penche * haut * (0.35 * u + 0.65 * u * u); out.x = c.x - sin(c.cap) * d, out.z = c.z - cos(c.cap) * d, out.r = r * rayon(u); return out },
        dedans(p) {
          if (c.force < 0.05 || p.y > y + haut * 1.04) return 0
          const a = c.axe(p.y, A), d = hypot(p.x - a.x, p.z - a.z) / a.r
          return c.force * c.souffle * min(1, max(0, (1.12 - d) / 0.24))
        },
        clear() { c.but = c.force = 0; dessin?.removeFromParent(); dessin?.traverse((m) => m.geometry?.dispose()) },
        dessin, k,
      }
      vie[k].y = c.temps
      all.push(c)
      return c
    },
    update(dt, origin) {
      now.value += dt
      if (origin) origine.value.copy(origin)
      let vu = false
      for (const c of all) {
        c.age += dt
        c.force += (c.but - c.force) * (1 - Math.exp(-dt * (c.but > c.force ? 1.5 : 1.1)))
        if (c.but === 0 && c.force < 0.012) c.force = 0
        c.souffle = c.rythme ? c.rythme(c.age) : 1
        // Nobody blows: what was climbing hangs a moment, and comes back.
        const v = c.but > 0 ? 0.55 + 0.6 * c.souffle : -0.9
        c.vite += (v - c.vite) * (1 - Math.exp(-dt * 2.4))
        c.temps += dt * c.vite
        lieu[c.k].set(c.x, c.y, c.z, c.r)
        sens[c.k].set(-sin(c.cap) * c.penche, -cos(c.cap) * c.penche, c.haut, 0)
        Object.assign(vie[c.k], { x: c.force * (0.5 + 0.5 * c.souffle), y: c.temps })
        if (c.dessin) c.dessin.visible = c.force > 0.1
        vu ||= c.force > 0
      }
      for (const m of meshes) m.visible = vu
    },
    clear() {
      for (const c of all) c.clear()
      all.length = 0
      for (const m of meshes) m.removeFromParent(), m.geometry.dispose(), m.material.dispose()
    },
  }
}
const A = {}
