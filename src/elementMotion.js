// Procedural geometry, in local space along the attack (+Z). All clocks
// follow simulation time, including in the slow-motion training preview.
import * as T from 'three'
import { clamp, group } from './geo.js'
import { choreography } from './fiveArts.js'

export const common = `
uniform float t, life, span, height;
varying vec4 ink;
const float tau=6.28318530718;
const float pi=3.14159265359;
float sat(float x){return clamp(x,0.,1.);}
float hash(float n){return fract(sin(n*15.197+1.53)*1851.827);}
vec2 unit(float a){return vec2(cos(a),sin(a));}
float bell(float u){return 4.*u*(1.-u);}
`
const noise = `
float lattice(vec3 p){
  p=fract(p*vec3(.1031,.103,.0973));
  p+=dot(p,p.yzx+33.33);
  return fract((p.x+p.y)*p.z);
}
float field(vec3 p){
  vec3 a=floor(p),u=fract(p);
  u=u*u*(3.-2.*u);
  vec2 b=vec2(0.,1.);
  return mix(mix(mix(lattice(a),lattice(a+b.yxx),u.x),
      mix(lattice(a+b.xyx),lattice(a+b.yyx),u.x),u.y),
    mix(mix(lattice(a+b.xxy),lattice(a+b.yxy),u.x),
      mix(lattice(a+b.xyy),lattice(a+1.),u.x),u.y),u.z);
}
float smoke(vec3 p){return field(p)*.58+field(p*2.15)*.29+field(p*4.34)*.13;}
`

// A strip has a 3D centreline, a varying width and a soft bright spine.
// Derive its transverse direction from the view so it also reads edge-on.
export function strands(count, steps) {
  const geo = new T.BufferGeometry(),
    positions = [],
    indices = []
  for (let i = 0; i < count; i++) {
    for (let j = 0; j <= steps; j++) {
      const n = positions.length / 3
      positions.push(j / steps, i, -1, j / steps, i, 1)
      if (j < steps) indices.push(n, n + 1, n + 2, n + 2, n + 1, n + 3)
    }
  }
  geo.setAttribute('position', new T.Float32BufferAttribute(positions, 3))
  geo.setIndex(indices)
  return geo
}
export const stripVertex = (path, helpers = '') =>
  common +
  helpers +
  `
varying float edge;
vec3 curve(float u, float i, out float width, out vec4 color){
  float k=hash(i), j=hash(i+44.7), a=i*2.39996;
  float x=sat(t/life);
  ` +
  path +
  `
}
void main(){
  float u=position.x, i=position.y, w, temp;
  vec4 c;
  vec3 next=curve(u+.002,i,temp,c);
  vec3 pos=curve(u,i,w,ink);
  vec4 eye=modelViewMatrix*vec4(pos,1.);
  vec3 dir=mat3(modelViewMatrix)*(next-pos);
  vec3 right=normalize(cross(dir,eye.xyz)+vec3(1.e-8,0.,0.));
  edge=position.z;
  eye.xyz+=right*(edge*w*length(modelViewMatrix[0].xyz));
  gl_Position=projectionMatrix*eye;
}
`
const stripFragment =
  common +
  `
varying float edge;
void main(){
  float w=abs(edge), core=1.-smoothstep(.04,.31,w);
  gl_FragColor=vec4(ink.rgb*(.54+1.42*core),ink.a*(1.-smoothstep(.06,1.,w))*smoothstep(.9,3.4,1./gl_FragCoord.w));
}`
const gathering = `
  // Fine threads converge into the palm before stretching out in the dash.
  float rush=smoothstep(.71,.85,t);
  float phase=t*(8.+k*5.)+a-4.1*u;
  float r=.19+(.36+k*.4)*u*u*(1.-rush)+.10*rush;
  vec3 p=vec3(unit(phase)*r,.17*sin(phase*1.6+a)-rush*u*(.66+j*1.19));
  float m=cos(a),n=sin(a);
  p.yz=mix(mat2(m,n,-n,m)*p.yz,p.yz,rush);
  width=(.009+.024*k)*bell(u);
  color=vec4(mix(vec3(.02,.42,2.1),vec3(.12,1.88,2.84),j),.84);
  return p;`
const vortex = `
  float kick=1.-exp(-t*9.);
  float run=smoothstep(.018,.54,t);
  float d=mix(.13,2.24,kick);
  float theta=a+12.*t-5.8*u;
  float r=d*(.13+.73*u)*(1.+.11*sin(theta*2.+a));
  float z=-.21+u*(.31+run*2.12)+k*.17;
  // A small counter-rotating spiral stays at the contact while the
  // main pressure front travels in the direction of the blow.
  if(i>=17.){
    theta=a-13.*t+u*5.7;
    r=(.18+.86*kick)*(.32+.68*u);
    z=-.12+u*.36+.19*sin(theta*1.6);
  }
  if(i>=11. && i<17.){
    float ring=sat((t-.05-.124*step(14.,i))*3.);
    r=2.22*ring*(.93+.055*k);
    theta=a+u*2.91+t*7.;
    z=.21+ring*(.64+j*.54)+sin(theta*3.)*.06;
  }
  width=(.026+.093*k)*bell(u)*kick*(1.-x*x);
  color=vec4(mix(vec3(.01,.29,1.74),vec3(.04,1.6,2.3),j),1.-smoothstep(.19,.86,x));
  return vec3(r*unit(theta),z);`
const electricity = `
  float burst=step(.5,life);
  float clock=floor(t*23.);
  float fork=step(9.,i);
  float base=mod(i,9.);
  float turn=base*2.39996+clock*.24;

  float v=mix(u,.32+.44*u,fork);
  float l=v*14.;
  float seed=base*43.+floor(l)+clock*79.;
  float lengthScale=mix(.83+hash(base)*.82,1.9+hash(base)*1.61,burst);
  float reach=v*lengthScale;
  float flash=1.;
  if(burst>.5){
    float strike=fract(t*5.+k*.74);
    reach*=.19+.81*smoothstep(.0,.08,t);
    flash=(1.-smoothstep(.16,.84,x))*(.55+.45*cos(strike*pi));
  }
  vec3 jitter=mix(vec3(hash(seed),hash(seed+410.),hash(seed+32.)),
    vec3(hash(seed+1.),hash(seed+411.),hash(seed+33.)),fract(l))-.5;
  vec2 off=jitter.xy*(.19+.23*burst)*sin(v*pi);
  vec2 branch=unit(turn+1.28+3.1*step(18.,i))*u*u*.55*lengthScale*fork;
  vec3 p=vec3(unit(turn)*reach*.78+off+branch,reach*(hash(base+1.)-.42));
  p.z+=.24*lengthScale*jitter.z*sin(v*pi);
  if(burst>.5){
    p.z+=mix(.035,.67,hash(i+4.))*u;
    p.y=max(-height+.03,p.y);
  } else {
    p.z-=smoothstep(.141,.188,t)*u*(1.9+1.37*k);
  }
  width=(1.-.56*fork)*mix(.052,.073,burst)*pow(sat(1.-u),.71)*flash;
  color=vec4(mix(vec3(.41,.11,3.8),vec3(.31,2.1,4.),j),flash);
  return p;`
const surf = `
  float rise=1.-exp(-t*6.4);
  float wobble=sin(u*8.2+a+t*7.)*sin(pi*u);
  float r=rise*(.52+2.42*k)*u+.17*wobble;
  float y=(.48+j*1.93)*rise*bell(u)-u*height-2.41*t*t*u+.19*wobble;
  a+=.37*wobble;
  if(i>=21.) {
    r=(.3+2.55*sqrt(x))*(.9+.08*j);
    y=-height+.053+.023*sin(3.*a+14.*u);
    a+=u*2.14+t;
  }
  color=vec4(mix(vec3(.03,.46,1.54),vec3(.68,1.75,2.15),j),1.-smoothstep(.29,.93,x));
  width=(.045+.138*k)*bell(u)*(1.-x)*(.79+.31*sin(u*15.+a+t*6.));
  return vec3(unit(a+.21*u)*r,y).xzy;`

// Spark and sand flecks use a single buffer. Gravity, orbits and release
// times depend on the particle index so replay and scrubbing agree.
const dustVertex = (path) =>
  common +
  `
void main(){
  float i=position.x, a=i*2.39996, k=hash(i), j=hash(i+71.), h=hash(i+291.);
  float x=sat(t/life), r=0.;
  vec3 p=vec3(0.);
  ` +
  path +
  `
  vec4 pos=modelViewMatrix*vec4(p,1.);
  gl_Position=projectionMatrix*pos;
  gl_PointSize=clamp(r*projectionMatrix[1][1]*720./max(.1,-pos.z),1.,20.);
}`
const dustFragment =
  common +
  `
void main(){
  float r=length(gl_PointCoord-.5);
  gl_FragColor=vec4(ink.rgb,ink.a*(1.-smoothstep(.13,.5,r)));
}`
const debris = (kind) =>
  `
  float v=max(t-.084*j,0.);
  float d=(1.-exp(-v*4.))*(.3+2.25*k);
  ` +
  {
    flame: `p=vec3(unit(a+v*.39)*d,(2.3+h*4.1)*v-3.1*v*v-.41*d).xzy;
    ink=vec4(3.9,.26+.88*k,.017,(1.-x*x)*smoothstep(0.,.04,v));`,
    bolt: `p=vec3(unit(a)*d*1.31,1.38*d*h);
    p.y-=v*v*4.;
    ink=vec4(.47+.62*j,.52+j,3.2,(1.-x)*smoothstep(0.,.04,v));`,
    spiral: `p=vec3(unit(a+v*6.)*d,d*(.13+h));
    p.y-=v*v*1.55;
    ink=vec4(.28,.92+k,2.2,(1.-x)*smoothstep(0.,.04,v));`,
    dragon: `p=vec3(unit(a)*d,(1.+h*5.2)*v-6.2*v*v).xzy;
    p.y=max(-height+.01,p.y);
    ink=vec4(.12+.67*j,.75+.72*k,2.1,(1.-x*x)*smoothstep(0.,.04,v));`,
  }[kind] +
  `
    r=(.003+.019*h)*(1.-.62*x);`

const sandDust = `
  float v=sat((t-.24*k)*1.91);
  float fall=smoothstep(life-.54,life,t+.12*h);
  float up=sin(v*pi*.5);
  float radius=mix(1.34+.75*k,.63+.23*j+.12*sin(5.*h),up)+.72*fall;
  float angle=a+up*4.67+t*(.4+j)+fall*1.67;
  vec2 q=unit(angle)*radius;
  p=vec3(q.x,.03+(h*2.49+.12*sin(angle*3.))*up*(1.-fall),q.y);
  ink=vec4(mix(vec3(.61,.204,.044),vec3(1.9,1.08,.35),k),smoothstep(.0,.06,t)*(1.-smoothstep(.88,1.,x)));
  r=.005+.015*j;`

// The cocoon grows in tilted overlapping coils. Its top folds in last;
// on release the lip falls first and the grit spreads along the ground.
const sandVertex =
  common +
  `
varying vec3 coord;
varying float lightness;
void main(){
  float u=uv.y, a=tau*uv.x, f=smoothstep(.0,.63,t);
  float base=smoothstep(-.13,.37,t);
  float fall=smoothstep(life-.53,life,t);
  float top=2.31*f*(1.-fall)+.04;
  float y=top*u;
  float turn=a+y*7.7-t*.86+.47*sin(a*2.+y*1.5+t*1.3)+.2*sin(5.*a-y*2.);
  float wrap=.065*cos(2.*turn)+.018*sin(4.*turn)+.032*sin(a*7.+y*4.)+.037*sin(a*3.+t*3.+y*5.);
  float r=(.73+.086*sin(u*pi)+wrap)*(1.-.77*pow(u,7.)*f);
  r+=pow(u,4.)*(1.-f)*.75+.28*pow(1.-u,6.);
  r*=base*(1.+.4*fall);
  vec3 p=vec3(r*cos(a),y+(.082*sin(a*3.+t)+.13*sin(a))*u*(1.-.88*f),r*sin(a));
  coord=vec3(p.xz*4.2,turn);
  lightness=.54+.24*sin(turn*2.)+.105*cos(a*3.)+.18*cos(a);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const sandFrag =
  common +
  noise +
  `
varying vec3 coord;
varying float lightness;
void main(){
  float g=field(coord*10.);
  float h=sin(2.*coord.z+.8*smoke(coord)*2.);
  vec3 c=mix(vec3(.091,.018,.002),vec3(1.08,.46,.12),sat(lightness+.57*(g-.5)));
  c+=vec3(.49,.27,.078)*smoothstep(.65,.94,h);
  c*=1.-.28*smoothstep(life-.51,life,t);
  gl_FragColor=vec4(c,1.);
}`
const sandStrands = `
  float f=smoothstep(.0,.71,t);
  float fall=smoothstep(life-.67,life,t);
  float v=sat((1.24*f-.24*u)-fall);
  float theta=a+v*5.6+t*(.47+k*.21)-u*3.77;
  float r=(.78+.13*k)+(.39+.46*j)*(1.-v)+.78*fall;
  float y=(.11+2.05*fract(.15+i*.217))*v+.46*sin(theta*.95+a)*(1.-v)*bell(v);
  y+=.51*(u-.5)*v;
  width=(.037+.128*k)*bell(u)*smoothstep(.0,.13,t)*(1.-fall);
  color=vec4(mix(vec3(.34,.094,.016),vec3(1.1,.52,.109),j),.94);
  return vec3(unit(theta)*r,y).xzy;`

// A curling surface travels with the head of the fireball. The hot centre
// cools from lemon to copper, then peels away into isolated embers.
const fireVertex =
  common +
  noise +
  `
varying vec3 coord;
varying float facing;
void main(){
  vec3 p=position;
  float x=sat(t/life);
  float blast=step(.5,life);
  float g=field(p*3.+vec3(.0,-t*3.,t*2.));
  float f=.5-.5*p.z;
  coord=p*2.46+vec3(.0,-t*1.6,t*3.);
  p*=.91+.29*g;
  if(blast>.5){
    p*=.17+(1.-exp(-t*9.))*1.41;
    p.y+=t*(1.+g*1.61);
    p.z+=.48*(1.-exp(-t*10.));
  } else {
    p*=span;
    p.z-=f*f*span*(.86+1.54*g);
  }
  facing=abs(dot(normalize(normalMatrix*normal),normalize((modelViewMatrix*vec4(p,1.)).xyz)));
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const fireFrag =
  common +
  noise +
  `
varying vec3 coord;
varying float facing;
void main(){
  float x=step(.5,life)*sat(t/life);
  float n=smoke(coord+vec3(0.,field(coord*1.77),0.));
  float energy=n+facing*.14-.53*x;
  vec3 c=mix(vec3(.23,.012,.003),vec3(2.46,.107,.005),smoothstep(.15,.43,energy));
  c=mix(c,vec3(4.5,1.34,.017),smoothstep(.46,.61,energy));
  c=mix(c,vec3(5.,3.08,.38),smoothstep(.63,.78,energy));
  float alpha=smoothstep(.22,.37,energy)*(1.-smoothstep(.40,.88,x));
  gl_FragColor=vec4(c,alpha);
}`
const flameLicks = `
  float blast=step(.5,life);

  float theta=a+u*(1.9+j)+t*3.;
  float r=span*(.83+.41*k)*(.68+.49*sin(pi*u));
  float z=span*(.46-u*(2.2+1.12*j));
  vec3 p=vec3(unit(theta)*r,z);
  if(blast>.5){
    float d=(.35+1.39*k)*(1.-exp(-t*9.));
    float l=d*(.42+.69*u);
    p=vec3(l*cos(a+.45*u),-.2+(1.13+1.71*k)*(1.-exp(-t*6.))*u+(1.1*x),
        l*sin(a+.45*u)+.41);
    p.x+=.23*sin(u*8.+a+4.*t);
    p.z+=.23*cos(u*8.+a+4.*t);
  }
  width=span*(.13+.31*k)*bell(u)*(1.-x*blast);
  color=vec4(3.92,.17+.72*(1.-u),.009,(.56+.4*j)*(1.-smoothstep(.29,.83,x)*blast));
  return p;`

// Longitudinal coordinate u follows an undulating centreline, keeping the
// foam, dorsal crest and two independently moving whiskers attached.
const dragonCurve = `
vec3 spine(float u){
  float w=u*8.15-t*12.;
  float f=smoothstep(0.,.26,u);
  return vec3(.38*f*sin(w), f*(.61+.62*sin(w+.72)), -u*span);
}
float girth(float u){
  return (.365+.056*sin(27.*u-18.*t))*(1.-.84*u)*(1.-smoothstep(.86,1.,u));
}
`
const waterVertex =
  common +
  dragonCurve +
  `
varying vec3 coord;
void main(){
  float u=uv.y, a=tau*uv.x, r=girth(u);
  float w=sin(u*42.-t*17.+3.*a);
  vec3 p=spine(u)+vec3(unit(a)*r*(1.+.096*w),0.);
  coord=vec3(u,sin(a),w);
  gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
}`
const waterFrag =
  common +
  `
varying vec3 coord;
void main(){
  float u=coord.x;
  vec3 c=mix(vec3(.008,.066,.32),vec3(.023,.8,1.46),.5+.47*coord.y);
  c+=vec3(.39,.75,.9)*smoothstep(.74,.97,coord.z);
  gl_FragColor=vec4(c,.92);
}`
const crest = `
  float angle=a+6.*u-t*6.;
  float r=girth(u)*1.12;
  vec3 p=spine(u)+vec3(unit(angle)*r,0.);
  width=bell(u)*(.018+.041*k);
  if(i<2.){
    float s=i<1.?-1.:1.;
    p=vec3(s*(.28+.73*sin(u*2.31)),.082+u*.78+.32*sin(u*8.-t*12.)*u,.76-u*2.1);
    width=.05*(1.-u);
  }else if(i<3.){
    p=spine(u)+vec3(0.,r*(1.19+.45*abs(sin(u*42.))),0.);
    width=.14*(1.-u);
  }
  color=vec4(.19,.89,1.58,.81);
  return p;`
const crestVertex = stripVertex(crest, dragonCurve)

export function elementMotion(register, part) {
  // Geometry and programs are shared even when several casters overlap.
  // Three uploads each mesh's own four scalar uniforms just before drawing.
  const programs = new Map()
  function layer(
    parent,
    key,
    create,
    vertexShader,
    fragmentShader,
    additive = true,
    points = false,
    solid = false,
    extra = null,
  ) {
    if (!programs.has(key)) {
      const uniforms = { t: { value: 0 }, life: { value: 0 }, span: { value: 0 }, height: { value: 0 } }
      if (extra) Object.assign(uniforms, extra.uniforms())
      const material = new T.ShaderMaterial({
        name: 'elements/' + key,
        uniforms,
        vertexShader,
        fragmentShader,
        transparent: !solid,
        depthWrite: solid,
        side: T.DoubleSide,
        forceSinglePass: true,
        blending: solid ? T.NoBlending : T.CustomBlending,
        blendSrc: T.SrcAlphaFactor,
        blendDst: additive ? T.OneFactor : T.OneMinusSrcAlphaFactor,
        blendSrcAlpha: T.ZeroFactor,
        blendDstAlpha: T.OneFactor,
      })
      programs.set(key, { geometry: create(), material })
    }
    const { geometry, material } = programs.get(key)
    const mesh = points ? new T.Points(geometry, material) : new T.Mesh(geometry, material)
    mesh.renderOrder = solid ? 0 : additive ? 5 : 3
    mesh.frustumCulled = false
    mesh.onBeforeRender = () => {
      const u = material.uniforms
      u.t.value = parent.userData.time
      u.life.value = parent.userData.life
      u.span.value = parent.userData.span
      u.height.value = parent.userData.height
      extra?.upload(u)
      material.uniformsNeedUpdate = true
    }
    parent.add(mesh)
    return mesh
  }
  function streams(root, key, path, count, steps = 32, additive = true) {
    layer(root, key, () => strands(count, steps), stripVertex(path), stripFragment, additive)
  }
  function grains(root, kind) {
    const sand = kind === 'sand'
    layer(
      root,
      'grit/' + kind,
      () => {
        const g = new T.BufferGeometry(),
          data = new Float32Array((sand ? 920 : 210) * 3)
        for (let j = 0; j < data.length; j += 3) data[j] = j / 3
        g.setAttribute('position', new T.BufferAttribute(data, 3))
        return g
      },
      dustVertex(sand ? sandDust : debris(kind)),
      dustFragment,
      !sand,
      true,
    )
  }
  function coat(root, life, span, height = 1) {
    Object.assign(root.userData, { time: 0, life, span, height })
  }
  const cylinder = () => new T.CylinderGeometry(1, 1, 1, 72, 48, true)
  function ball(root) {
    layer(root, 'combustion', () => new T.SphereGeometry(1, 44, 28), fireVertex, fireFrag, false)
    streams(root, 'embers', flameLicks, 21, 24)
  }
  // Faceted water with a light rim, shared across the jaw, scales and fins.
  const scales = new Map()
  function enamel(color) {
    if (!scales.has(color))
      scales.set(
        color,
        new T.ShaderMaterial({
          uniforms: { dye: { value: new T.Color(color) } },
          vertexShader: `
        varying vec3 n;
        varying vec3 local;
        void main(){
          n=normalMatrix*normal;
          local=position;
          gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
        }`,
          fragmentShader: `
        uniform vec3 dye;
        varying vec3 n;
        varying vec3 local;
        void main(){
          vec3 N=normalize(n);
          float rim=1.-abs(N.z);
          float light=dot(N,normalize(vec3(.32,1.,.47)));
          float glare=pow(max(0.,dot(N,normalize(vec3(-.2,.53,.73)))),17.);
          vec3 c=dye*(.58+smoothstep(-.4,.85,light)*.83);
          c+=vec3(.39,.92,1.3)*(pow(rim,2.1)*.84+glare*.63);
          c+=vec3(.13,.21,.23)*smoothstep(.88,.99,sin(5.*local.y-2.*local.z+local.x))*.36;
          gl_FragColor=vec4(c,1.);
        }`,
        }),
      )
    return scales.get(color)
  }
  function dragon(root) {
    layer(root, 'body', cylinder, waterVertex, waterFrag, false, false, true)
    layer(root, 'foam', () => strands(13, 52), crestVertex, stripFragment)
    const head = group(root)
    head.scale.set(1.45, 1.47, 1.51)
    const white = 0xd6fcff,
      blue = 0x128cc3,
      navy = 0x07326c
    const piece = (shape, c, x, y, z, w, h, d) => {
      const m = part(head, shape, c, w, h, d)
      m.material = enamel(c)
      m.position.set(x, y, z)
      return m
    }
    piece('chip', blue, 0, 0.03, 0.09, 0.39, 0.39, 0.46)
    piece('chip', navy, 0, -0.089, 0.37, 0.325, 0.206, 0.435)
    piece('chip', 0x1bbce1, 0, 0.058, 0.405, 0.306, 0.175, 0.44)
    const jaw = piece('chip', blue, 0, -0.235, 0.355, 0.223, 0.074, 0.39)
    for (const s of [-1, 1]) {
      const brow = piece('chip', navy, 0.289 * s, 0.106, 0.284, 0.078, 0.093, 0.173)
      brow.rotation.x = 0.39
      piece('round', 0xfed766, 0.351 * s, 0.11, 0.286, 0.069, 0.061, 0.099)
      piece('round', 0x031536, 0.412 * s, 0.108, 0.303, 0.015, 0.048, 0.019)
      piece('round', navy, 0.17 * s, 0.121, 0.707, 0.056, 0.043, 0.063)
      piece('spike', white, 0.227 * s, 0.478, -0.125, 0.089, 0.73, 0.079).rotation.x = -0.83
      piece('spike', 0x85e8ff, 0.31 * s, 0.25, -0.024, 0.173, 0.56, 0.14).rotation.x = -0.87
      for (let j = 0; j < 4; j++)
        piece(
          'spike',
          white,
          0.219 * s,
          -0.099,
          0.66 - 0.102 * j,
          0.042,
          0.225 - 0.017 * j,
          0.039,
        ).rotation.x = Math.PI
      for (let j = 0; j < 5; j++) {
        const fin = piece(
          'spike',
          j % 2 ? 0x239dc5 : 0x96edff,
          (0.32 + j * 0.02) * s,
          0.246 - 0.1 * j,
          -0.23,
          0.078,
          0.68 - 0.046 * j,
          0.124,
        )
        fin.rotation.set(-1.04 - 0.19 * j, 0, -0.35 * s)
      }
    }
    return (t, age) => {
      root.userData.span = clamp(0.65 + age * 38, 0.7, 5.7)
      head.rotation.z = 0.16 * Math.sin(16 * t)
      head.rotation.x = -0.19 + 0.12 * Math.sin(16 * t)
      jaw.rotation.x = 0.49 + 0.15 * Math.sin(t * 21)
      jaw.position.y = -0.298 + 0.062 * Math.cos(t * 18)
    }
  }
  function charge(mesh, a) {
    const kind = choreography(a)
    if (!kind || kind === 'sand') return false
    const root = group(mesh)
    root.name = 'form/' + kind
    coat(root, 0.01, 0.67)
    const rig = mesh.getObjectByName('chakra/coreRig')
    let swim
    if (kind === 'spiral') streams(root, 'gather', gathering, 15)
    if (kind === 'bolt') {
      rig.scale.multiplyScalar(0.47)
      streams(root, 'forks', electricity, 27, 64)
    }
    if (kind === 'flame') ball(root)
    if (kind === 'dragon') {
      rig.visible = false
      swim = dragon(root)
    }
    mesh.userData.animateForm = (t) => {
      const age = t - a.windup
      root.userData.time = t
      if (kind === 'dragon') {
        const s = clamp(0.33 + age * 5.5, 0.19, 1)
        root.scale.setScalar(s)
        swim(t, age)
      }
    }
    return true
  }
  function collision(a, q, forward, height) {
    const kind = choreography(a)
    if (!kind || kind === 'sand') return false
    const life = { spiral: 0.81, bolt: 0.63, dragon: 0.95, flame: 1.04 }[kind]
    const root = register(q, life, (obj, t) => {
      obj.userData.time = t
    })
    root.name = 'contact/' + kind
    if (forward) root.rotation.y = Math.atan2(forward.x, forward.z)
    coat(root, life, 0.86, clamp(height, 0.01, 8))
    if (kind === 'spiral') streams(root, 'vortex', vortex, 23, 42)
    if (kind === 'bolt') streams(root, 'forks', electricity, 27, 64)
    if (kind === 'dragon') streams(root, 'splash', surf, 29, 27)
    if (kind === 'flame') ball(root)
    grains(root, kind)
    return true
  }
  function coffin(q, life) {
    const base = register(q, life, (obj, t) => {
      obj.userData.time = t
    })
    base.name = 'bind/sand'
    coat(base, life, 1)
    layer(base, 'coils', cylinder, sandVertex, sandFrag, false, false, true)
    streams(base, 'sand', sandStrands, 19, 45, false)
    grains(base, 'sand')
  }
  return { charge, collision, coffin, layer, coat }
}
