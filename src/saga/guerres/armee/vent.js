import { InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, Mesh, NormalBlending, ShaderMaterial, Vector3 } from 'three'

// A breath that can be seen: long brushed ribbons that leave a mouth, hug the
// ground, and curl on themselves once in a while. Each one knows the relief it
// will fly over before it starts, so nothing is computed while it flies.
const { hypot, max } = Math, MAX = 420, PAS = 36
const vertex = `
attribute vec4 aPart,aForme,aHaut,aBas,aSens;
uniform float now;uniform vec3 eye,origine;
varying vec2 q;varying float a,seed;varying vec3 p;
float sol(float x){
  float k=clamp(x,0.,1.)*7.,i=min(6.,floor(k)),f=k-i;
  vec4 h=aHaut,b=aBas;
  float u=i<1.?h.x:i<2.?h.y:i<3.?h.z:i<4.?h.w:i<5.?b.x:i<6.?b.y:b.z,v=i<1.?h.y:i<2.?h.z:i<3.?h.w:i<4.?b.x:i<5.?b.y:i<6.?b.z:b.w;
  return mix(u,v,f*f*(3.-2.*f));
}
vec3 lieu(float s){
  float sd=aForme.w,loin=aSens.z,c=loin*(.34+.3*fract(sd*7.3)),r=.5+.55*fract(sd*3.7),w=step(.72,fract(sd*11.1))*6.2832*r,o=s,h=aForme.z,cote=0.;
  // One in four makes a loop in the air, because it can.
  if(w>0.&&s>c){float g=min(1.,(s-c)/w)*6.2832;o=s<c+w?c+r*sin(g):s-w;h+=s<c+w?r*(1.-cos(g)):0.;cote=.5*min(1.,(s-c)/w);}
  h*=1.+.28*sin(o*.31+sd*37.);h+=.035*o;
  cote+=.42*sin(o*.27+sd*21.)*min(1.,o*.12);
  vec2 d=aSens.xy;
  return vec3(aPart.x+d.x*o-d.y*cote,sol(o/loin)+h,aPart.y+d.y*o+d.x*cote)-origine;
}
void main(){
  float t=now-aPart.z,u=position.x,s=t*aPart.w*(1.-.012*t*aPart.w/max(1.,aSens.z*.1))-u*aForme.x,loin=aSens.z;
  if(t<0.||s-0.01>loin||t*aPart.w-aForme.x>loin*1.35){gl_Position=vec4(2.,2.,2.,1.);return;}
  float k=clamp(s,0.,loin);
  vec3 c=lieu(k),w=lieu(k+.12)-lieu(max(0.,k-.12)),v=normalize(cross(w,eye-c)+1e-5);
  float taille=smoothstep(0.,.1,u)*pow(1.-u,.7);
  p=c+v*position.y*aForme.y*taille;
  q=vec2(u,position.y);seed=aForme.w;
  a=aSens.w*smoothstep(0.,1.2,s)*smoothstep(loin,loin*.72,s);
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}`
const fragment = `
varying vec2 q;varying float a,seed;varying vec3 p;
uniform sampler2D rock;uniform vec3 eye;uniform float night,dusk;
void main(){
  float n=texture2D(rock,vec2(q.x*1.3+seed*5.,q.y*.11+seed)).r,m=texture2D(rock,vec2(q.x*4.+seed,q.y*.4-seed*3.)).r;
  // Dry brush: full at the head, hairs at the tail.
  float w=smoothstep(1.,.62,abs(q.y)+.35*(n-.5)),h=smoothstep(q.x*.9-.12,q.x*.9+.22,m*.75+n*.45);
  float o=a*w*h*smoothstep(.7,3.,distance(eye,p));
  if(o<.01)discard;
  vec3 tone=mix(vec3(.86,.94,1.),vec3(1.,.95,.84),fract(seed*5.7))*(.88+.2*n);
  tone*=mix(vec3(1.),vec3(.3,.38,.6),night)*mix(vec3(1.),vec3(1.06,.8,.66),dusk);
  gl_FragColor=vec4(tone,o);
}`
export function vent({ parent, light, floor }) {
  const u = light.u, now = { value: 0 }, origine = { value: new Vector3() }, g = new InstancedBufferGeometry(), at = new Float32Array((PAS + 1) * 6), index = []
  for (let i = 0; i <= PAS; i++) for (const k of [0, 1]) at.set([i / PAS, k * 2 - 1, 0], (i * 2 + k) * 3)
  for (let i = 0; i < PAS; i++) index.push(2 * i, 2 * i + 1, 2 * i + 2, 2 * i + 1, 2 * i + 3, 2 * i + 2)
  g.setAttribute('position', new BufferAttribute(at, 3))
  g.setIndex(index)
  const [part, forme, haut, bas, sens] = ['aPart', 'aForme', 'aHaut', 'aBas', 'aSens'].map((n) => { const a = new InstancedBufferAttribute(new Float32Array(MAX * 4), 4); g.setAttribute(n, a); return a })
  part.array.fill(1e6)
  const mesh = new Mesh(g, new ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: { now, origine, rock: u.rock, eye: u.eye, night: u.night, dusk: u.dusk }, transparent: true, depthWrite: false, side: 2, blending: NormalBlending }))
  mesh.frustumCulled = false
  mesh.matrixAutoUpdate = mesh.matrixWorldAutoUpdate = false
  mesh.layers.set(2)
  mesh.renderOrder = 21
  mesh.visible = false
  parent.add(mesh)
  let next = 0, fin = 0
  return {
    // list: { x, z, y height of the mouth, dx, dz, loin, vite, long, large, attend, force }
    lance(list) {
      for (const o of list) {
        const i = next, l = hypot(o.dx ?? 0, o.dz ?? -1) || 1, dx = (o.dx ?? 0) / l, dz = (o.dz ?? -1) / l, loin = o.loin ?? 24, vite = o.vite ?? 17, long = o.long ?? 7, h = Array.from({ length: 8 }, (_, k) => floor(o.x + (dx * loin * k) / 7, o.z + (dz * loin * k) / 7))
        next = (next + 1) % MAX
        part.array.set([o.x, o.z, now.value + (o.attend ?? 0), vite], i * 4)
        forme.array.set([long, o.large ?? 0.09, o.y ?? 1.35, Math.random()], i * 4)
        haut.array.set(h.slice(0, 4), i * 4)
        bas.array.set(h.slice(4), i * 4)
        sens.array.set([dx, dz, loin, o.force ?? 0.6], i * 4)
        fin = max(fin, now.value + (o.attend ?? 0) + (loin * 1.5 + long) / vite + 0.5)
      }
      for (const a of [part, forme, haut, bas, sens]) a.needsUpdate = true
      mesh.visible = true
    },
    update(dt, origin) {
      now.value += dt
      origine.value.copy(origin)
      if (now.value > fin) mesh.visible = false
    },
    clear() {
      mesh.removeFromParent()
      g.dispose()
      mesh.material.dispose()
    },
  }
}
