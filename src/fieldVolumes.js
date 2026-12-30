// Sweep a ring of sections up a bent axis. For natural barriers we reuse
// the same mesh in a row, with the central sections rising first. Variants
// differ in cross section, centreline, surface, timing and transparency.
import * as T from 'three'
import { common } from './elementMotion.js'
import { palette } from './artPaths.js'

const materials = {
  wood: 1,
  earth: 2,
  sand: 3,
  ice: 4,
  crystal: 4,
  fire: 5,
  blueFire: 5,
  blackFire: 6,
  water: 7,
  lava: 5,
}
const vertex =
  common +
  palette +
  `
attribute float indexFx;
uniform float substance, barrier, countFx, trap;
varying vec3 grain;
varying float diffuse, opacity, rim;
void main(){
  float i=indexFx;
  float u=position.y+.5;
  float k=hash(i+3.1+variant), j=hash(i+72.);
  float f=i/(countFx-1.)-.5;
  float side=f*2.;
  float a=variant*tau+i*2.39996;
  float progress=smoothstep(.0,.245,t-.115*mix(j,abs(side),barrier));
  float fall=1.-smoothstep(life-min(.38,life*.31),life,t);
  float grow=progress*fall;
  float ring=span*(.34+.63*j);
  ring=mix(ring,1.31-.7*progress,trap);
  vec2 foot=mix(unit(a)*ring,vec2(side*span,.43*abs(side)),barrier);
  float h=mix(1.31+1.68*k,2.52+.71*k,barrier);
  float radius=mix(.19+.23*j,.39+.041*k,barrier);
  float taper=1.-.18*u;
  vec2 bend=vec2(0.);
  vec2 section=position.xz;
  float materialAlpha=1.;
  float v=u*grow;
  if(substance<1.5){
    // Branches converge in traps and fork outwards in open ground.
    vec2 aim=unit(a);
    bend=aim*(.34*sin(u*4.+a)*u+(.63-trap*1.35)*u*u)*(1.-barrier*.76);
    bend+=unit(a+pi*.5)*(.17*sin(5.*v+a)*v);
    taper=1.-(.89-.68*barrier)*u;
    h+=1.17*j*(1.-barrier);
  }else if(substance<2.5){
    bend=unit(a)*u*(.21+.46*k)*(1.-.89*barrier);
    section*=1.+.092*sin(uv.x*19.+i+floor(u*6.));
    taper=1.-.11*u-.19*smoothstep(.78,1.,u);
  }else if(substance<3.5){
    float curl=sin(u*6.+a+t*3.);
    bend=unit(a)*u*(.35*curl+.49*(1.-u));
    section*=1.+.16*sin(u*11.+a+t*4.);
    taper=1.-u*u*u;
    materialAlpha=.87;
  }else if(substance<4.5){
    bend=unit(a)*u*(.71-.52*barrier);
    taper=1.-smoothstep(.41+.35*k,1.,u);
    materialAlpha=.69;
  }else if(substance<6.5){
    float wave=t*(6.+k*3.)+a;
    bend=vec2(sin(7.*u-wave),cos(9.*u-wave))*(.36*u+.086);
    h*=1.+.22*sin(wave);
    radius*=1.33;
    taper=(1.-u)*(.98+.27*sin(u*16.-2.*wave));
    materialAlpha=1.-.7*u*u;
  }else{
    h*=.89+.076*sin(6.*t+side*7.);
    if(barrier>.5){
      foot.y+=.21*side*side;
      section.x*=1.24;
      section.y*=.67;
      section.y+=.24*sin(19.*v-t*5.+side*6.);
    }
    bend=vec2(.064*sin(a+t*3.+9.*u),.23*sin(4.*u-t*4.))*u;
    taper=.93+.18*sin(11.*u-t*6.+a);
    materialAlpha=.38;
  }
  vec2 xy=foot+grow*(bend+section*radius*taper);
  vec3 p=vec3(xy,h*v-.035).xzy;
  vec4 eye=modelViewMatrix*vec4(p,1.);
  vec3 n=normalize(normalMatrix*normal);
  rim=1.-abs(dot(n,normalize(eye.xyz)));
  grain=vec3(uv.x*tau,u,a);
  opacity=materialAlpha*smoothstep(.0,.22,grow);
  diffuse=.58+.41*dot(normal,normalize(vec3(.84,.71,.42)));
  gl_Position=projectionMatrix*eye;
}`
const fragment =
  common +
  palette +
  `
uniform float substance;
varying vec3 grain;
varying float diffuse, opacity, rim;
void main(){
  float a=grain.z,u=grain.y,b=grain.x;
  vec3 c;
  if(substance<1.5){
    float line=sin(b*12.+a+1.14*sin(u*9.+b*2.));
    c=mix(vec3(.062,.019,.009),vec3(.39,.17,.041),diffuse+.15*line);
    c=mix(c,tip,smoothstep(.87,1.,u)*.67);
  }else if(substance<2.5){
    float strata=fract(u*6.3+.14*sin(b*3.+a));
    c=mix(baseInk*.62,accent,.54*diffuse+.17*step(.61,strata));
    c*=.53+.47*smoothstep(.0,.092,strata);
  }else if(substance<3.5){
    float grit=hash(floor(u*173.)*1.8+floor(b*39.));
    c=mix(baseInk,tip,diffuse*.66+grit*.16+.12*sin(21.*u+b+t*3.));
  }else if(substance<4.5){
    c=mix(baseInk,tip,.64*diffuse+.23*u)+tip*(pow(rim,4.)+smoothstep(.93,1.,u));
  }else if(substance<6.5){
    float heat=.35*sin(11.*u-8.*t+sin(2.*b+a+u*7.))+.38*rim;
    c=substance>5.5?mix(vec3(.004,.001,.012),vec3(.37,.042,.57),smoothstep(.32,.68,heat)):
      mix(baseInk*1.35,tip*2.2,smoothstep(.12,.95,1.-u+heat));
  }else{
    float foam=smoothstep(.67,1.,u+.13*sin(4.*b+u*7.+t*6.));
    float crest=smoothstep(.86,1.,sin(17.*u-t*7.+.42*sin(b*3.)));
    c=mix(baseInk,tip,.39*diffuse+.75*foam+.24*rim+.31*crest);
  }
  gl_FragColor=vec4(c,opacity);
}`
function sections(n, facets) {
  const shape = new T.CylinderGeometry(1, 1, 1, facets, 13, false)
  const g = new T.InstancedBufferGeometry()
  for (const attr of ['position', 'normal', 'uv']) g.setAttribute(attr, shape.getAttribute(attr))
  g.setIndex(shape.getIndex())
  g.setAttribute(
    'indexFx',
    new T.InstancedBufferAttribute(
      Float32Array.from({ length: n }, (_, i) => i),
      1,
    ),
  )
  g.instanceCount = n
  return g
}
export function growField(forms, root, p) {
  const substance = materials[p.style]
  if (/meteorit|chibaku/.test(p.name)) return false
  if (!substance || (p.kind === 'burst' && p.style === 'water') || p.kind === 'guard' || p.element === 'void')
    return false
  const wall = p.kind === 'wall'
  const n = wall ? 11 : p.kind === 'bind' ? 8 : 17
  const facets = substance === 2 || substance === 4 ? 6 : 9
  const extra = {
    uniforms() {
      return {
        baseInk: { value: new T.Color() },
        accent: { value: new T.Color() },
        tip: { value: new T.Color() },
        substance: { value: 0 },
        variant: { value: 0 },
        barrier: { value: 0 },
        countFx: { value: n },
        trap: { value: 0 },
      }
    },
    upload(u) {
      u.baseInk.value.set(p.ink)
      u.accent.value.set(p.edge)
      u.tip.value.set(p.tip)
      u.variant.value = p.seed
      u.substance.value = substance
      u.barrier.value = Number(wall)
      u.trap.value = Number(p.kind === 'bind')
    },
  }
  const mesh = forms.layer(
    root,
    'volume/' + n + '/' + facets,
    () => sections(n, facets),
    vertex,
    fragment,
    false,
    false,
    false,
    extra,
  )
  mesh.name = 'field/' + p.style
  return true
}
